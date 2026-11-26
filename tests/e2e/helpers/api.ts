import { APIRequest, APIRequestContext, APIResponse } from '@playwright/test';
import { BASE_URL, nextTestIp } from './env';

export type AdminResource =
  | 'directions'
  | 'tariffs'
  | 'library'
  | 'reviews'
  | 'clinics'
  | 'team';

export interface LeadPayload {
  name: string;
  phone: string;
  country?: string;
  messenger?: string;
  direction?: string;
  tariffName?: string;
  message?: string;
  sourcePage?: string;
  language?: string;
  type?: 'patient' | 'b2b';
  email?: string;
  companyName?: string;
  activityType?: string;
  privacyAccepted: boolean;
  turnstile_token?: string;
  honeypot?: string;
}

export interface LeadResponseBody {
  success: boolean;
  message?: string;
  leadId?: number | string;
  telegramSent?: boolean;
  telegramMocked?: boolean;
  telegramText?: string;
  telegramPreview?: string;
  error?: string;
  errors?: Record<string, string | string[]>;
}

export interface ApiResult<T = Record<string, unknown>> {
  status: number;
  ok: boolean;
  data: T;
  headers: Record<string, string>;
  response: APIResponse;
}

export async function createApiContext(
  playwright: { request: APIRequest },
  extraHTTPHeaders: Record<string, string> = {}
): Promise<APIRequestContext> {
  return playwright.request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Origin: BASE_URL,
      Referer: `${BASE_URL}/`,
      ...extraHTTPHeaders,
    },
  });
}

async function parseJsonSafe<T>(res: APIResponse): Promise<T> {
  const text = await res.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return { raw: text } as unknown as T;
  }
}

export function mutationHeaders(ip?: string, origin = BASE_URL): Record<string, string> {
  return {
    Origin: origin,
    Referer: `${origin}/`,
    'X-Forwarded-For': ip || nextTestIp(),
  };
}

export async function submitLead(
  request: APIRequestContext,
  payload: Record<string, unknown>,
  ip?: string,
  origin = BASE_URL
): Promise<ApiResult<LeadResponseBody>> {
  const response = await request.post('/api/leads', {
    data: payload,
    headers: mutationHeaders(ip, origin),
  });
  const data = await parseJsonSafe<LeadResponseBody>(response);
  return {
    status: response.status(),
    ok: response.ok(),
    data,
    headers: response.headers(),
    response,
  };
}

export async function adminLogin(
  request: APIRequestContext,
  email: string,
  password: string,
  ip?: string,
  origin = BASE_URL
): Promise<ApiResult> {
  const response = await request.post('/api/admin/auth/login', {
    data: { email, password },
    headers: mutationHeaders(ip, origin),
  });
  const data = await parseJsonSafe<Record<string, unknown>>(response);
  return {
    status: response.status(),
    ok: response.ok(),
    data,
    headers: response.headers(),
    response,
  };
}

export async function adminLogout(
  request: APIRequestContext,
  origin = BASE_URL
): Promise<ApiResult> {
  const response = await request.post('/api/admin/auth/logout', {
    headers: {
      Origin: origin,
      Referer: `${origin}/admin`,
    },
  });
  const data = await parseJsonSafe<Record<string, unknown>>(response);
  return {
    status: response.status(),
    ok: response.ok(),
    data,
    headers: response.headers(),
    response,
  };
}

