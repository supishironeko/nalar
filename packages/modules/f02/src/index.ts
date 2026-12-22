import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type MockStudent = {
  id: number;
  nama: string;
  prodi?: string;
  angkatan?: number;
};

export type HttpExchange = {
  method: HttpMethod;
  path: string;
  contentType: string;
  requestBody: Record<string, unknown> | null;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  responseBody: unknown;
};

export type ApiPlayState = {
  presetId: string;
  records: Record<number, MockStudent>;
  nextId: number;
  serviceMode: 'healthy' | 'down_503' | 'bug_500';
  lastExchange: HttpExchange | null;
  history: HttpExchange[];
};

export type ApiPlayAction =
  | { type: 'request'; method: HttpMethod; path: string; body?: Record<string, unknown> | null; contentType?: string }
  | { type: 'set_service_mode'; mode: ApiPlayState['serviceMode'] };

const LIMITS: InputLimits = { maxItems: 20, maxSteps: 80, maxLength: 500, reasonKey: 'f02.err.limitReason' };

function initState(presetId: string): ApiPlayState {
  return {
    presetId,
    records: { 1: { id: 1, nama: 'Ani', prodi: 'IF', angkatan: 2024 } },
    nextId: 2,
    serviceMode: presetId === 'server-errors' ? 'down_503' : 'healthy',
    lastExchange: null,
    history: [],
  };
}

export const F02_PRESETS: PresetDef<ApiPlayState, ApiPlayAction>[] = [
  {
    id: 'crud-students',
    titleKey: 'f02.preset.crud.title',
    descriptionKey: 'f02.preset.crud.desc',
    seed: 1,
    guidedSteps: [
      { type: 'request', method: 'GET', path: '/api/mahasiswa/1' },
      { type: 'request', method: 'PATCH', path: '/api/mahasiswa/1', body: { nama: 'Ani S' } },
      { type: 'request', method: 'PUT', path: '/api/mahasiswa/1', body: { nama: 'Ani S' } },
    ],
  },
  { id: 'server-errors', titleKey: 'f02.preset.errors.title', descriptionKey: 'f02.preset.errors.desc', seed: 2 },
];

