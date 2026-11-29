import { createHmac, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export interface ApiRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface SupabaseEnv {
  url: string;
  serviceRoleKey: string;
  studioPasscode: string;
  sessionSecret: string;
}

export interface SessionPayload {
  role: 'super-admin' | 'client';
  slug: string;
  exp: number;
}

const SESSION_COOKIE_NAME = 'inv_portal_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const studioPasscode = process.env.STUDIO_PASSCODE?.trim() ?? '';

  if (!url || !serviceRoleKey) {
    return null;
  }

  const secretSeed =
    process.env.SESSION_SECRET?.trim() || `${serviceRoleKey}:${studioPasscode}:inv-studio-v1`;
  const sessionSecret = createHmac('sha256', 'session-root').update(secretSeed).digest('hex');

  return { url, serviceRoleKey, studioPasscode, sessionSecret };
}

export function normalizeSlug(raw: unknown): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const cleaned = String(value ?? 'main')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);

  return cleaned || 'main';
}

export function getQueryParam(req: ApiRequest, key: string): string | undefined {
  if (req.query && req.query[key] !== undefined) {
    const val = req.query[key];
    return Array.isArray(val) ? val[0] : val;
  }
  const url = new URL(req.url ?? '/', 'http://localhost');
  return url.searchParams.get(key) ?? undefined;
}

export function sendJson(
  res: ServerResponse,
  status: number,
  payload: unknown,
  cacheControl = 'no-store, max-age=0'
): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.end(JSON.stringify(payload));
}

