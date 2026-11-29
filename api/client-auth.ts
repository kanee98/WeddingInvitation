import type { ServerResponse } from 'node:http';
import {
  getSupabaseEnv,
  normalizeSlug,
  readJsonBody,
  sendJson,
  supabaseHeaders,
  verifyDashboardPasscode,
  type ApiRequest,
} from './_shared.js';

interface ClientLoginBody {
  slug?: string;
  passcode?: string;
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

  try {
    const body = await readJsonBody<ClientLoginBody>(req);
    const slug = normalizeSlug(body.slug);
    const auth = await verifyDashboardPasscode(req, env, slug, body.passcode);
    if (!auth.ok) {
      sendJson(res, auth.status, { ok: false, error: auth.error });
      return;
    }

    // Fetch display summary for the authenticated client invitation
    const invRes = await fetch(
      `${env.url}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}&select=slug,title,updated_at,config&limit=1`,
      { headers: supabaseHeaders(env.serviceRoleKey) }
    );
    const rows = invRes.ok
      ? ((await invRes.json()) as Array<{
          slug: string;
          title: string | null;
          updated_at: string;
          config?: {
            themeId?: string;
            hero?: { displayDate?: string; primaryName?: string; secondaryName?: string };
          };
        }>)
      : [];
    const row = rows[0];

    sendJson(res, 200, {
      ok: true,
      role: auth.role,
      slug,
      title: row?.title ?? auth.title ?? slug,
      themeId: row?.config?.themeId ?? 'kandyan-royal',
      displayDate: row?.config?.hero?.displayDate ?? '',
      updatedAt: row?.updated_at,
    });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected client login error.',
    });
  }
}
