/**
 * Read-only Google Sheets header validator.
 * Reads header rows of Users and Progress tabs and verifies exact schema match
 * without ever modifying the spreadsheet.
 */
import { pathToFileURL } from 'node:url';
import { createGoogleSheetsTransport, createSheetsAdapter } from '../src/sheets.ts';

async function main(): Promise<void> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;

  if (!email || !key || !spreadsheetId) {
    console.error('Missing required env vars: GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY, GOOGLE_SHEETS_SPREADSHEET_ID');
    process.exit(1);
  }

  const adapter = createSheetsAdapter(
    createGoogleSheetsTransport({
      serviceAccountEmail: email,
      privateKeyPem: key,
      spreadsheetId,
    }),
  );

  const result = await adapter.validateHeaders();
  if (!result.ok) {
    console.error('Header validation failed:');
    for (const err of result.errors) console.error(` - ${err}`);
    process.exit(2);
  }
  process.stdout.write('Sheets headers valid for Users and Progress tabs (read-only check passed).\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : 'Validation failed');
    process.exit(1);
  });
}
