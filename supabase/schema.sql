-- Run this once in your Supabase Dashboard -> SQL Editor -> New query
-- Creates the live invitations table and public media storage bucket.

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

-- Public storage bucket for uploaded invitation photos & custom MP3 audio
insert into storage.buckets (id, name, public)
values ('invitation-media', 'invitation-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read invitation media" on storage.objects;
create policy "Public read invitation media"
  on storage.objects
  for select
  using (bucket_id = 'invitation-media');
