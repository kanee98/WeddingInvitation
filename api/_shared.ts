import { timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export interface ApiRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface SupabaseEnv {
  url: string;
  serviceRoleKey: string;
  studioPasscode: string;
}

export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const studioPasscode = process.env.STUDIO_PASSCODE?.trim() ?? '';

  if (!url || !serviceRoleKey) {
    return null;
  }

  return { url, serviceRoleKey, studioPasscode };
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
  res.end(JSON.stringify(payload));
}

export function verifyStudioPasscode(
  req: ApiRequest,
  expectedPasscode: string
): { ok: true } | { ok: false; status: number; error: string } {
  if (!expectedPasscode) {
    return {
      ok: false,
      status: 500,
      error: 'STUDIO_PASSCODE is not configured in Vercel Environment Variables.',
    };
  }

  const headerVal = req.headers['x-studio-passcode'];
  const provided = (Array.isArray(headerVal) ? headerVal[0] : headerVal ?? '').trim();

  if (!provided) {
    return { ok: false, status: 401, error: 'Studio passcode is required to save live changes.' };
  }

  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expectedPasscode, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: 'Incorrect Studio passcode.' };
  }

  return { ok: true };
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
