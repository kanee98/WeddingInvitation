import type { ClientPermissions, EventConfig, RsvpSubmission, ThemeId } from '../types/event';

const PASSCODE_STORAGE_KEY = 'invitation_studio_passcode_v1';
const VISITOR_ID_KEY = 'invitation_visitor_id_v1';

export const SUPABASE_SETUP_SQL = `-- Run this in Supabase Dashboard -> SQL Editor -> New query
create table if not exists public.invitations (
  slug text primary key,
  title text,
  config jsonb not null,
  client_passcode text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.invitations
  add column if not exists client_passcode text not null default '';

alter table public.invitations enable row level security;

drop policy if exists "Public read invitations" on public.invitations;
create policy "Public read invitations"
  on public.invitations
  for select
  using (true);

create table if not exists public.rsvps (
  id text primary key,
  slug text not null default 'main',
  full_name text not null,
  email text not null default '',
  phone text not null default '',
  attending boolean not null default true,
  guest_count integer not null default 1,
  meal_preference text not null default '',
  dietary_notes text not null default '',
  song_request text not null default '',
  message text not null default '',
  whatsapp_side text not null default 'primary',
  created_at timestamptz not null default now()
);

create index if not exists idx_rsvps_slug_created
  on public.rsvps (slug, created_at desc);

alter table public.rsvps enable row level security;

create table if not exists public.invitation_opens (
  id uuid primary key default gen_random_uuid(),
  slug text not null default 'main',
  visitor_id text not null,
  guest_name text not null default '',
  event_type text not null default 'page_view',
  device_type text not null default 'desktop',
  created_at timestamptz not null default now()
);

create index if not exists idx_opens_slug_created
  on public.invitation_opens (slug, created_at desc);

alter table public.invitation_opens enable row level security;

insert into storage.buckets (id, name, public)
values ('invitation-media', 'invitation-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read invitation media" on storage.objects;
create policy "Public read invitation media"
  on storage.objects
  for select
  using (bucket_id = 'invitation-media');`;

export interface SupabaseLoadResult {
  configured: boolean;
  found: boolean;
  slug: string;
  title?: string | null;
  clientPasscode?: string;
  config: Partial<EventConfig> | null;
  updatedAt?: string;
  localOnly?: boolean;
  error?: string;
}

export interface InvitationSummary {
  slug: string;
  title: string | null;
  updated_at: string;
  clientPasscode?: string;
  themeId?: string;
}

export interface ClientEditableSnapshot {
  deadline: string;
  whatsappNumber: string;
  whatsappHostLabel: string;
  secondaryWhatsappNumber: string;
  secondaryWhatsappLabel: string;
  parkingNote: string;
  accommodationNote: string;
  quote: string;
}

export interface ClientPortalSession {
  role: 'super-admin' | 'client';
  slug: string;
  title: string;
  themeId: ThemeId;
  layoutVariant?: string;
  displayDate?: string;
  heroImage?: string;
  monogram?: string;
  locationShort?: string;
  permissions: ClientPermissions;
  editableSnapshot: ClientEditableSnapshot;
  passcode: string;
}

export function normalizeEventSlug(raw?: string | null): string {
  const cleaned = String(raw ?? 'main')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);

  return cleaned || 'main';
}

const RESERVED_PATH_SEGMENTS = new Set([
  'templates',
  'samples',
  'admin',
  'studio',
  'client',
  'portal',
  'api',
  'assets',
  'images',
  'index.html',
]);

