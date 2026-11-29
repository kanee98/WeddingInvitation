import type { ServerResponse } from 'node:http';
import {
  getQueryParam,
  getSupabaseEnv,
  normalizeSlug,
  readJsonBody,
  sendJson,
  supabaseHeaders,
  verifyDashboardPasscode,
  type ApiRequest,
} from './_shared.js';

interface OpenEventRow {
  id: string;
  slug: string;
  visitor_id: string;
  guest_name: string;
  event_type: 'page_view' | 'envelope_open' | string;
  device_type: 'mobile' | 'tablet' | 'desktop' | string;
  created_at: string;
}

interface TrackBody {
  slug?: string;
  visitorId?: string;
  guestName?: string;
  eventType?: string;
  deviceType?: string;
}

function clamp(val: unknown, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function summarizeOpens(rows: OpenEventRow[]) {
  const uniqueViewVisitors = new Set<string>();
  const uniqueEnvelopeVisitors = new Set<string>();
  const deviceCounts: Record<string, number> = { mobile: 0, tablet: 0, desktop: 0 };

  let totalViews = 0;
  let totalEnvelopeOpens = 0;

  // Map personalized guest links (?guest=Name) to latest status
  const guestOpenMap = new Map<
    string,
    {
      guestName: string;
      firstOpenedAt: string;
      lastOpenedAt: string;
      openedEnvelope: boolean;
      deviceType: string;
      viewCount: number;
    }
  >();

  // Rows arrive newest-first; iterate oldest-first for chronological aggregation
  for (let i = rows.length - 1; i >= 0; i -= 1) {
    const row = rows[i];
    if (row.event_type === 'envelope_open') {
      totalEnvelopeOpens += 1;
      uniqueEnvelopeVisitors.add(row.visitor_id);
    } else {
      totalViews += 1;
      uniqueViewVisitors.add(row.visitor_id);
      const dev =
        row.device_type === 'mobile' || row.device_type === 'tablet' ? row.device_type : 'desktop';
      deviceCounts[dev] = (deviceCounts[dev] ?? 0) + 1;
    }

    const gName = row.guest_name?.trim();
    if (gName) {
      const key = gName.toLowerCase();
      const existing = guestOpenMap.get(key);
      if (!existing) {
        guestOpenMap.set(key, {
          guestName: gName,
          firstOpenedAt: row.created_at,
          lastOpenedAt: row.created_at,
          openedEnvelope: row.event_type === 'envelope_open',
          deviceType: row.device_type || 'desktop',
          viewCount: row.event_type === 'page_view' ? 1 : 0,
        });
      } else {
        existing.lastOpenedAt = row.created_at;
        existing.deviceType = row.device_type || existing.deviceType;
        if (row.event_type === 'envelope_open') {
          existing.openedEnvelope = true;
        } else {
          existing.viewCount += 1;
        }
      }
    }
  }

  const personalizedGuests = Array.from(guestOpenMap.values()).sort((a, b) =>
    b.lastOpenedAt.localeCompare(a.lastOpenedAt)
  );

  return {
    totalViews,
    uniqueVisitors: uniqueViewVisitors.size,
    totalEnvelopeOpens,
    uniqueEnvelopeOpens: uniqueEnvelopeVisitors.size,
    deviceCounts,
    personalizedGuests,
    recentEvents: rows.slice(0, 40),
  };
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
      ok: false,
      configured: false,
      error: 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are not set on Vercel.',
    });
    return;
  }

  const headers = supabaseHeaders(env.serviceRoleKey);

  try {
    // Public guest open event ping
    if (req.method === 'POST') {
      const body = await readJsonBody<TrackBody>(req);
      const slug = normalizeSlug(body.slug);
      const visitorId = clamp(body.visitorId, 80);
      if (!visitorId) {
        sendJson(res, 400, { ok: false, error: 'Missing visitorId.' });
        return;
      }

      const eventType = body.eventType === 'envelope_open' ? 'envelope_open' : 'page_view';
      const deviceType =
        body.deviceType === 'mobile' || body.deviceType === 'tablet' ? body.deviceType : 'desktop';
      const guestName = clamp(body.guestName, 120);

      // Server-side 30-minute deduplication per (slug, visitorId, eventType)
      const sinceIso = new Date(Date.now() - 30 * 60 * 1000).toISOString();
      const dedupRes = await fetch(
        `${env.url}/rest/v1/invitation_opens?slug=eq.${encodeURIComponent(
          slug
        )}&visitor_id=eq.${encodeURIComponent(visitorId)}&event_type=eq.${encodeURIComponent(
          eventType
        )}&created_at=gte.${encodeURIComponent(sinceIso)}&select=id&limit=1`,
        { headers }
      );

      if (dedupRes.ok) {
        const existing = (await dedupRes.json()) as Array<{ id: string }>;
        if (existing.length > 0) {
          sendJson(res, 200, { ok: true, deduplicated: true });
          return;
        }
      }

      const insertRes = await fetch(`${env.url}/rest/v1/invitation_opens`, {
        method: 'POST',
        headers,
        body: JSON.stringify([
          {
            slug,
            visitor_id: visitorId,
            guest_name: guestName,
            event_type: eventType,
            device_type: deviceType,
            created_at: new Date().toISOString(),
          },
        ]),
      });

      if (!insertRes.ok) {
        const detail = await insertRes.text();
        sendJson(res, 502, { ok: false, error: `Track failed (${insertRes.status}). ${detail}` });
        return;
      }

      sendJson(res, 200, { ok: true });
      return;
    }

    // Passcode-protected analytics dashboard read (Super Admin or Client PIN)
    if (req.method === 'GET') {
      const slug = normalizeSlug(getQueryParam(req, 'slug'));
      const auth = await verifyDashboardPasscode(req, env, slug);
      if (!auth.ok) {
        sendJson(res, auth.status, { ok: false, error: auth.error });
        return;
      }

      const queryRes = await fetch(
        `${env.url}/rest/v1/invitation_opens?slug=eq.${encodeURIComponent(
          slug
        )}&select=*&order=created_at.desc&limit=1000`,
        { headers }
      );

      if (!queryRes.ok) {
        const detail = await queryRes.text();
        sendJson(res, 502, {
          ok: false,
          error: `Could not load open analytics (${queryRes.status}). Make sure supabase/schema.sql created public.invitation_opens. ${detail}`,
        });
        return;
      }

      const rows = (await queryRes.json()) as OpenEventRow[];
      sendJson(res, 200, {
        ok: true,
        slug,
        ...summarizeOpens(rows),
      });
      return;
    }

    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected tracking error.',
    });
  }
}
