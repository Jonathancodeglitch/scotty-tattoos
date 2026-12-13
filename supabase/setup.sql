-- Scotty Tattoos: one-time database setup.
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- Before running, change the email on the line marked CHANGE ME to the admin's email.

-- 0. Who is allowed to manage the gallery.
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;
insert into public.admins (email) values ('Jonathankendrick697@gmail.com') -- CHANGE ME
on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

-- 1. The table that lists every design shown in the "Designs" section.
create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  placement text not null default '',
  style text not null check (style in ('realism', 'fineline', 'lettering', 'coverup')),
  media_type text not null check (media_type in ('image', 'video')),
  media_url text not null,
  storage_path text not null,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.designs enable row level security;

-- Anyone can see the designs; only a logged-in admin (listed in public.admins) can add, edit or delete them.
drop policy if exists "designs are public" on public.designs;
create policy "designs are public" on public.designs for select using (true);
drop policy if exists "admin can insert" on public.designs;
create policy "admin can insert" on public.designs for insert to authenticated with check (public.is_admin());
drop policy if exists "admin can update" on public.designs;
create policy "admin can update" on public.designs for update to authenticated using (public.is_admin());
drop policy if exists "admin can delete" on public.designs;
create policy "admin can delete" on public.designs for delete to authenticated using (public.is_admin());

-- 2. The storage folder for the photos and videos (public to view, 50 MB per file).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('designs', 'designs', true, 52428800, array['image/jpeg','image/png','image/webp','image/gif','image/heic','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "design files are public" on storage.objects;
create policy "design files are public" on storage.objects for select using (bucket_id = 'designs');
drop policy if exists "admin can upload design files" on storage.objects;
create policy "admin can upload design files" on storage.objects for insert to authenticated with check (bucket_id = 'designs' and public.is_admin());
drop policy if exists "admin can change design files" on storage.objects;
create policy "admin can change design files" on storage.objects for update to authenticated using (bucket_id = 'designs' and public.is_admin());
drop policy if exists "admin can delete design files" on storage.objects;
create policy "admin can delete design files" on storage.objects for delete to authenticated using (bucket_id = 'designs' and public.is_admin());
