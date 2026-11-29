import type { ServerResponse } from 'node:http';
import {
  getQueryParam,
  getSupabaseEnv,
  normalizeSlug,
  readJsonBody,
  sendJson,
  supabaseHeaders,
  verifyDashboardPasscode,
  verifyStudioPasscode,
  type ApiRequest,
} from './_shared.js';

interface RsvpRow {
  id: string;
  slug: string;
  full_name: string;
  email: string;
  phone: string;
  attending: boolean;
  guest_count: number;
  meal_preference: string;
  dietary_notes: string;
  song_request: string;
  message: string;
  whatsapp_side: string;
  created_at: string;
}

interface RsvpSubmitBody {
  id?: string;
  slug?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  attending?: 'yes' | 'no' | boolean;
  guestCount?: number;
  mealPreference?: string;
  dietaryNotes?: string;
  songRequest?: string;
  message?: string;
  whatsappSide?: 'primary' | 'secondary';
}

function clampText(val: unknown, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function summarizeRsvps(rows: RsvpRow[]) {
  let attendingParties = 0;
  let declinedParties = 0;
  let totalAttendingSeats = 0;
  const mealCounts: Record<string, number> = {};

  for (const row of rows) {
    if (row.attending) {
      attendingParties += 1;
      const seats = Math.max(1, Number(row.guest_count) || 1);
      totalAttendingSeats += seats;
      const meal = row.meal_preference?.trim();
      if (meal && meal !== 'N/A') {
        mealCounts[meal] = (mealCounts[meal] ?? 0) + seats;
      }
    } else {
      declinedParties += 1;
    }
  }

  return {
    totalResponses: rows.length,
    attendingParties,
    declinedParties,
    totalAttendingSeats,
    mealCounts,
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
    // Public guest submission
    if (req.method === 'POST') {
      const body = await readJsonBody<RsvpSubmitBody>(req);
      const fullName = clampText(body.fullName, 140);
      if (!fullName) {
        sendJson(res, 400, { ok: false, error: 'Guest name is required.' });
        return;
      }

      const slug = normalizeSlug(body.slug);
      const isAttending = body.attending === true || body.attending === 'yes';
      const rawSeats = Number(body.guestCount);
      const guestCount = isAttending
        ? Math.min(25, Math.max(1, Number.isFinite(rawSeats) ? Math.round(rawSeats) : 1))
        : 0;

      const row = {
        id:
          clampText(body.id, 80) ||
          `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        slug,
        full_name: fullName,
        email: clampText(body.email, 160),
        phone: clampText(body.phone, 40),
        attending: isAttending,
        guest_count: guestCount,
        meal_preference: isAttending ? clampText(body.mealPreference, 120) : 'N/A',
        dietary_notes: isAttending ? clampText(body.dietaryNotes, 300) : '',
        song_request: isAttending ? clampText(body.songRequest, 180) : '',
        message: clampText(body.message, 800),
        whatsapp_side: body.whatsappSide === 'secondary' ? 'secondary' : 'primary',
        created_at: new Date().toISOString(),
      };

      const insertRes = await fetch(`${env.url}/rest/v1/rsvps?on_conflict=id`, {
        method: 'POST',
        headers: {
          ...headers,
          Prefer: 'resolution=merge-duplicates,return=representation',
        },
        body: JSON.stringify([row]),
      });

      if (!insertRes.ok) {
        const detail = await insertRes.text();
        sendJson(res, 502, {
          ok: false,
          error: `Could not record RSVP (${insertRes.status}). Make sure supabase/schema.sql was run. ${detail}`,
        });
        return;
      }

      sendJson(res, 200, { ok: true, id: row.id, slug });
      return;
    }

    // Passcode-protected host or client dashboard read
    if (req.method === 'GET') {
      const slug = normalizeSlug(getQueryParam(req, 'slug'));
      const auth = await verifyDashboardPasscode(req, env, slug);
      if (!auth.ok) {
        sendJson(res, auth.status, { ok: false, error: auth.error });
        return;
      }

      const queryRes = await fetch(
        `${env.url}/rest/v1/rsvps?slug=eq.${encodeURIComponent(slug)}&select=*&order=created_at.desc&limit=500`,
        { headers }
      );

      if (!queryRes.ok) {
        const detail = await queryRes.text();
        sendJson(res, 502, {
          ok: false,
          error: `Could not load RSVPs (${queryRes.status}). Make sure supabase/schema.sql created public.rsvps. ${detail}`,
        });
        return;
      }

      const rows = (await queryRes.json()) as RsvpRow[];
      sendJson(res, 200, {
        ok: true,
        slug,
        stats: summarizeRsvps(rows),
        rsvps: rows,
      });
      return;
    }

    // Passcode-protected RSVP delete (e.g. removing test entries)
    if (req.method === 'DELETE') {
      const auth = verifyStudioPasscode(req, env.studioPasscode);
      if (!auth.ok) {
        sendJson(res, auth.status, { ok: false, error: auth.error });
        return;
      }

      const id = clampText(getQueryParam(req, 'id'), 80);
      if (!id) {
        sendJson(res, 400, { ok: false, error: 'Missing RSVP id.' });
        return;
      }

      const delRes = await fetch(
        `${env.url}/rest/v1/rsvps?id=eq.${encodeURIComponent(id)}`,
        { method: 'DELETE', headers }
      );

      if (!delRes.ok) {
        const detail = await delRes.text();
        sendJson(res, 502, { ok: false, error: `Delete failed (${delRes.status}). ${detail}` });
        return;
      }

      sendJson(res, 200, { ok: true, deleted: id });
      return;
    }

    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected RSVP API error.',
    });
  }
}