export function getActiveEventSlug(): string {
  if (typeof window === 'undefined') return 'main';

  // 1. Query string (?event=<slug> or ?slug=<slug>)
  const params = new URLSearchParams(window.location.search);
  const querySlug = params.get('event') || params.get('slug');
  if (querySlug?.trim()) {
    return normalizeEventSlug(querySlug);
  }

  // 2. Hash query string (e.g. #/client?event=<slug> or #/admin?event=<slug>)
  const hash = window.location.hash;
  const qIndex = hash.indexOf('?');
  if (qIndex !== -1) {
    const hashParams = new URLSearchParams(hash.slice(qIndex + 1));
    const hashSlug = hashParams.get('event') || hashParams.get('slug');
    if (hashSlug?.trim()) {
      return normalizeEventSlug(hashSlug);
    }
  }

  // 3. Clean customer path (/i/<slug> or /<slug>)
  const segments = window.location.pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length >= 2 && segments[0].toLowerCase() === 'i') {
    return normalizeEventSlug(decodeURIComponent(segments[1]));
  }

  if (
    segments.length === 1 &&
    !RESERVED_PATH_SEGMENTS.has(segments[0].toLowerCase())
  ) {
    return normalizeEventSlug(decodeURIComponent(segments[0]));
  }

  return 'main';
}

export function buildInvitationLiveUrl(slug: string, origin?: string): string {
  const baseOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const normalized = normalizeEventSlug(slug);
  return `${baseOrigin}/i/${encodeURIComponent(normalized)}`;
}

export function buildClientPortalUrl(slug: string, origin?: string): string {
  const baseOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const normalized = normalizeEventSlug(slug);
  return `${baseOrigin}/?event=${encodeURIComponent(normalized)}#/client`;
}

