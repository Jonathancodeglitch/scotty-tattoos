"use client";

import { useCallback, useEffect, useState } from "react";
import { addMember, listTeam, removeMember, updateMember, TEAM_SETUP_MISSING, type Member, type Role } from "@/lib/supabase";

// Same as supabase/team.sql, shown here so it can be copied straight into Supabase.
const TEAM_SQL = `-- Scotty Tattoos: team setup (run once, after setup.sql).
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
  using (public.is_owner()) with check (public.is_owner());`;

const P = {
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a1 1 0 0 1 1-1h10" /></>,
  check: <path d="M5 12l5 5L20 7" />,
};
const Ico = ({ n }: { n: keyof typeof P }) => (
  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
);

const ROLES: { key: Role; name: string; info: string }[] = [
  { key: "editor", name: "Editor", info: "Can add, edit and remove tattoos." },
  { key: "owner", name: "Owner", info: "Everything, including site settings and the team." },
];

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "");

export default function TeamPage({ me, ready, onExpired }: { me: string; ready: boolean; onExpired: () => void }) {
  const [team, setTeam] = useState<Member[] | null>(null);
  const [missing, setMissing] = useState(!ready);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("editor");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const [confirm, setConfirm] = useState("");
  const [justAdded, setJustAdded] = useState("");

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(""), 2600); };
  const fail = useCallback((x: unknown) => {
    const m = (x as Error).message;
    if (m === TEAM_SETUP_MISSING) setMissing(true);
    else if (/expired/i.test(m)) onExpired();
    else setErr(m);
  }, [onExpired]);

  const load = useCallback(() => listTeam().then(setTeam).catch(fail), [fail]);
  useEffect(() => { if (ready) load(); }, [ready, load]);

  const loginLink = typeof window !== "undefined" ? `${window.location.origin}/admin/` : "/admin/";
  const copy = (text: string, msg = "Copied") => { navigator.clipboard?.writeText(text); flash(msg); };
  const meLower = me.toLowerCase();

  if (missing) {
    return (
      <div className="ad-set-wrap">
        <header className="ad-head"><div><p className="ad-kicker">Who can use the admin</p><h1>Team</h1></div></header>
        <div className="ad-set-card">
          <header><h2>One quick step first</h2><p>The team needs a small update in Supabase. Open SQL Editor, click New query, paste this, press Run, then refresh this page. Everyone who can log in today becomes an Owner.</p></header>
          <div className="ad-set-body">
            <pre className="ad-code">{TEAM_SQL}</pre>
            <button type="button" className="ad-btn ghost" onClick={() => copy(TEAM_SQL)}><Ico n="copy" />Copy SQL</button>
          </div>
        </div>
        {toast && <div className="ad-toast" role="status">{toast}</div>}
      </div>
    );
  }

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const addr = email.trim().toLowerCase();
    if (!addr) return;
    setBusy(true); setErr("");
    try {
      await addMember(addr, role);
      setEmail(""); setRole("editor"); setJustAdded(addr);
      await load();
      flash("Added to the team");
    } catch (x) { fail(x); } finally { setBusy(false); }
  };

  const change = async (m: Member, r: Role) => {
    setErr("");
    setTeam((t) => t?.map((x) => (x.email === m.email ? { ...x, role: r } : x)) ?? null);
    try { await updateMember(m.email, r); flash(`${m.email} is now ${r === "owner" ? "an Owner" : "an Editor"}`); }
    catch (x) { fail(x); load(); }
  };

  const remove = async (m: Member) => {
    setErr(""); setConfirm("");
    try { await removeMember(m.email); setTeam((t) => t?.filter((x) => x.email !== m.email) ?? null); flash("Removed from the team"); }
    catch (x) { fail(x); }
  };

  const invite = (addr: string) =>
    `Hi! I've added you to the Scotty Tattoos admin. Open ${loginLink} , tap "Create your password" and use this email: ${addr}`;

  return (
    <div className="ad-set-wrap">
      <header className="ad-head"><div><p className="ad-kicker">Who can use the admin</p><h1>Team</h1></div></header>

      <section className="ad-set-card">
        <header><h2>Add someone</h2><p>Add their email, then send them the login link. They create their own password the first time they open it.</p></header>
        <form className="ad-set-body ad-team-add" onSubmit={add}>
          <label className="ad-field">
            <span>Email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="off" />
          </label>
          <fieldset className="ad-field">
            <legend>Role</legend>
            <div className="ad-roles">
              {ROLES.map((r) => (
                <label key={r.key} className={`ad-role${role === r.key ? " on" : ""}`}>
                  <input type="radio" name="role" value={r.key} checked={role === r.key} onChange={() => setRole(r.key)} />
                  <b>{r.name}</b><small>{r.info}</small>
                </label>
              ))}
            </div>
          </fieldset>
          <button className="ad-btn primary" disabled={busy}>{busy ? <span className="ad-spin sm" /> : <Ico n="plus" />}{busy ? "Adding…" : "Add to team"}</button>
        </form>
        {justAdded && (
          <div className="ad-invite" role="status">
            <p><Ico n="check" /> <b>{justAdded}</b> can now create a password. Send them this:</p>
            <pre>{invite(justAdded)}</pre>
            <div className="ad-invite-actions">
              <button type="button" className="ad-btn ghost" onClick={() => copy(invite(justAdded), "Message copied")}><Ico n="copy" />Copy message</button>
              <button type="button" className="ad-link" onClick={() => setJustAdded("")}>Done</button>
            </div>
          </div>
        )}
      </section>

      {err && <p className="ad-err" role="alert">{err} <button type="button" className="ad-link" onClick={() => setErr("")}>Dismiss</button></p>}

      <section className="ad-set-card">
        <header><h2>People {team && <span className="ad-count">{team.length}</span>}</h2><p>Editors can manage tattoos only. Owners can also change site settings and the team.</p></header>
        <div className="ad-set-body">
          {!team ? (
            <div className="ad-center ad-pad"><span className="ad-spin" aria-label="Loading" /></div>
          ) : (
            <ul className="ad-team">
              {team.map((m) => {
                const self = m.email.toLowerCase() === meLower;
                return (
                  <li key={m.email} className="ad-member">
                    <span className="ad-avatar" aria-hidden="true">{m.email.slice(0, 1).toUpperCase()}</span>
                    <div className="ad-member-txt">
                      <b title={m.email}>{m.email}{self && <span className="ad-you">You</span>}</b>
                      <small>
                        {m.joined
                          ? <><span className="dot ok" />{m.last_sign_in_at ? `Last in ${day(m.last_sign_in_at)}` : "Password created"}</>
                          : <><span className="dot wait" />Waiting to create a password <button type="button" className="ad-link" onClick={() => copy(invite(m.email), "Message copied")}>Copy invite</button></>}
                      </small>
                    </div>
                    {self ? (
                      <span className="ad-role-tag">{m.role === "owner" ? "Owner" : "Editor"}</span>
                    ) : (
                      <select className="ad-role-select" value={m.role} onChange={(e) => change(m, e.target.value as Role)} aria-label={`Role for ${m.email}`}>
                        {ROLES.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
                      </select>
                    )}
                    {!self && (confirm === m.email ? (
                      <span className="ad-member-confirm">
                        <button type="button" className="ad-btn danger sm" onClick={() => remove(m)}>Remove</button>
                        <button type="button" className="ad-link" onClick={() => setConfirm("")}>Cancel</button>
                      </span>
                    ) : (
                      <button type="button" className="ad-icon-btn" onClick={() => setConfirm(m.email)} aria-label={`Remove ${m.email}`} title="Remove"><Ico n="trash" /></button>
                    ))}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
      {toast && <div className="ad-toast" role="status">{toast}</div>}
    </div>
  );
}