export function safeTokenEqual(aStr: string, bStr: string): boolean {
  if (!aStr || !bStr) return false;
  const a = Buffer.from(aStr, 'utf8');
  const b = Buffer.from(bStr, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

function signSessionPayload(payload: SessionPayload, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function setSessionCookie(
  req: ApiRequest,
  res: ServerResponse,
  payload: Omit<SessionPayload, 'exp'>,
  env: SupabaseEnv
): void {
  const token = signSessionPayload(
    { ...payload, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC },
    env.sessionSecret
  );
  const proto = String(req.headers['x-forwarded-proto'] ?? '').toLowerCase();
  const isHttps = proto === 'https' || process.env.VERCEL === '1';
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${SESSION_TTL_SEC}`,
    'HttpOnly',
    'SameSite=Lax',
    ...(isHttps ? ['Secure'] : []),
  ];
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: ApiRequest, res: ServerResponse): void {
  const proto = String(req.headers['x-forwarded-proto'] ?? '').toLowerCase();
  const isHttps = proto === 'https' || process.env.VERCEL === '1';
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    'SameSite=Lax',
    ...(isHttps ? ['Secure'] : []),
  ];
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function readSessionCookie(req: ApiRequest, env: SupabaseEnv): SessionPayload | null {
  const cookieHeader = req.headers.cookie ?? '';
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(';');
  let rawToken = '';
  for (const part of cookies) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    if (name === SESSION_COOKIE_NAME) {
      rawToken = decodeURIComponent(part.slice(idx + 1).trim());
      break;
    }
  }

  if (!rawToken || !rawToken.includes('.')) return null;
  const [encoded, sig] = rawToken.split('.', 2);
  if (!encoded || !sig) return null;

  const expectedSig = createHmac('sha256', env.sessionSecret).update(encoded).digest('base64url');
  if (!safeTokenEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function verifyStudioPasscode(
  req: ApiRequest,
  env: SupabaseEnv | string,
  overridePasscode?: string
): { ok: true } | { ok: false; status: number; error: string } {
  const expectedPasscode = typeof env === 'string' ? env : env.studioPasscode;

  // Allow valid HttpOnly super-admin session cookie when no explicit override passcode is submitted
  if (!overridePasscode && typeof env !== 'string') {
    const session = readSessionCookie(req, env);
    if (session?.role === 'super-admin') {
      return { ok: true };
    }
  }

  if (!expectedPasscode) {
    return {
      ok: false,
      status: 500,
      error: 'STUDIO_PASSCODE is not configured in Vercel Environment Variables.',
    };
  }

  const headerVal = req.headers['x-studio-passcode'];
  const provided = (
    overridePasscode ??
    (Array.isArray(headerVal) ? headerVal[0] : headerVal) ??
    ''
  ).trim();

  if (!provided) {
    return { ok: false, status: 401, error: 'Super Admin authentication is required.' };
  }

  if (!safeTokenEqual(provided, expectedPasscode)) {
    return { ok: false, status: 401, error: 'Incorrect Super Admin passcode.' };
  }

  return { ok: true };
}

export async function verifyDashboardPasscode(
  req: ApiRequest,
  env: SupabaseEnv,
  slug: string,
  overridePasscode?: string
): Promise<
  | { ok: true; role: 'super-admin' | 'client'; title?: string | null }
  | { ok: false; status: number; error: string }
> {
  const cleanSlug = normalizeSlug(slug);

  // 1. Check signed HttpOnly cookie session when no explicit override passcode is submitted
  if (!overridePasscode) {
    const session = readSessionCookie(req, env);
    if (session?.role === 'super-admin') {
      return { ok: true, role: 'super-admin' };
    }
    if (session?.role === 'client' && session.slug === cleanSlug) {
      return { ok: true, role: 'client' };
    }
  }

  const studioHeader = req.headers['x-studio-passcode'];
  const clientHeader = req.headers['x-client-passcode'];
  const provided = (
    overridePasscode ??
    (Array.isArray(studioHeader) ? studioHeader[0] : studioHeader) ??
    (Array.isArray(clientHeader) ? clientHeader[0] : clientHeader) ??
    ''
  ).trim();

  if (!provided) {
    return { ok: false, status: 401, error: 'Authentication is required.' };
  }

  if (env.studioPasscode && safeTokenEqual(provided, env.studioPasscode)) {
    return { ok: true, role: 'super-admin' };
  }

  const res = await fetch(
    `${env.url}/rest/v1/invitations?slug=eq.${encodeURIComponent(cleanSlug)}&select=title,client_passcode,config&limit=1`,
    { headers: supabaseHeaders(env.serviceRoleKey) }
  );

  // Fallback query without client_passcode if user has not migrated SQL column yet
  const fallbackRes =
    res.status === 400
      ? await fetch(
          `${env.url}/rest/v1/invitations?slug=eq.${encodeURIComponent(cleanSlug)}&select=title,config&limit=1`,
          { headers: supabaseHeaders(env.serviceRoleKey) }
        )
      : null;

  const finalRes = fallbackRes ?? res;
  if (!finalRes.ok) {
    return { ok: false, status: 502, error: 'Failed to verify client credentials.' };
  }

  const rows = (await finalRes.json()) as Array<{
    title?: string | null;
    client_passcode?: string | null;
    config?: Record<string, unknown> | null;
  }>;
  const row = rows[0];
  if (!row) {
    return { ok: false, status: 404, error: `No invitation found for event "${cleanSlug}".` };
  }

  const configPin =
    typeof row.config?.__clientPin === 'string' ? row.config.__clientPin.trim() : '';
  const expectedClientPass = (row.client_passcode ?? configPin).trim();
  if (!expectedClientPass) {
    return {
      ok: false,
      status: 401,
      error: 'Client portal login is not enabled for this event yet. Ask your designer to set a Client PIN.',
    };
  }

  if (!safeTokenEqual(provided, expectedClientPass)) {
    return { ok: false, status: 401, error: 'Incorrect event code or Client PIN.' };
  }

  return { ok: true, role: 'client', title: row.title ?? null };
}

export function sanitizeConfigForPublic(
  config: Record<string, unknown> | null | undefined
): Record<string, unknown> | null {
  if (!config || typeof config !== 'object') return null;
  const copy = { ...config };
  delete copy.__clientPin;
  return copy;
}

export function sanitizeUntrustedUrls(node: unknown): unknown {
  if (typeof node === 'string') {
    const trimmed = node.trim();
    const lower = trimmed.toLowerCase();
    if (
      lower.startsWith('javascript:') ||
      lower.startsWith('vbscript:') ||
      lower.startsWith('data:text/html')
    ) {
      return '';
    }
    return node;
  }
  if (Array.isArray(node)) {
    return node.map(sanitizeUntrustedUrls);
  }
  if (node && typeof node === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      out[k] = sanitizeUntrustedUrls(v);
    }
    return out;
  }
  return node;
}

export async function readJsonBody<T = Record<string, unknown>>(req: ApiRequest): Promise<T> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return (req.body ? JSON.parse(req.body) : {}) as T;
    }
    return req.body as T;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 4 * 1024 * 1024;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error('Request payload exceeds 4MB limit.');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) {
    return {} as T;
  }
  return JSON.parse(raw) as T;
}

export function supabaseHeaders(serviceRoleKey: string): Record<string, string> {
  return {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    'Content-Type': 'application/json',
  };
}