export function loadSavedPasscode(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(PASSCODE_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function savePasscode(passcode: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (passcode) {
      window.localStorage.setItem(PASSCODE_STORAGE_KEY, passcode);
    } else {
      window.localStorage.removeItem(PASSCODE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') ?? '';
  return ct.includes('application/json');
}

export async function fetchLiveInvitation(
  slug: string,
  studioPasscode?: string
): Promise<SupabaseLoadResult> {
  const normalized = normalizeEventSlug(slug);
  try {
    const res = await fetch(
      `/api/invitation?slug=${encodeURIComponent(normalized)}&_ts=${Date.now()}`,
      {
        cache: 'no-store',
        headers: studioPasscode?.trim()
          ? { 'x-studio-passcode': studioPasscode.trim() }
          : undefined,
      }
    );

    if (!isJsonResponse(res)) {
      return {
        configured: false,
        found: false,
        slug: normalized,
        config: null,
        localOnly: true,
      };
    }

    const data = (await res.json()) as {
      configured?: boolean;
      found?: boolean;
      slug?: string;
      title?: string | null;
      clientPasscode?: string;
      config?: Partial<EventConfig> | null;
      updatedAt?: string;
      error?: string;
    };

    if (res.status === 503 || data.configured === false) {
      return {
        configured: false,
        found: false,
        slug: normalized,
        config: null,
        error: data.error,
      };
    }

    if (!res.ok) {
      return {
        configured: true,
        found: false,
        slug: normalized,
        config: null,
        error: data.error || `Failed to load invitation (${res.status}).`,
      };
    }

    return {
      configured: true,
      found: Boolean(data.found && data.config),
      slug: data.slug ?? normalized,
      title: data.title ?? null,
      clientPasscode: data.clientPasscode,
      config: data.config ?? null,
      updatedAt: data.updatedAt,
    };
  } catch (err) {
    return {
      configured: false,
      found: false,
      slug: normalized,
      config: null,
      error: err instanceof Error ? err.message : 'Network error loading live invitation.',
    };
  }
}

function authHeaders(passcode?: string, extra?: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = { ...(extra ?? {}) };
  if (passcode?.trim()) {
    out['x-studio-passcode'] = passcode.trim();
  }
  return out;
}

export async function listLiveInvitations(studioPasscode?: string): Promise<{
  configured: boolean;
  isSuperAdmin?: boolean;
  invitations: InvitationSummary[];
  localOnly?: boolean;
  error?: string;
}> {
  try {
    const res = await fetch(`/api/invitation?list=1&_ts=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: authHeaders(studioPasscode),
    });

    if (!isJsonResponse(res)) {
      return { configured: false, invitations: [], localOnly: true };
    }

    const data = (await res.json()) as {
      configured?: boolean;
      isSuperAdmin?: boolean;
      invitations?: InvitationSummary[];
      error?: string;
    };

    if (res.status === 503 || data.configured === false) {
      return { configured: false, invitations: [], error: data.error };
    }

    if (!res.ok) {
      return { configured: true, invitations: [], error: data.error };
    }

    return {
      configured: true,
      isSuperAdmin: data.isSuperAdmin,
      invitations: data.invitations ?? [],
    };
  } catch (err) {
    return {
      configured: false,
      invitations: [],
      error: err instanceof Error ? err.message : 'Could not list live invitations.',
    };
  }
}

export async function saveLiveInvitation(
  slug: string,
  config: EventConfig,
  passcode?: string,
  title?: string,
  clientPasscode?: string
): Promise<{
  ok: boolean;
  slug: string;
  updatedAt?: string;
  schemaMigrationRecommended?: boolean;
  error?: string;
}> {
  const normalized = normalizeEventSlug(slug);
  const res = await fetch('/api/invitation', {
    method: 'POST',
    credentials: 'same-origin',
    headers: authHeaders(passcode, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      slug: normalized,
      title,
      ...(typeof clientPasscode === 'string' ? { clientPasscode } : {}),
      config,
    }),
  });

  if (!isJsonResponse(res)) {
    throw new Error(
      'Cloud API routes (/api/invitation) only run on Vercel or via `vercel dev`.'
    );
  }

  const data = (await res.json()) as {
    ok?: boolean;
    slug?: string;
    updatedAt?: string;
    schemaMigrationRecommended?: boolean;
    error?: string;
  };

  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Save failed (${res.status}).`);
  }

  return {
    ok: true,
    slug: data.slug ?? normalized,
    updatedAt: data.updatedAt,
    schemaMigrationRecommended: data.schemaMigrationRecommended,
  };
}

export async function deleteLiveInvitation(
  slug: string,
  passcode?: string
): Promise<void> {
  const normalized = normalizeEventSlug(slug);
  const res = await fetch(`/api/invitation?slug=${encodeURIComponent(normalized)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: authHeaders(passcode),
  });

  if (!isJsonResponse(res)) {
    throw new Error('Cloud API is unavailable in local Vite mode.');
  }

  const data = (await res.json()) as { ok?: boolean; error?: string };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Delete failed (${res.status}).`);
  }
}

export async function uploadMediaToSupabase(
  file: File,
  slug: string,
  passcode?: string
): Promise<string> {
  const normalized = normalizeEventSlug(slug);
  const signRes = await fetch('/api/upload-url', {
    method: 'POST',
    credentials: 'same-origin',
    headers: authHeaders(passcode, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      slug: normalized,
      filename: file.name,
      contentType: file.type || 'application/octet-stream',
    }),
  });

  if (!isJsonResponse(signRes)) {
    throw new Error('Cloud upload API is unavailable in local Vite preview.');
  }

  const signed = (await signRes.json()) as {
    ok?: boolean;
    signedUrl?: string;
    publicUrl?: string;
    error?: string;
  };

  if (!signRes.ok || !signed.ok || !signed.signedUrl || !signed.publicUrl) {
    throw new Error(signed.error || `Failed to prepare cloud upload (${signRes.status}).`);
  }

  const uploadRes = await fetch(signed.signedUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'true',
    },
    body: file,
  });

  if (!uploadRes.ok) {
    const detail = await uploadRes.text().catch(() => '');
    throw new Error(`Cloud file upload failed (${uploadRes.status}). ${detail}`);
  }

  return signed.publicUrl;
}

function extensionFromMime(mime: string): string {
  const lower = mime.toLowerCase();
  if (lower.includes('jpeg') || lower.includes('jpg')) return 'jpg';
  if (lower.includes('png')) return 'png';
  if (lower.includes('webp')) return 'webp';
  if (lower.includes('gif')) return 'gif';
  if (lower.includes('svg')) return 'svg';
  if (lower.includes('mpeg') || lower.includes('mp3')) return 'mp3';
  if (lower.includes('wav')) return 'wav';
  if (lower.includes('ogg')) return 'ogg';
  if (lower.includes('mp4') || lower.includes('m4a')) return 'm4a';
  return 'bin';
}

