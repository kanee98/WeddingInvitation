import type { ServerResponse } from 'node:http';
import {
  getSupabaseEnv,
  normalizeSlug,
  readJsonBody,
  sendJson,
  supabaseHeaders,
  verifyStudioPasscode,
  type ApiRequest,
} from './_shared.js';

interface UploadUrlPayload {
  slug?: string;
  filename?: string;
  contentType?: string;
}

const BUCKET = 'invitation-media';

function sanitizeFilename(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || 'asset.bin';
}

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const env = getSupabaseEnv();
  if (!env) {
    sendJson(res, 503, {
      ok: false,
      error: 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are not set on Vercel.',
    });
    return;
  }

  const auth = verifyStudioPasscode(req, env.studioPasscode);
  if (!auth.ok) {
    sendJson(res, auth.status, { ok: false, error: auth.error });
    return;
  }

  try {
    const body = await readJsonBody<UploadUrlPayload>(req);
    const slug = normalizeSlug(body.slug);
    const safeName = sanitizeFilename(body.filename ?? 'upload.bin');
    const objectPath = `${slug}/${Date.now()}-${safeName}`;
    const encodedPath = objectPath
      .split('/')
      .map((part) => encodeURIComponent(part))
      .join('/');

    const signRes = await fetch(
      `${env.url}/storage/v1/object/upload/sign/${BUCKET}/${encodedPath}`,
      {
        method: 'POST',
        headers: supabaseHeaders(env.serviceRoleKey),
        body: JSON.stringify({}),
      }
    );

    if (!signRes.ok) {
      const detail = await signRes.text();
      sendJson(res, 502, {
        ok: false,
        error: `Could not create Supabase upload URL (${signRes.status}). Make sure supabase/schema.sql created bucket "${BUCKET}". ${detail}`,
      });
      return;
    }

    const signedData = (await signRes.json()) as { url?: string; token?: string };
    if (!signedData.url) {
      sendJson(res, 502, { ok: false, error: 'Supabase did not return a signed upload URL.' });
      return;
    }

    let signedUrl = signedData.url;
    if (signedUrl.startsWith('/storage/v1/')) {
      signedUrl = `${env.url}${signedUrl}`;
    } else if (signedUrl.startsWith('/')) {
      signedUrl = `${env.url}/storage/v1${signedUrl}`;
    }

    const publicUrl = `${env.url}/storage/v1/object/public/${BUCKET}/${encodedPath}`;

    sendJson(res, 200, {
      ok: true,
      signedUrl,
      publicUrl,
      path: objectPath,
      contentType: body.contentType || 'application/octet-stream',
    });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected upload signing error.',
    });
  }
}
