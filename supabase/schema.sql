-- Run this in your Supabase Dashboard -> SQL Editor -> New query
-- Creates tables for live invitations, RSVPs, open tracking, and media storage.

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

-- Guest RSVPs (private: read/write only via Vercel Serverless API with service_role)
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

-- Guest open & envelope-open analytics (private: read only via Studio passcode)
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

-- Public storage bucket for uploaded invitation photos & custom MP3 audio
insert into storage.buckets (id, name, public)
values ('invitation-media', 'invitation-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read invitation media" on storage.objects;
create policy "Public read invitation media"
  on storage.objects
  for select
  using (bucket_id = 'invitation-media');