export async function migrateConfigDataUrlsToSupabase(
  config: EventConfig,
  slug: string,
  passcode?: string,
  onProgress?: (msg: string) => void
): Promise<{ cleanedConfig: EventConfig; uploadedCount: number }> {
  let uploadedCount = 0;

  const visit = async (node: unknown, keyHint: string): Promise<unknown> => {
    if (typeof node === 'string') {
      if (node.startsWith('data:image/') || node.startsWith('data:audio/')) {
        uploadedCount += 1;
        onProgress?.(`Uploading media #${uploadedCount} to Supabase Storage...`);
        const blobRes = await fetch(node);
        const blob = await blobRes.blob();
        const ext = extensionFromMime(blob.type);
        const file = new File([blob], `${keyHint || 'media'}-${uploadedCount}.${ext}`, {
          type: blob.type || 'application/octet-stream',
        });
        return uploadMediaToSupabase(file, slug, passcode);
      }
      return node;
    }

    if (Array.isArray(node)) {
      const nextArr: unknown[] = [];
      for (let i = 0; i < node.length; i += 1) {
        nextArr.push(await visit(node[i], `${keyHint}-${i + 1}`));
      }
      return nextArr;
    }

    if (node && typeof node === 'object') {
      const entries = Object.entries(node as Record<string, unknown>);
      const nextObj: Record<string, unknown> = {};
      for (const [k, v] of entries) {
        nextObj[k] = await visit(v, k);
      }
      return nextObj;
    }

    return node;
  };

  const cleanedConfig = (await visit(config, 'asset')) as EventConfig;
  return { cleanedConfig, uploadedCount };
}

export interface CloudRsvpRecord {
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

export interface RsvpDashboardStats {
  totalResponses: number;
  attendingParties: number;
  declinedParties: number;
  totalAttendingSeats: number;
  mealCounts: Record<string, number>;
}

export interface RsvpDashboardData {
  slug: string;
  stats: RsvpDashboardStats;
  rsvps: CloudRsvpRecord[];
}

export interface PersonalizedGuestOpen {
  guestName: string;
  firstOpenedAt: string;
  lastOpenedAt: string;
  openedEnvelope: boolean;
  deviceType: string;
  viewCount: number;
}

export interface OpenEventLog {
  id: string;
  visitor_id: string;
  guest_name: string;
  event_type: string;
  device_type: string;
  created_at: string;
}

export interface OpenTrackingDashboardData {
  slug: string;
  totalViews: number;
  uniqueVisitors: number;
  totalEnvelopeOpens: number;
  uniqueEnvelopeOpens: number;
  deviceCounts: Record<string, number>;
  personalizedGuests: PersonalizedGuestOpen[];
  recentEvents: OpenEventLog[];
}

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_ID_KEY, created);
    return created;
  } catch {
    return `v-${Date.now()}`;
  }
}

function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1200;
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

