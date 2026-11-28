import type { ServerResponse } from 'node:http';
import {
  getQueryParam,
  getSupabaseEnv,
  normalizeSlug,
  readJsonBody,
  sendJson,
  supabaseHeaders,
  verifyStudioPasscode,
  type ApiRequest,
} from './_shared.js';

interface SavePayload {
  slug?: string;
  title?: string;
  config?: Record<string, unknown>;
}

interface InvitationRow {
  slug: string;
  title: string | null;
  config?: Record<string, unknown>;
  updated_at: string;
}

function extractTitle(config: Record<string, unknown>, explicitTitle?: string, slug?: string): string {
  if (explicitTitle?.trim()) {
    return explicitTitle.trim().slice(0, 120);
  }
  const hero = config.hero as Record<string, unknown> | undefined;
  const meta = config.meta as Record<string, unknown> | undefined;
  const coupleNames = typeof hero?.coupleNames === 'string' ? hero.coupleNames.trim() : '';
  const metaTitle = typeof meta?.title === 'string' ? meta.title.trim() : '';
  return (coupleNames || metaTitle || slug || 'main').slice(0, 120);
}

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const env = getSupabaseEnv();
  if (!env) {
    sendJson(res, 503, {
      configured: false,
      error: 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are not set on Vercel.',
    });
    return;
  }

  const headers = supabaseHeaders(env.serviceRoleKey);

  try {
    if (req.method === 'GET') {
      const wantList = getQueryParam(req, 'list') === '1';

      if (wantList) {
        const listRes = await fetch(
          `${env.url}/rest/v1/invitations?select=slug,title,updated_at&order=updated_at.desc`,
          { headers }
        );

        if (!listRes.ok) {
          const detail = await listRes.text();
          sendJson(res, 502, {
            configured: true,
            error: `Supabase query failed (${listRes.status}). Make sure supabase/schema.sql was executed. ${detail}`,
          });
          return;
        }

        const rows = (await listRes.json()) as InvitationRow[];
        sendJson(res, 200, { configured: true, invitations: rows });
        return;
      }

      const slug = normalizeSlug(getQueryParam(req, 'slug'));
      const queryRes = await fetch(
        `${env.url}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}&select=slug,title,config,updated_at&limit=1`,
        { headers }
      );

      if (!queryRes.ok) {
        const detail = await queryRes.text();
        sendJson(res, 502, {
          configured: true,
          error: `Supabase query failed (${queryRes.status}). Did you run supabase/schema.sql? ${detail}`,
        });
        return;
      }

      const rows = (await queryRes.json()) as InvitationRow[];
      const row = rows[0];

      if (!row) {
        sendJson(res, 200, {
          configured: true,
          found: false,
          slug,
          config: null,
        });
        return;
      }

      sendJson(res, 200, {
        configured: true,
        found: true,
        slug: row.slug,
        title: row.title,
        config: row.config ?? null,
        updatedAt: row.updated_at,
      });
      return;
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      const auth = verifyStudioPasscode(req, env.studioPasscode);
      if (!auth.ok) {
        sendJson(res, auth.status, { ok: false, error: auth.error });
        return;
      }

      const body = await readJsonBody<SavePayload>(req);
      if (!body.config || typeof body.config !== 'object' || Array.isArray(body.config)) {
        sendJson(res, 400, { ok: false, error: 'Missing or invalid invitation config payload.' });
        return;
      }

      const slug = normalizeSlug(body.slug);
      const title = extractTitle(body.config, body.title, slug);
      const updatedAt = new Date().toISOString();

      const upsertRes = await fetch(`${env.url}/rest/v1/invitations?on_conflict=slug`, {
        method: 'POST',
        headers: {
          ...headers,
          Prefer: 'resolution=merge-duplicates,return=representation',
        },
        body: JSON.stringify([
          {
            slug,
            title,
            config: body.config,
            updated_at: updatedAt,
          },
        ]),
      });

      if (!upsertRes.ok) {
        const detail = await upsertRes.text();
        sendJson(res, 502, {
          ok: false,
          error: `Supabase save failed (${upsertRes.status}). ${detail}`,
        });
        return;
      }

      const saved = (await upsertRes.json()) as InvitationRow[];
      sendJson(res, 200, {
        ok: true,
        slug,
        title,
        updatedAt: saved[0]?.updated_at ?? updatedAt,
      });
      return;
    }

    if (req.method === 'DELETE') {
      const auth = verifyStudioPasscode(req, env.studioPasscode);
      if (!auth.ok) {
        sendJson(res, auth.status, { ok: false, error: auth.error });
        return;
      }

      const slug = normalizeSlug(getQueryParam(req, 'slug'));
      if (slug === 'main') {
        sendJson(res, 400, { ok: false, error: 'Cannot delete the default "main" invitation.' });
        return;
      }

      const delRes = await fetch(
        `${env.url}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}`,
        {
          method: 'DELETE',
          headers,
        }
      );

      if (!delRes.ok) {
        const detail = await delRes.text();
        sendJson(res, 502, { ok: false, error: `Supabase delete failed (${delRes.status}). ${detail}` });
        return;
      }

      sendJson(res, 200, { ok: true, deleted: slug });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected server error.',
    });
  }
}
