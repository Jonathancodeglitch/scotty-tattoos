-- Scotty Tattoos: team setup (run once, after setup.sql).
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- Everyone already in the admins list becomes an Owner. People added later from /admin > Team
-- create their own password the first time they open /admin.

-- Roles: an Owner can do everything, including the team and site settings. An Editor can only manage tattoos.
alter table public.admins add column if not exists role text not null default 'owner';
alter table public.admins add column if not exists added_at timestamptz not null default now();
alter table public.admins alter column role set default 'editor';
alter table public.admins drop constraint if exists admins_role_check;
alter table public.admins add constraint admins_role_check check (role in ('owner', 'editor'));
update public.admins set email = lower(trim(email));

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.admins where lower(email) = lower(auth.jwt() ->> 'email');
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'owner', false);
$$;

-- Lets the "Create your password" screen check that an email was added before making a login for it.
create or replace function public.is_invited(check_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(trim(check_email)));
$$;

-- The Team page list, with whether each person has created their password yet.
drop function if exists public.team_members();
create function public.team_members()
returns table (email text, role text, added_at timestamptz, joined boolean, last_sign_in_at timestamptz)
language sql stable security definer set search_path = public, auth as $$
  select a.email, a.role, a.added_at, u.id is not null, u.last_sign_in_at
  from public.admins a
  left join auth.users u on lower(u.email) = lower(a.email)
  where public.is_admin()
  order by (a.role = 'owner') desc, a.added_at;
$$;

-- Team members can see the team; only an Owner can add, change or remove people, and never themselves.
drop policy if exists "team can see team" on public.admins;
create policy "team can see team" on public.admins for select to authenticated using (public.is_admin());
drop policy if exists "owner adds people" on public.admins;
create policy "owner adds people" on public.admins for insert to authenticated with check (public.is_owner());
drop policy if exists "owner changes roles" on public.admins;
create policy "owner changes roles" on public.admins for update to authenticated
  using (public.is_owner() and lower(email) <> lower(auth.jwt() ->> 'email')) with check (public.is_owner());
drop policy if exists "owner removes people" on public.admins;
create policy "owner removes people" on public.admins for delete to authenticated
  using (public.is_owner() and lower(email) <> lower(auth.jwt() ->> 'email'));

grant select, insert, update, delete on public.admins to authenticated;
grant execute on function public.my_role() to authenticated;
grant execute on function public.is_owner() to authenticated;
grant execute on function public.team_members() to authenticated;
grant execute on function public.is_invited(text) to anon, authenticated;

-- Only an Owner can change the site settings (Editors manage tattoos only).
drop policy if exists "admin can write settings" on public.site_settings;
drop policy if exists "owner can write settings" on public.site_settings;
create policy "owner can write settings" on public.site_settings for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
