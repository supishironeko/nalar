import { importPKCS8, SignJWT } from 'jose';
import {
  SHEETS_LIST_SEPARATOR,
  SHEETS_SCHEMA,
  SHEETS_SCHEMA_VERSION,
  SHEETS_VALUE_INPUT_OPTION,
} from '@pahamin/contracts';
import type { ProgressRecord, SheetTab, UserProfile } from '@pahamin/contracts';

export type SheetsTransport = {
  readRange(tab: SheetTab): Promise<string[][]>;
  appendRows(tab: SheetTab, rows: string[][]): Promise<void>;
  updateRow(tab: SheetTab, rowNumber1Based: number, values: string[]): Promise<void>;
  clearRows(tab: SheetTab, rowNumbers1Based: number[]): Promise<void>;
};

export type SheetsAdapter = {
  validateHeaders(): Promise<{ ok: boolean; errors: string[] }>;
  upsertUser(user: UserProfile, updatedAt: string): Promise<void>;
  upsertProgress(userId: string, records: readonly ProgressRecord[]): Promise<void>;
  deleteUserRows(userId: string): Promise<void>;
};

export function serializeProgressRow(userId: string, record: ProgressRecord): string[] {
  return [
    userId,
    record.moduleId,
    String(record.contentVersion),
    record.completedLessonIds.join(SHEETS_LIST_SEPARATOR),
    String(record.bestScore),
    record.passedChallengeIds.join(SHEETS_LIST_SEPARATOR),
    record.bookmark ? 'TRUE' : 'FALSE',
    record.lastCheckpoint ?? '',
    String(record.revision),
    record.updatedAt,
  ];
}

export function serializeUserRow(user: UserProfile, updatedAt: string): string[] {
  return [
    user.userId,
    user.createdAt,
    updatedAt,
    user.locale,
    user.syncConsentAt ?? '',
    String(SHEETS_SCHEMA_VERSION),
  ];
}

export function headersMatch(tab: SheetTab, actualRow: readonly string[] | undefined): boolean {
  const expected = SHEETS_SCHEMA[tab];
  if (!actualRow || actualRow.length < expected.length) return false;
  return expected.every((col, idx) => actualRow[idx] === col);
}

/**
 * Pure adapter that validates exact headers before writing and always verifies
 * `(user_id, module_id)` on the live sheet rows before updating — safe even if
 * someone sorts or moves rows in Google Sheets!
 */
export function createSheetsAdapter(transport: SheetsTransport): SheetsAdapter {
  async function assertValidHeaders(): Promise<void> {
    const check = await validateHeaders();
    if (!check.ok) {
      throw new Error(`Invalid Sheets schema: ${check.errors.join('; ')}`);
    }
  }

  async function validateHeaders(): Promise<{ ok: boolean; errors: string[] }> {
    const errors: string[] = [];
    for (const tab of ['Users', 'Progress'] as const) {
      const rows = await transport.readRange(tab);
      if (!headersMatch(tab, rows[0])) {
        errors.push(`${tab} header mismatch (expected: ${SHEETS_SCHEMA[tab].join(', ')})`);
      }
    }
    return { ok: errors.length === 0, errors };
  }

  return {
    validateHeaders,

    async upsertUser(user, updatedAt) {
      await assertValidHeaders();
      const rows = await transport.readRange('Users');
      const serialized = serializeUserRow(user, updatedAt);
      let existingRow = -1;
      for (let i = 1; i < rows.length; i += 1) {
        if (rows[i]?.[0] === user.userId) {
          existingRow = i + 1;
          break;
        }
      }
      if (existingRow > 0) {
        await transport.updateRow('Users', existingRow, serialized);
      } else {
        await transport.appendRows('Users', [serialized]);
      }
    },

    async upsertProgress(userId, records) {
      if (records.length === 0) return;
      await assertValidHeaders();
      const rows = await transport.readRange('Progress');
      const rowIndexByModule = new Map<string, number>();
      for (let i = 1; i < rows.length; i += 1) {
        const row = rows[i];
        if (row && row[0] === userId && row[1]) {
          rowIndexByModule.set(row[1], i + 1);
        }
      }

      const toAppend: string[][] = [];
      for (const rec of records) {
        const serialized = serializeProgressRow(userId, rec);
        const existingRow = rowIndexByModule.get(rec.moduleId);
        if (existingRow !== undefined) {
          // Verify cell still matches before writing
          const liveRow = rows[existingRow - 1];
          if (liveRow?.[0] === userId && liveRow?.[1] === rec.moduleId) {
            await transport.updateRow('Progress', existingRow, serialized);
            continue;
          }
        }
        toAppend.push(serialized);
      }
      if (toAppend.length > 0) {
        await transport.appendRows('Progress', toAppend);
      }
    },

    async deleteUserRows(userId) {
      await assertValidHeaders();
      for (const tab of ['Progress', 'Users'] as const) {
        const rows = await transport.readRange(tab);
        const toClear: number[] = [];
        for (let i = 1; i < rows.length; i += 1) {
          if (rows[i]?.[0] === userId) toClear.push(i + 1);
        }
        if (toClear.length > 0) {
          await transport.clearRows(tab, toClear);
        }
      }
    },
  };
}