export async function getAdminDashboard(request: APIRequestContext): Promise<ApiResult> {
  const response = await request.get('/api/admin/dashboard');
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function getAdminLeads(
  request: APIRequestContext,
  params: Record<string, string> = {}
): Promise<ApiResult> {
  const response = await request.get('/api/admin/leads', { params });
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function markLeadRead(
  request: APIRequestContext,
  leadId: number | string,
  origin = BASE_URL
): Promise<ApiResult> {
  const response = await request.patch(`/api/admin/leads/${leadId}/read`, {
    headers: {
      Origin: origin,
      Referer: `${origin}/admin/leads`,
    },
  });
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function listEntity(
  request: APIRequestContext,
  resource: AdminResource
): Promise<ApiResult> {
  const response = await request.get(`/api/admin/${resource}`);
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function createEntity(
  request: APIRequestContext,
  resource: AdminResource,
  payload: Record<string, unknown>,
  origin = BASE_URL
): Promise<ApiResult> {
  const response = await request.post(`/api/admin/${resource}`, {
    data: payload,
    headers: {
      Origin: origin,
      Referer: `${origin}/admin/${resource}`,
    },
  });
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function updateEntity(
  request: APIRequestContext,
  resource: AdminResource,
  id: number | string,
  payload: Record<string, unknown>,
  origin = BASE_URL
): Promise<ApiResult> {
  const response = await request.put(`/api/admin/${resource}/${id}`, {
    data: payload,
    headers: {
      Origin: origin,
      Referer: `${origin}/admin/${resource}`,
    },
  });
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function deleteEntity(
  request: APIRequestContext,
  resource: AdminResource,
  id: number | string,
  origin = BASE_URL
): Promise<ApiResult> {
  const response = await request.delete(`/api/admin/${resource}/${id}`, {
    headers: {
      Origin: origin,
      Referer: `${origin}/admin/${resource}`,
    },
  });
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function cleanupEntity(
  request: APIRequestContext,
  resource: AdminResource,
  id: number | string | undefined | null
): Promise<void> {
  if (id === undefined || id === null || id === '') return;
  try {
    await deleteEntity(request, resource, id);
  } catch {
    // Best-effort cleanup in finally blocks
  }
}

export async function getSettings(request: APIRequestContext): Promise<ApiResult> {
  const response = await request.get('/api/admin/settings');
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function updateSettings(
  request: APIRequestContext,
  payload: Record<string, unknown>,
  origin = BASE_URL
): Promise<ApiResult> {
  const response = await request.put('/api/admin/settings', {
    data: payload,
    headers: {
      Origin: origin,
      Referer: `${origin}/admin/settings`,
    },
  });
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function restoreSettings(
  request: APIRequestContext,
  snapshot: Record<string, unknown> | null | undefined
): Promise<void> {
  if (!snapshot) return;
  try {
    await updateSettings(request, snapshot);
  } catch {
    // Best-effort cleanup in finally blocks
  }
}

export async function uploadFile(
  request: APIRequestContext,
  filename: string,
  mimeType: string,
  buffer: Buffer,
  origin = BASE_URL
): Promise<ApiResult> {
  const response = await request.post('/api/upload', {
    headers: {
      Origin: origin,
      Referer: `${origin}/admin`,
    },
    multipart: {
      file: {
        name: filename,
        mimeType,
        buffer,
      },
    },
  });
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function getHealth(request: APIRequestContext): Promise<ApiResult> {
  const response = await request.get('/api/health');
  return {
    status: response.status(),
    ok: response.ok(),
    data: await parseJsonSafe(response),
    headers: response.headers(),
    response,
  };
}

export async function getRobotsTxt(request: APIRequestContext): Promise<{
  status: number;
  contentType: string;
  text: string;
}> {
  const response = await request.get('/robots.txt');
  return {
    status: response.status(),
    contentType: response.headers()['content-type'] || '',
    text: await response.text(),
  };
}

export async function getSitemapXml(request: APIRequestContext): Promise<{
  status: number;
  contentType: string;
  text: string;
}> {
  const response = await request.get('/sitemap.xml');
  return {
    status: response.status(),
    contentType: response.headers()['content-type'] || '',
    text: await response.text(),
  };
}

/**
 * Normalizes different possible JSON response shapes ({ id }, { data: { id } }, { item: { id } }, etc.).
 */
export function extractEntityId(data: unknown): number | string | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const obj = data as Record<string, unknown>;
  if (typeof obj.id === 'number' || typeof obj.id === 'string') return obj.id;
  for (const key of ['data', 'item', 'direction', 'tariff', 'article', 'review', 'clinic', 'teamMember']) {
    const nested = obj[key];
    if (nested && typeof nested === 'object' && ('id' in nested)) {
      const id = (nested as Record<string, unknown>).id;
      if (typeof id === 'number' || typeof id === 'string') return id;
    }
  }
  return undefined;
}

/**
 * Normalizes array or wrapped list responses ({ items: [...] }, { data: [...] }, { leads: [...] }, [...]).
 */
export function extractEntityList<T = Record<string, unknown>>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (!data || typeof data !== 'object') return [];
  const obj = data as Record<string, unknown>;
  for (const key of ['items', 'data', 'leads', 'directions', 'tariffs', 'articles', 'reviews', 'clinics', 'team']) {
    if (Array.isArray(obj[key])) return obj[key] as T[];
  }
  return [];
}

/**
 * Normalizes GET /api/admin/settings responses across { data }, { settings }, row array [{ key, value }], or flat object shapes.
 */
export function extractSettingsObject(data: unknown): Record<string, unknown> {
  if (Array.isArray(data)) {
    const out: Record<string, unknown> = {};
    for (const row of data) {
      if (row && typeof row === 'object' && 'key' in row && 'value' in row) {
        out[String((row as Record<string, unknown>).key)] = (row as Record<string, unknown>).value;
      }
    }
    return out;
  }
  if (!data || typeof data !== 'object') return {};
  const obj = data as Record<string, unknown>;
  for (const key of ['data', 'settings', 'item', 'result']) {
    const nested = obj[key];
    if (Array.isArray(nested)) return extractSettingsObject(nested);
    if (nested && typeof nested === 'object') {
      return { ...(nested as Record<string, unknown>) };
    }
  }
  const copy = { ...obj };
  delete copy.success;
  delete copy.message;
  return copy;
}

/**
 * Extracts numeric KPI fields from GET /api/admin/dashboard ({ data }, { stats }, or flat object).
 */
export function extractDashboardStats(data: unknown): Record<string, number> {
  if (!data || typeof data !== 'object') return {};
  const obj = data as Record<string, unknown>;
  const source =
    (obj.data && typeof obj.data === 'object' ? (obj.data as Record<string, unknown>) : null) ||
    (obj.stats && typeof obj.stats === 'object' ? (obj.stats as Record<string, unknown>) : null) ||
    obj;

  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(source)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      out[k] = v;
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const [nk, nv] of Object.entries(v as Record<string, unknown>)) {
        if (typeof nv === 'number' && Number.isFinite(nv)) {
          out[`${k}.${nk}`] = nv;
          if (!(nk in out)) out[nk] = nv;
        }
      }
    }
  }
  return out;
}