export async function submitCloudRsvp(
  slug: string,
  record: RsvpSubmission,
  whatsappSide: 'primary' | 'secondary'
): Promise<boolean> {
  try {
    const res = await fetch('/api/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: record.id,
        slug: normalizeEventSlug(slug),
        fullName: record.fullName,
        email: record.email,
        phone: record.phone ?? '',
        attending: record.attending === 'yes',
        guestCount: record.guestCount,
        mealPreference: record.mealPreference,
        dietaryNotes: record.dietaryNotes,
        songRequest: record.songRequest,
        message: record.message,
        whatsappSide,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function trackInvitationEvent(
  slug: string,
  eventType: 'page_view' | 'envelope_open',
  guestName = ''
): Promise<void> {
  if (typeof window === 'undefined') return;
  const normalized = normalizeEventSlug(slug);
  const sessionKey = `tracked_${eventType}_${normalized}_${guestName.trim().toLowerCase()}`;
  try {
    if (window.sessionStorage.getItem(sessionKey)) return;
    window.sessionStorage.setItem(sessionKey, '1');
  } catch {
    // Continue even if sessionStorage is restricted
  }

  const payload = JSON.stringify({
    slug: normalized,
    visitorId: getOrCreateVisitorId(),
    guestName: guestName.trim(),
    eventType,
    deviceType: detectDeviceType(),
  });

  try {
    await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt guest experience
  }
}

export async function fetchRsvpDashboard(
  slug: string,
  passcode?: string
): Promise<RsvpDashboardData> {
  const normalized = normalizeEventSlug(slug);
  const res = await fetch(`/api/rsvp?slug=${encodeURIComponent(normalized)}&_ts=${Date.now()}`, {
    credentials: 'same-origin',
    headers: authHeaders(passcode),
    cache: 'no-store',
  });

  if (!isJsonResponse(res)) {
    throw new Error('Live RSVP API only runs on Vercel (or `vercel dev`).');
  }

  const data = (await res.json()) as Partial<RsvpDashboardData> & {
    ok?: boolean;
    error?: string;
  };
  if (!res.ok || !data.ok || !data.stats || !data.rsvps) {
    throw new Error(data.error || `Failed to load RSVPs (${res.status}).`);
  }

  return {
    slug: data.slug ?? normalized,
    stats: data.stats,
    rsvps: data.rsvps,
  };
}

export async function deleteCloudRsvp(id: string, passcode?: string): Promise<void> {
  const res = await fetch(`/api/rsvp?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: authHeaders(passcode),
  });

  if (!isJsonResponse(res)) {
    throw new Error('Cloud API is unavailable in local Vite mode.');
  }

  const data = (await res.json()) as { ok?: boolean; error?: string };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Delete failed (${res.status}).`);
  }
}

export async function fetchOpenTrackingDashboard(
  slug: string,
  passcode?: string
): Promise<OpenTrackingDashboardData> {
  const normalized = normalizeEventSlug(slug);
  const res = await fetch(`/api/track?slug=${encodeURIComponent(normalized)}&_ts=${Date.now()}`, {
    credentials: 'same-origin',
    headers: authHeaders(passcode),
    cache: 'no-store',
  });

  if (!isJsonResponse(res)) {
    throw new Error('Open Tracking API only runs on Vercel (or `vercel dev`).');
  }

  const data = (await res.json()) as Partial<OpenTrackingDashboardData> & {
    ok?: boolean;
    error?: string;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Failed to load open tracking (${res.status}).`);
  }

  return {
    slug: data.slug ?? normalized,
    totalViews: data.totalViews ?? 0,
    uniqueVisitors: data.uniqueVisitors ?? 0,
    totalEnvelopeOpens: data.totalEnvelopeOpens ?? 0,
    uniqueEnvelopeOpens: data.uniqueEnvelopeOpens ?? 0,
    deviceCounts: data.deviceCounts ?? {},
    personalizedGuests: data.personalizedGuests ?? [],
    recentEvents: data.recentEvents ?? [],
  };
}

export interface PortalSessionStatus {
  configured: boolean;
  localOnly?: boolean;
  authenticated: boolean;
  role?: 'super-admin' | 'client';
  clientSession?: ClientPortalSession;
}

export async function checkPortalSession(): Promise<PortalSessionStatus> {
  try {
    const res = await fetch(`/api/client-auth?_ts=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'same-origin',
    });

    if (!isJsonResponse(res)) {
      return { configured: false, localOnly: true, authenticated: false };
    }

    const data = (await res.json()) as {
      configured?: boolean;
      authenticated?: boolean;
      role?: 'super-admin' | 'client';
      slug?: string;
      title?: string;
      themeId?: ThemeId;
      layoutVariant?: string;
      displayDate?: string;
      heroImage?: string;
      monogram?: string;
      locationShort?: string;
      permissions?: ClientPermissions;
      editableSnapshot?: ClientEditableSnapshot;
    };

    if (res.status === 503 || data.configured === false) {
      return { configured: false, authenticated: false };
    }

    if (!data.authenticated) {
      return { configured: true, authenticated: false };
    }

    if (data.role === 'client' && data.slug) {
      return {
        configured: true,
        authenticated: true,
        role: 'client',
        clientSession: {
          role: 'client',
          slug: data.slug,
          title: data.title ?? data.slug,
          themeId: data.themeId ?? 'ivory-nilame',
          layoutVariant: data.layoutVariant,
          displayDate: data.displayDate,
          heroImage: data.heroImage,
          monogram: data.monogram,
          locationShort: data.locationShort,
          permissions: data.permissions ?? {
            packageName: 'Signature Suite',
            showRsvpStats: true,
            showOpenTracking: true,
            allowCsvExport: true,
            allowGuestLinkGenerator: true,
            allowQuickContentEdits: false,
          },
          editableSnapshot: data.editableSnapshot ?? {
            deadline: '',
            whatsappNumber: '',
            whatsappHostLabel: '',
            secondaryWhatsappNumber: '',
            secondaryWhatsappLabel: '',
            parkingNote: '',
            accommodationNote: '',
            quote: '',
          },
          passcode: '',
        },
      };
    }

    return {
      configured: true,
      authenticated: true,
      role: data.role ?? 'super-admin',
    };
  } catch {
    return { configured: false, authenticated: false };
  }
}