/** In-memory transport for deterministic contract & recovery testing (including row sorting!). */
export function createMemorySheetsTransport(initial?: Partial<Record<SheetTab, string[][]>>): SheetsTransport & {
  dump(): Record<SheetTab, string[][]>;
  sortProgressRows(): void;
} {
  const data: Record<SheetTab, string[][]> = {
    Users: initial?.Users ? structuredClone(initial.Users) : [[...SHEETS_SCHEMA.Users]],
    Progress: initial?.Progress ? structuredClone(initial.Progress) : [[...SHEETS_SCHEMA.Progress]],
  };

  return {
    async readRange(tab) {
      return structuredClone(data[tab]);
    },
    async appendRows(tab, rows) {
      for (const r of rows) data[tab].push([...r]);
    },
    async updateRow(tab, rowNumber1Based, values) {
      data[tab][rowNumber1Based - 1] = [...values];
    },
    async clearRows(tab, rowNumbers1Based) {
      for (const idx of rowNumbers1Based) {
        if (data[tab][idx - 1]) data[tab][idx - 1] = data[tab][idx - 1]!.map(() => '');
      }
    },
    dump() {
      return structuredClone(data);
    },
    sortProgressRows() {
      const [header, ...rest] = data.Progress;
      rest.sort((a, b) => (a[1] ?? '').localeCompare(b[1] ?? ''));
      data.Progress = header ? [header, ...rest] : rest;
    },
  };
}

/**
 * Production Google Sheets API v4 transport using Service Account JWT -> OAuth2 token.
 * Always writes with `valueInputOption=RAW` so user data is never interpreted as formulas.
 */
export function createGoogleSheetsTransport(config: {
  serviceAccountEmail: string;
  privateKeyPem: string;
  spreadsheetId: string;
  fetchImpl?: typeof fetch;
}): SheetsTransport {
  const fetchFn = config.fetchImpl ?? globalThis.fetch;
  let cachedToken: { token: string; expiresAtMs: number } | null = null;

  async function getAccessToken(): Promise<string> {
    if (cachedToken && cachedToken.expiresAtMs > Date.now() + 60_000) {
      return cachedToken.token;
    }
    const key = await importPKCS8(config.privateKeyPem.replace(/\\n/g, '\n'), 'RS256');
    const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/spreadsheets' })
      .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
      .setIssuer(config.serviceAccountEmail)
      .setAudience('https://oauth2.googleapis.com/token')
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(key);

    const tokenRes = await fetchFn('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }),
    });
    if (!tokenRes.ok) throw new Error(`OAuth token exchange failed (${tokenRes.status})`);
    const body = (await tokenRes.json()) as { access_token: string; expires_in?: number };
    cachedToken = {
      token: body.access_token,
      expiresAtMs: Date.now() + (body.expires_in ?? 3600) * 1000,
    };
    return cachedToken.token;
  }

  async function sheetsFetch(path: string, init: RequestInit = {}): Promise<Response> {
    const token = await getAccessToken();
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}${path}`;
    const res = await fetchFn(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...init.headers,
      },
    });
    if (!res.ok) throw new Error(`Sheets API error (${res.status})`);
    return res;
  }

  return {
    async readRange(tab) {
      const res = await sheetsFetch(`/values/${encodeURIComponent(tab)}!A1:J10000`);
      const body = (await res.json()) as { values?: string[][] };
      return body.values ?? [];
    },
    async appendRows(tab, rows) {
      await sheetsFetch(
        `/values/${encodeURIComponent(tab)}!A1:append?valueInputOption=${SHEETS_VALUE_INPUT_OPTION}&insertDataOption=INSERT_ROWS`,
        { method: 'POST', body: JSON.stringify({ values: rows }) },
      );
    },
    async updateRow(tab, rowNumber1Based, values) {
      const range = `${tab}!A${rowNumber1Based}:J${rowNumber1Based}`;
      await sheetsFetch(
        `/values/${encodeURIComponent(range)}?valueInputOption=${SHEETS_VALUE_INPUT_OPTION}`,
        { method: 'PUT', body: JSON.stringify({ values: [values] }) },
      );
    },
    async clearRows(tab, rowNumbers1Based) {
      const ranges = rowNumbers1Based.map((r) => `${tab}!A${r}:J${r}`);
      await sheetsFetch('/values:batchClear', {
        method: 'POST',
        body: JSON.stringify({ ranges }),
      });
    },
  };
}
