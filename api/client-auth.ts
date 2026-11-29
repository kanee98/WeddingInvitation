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

const DEFAULT_PERMISSIONS = {
  packageName: 'Signature Suite',
  showRsvpStats: true,
  showOpenTracking: true,
  allowCsvExport: true,
  allowGuestLinkGenerator: true,
  allowQuickContentEdits: false,
};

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

    const invRes = await fetch(
      `${env.url}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}&select=slug,title,updated_at,config&limit=1`,
      { headers: supabaseHeaders(env.serviceRoleKey) }
    );
    const rows = invRes.ok
      ? ((await invRes.json()) as Array<{
          slug: string;
          title: string | null;
          updated_at: string;
          config?: Record<string, unknown>;
        }>)
      : [];
    const row = rows[0];
    const cfg = row?.config ?? {};
    const hero = (cfg.hero as Record<string, unknown> | undefined) ?? {};
    const venue = (cfg.venue as Record<string, unknown> | undefined) ?? {};
    const rsvp = (cfg.rsvp as Record<string, unknown> | undefined) ?? {};
    const footer = (cfg.footer as Record<string, unknown> | undefined) ?? {};
    const perms = {
      ...DEFAULT_PERMISSIONS,
      ...((cfg.clientPermissions as Record<string, unknown> | undefined) ?? {}),
    };

    sendJson(res, 200, {
      ok: true,
      role: auth.role,
      slug,
      title: row?.title ?? auth.title ?? slug,
      themeId: typeof cfg.themeId === 'string' ? cfg.themeId : 'kandyan-royal',
      layoutVariant: typeof cfg.layoutVariant === 'string' ? cfg.layoutVariant : undefined,
      displayDate: typeof hero.displayDate === 'string' ? hero.displayDate : '',
      heroImage: typeof hero.backgroundImage === 'string' ? hero.backgroundImage : '',
      monogram: typeof footer.monogram === 'string' ? footer.monogram : '',
      locationShort: typeof hero.locationShort === 'string' ? hero.locationShort : '',
      permissions: perms,
      editableSnapshot: {
        deadline: typeof rsvp.deadline === 'string' ? rsvp.deadline : '',
        whatsappNumber: typeof rsvp.whatsappNumber === 'string' ? rsvp.whatsappNumber : '',
        whatsappHostLabel:
          typeof rsvp.whatsappHostLabel === 'string' ? rsvp.whatsappHostLabel : '',
        secondaryWhatsappNumber:
          typeof rsvp.secondaryWhatsappNumber === 'string' ? rsvp.secondaryWhatsappNumber : '',
        secondaryWhatsappLabel:
          typeof rsvp.secondaryWhatsappLabel === 'string' ? rsvp.secondaryWhatsappLabel : '',
        parkingNote: typeof venue.parkingNote === 'string' ? venue.parkingNote : '',
        accommodationNote:
          typeof venue.accommodationNote === 'string' ? venue.accommodationNote : '',
        quote: typeof hero.quote === 'string' ? hero.quote : '',
      },
      updatedAt: row?.updated_at,
    });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected client login error.',
    });
  }
}