export const f02Simulator: Simulator<ApiPlayState, ApiPlayAction> = {
  id: 'F02',
  version: 1,
  limits: LIMITS,
  presets: F02_PRESETS,
  init: (presetId) => initState(presetId),
  validate: () => [],

  apply(state, action): Step<ApiPlayState> {
    const next = structuredClone(state);
    if (action.type === 'set_service_mode') {
      next.serviceMode = action.mode;
      return {
        id: '',
        index: 0,
        actionLabel: 'f02.act.serviceMode',
        before: state,
        after: next,
        changed: ['serviceMode'],
        unchanged: ['records'],
        explanationKey: 'f02.exp.serviceMode',
        params: { mode: action.mode },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    const contentType = action.contentType ?? 'application/json';
    const body = action.body ?? null;
    let status = 200;
    let statusText = 'OK';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    let responseBody: unknown = null;

    if (next.serviceMode === 'down_503') {
      status = 503;
      statusText = 'Service Unavailable';
      headers['Retry-After'] = '30';
      responseBody = { type: 'about:blank', title: 'Service Unavailable', status: 503 };
    } else if (next.serviceMode === 'bug_500') {
      status = 500;
      statusText = 'Internal Server Error';
      responseBody = { type: 'about:blank', title: 'Internal Server Error', status: 500 };
    } else if (
      (action.method === 'POST' || action.method === 'PUT' || action.method === 'PATCH') &&
      !contentType.includes('json')
    ) {
      status = 415;
      statusText = 'Unsupported Media Type';
      responseBody = { title: 'Unsupported Media Type', status: 415 };
    } else {
      const colMatch = action.path === '/api/mahasiswa';
      const itemMatch = action.path.match(/^\/api\/mahasiswa\/(\d+)$/);

      if (colMatch) {
        if (action.method === 'GET') {
          responseBody = Object.values(next.records);
        } else if (action.method === 'POST') {
          if (!body || typeof body.nama !== 'string' || !body.nama.trim()) {
            status = 422;
            statusText = 'Unprocessable Content';
            responseBody = { title: 'Validation Failed', status: 422, detail: 'Field nama is required' };
          } else {
            const id = next.nextId++;
            const rec: MockStudent = {
              id,
              nama: body.nama,
              prodi: typeof body.prodi === 'string' ? body.prodi : 'IF',
              angkatan: typeof body.angkatan === 'number' ? body.angkatan : 2025,
            };
            next.records[id] = rec;
            status = 201;
            statusText = 'Created';
            headers.Location = `/api/mahasiswa/${id}`;
            responseBody = rec;
          }
        } else {
          status = 405;
          statusText = 'Method Not Allowed';
          headers.Allow = 'GET, POST';
          responseBody = { title: 'Method Not Allowed', status: 405 };
        }
      } else if (itemMatch) {
        const id = Number(itemMatch[1]);
        const existing = next.records[id];
        if (!existing) {
          status = 404;
          statusText = 'Not Found';
          responseBody = { title: 'Not Found', status: 404 };
        } else if (action.method === 'GET') {
          responseBody = existing;
        } else if (action.method === 'PUT') {
          // Strict full replacement contract (ORC-F02: partial PUT returns 422)
          if (!body || typeof body.nama !== 'string' || typeof body.prodi !== 'string' || typeof body.angkatan !== 'number') {
            status = 422;
            statusText = 'Unprocessable Content';
            responseBody = { title: 'Incomplete PUT representation', status: 422 };
          } else {
            next.records[id] = { id, nama: body.nama, prodi: body.prodi, angkatan: body.angkatan };
            responseBody = next.records[id];
          }
        } else if (action.method === 'PATCH') {
          // RFC 7396 merge patch: null deletes field
          const updated: MockStudent = { ...existing };
          if (body) {
            if (typeof body.nama === 'string') updated.nama = body.nama;
            if (body.prodi === null) delete updated.prodi;
            else if (typeof body.prodi === 'string') updated.prodi = body.prodi;
            if (body.angkatan === null) delete updated.angkatan;
            else if (typeof body.angkatan === 'number') updated.angkatan = body.angkatan;
          }
          next.records[id] = updated;
          responseBody = updated;
        } else if (action.method === 'DELETE') {
          delete next.records[id];
          status = 204;
          statusText = 'No Content';
          responseBody = null;
        } else {
          status = 405;
          statusText = 'Method Not Allowed';
          headers.Allow = 'GET, PUT, PATCH, DELETE';
        }
      } else {
        status = 404;
        statusText = 'Not Found';
        responseBody = { title: 'Route not found', status: 404 };
      }
    }

    const exchange: HttpExchange = {
      method: action.method,
      path: action.path,
      contentType,
      requestBody: body,
      status,
      statusText,
      headers,
      responseBody,
    };
    next.lastExchange = exchange;
    next.history = [...next.history.slice(-19), exchange];

    return {
      id: '',
      index: 0,
      actionLabel: 'f02.act.request',
      before: state,
      after: next,
      changed: ['lastExchange'],
      unchanged: status >= 400 ? ['records'] : [],
      explanationKey: status >= 500 ? 'f02.exp.s5xx' : status >= 400 ? 'f02.exp.s4xx' : 'f02.exp.s2xx',
      params: { method: action.method, status },
      highlights: ['http-client'],
      predictionPromptKey: action.method === 'PUT' ? 'f02.pred.putVsPatch' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'f02-ch-put-vs-patch') {
      const saw422Put = state.history.some((h) => h.method === 'PUT' && h.status === 422);
      const saw200Patch = state.history.some((h) => h.method === 'PATCH' && h.status === 200);
      return saw422Put && saw200Patch
        ? { passed: true, feedbackKey: 'f02.grade.pass' }
        : { passed: false, feedbackKey: 'f02.grade.fail' };
    }
    if (challengeId === 'f02-ch-create-delete') {
      const created = state.history.some((h) => h.method === 'POST' && h.status === 201);
      const deleted = state.history.some((h) => h.method === 'DELETE' && h.status === 204);
      return created && deleted
        ? { passed: true, feedbackKey: 'f02.grade.pass' }
        : { passed: false, feedbackKey: 'f02.grade.fail' };
    }
    return { passed: false, feedbackKey: 'f02.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      recordCount: Object.keys(state.records).length,
      serviceMode: state.serviceMode,
      lastStatus: state.lastExchange?.status ?? 'none',
    };
  },
};