export async function loginSuperAdmin(passcode: string): Promise<void> {
  const res = await fetch('/api/client-auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'super-admin',
      passcode: passcode.trim(),
    }),
  });

  if (!isJsonResponse(res)) {
    throw new Error('Super Admin login API only runs on Vercel (or `vercel dev`).');
  }

  const data = (await res.json()) as { ok?: boolean; error?: string };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Login failed (${res.status}).`);
  }
}

export async function logoutPortal(): Promise<void> {
  await fetch('/api/client-auth', {
    method: 'DELETE',
    credentials: 'same-origin',
  }).catch(() => {});
}

export async function loginToClientPortal(
  slug: string,
  passcode: string
): Promise<ClientPortalSession> {
  const normalized = normalizeEventSlug(slug);
  const res = await fetch('/api/client-auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'client',
      slug: normalized,
      passcode: passcode.trim(),
    }),
  });

  if (!isJsonResponse(res)) {
    throw new Error('Client Login API only runs on Vercel (or `vercel dev`).');
  }

  const data = (await res.json()) as {
    ok?: boolean;
    role?: 'super-admin' | 'client';
    slug?: string;
    title?: string;
    themeId?: ThemeId;
    layoutVariant?: string;
    displayDate?: string;
    heroImage?: string;
    monogram?: string;
    locationShort?: string;
    permissions?: ClientPermissions;
    editableSnapshot?: ClientEditableSnapshot;
    error?: string;
  };

  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Login failed (${res.status}).`);
  }

  return {
    role: data.role ?? 'client',
    slug: data.slug ?? normalized,
    title: data.title ?? normalized,
    themeId: data.themeId ?? 'ivory-nilame',
    layoutVariant: data.layoutVariant,
    displayDate: data.displayDate,
    heroImage: data.heroImage,
    monogram: data.monogram,
    locationShort: data.locationShort,
    permissions: data.permissions ?? {
      packageName: 'Signature Suite',
      showRsvpStats: true,
      showOpenTracking: true,
      allowCsvExport: true,
      allowGuestLinkGenerator: true,
      allowQuickContentEdits: false,
    },
    editableSnapshot: data.editableSnapshot ?? {
      deadline: '',
      whatsappNumber: '',
      whatsappHostLabel: '',
      secondaryWhatsappNumber: '',
      secondaryWhatsappLabel: '',
      parkingNote: '',
      accommodationNote: '',
      quote: '',
    },
    passcode: passcode.trim(),
  };
}

export async function saveClientQuickDetails(
  slug: string,
  passcode: string,
  patch: Partial<ClientEditableSnapshot>
): Promise<{ ok: boolean; updatedAt?: string }> {
  const res = await fetch('/api/client-update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-client-passcode': passcode.trim(),
    },
    body: JSON.stringify({
      slug: normalizeEventSlug(slug),
      passcode: passcode.trim(),
      patch,
    }),
  });

  if (!isJsonResponse(res)) {
    throw new Error('Client update API requires Vercel deployment or `vercel dev`.');
  }

  const data = (await res.json()) as { ok?: boolean; updatedAt?: string; error?: string };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Failed to save changes (${res.status}).`);
  }
  return { ok: true, updatedAt: data.updatedAt };
}

