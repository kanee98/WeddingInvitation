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

interface ClientUpdateBody {
  slug?: string;
  passcode?: string;
  patch?: {
    deadline?: string;
    whatsappNumber?: string;
    whatsappHostLabel?: string;
    secondaryWhatsappNumber?: string;
    secondaryWhatsappLabel?: string;
    parkingNote?: string;
    accommodationNote?: string;
    quote?: string;
  };
}

function cleanStr(val: unknown, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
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
    const body = await readJsonBody<ClientUpdateBody>(req);
    const slug = normalizeSlug(body.slug);
    const auth = await verifyDashboardPasscode(req, env, slug, body.passcode);
    if (!auth.ok) {
      sendJson(res, auth.status, { ok: false, error: auth.error });
      return;
    }

    const headers = supabaseHeaders(env.serviceRoleKey);
    const invRes = await fetch(
      `${env.url}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}&select=slug,title,config&limit=1`,
      { headers }
    );

    if (!invRes.ok) {
      sendJson(res, 502, { ok: false, error: 'Could not read current event configuration.' });
      return;
    }

    const rows = (await invRes.json()) as Array<{
      slug: string;
      title: string | null;
      config?: Record<string, unknown>;
    }>;
    const row = rows[0];
    if (!row || !row.config) {
      sendJson(res, 404, { ok: false, error: 'Invitation not found.' });
      return;
    }

    const perms = (row.config.clientPermissions as Record<string, unknown> | undefined) ?? {};
    if (auth.role !== 'super-admin' && perms.allowQuickContentEdits !== true) {
      sendJson(res, 403, {
        ok: false,
        error: 'Editing details is disabled for this client package.',
      });
      return;
    }

    const patch = body.patch ?? {};
    const prevHero = (row.config.hero as Record<string, unknown> | undefined) ?? {};
    const prevVenue = (row.config.venue as Record<string, unknown> | undefined) ?? {};
    const prevRsvp = (row.config.rsvp as Record<string, unknown> | undefined) ?? {};

    const nextConfig: Record<string, unknown> = {
      ...row.config,
      hero: {
        ...prevHero,
        ...(patch.quote !== undefined ? { quote: cleanStr(patch.quote, 320) } : {}),
      },
      venue: {
        ...prevVenue,
        ...(patch.parkingNote !== undefined ? { parkingNote: cleanStr(patch.parkingNote, 360) } : {}),
        ...(patch.accommodationNote !== undefined
          ? { accommodationNote: cleanStr(patch.accommodationNote, 360) }
          : {}),
      },
      rsvp: {
        ...prevRsvp,
        ...(patch.deadline !== undefined ? { deadline: cleanStr(patch.deadline, 80) } : {}),
        ...(patch.whatsappNumber !== undefined
          ? { whatsappNumber: cleanStr(patch.whatsappNumber, 40) }
          : {}),
        ...(patch.whatsappHostLabel !== undefined
          ? { whatsappHostLabel: cleanStr(patch.whatsappHostLabel, 80) }
          : {}),
        ...(patch.secondaryWhatsappNumber !== undefined
          ? { secondaryWhatsappNumber: cleanStr(patch.secondaryWhatsappNumber, 40) }
          : {}),
        ...(patch.secondaryWhatsappLabel !== undefined
          ? { secondaryWhatsappLabel: cleanStr(patch.secondaryWhatsappLabel, 80) }
          : {}),
      },
    };

    const updatedAt = new Date().toISOString();
    const saveRes = await fetch(
      `${env.url}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}`,
      {
        method: 'PATCH',
        headers: {
          ...headers,
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          config: nextConfig,
          updated_at: updatedAt,
        }),
      }
    );

    if (!saveRes.ok) {
      const detail = await saveRes.text();
      sendJson(res, 502, { ok: false, error: `Update failed (${saveRes.status}). ${detail}` });
      return;
    }

    sendJson(res, 200, { ok: true, slug, updatedAt });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected update error.',
    });
  }
}
