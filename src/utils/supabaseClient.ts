import type { EventConfig } from '../types/event';

const PASSCODE_STORAGE_KEY = 'invitation_studio_passcode_v1';

export const SUPABASE_SETUP_SQL = `-- Run this once in Supabase Dashboard -> SQL Editor -> New query
create table if not exists public.invitations (
  slug text primary key,
  title text,
  config jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.invitations enable row level security;

drop policy if exists "Public read invitations" on public.invitations;
create policy "Public read invitations"
  on public.invitations
  for select
  using (true);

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
  config: Partial<EventConfig> | null;
  updatedAt?: string;
  localOnly?: boolean;
  error?: string;
}

export interface InvitationSummary {
  slug: string;
  title: string | null;
  updated_at: string;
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

export function getActiveEventSlug(): string {
  if (typeof window === 'undefined') return 'main';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('event') || params.get('slug');
  return normalizeEventSlug(raw);
}

export function buildInvitationLiveUrl(slug: string, origin?: string): string {
  const baseOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const normalized = normalizeEventSlug(slug);
  if (normalized === 'main') {
    return `${baseOrigin}/`;
  }
  return `${baseOrigin}/?event=${encodeURIComponent(normalized)}`;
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

export async function fetchLiveInvitation(slug: string): Promise<SupabaseLoadResult> {
  const normalized = normalizeEventSlug(slug);
  try {
    const res = await fetch(
      `/api/invitation?slug=${encodeURIComponent(normalized)}&_ts=${Date.now()}`,
      { cache: 'no-store' }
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

export async function listLiveInvitations(): Promise<{
  configured: boolean;
  invitations: InvitationSummary[];
  localOnly?: boolean;
  error?: string;
}> {
  try {
    const res = await fetch(`/api/invitation?list=1&_ts=${Date.now()}`, {
      cache: 'no-store',
    });

    if (!isJsonResponse(res)) {
      return { configured: false, invitations: [], localOnly: true };
    }

    const data = (await res.json()) as {
      configured?: boolean;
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
  passcode: string,
  title?: string
): Promise<{
  ok: boolean;
  slug: string;
  updatedAt?: string;
  error?: string;
}> {
  const normalized = normalizeEventSlug(slug);
  const res = await fetch('/api/invitation', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-studio-passcode': passcode.trim(),
    },
    body: JSON.stringify({
      slug: normalized,
      title,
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
    error?: string;
  };

  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Save failed (${res.status}).`);
  }

  return {
    ok: true,
    slug: data.slug ?? normalized,
    updatedAt: data.updatedAt,
  };
}

export async function deleteLiveInvitation(
  slug: string,
  passcode: string
): Promise<void> {
  const normalized = normalizeEventSlug(slug);
  const res = await fetch(`/api/invitation?slug=${encodeURIComponent(normalized)}`, {
    method: 'DELETE',
    headers: {
      'x-studio-passcode': passcode.trim(),
    },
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
  passcode: string
): Promise<string> {
  const normalized = normalizeEventSlug(slug);
  const signRes = await fetch('/api/upload-url', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-studio-passcode': passcode.trim(),
    },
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
  passcode: string,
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
