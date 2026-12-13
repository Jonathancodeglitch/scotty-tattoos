"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { STYLES, type StyleKey } from "@/lib/content";
import {
  MAX_VIDEO_MB, TEAM_SETUP_MISSING, compressImage, deleteDesignRow, deleteFile, getSession, insertDesign, isConfigured, isInvited,
  listDesigns, myRole, publicUrl, requestPasswordReset, sessionFromUrl, setPassword, signIn, signOut, signUp, updateDesign, uploadFile,
  type Design, type Role,
} from "@/lib/supabase";
import SettingsPage from "./SettingsPage";
import TeamPage from "./TeamPage";

const styleName = (k: string) => STYLES.find((s) => s.key === k)?.name ?? k;
const styleTag = (k: string) => STYLES.find((s) => s.key === k)?.tag ?? k;

/* ---------------- icons ---------------- */
const I = {
  grid: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9s-1.3 6.2-3.8 9c-2.5-2.8-3.8-5.8-3.8-9S9.5 5.8 12 3z" /></>,
  out: <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="M21 16l-5-5L5 20" /></>,
  video: <><rect x="3" y="5" width="13" height="14" rx="2" /><path d="M16 10l5-3v10l-5-3z" /></>,
  layers: <path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  left: <path d="M15 18l-6-6 6-6" />,
  right: <path d="M9 18l6-6-6-6" />,
  edit: <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  sliders: <><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.4 3.5 5.2" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  lock: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.2" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
};
const Icon = ({ n }: { n: keyof typeof I }) => (
  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[n]}</svg>
);

/* ---------------- app shell ---------------- */
type Who = { email: string; role: Role | null; teamReady: boolean };

export default function AdminApp() {
  const [ready, setReady] = useState(false);
  const [who, setWho] = useState<Who | null>(null);
  const [mode, setMode] = useState<AuthMode>("login");
  const [notice, setNotice] = useState("");

  /** Works out the signed-in person's role. Before team.sql is run, everyone signed in is treated as an owner. */
  const enter = useCallback(async (email: string) => {
    try { setWho({ email, role: await myRole(), teamReady: true }); }
    catch (x) {
      if ((x as Error).message === TEAM_SETUP_MISSING) setWho({ email, role: "owner", teamReady: false });
      else { signOut(); setWho(null); setNotice((x as Error).message); }
    }
  }, []);

  useEffect(() => {
    if (!isConfigured) { setReady(true); return; }
    (async () => {
      const link = await sessionFromUrl().catch(() => null);
      if (link && "error" in link) setNotice(link.error);
      if (link && "type" in link && link.type === "recovery") { setMode("reset"); setReady(true); return; }
      const s = await getSession();
      if (s) await enter(s.email);
      setReady(true);
    })();
  }, [enter]);

  const out = () => { signOut(); setWho(null); setMode("login"); };

  if (!ready) return <div className="ad ad-center"><span className="ad-spin" aria-label="Loading" /></div>;
  if (!isConfigured) return <AuthShell><NotConfigured /></AuthShell>;
  if (mode === "reset") return <AuthShell><NewPassword onDone={async () => { const s = await getSession(); setMode("login"); if (s) await enter(s.email); }} /></AuthShell>;
  if (!who) return <AuthShell><Auth mode={mode} setMode={(m) => { setMode(m); setNotice(""); }} notice={notice} onIn={enter} /></AuthShell>;
  if (!who.role) return <AuthShell><NotOnTeam email={who.email} onOut={out} /></AuthShell>;
  return <Dashboard email={who.email} role={who.role} teamReady={who.teamReady} onOut={out} />;
}

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="ad ad-auth">
      <aside className="ad-auth-art" aria-hidden="true">
        <video src="/hero/scotty-reel.mp4" poster="/hero/scotty-reel-poster.jpg" muted autoPlay loop playsInline />
        <div className="ad-auth-shade" />
        <div className="ad-auth-copy">
          <span className="bl">Scotty</span>
          <p>Studio admin</p>
        </div>
      </aside>
      <main className="ad-auth-main">
        <a className="ad-auth-brand" href="/"><span className="bl">Scotty</span></a>
        {children}
        <a className="ad-auth-back" href="/">&larr; Back to the website</a>
      </main>
    </div>
  );
}

function NotConfigured() {
  return (
    <div className="ad-auth-box">
      <h1>Almost there</h1>
      <p className="ad-sub">The admin needs a free Supabase project to store your photos and videos. Follow the steps in <b>ADMIN-SETUP.md</b> in the project folder, then restart <code>npm run dev</code>.</p>
    </div>
  );
}

function PasswordInput({ value, onChange, autoComplete, placeholder }: { value: string; onChange: (v: string) => void; autoComplete: string; placeholder: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="ad-pw">
      <input type={show ? "text" : "password"} autoComplete={autoComplete} required minLength={autoComplete === "new-password" ? 8 : undefined} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <button type="button" className="ad-eye" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} title={show ? "Hide password" : "Show password"}>
        <Icon n={show ? "eyeOff" : "eye"} />
      </button>
    </span>
  );
}

/** How strong a new password is, from 0 to 3, with a short label. */
function strength(pw: string): [number, string] {
  if (pw.length < 8) return [0, pw ? "Too short" : ""];
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
  if (pw.length >= 12 && kinds >= 3) return [3, "Strong"];
  if (kinds >= 2) return [2, "Good"];
  return [1, "Weak"];
}

function NewPasswordFields({ pw, setPw, pw2, setPw2 }: { pw: string; setPw: (v: string) => void; pw2: string; setPw2: (v: string) => void }) {
  const [lvl, label] = strength(pw);
  return (
    <>
      <label className="ad-field">
        <span>Password <em>at least 8 characters</em></span>
        <PasswordInput value={pw} onChange={setPw} autoComplete="new-password" placeholder="Create a password" />
        {pw && <span className={`ad-meter l${lvl}`} aria-live="polite"><i /><i /><i /><b>{label}</b></span>}
      </label>
      <label className="ad-field">
        <span>Confirm password</span>
        <PasswordInput value={pw2} onChange={setPw2} autoComplete="new-password" placeholder="Type it again" />
      </label>
    </>
  );
}

type AuthMode = "login" | "create" | "forgot" | "reset";

const friendly = (m: string) =>
  /invalid login credentials/i.test(m) ? "Wrong email or password."
  : /email not confirmed/i.test(m) ? "Please confirm your email first. Check your inbox for the link."
  : /already registered|already been registered/i.test(m) ? "This email already has a password. Log in instead, or use Forgot password."
  : /rate limit/i.test(m) ? "Too many attempts. Please wait a few minutes and try again."
  : /signups not allowed/i.test(m) ? "New passwords are switched off in Supabase. Turn on \"Allow new users to sign up\" (see ADMIN-SETUP.md)."
  : m;

function Auth({ mode, setMode, notice, onIn }: { mode: AuthMode; setMode: (m: AuthMode) => void; notice: string; onIn: (email: string) => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState<"" | "confirm" | "reset">("");

  const go = (m: AuthMode) => { setErr(""); setSent(""); setPw(""); setPw2(""); setMode(m); };
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setErr("");
    try { await fn(); } catch (x) { setErr(friendly((x as Error).message)); } finally { setBusy(false); }
  };

  if (sent) {
    return (
      <div className="ad-auth-box">
        <span className="ad-auth-ico"><Icon n="mail" /></span>
        <h1>Check your email</h1>
        <p className="ad-sub">
          {sent === "confirm"
            ? <>We sent a confirmation link to <b>{email}</b>. Open it on this device to finish setting up your login.</>
            : <>If <b>{email}</b> is on the team, a link to reset your password is on its way. Open it on this device.</>}
        </p>
        <button type="button" className="ad-btn ghost block" onClick={() => go("login")}>Back to log in</button>
      </div>
    );
  }

  const emailField = (
    <label className="ad-field">
      <span>Email</span>
      <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
    </label>
  );

  if (mode === "create") {
    return (
      <div className="ad-auth-box">
        <h1>Create your password</h1>
        <p className="ad-sub">For people Scotty has added to the team. Use the email he added.</p>
        <form onSubmit={(e) => {
          e.preventDefault();
          if (pw !== pw2) { setErr("The two passwords don't match."); return; }
          run(async () => {
            const addr = email.trim().toLowerCase();
            const invited = await isInvited(addr).catch((x) => ((x as Error).message === TEAM_SETUP_MISSING ? true : Promise.reject(x)));
            if (!invited) throw new Error("This email isn't on the team yet. Ask Scotty to add it in the admin under Team, then try again.");
            if ((await signUp(addr, pw)) === "confirm") setSent("confirm");
            else await onIn(addr);
          });
        }}>
          {emailField}
          <NewPasswordFields pw={pw} setPw={setPw} pw2={pw2} setPw2={setPw2} />
          {err && <p className="ad-err" role="alert">{err}</p>}
          <button className="ad-btn primary block" disabled={busy}>{busy && <span className="ad-spin sm" />}{busy ? "Creating…" : "Create password and log in"}</button>
        </form>
        <p className="ad-switch">Already have a password? <button type="button" className="ad-link" onClick={() => go("login")}>Log in</button></p>
      </div>
    );
  }

  if (mode === "forgot") {
    return (
      <div className="ad-auth-box">
        <h1>Reset password</h1>
        <p className="ad-sub">Enter your email and we'll send you a link to choose a new password.</p>
        <form onSubmit={(e) => { e.preventDefault(); run(async () => { await requestPasswordReset(email.trim().toLowerCase()); setSent("reset"); }); }}>
          {emailField}
          {err && <p className="ad-err" role="alert">{err}</p>}
          <button className="ad-btn primary block" disabled={busy}>{busy && <span className="ad-spin sm" />}{busy ? "Sending…" : "Send reset link"}</button>
        </form>
        <p className="ad-switch"><button type="button" className="ad-link" onClick={() => go("login")}>&larr; Back to log in</button></p>
      </div>
    );
  }

  return (
    <div className="ad-auth-box">
      <h1>Welcome back</h1>
      <p className="ad-sub">Log in to manage the tattoos in your Designs section.</p>
      {notice && <p className="ad-err" role="alert">{notice}</p>}
      <form onSubmit={(e) => { e.preventDefault(); run(async () => { const s = await signIn(email.trim(), pw); await onIn(s.email); }); }}>
        {emailField}
        <label className="ad-field">
          <span className="ad-field-row">Password <button type="button" className="ad-link quiet" onClick={() => go("forgot")}>Forgot password?</button></span>
          <PasswordInput value={pw} onChange={setPw} autoComplete="current-password" placeholder="Your password" />
        </label>
        {err && <p className="ad-err" role="alert">{err}</p>}
        <button className="ad-btn primary block" disabled={busy}>{busy && <span className="ad-spin sm" />}{busy ? "Logging in…" : "Log in"}</button>
      </form>
      <div className="ad-first">
        <span>New to the team?</span>
        <button type="button" className="ad-btn ghost block" onClick={() => go("create")}>Create your password</button>
      </div>
    </div>
  );
}

function NewPassword({ onDone }: { onDone: () => Promise<void> }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div className="ad-auth-box">
      <h1>Choose a new password</h1>
      <p className="ad-sub">You'll use it to log in from now on.</p>
      <form onSubmit={async (e) => {
        e.preventDefault();
        if (pw !== pw2) { setErr("The two passwords don't match."); return; }
        setBusy(true); setErr("");
        try { await setPassword(pw); await onDone(); } catch (x) { setErr(friendly((x as Error).message)); } finally { setBusy(false); }
      }}>
        <NewPasswordFields pw={pw} setPw={setPw} pw2={pw2} setPw2={setPw2} />
        {err && <p className="ad-err" role="alert">{err}</p>}
        <button className="ad-btn primary block" disabled={busy}>{busy && <span className="ad-spin sm" />}{busy ? "Saving…" : "Save password"}</button>
      </form>
    </div>
  );
}

function NotOnTeam({ email, onOut }: { email: string; onOut: () => void }) {
  return (
    <div className="ad-auth-box">
      <span className="ad-auth-ico"><Icon n="lock" /></span>
      <h1>Not on the team yet</h1>
      <p className="ad-sub">You're logged in as <b>{email}</b>, but this email hasn't been added to the admin. Ask Scotty to add it under Team, then log in again.</p>
      <button type="button" className="ad-btn ghost block" onClick={onOut}>Log out</button>
    </div>
  );
}

/* ---------------- dashboard ---------------- */
type Panel = { mode: "add" } | { mode: "edit"; d: Design } | null;

function Dashboard({ email, role, teamReady, onOut }: { email: string; role: Role; teamReady: boolean; onOut: () => void }) {
  const [items, setItems] = useState<Design[] | null>(null);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const [filter, setFilter] = useState<StyleKey | "all">("all");
  const [q, setQ] = useState("");
  const [panel, setPanel] = useState<Panel>(null);
  const [page, setPage] = useState<"gallery" | "settings" | "team">("gallery");
  const isOwner = role === "owner";
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash;
      setPage(isOwner && h === "#settings" ? "settings" : isOwner && h === "#team" ? "team" : "gallery");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [isOwner]);

  const load = useCallback(() => listDesigns().then(setItems).catch((x) => setErr((x as Error).message)), []);
  useEffect(() => { load(); }, [load]);

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(""), 2600); };
  const handle = (x: unknown) => {
    const m = (x as Error).message;
    if (/expired/i.test(m)) onOut(); else setErr(m);
  };

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (items ?? []).filter((d) => (filter === "all" || d.style === filter) && (!term || `${d.title} ${d.placement}`.toLowerCase().includes(term)));
  }, [items, filter, q]);
  const canReorder = filter === "all" && !q.trim();

  const stats = useMemo(() => {
    const all = items ?? [];
    const last = all.reduce<string | undefined>((m, d) => (d.created_at && (!m || d.created_at > m) ? d.created_at : m), undefined);
    return {
      total: all.length,
      photos: all.filter((d) => d.media_type === "image").length,
      videos: all.filter((d) => d.media_type === "video").length,
      last: last ? new Date(last).toLocaleDateString("en-NG", { day: "numeric", month: "short" }) : "None yet",
    };
  }, [items]);

  const move = async (d: Design, dir: -1 | 1) => {
    if (!items) return;
    const i = items.findIndex((x) => x.id === d.id), j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next.map((x, k) => ({ ...x, sort: k })));
    try { await Promise.all(next.map((x, k) => (x.sort !== k ? updateDesign(x.id, { sort: k }) : null))); }
    catch (x) { handle(x); load(); }
  };

  const remove = async (d: Design) => {
    try {
      await deleteDesignRow(d.id);
      await deleteFile(d.storage_path).catch(() => {});
      setItems((cur) => cur?.filter((x) => x.id !== d.id) ?? null);
      flash("Deleted");
    } catch (x) { handle(x); }
  };

  return (
    <div className="ad ad-app">
      <aside className="ad-side">
        <a className="ad-logo" href="/"><span className="bl">Scotty</span><small>Admin</small></a>
        <nav className="ad-nav" aria-label="Admin">
          <a className={page === "gallery" ? "on" : ""} href="#gallery" aria-current={page === "gallery" ? "page" : undefined}><Icon n="grid" /><span>Gallery</span></a>
          {isOwner && <a className={page === "settings" ? "on" : ""} href="#settings" aria-current={page === "settings" ? "page" : undefined}><Icon n="sliders" /><span>Site settings</span></a>}
          {isOwner && <a className={page === "team" ? "on" : ""} href="#team" aria-current={page === "team" ? "page" : undefined}><Icon n="users" /><span>Team</span></a>}
          <a href="/#designs" target="_blank" rel="noopener noreferrer"><Icon n="globe" /><span>View website</span></a>
        </nav>
        <div className="ad-me">
          <span className="ad-avatar" aria-hidden="true">{email.slice(0, 1).toUpperCase()}</span>
          <span className="ad-me-txt"><span className="ad-me-mail" title={email}>{email}</span><small>{isOwner ? "Owner" : "Editor"}</small></span>
          <button type="button" className="ad-icon-btn" onClick={onOut} aria-label="Log out" title="Log out"><Icon n="out" /></button>
        </div>
      </aside>

      {page === "settings" ? (
        <main className="ad-main"><SettingsPage onExpired={onOut} /></main>
      ) : page === "team" ? (
        <main className="ad-main"><TeamPage me={email} ready={teamReady} onExpired={onOut} /></main>
      ) : (
      <main className="ad-main" id="gallery">
        <header className="ad-head">
          <div>
            <p className="ad-kicker">Designs section</p>
            <h1>Gallery</h1>
          </div>
          <button type="button" className="ad-btn primary" onClick={() => setPanel({ mode: "add" })}><Icon n="plus" />Add tattoo</button>
        </header>

        <section className="ad-stats" aria-label="Overview">
          <Stat icon="layers" label="On the site" value={items ? stats.total : "–"} />
          <Stat icon="image" label="Photos" value={items ? stats.photos : "–"} />
          <Stat icon="video" label="Videos" value={items ? stats.videos : "–"} />
          <Stat icon="clock" label="Last added" value={items ? stats.last : "–"} />
        </section>

        <div className="ad-toolbar">
          <div className="ad-chips" role="group" aria-label="Filter by style">
            <button type="button" className={filter === "all" ? "on" : ""} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All <i>{items?.length ?? 0}</i></button>
            {STYLES.map((s) => (
              <button key={s.key} type="button" className={filter === s.key ? "on" : ""} aria-pressed={filter === s.key} onClick={() => setFilter(s.key)}>
                {s.tag} <i>{items?.filter((d) => d.style === s.key).length ?? 0}</i>
              </button>
            ))}
          </div>
          <label className="ad-search">
            <Icon n="search" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or placement" aria-label="Search" />
          </label>
        </div>

        {err && <p className="ad-err" role="alert">{err} <button type="button" className="ad-link" onClick={() => setErr("")}>Dismiss</button></p>}
        {!canReorder && items && items.length > 1 && <p className="ad-hint">Clear the filter and search to change the order.</p>}

        {!items ? (
          <div className="ad-grid">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="ad-tile skeleton" />)}</div>
        ) : items.length === 0 ? (
          <div className="ad-empty">
            <span className="ad-empty-ico"><Icon n="upload" /></span>
            <h2>Add your first tattoo</h2>
            <p>Until you do, the website shows “New work coming soon”.</p>
            <button type="button" className="ad-btn primary" onClick={() => setPanel({ mode: "add" })}><Icon n="plus" />Add tattoo</button>
          </div>
        ) : shown.length === 0 ? (
          <div className="ad-empty slim"><p>No pieces match.</p></div>
        ) : (
          <ul className="ad-grid">
            {shown.map((d) => {
              const i = items.findIndex((x) => x.id === d.id);
              return (
                <Tile key={d.id} d={d} pos={i + 1} canReorder={canReorder} first={i === 0} last={i === items.length - 1}
                  onLeft={() => move(d, -1)} onRight={() => move(d, 1)} onEdit={() => setPanel({ mode: "edit", d })} onDelete={() => remove(d)} />
              );
            })}
          </ul>
        )}
      </main>
      )}

      {panel && (
        <Drawer
          key={panel.mode === "edit" ? panel.d.id : "add"}
          panel={panel}
          nextSort={items && items.length ? Math.min(...items.map((d) => d.sort)) - 1 : 0}
          onClose={() => setPanel(null)}
          onAdded={(d) => { setItems((cur) => [d, ...(cur ?? [])]); setPanel(null); flash("Added to your website"); }}
          onSaved={(id, p) => { setItems((cur) => cur?.map((x) => (x.id === id ? { ...x, ...p } : x)) ?? null); setPanel(null); flash("Saved"); }}
          onError={handle}
        />
      )}
      {toast && <div className="ad-toast" role="status">{toast}</div>}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: keyof typeof I; label: string; value: string | number }) {
  return (
    <div className="ad-stat">
      <span className="ad-stat-ico"><Icon n={icon} /></span>
      <div><b>{value}</b><span>{label}</span></div>
    </div>
  );
}

function Tile({ d, pos, canReorder, first, last, onLeft, onRight, onEdit, onDelete }: {
  d: Design; pos: number; canReorder: boolean; first: boolean; last: boolean;
  onLeft: () => void; onRight: () => void; onEdit: () => void; onDelete: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!confirm) return;
    const t = window.setTimeout(() => setConfirm(false), 3000);
    return () => window.clearTimeout(t);
  }, [confirm]);

  return (
    <li className="ad-tile">
      <div className="ad-media">
        {d.media_type === "video"
          ? <video src={`${d.media_url}#t=0.1`} muted loop playsInline preload="metadata" onMouseEnter={(e) => e.currentTarget.play().catch(() => {})} onMouseLeave={(e) => e.currentTarget.pause()} />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={d.media_url} alt={d.title} loading="lazy" />}
      </div>
      <div className="ad-tile-top">
        <span className="ad-pill">{styleTag(d.style)}</span>
        <span className="ad-tile-badges">
          {d.media_type === "video" && <span className="ad-pill red"><Icon n="video" />Video</span>}
          <span className="ad-pos" title="Position on the website">#{pos}</span>
        </span>
      </div>
      <div className="ad-tile-foot">
        <div className="ad-tile-text">
          <b>{d.title}</b>
          <span>{d.placement || styleName(d.style)}</span>
        </div>
        <div className="ad-tile-actions">
          {canReorder && (
            <>
              <button type="button" onClick={onLeft} disabled={first} aria-label="Move earlier" title="Move earlier"><Icon n="left" /></button>
              <button type="button" onClick={onRight} disabled={last} aria-label="Move later" title="Move later"><Icon n="right" /></button>
            </>
          )}
          <button type="button" onClick={onEdit} aria-label="Edit" title="Edit"><Icon n="edit" /></button>
          <button type="button" className={confirm ? "danger confirm" : "danger"} onClick={() => (confirm ? onDelete() : setConfirm(true))} aria-label={confirm ? "Tap again to delete" : "Delete"} title="Delete">
            <Icon n="trash" />{confirm && <span>Delete?</span>}
          </button>
        </div>
      </div>
    </li>
  );
}

/* ---------------- add / edit drawer ---------------- */
function Drawer({ panel, nextSort, onClose, onAdded, onSaved, onError }: {
  panel: NonNullable<Panel>; nextSort: number; onClose: () => void;
  onAdded: (d: Design) => void; onSaved: (id: string, p: Partial<Design>) => void; onError: (x: unknown) => void;
}) {
  const editing = panel.mode === "edit" ? panel.d : null;
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [placement, setPlacement] = useState(editing?.placement ?? "");
  const [style, setStyle] = useState<StyleKey>(editing?.style ?? STYLES[0].key);
  const [progress, setProgress] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const busy = progress !== null;

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [busy, onClose]);

  const pick = (f: File | undefined) => {
    setErr("");
    if (!f) return;
    const vid = f.type.startsWith("video/");
    if (!vid && !f.type.startsWith("image/")) { setErr("Please choose a photo or a video."); return; }
    if (vid && f.size > MAX_VIDEO_MB * 1024 * 1024) { setErr(`That video is ${(f.size / 1048576).toFixed(0)} MB. The limit is ${MAX_VIDEO_MB} MB, so please trim it or use a shorter clip.`); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const fail = (x: unknown) => {
    setProgress(null);
    const m = (x as Error).message;
    if (/expired/i.test(m)) onError(x); else setErr(m);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setErr("Give the piece a name."); return; }
    setErr("");
    if (editing) {
      const patch = { title: title.trim(), placement: placement.trim(), style };
      setProgress(1);
      try { await updateDesign(editing.id, patch); onSaved(editing.id, patch); } catch (x) { fail(x); }
      return;
    }
    if (!file) { setErr("Choose a photo or video first."); return; }
    setProgress(0);
    try {
      const vid = file.type.startsWith("video/");
      const body = vid ? file : await compressImage(file);
      const ext = vid ? (file.name.split(".").pop() || "mp4").toLowerCase() : body === file ? (file.name.split(".").pop() || "jpg").toLowerCase() : "jpg";
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "design";
      const path = `${Date.now()}-${slug}.${ext}`;
      await uploadFile(path, body, setProgress);
      const row = await insertDesign({
        title: title.trim(), placement: placement.trim(), style,
        media_type: vid ? "video" : "image", media_url: publicUrl(path), storage_path: path, sort: nextSort,
      });
      onAdded(row);
    } catch (x) { fail(x); }
  };

  const src = editing ? editing.media_url : preview;
  const isVideo = editing ? editing.media_type === "video" : Boolean(file?.type.startsWith("video/"));
  const media = isVideo
    ? <video src={src} muted loop autoPlay playsInline />
    // eslint-disable-next-line @next/next/no-img-element
    : <img src={src} alt="Preview" />;

  return (
    <div className="ad-overlay" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <form className="ad-drawer" onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="ad-drawer-title">
        <header className="ad-drawer-head">
          <h2 id="ad-drawer-title">{editing ? "Edit tattoo" : "Add a tattoo"}</h2>
          <button type="button" className="ad-icon-btn" onClick={onClose} disabled={busy} aria-label="Close"><Icon n="close" /></button>
        </header>

        <div className="ad-drawer-body">
          {editing ? (
            <div className="ad-drop has-file static">{media}</div>
          ) : (
            <div
              className={`ad-drop${drag ? " is-drag" : ""}${file ? " has-file" : ""}`}
              onClick={() => !busy && input.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
              role="button" tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
            >
              {file ? (
                <>{media}{!busy && <span className="ad-drop-change">Tap to change</span>}</>
              ) : (
                <div className="ad-drop-msg">
                  <span className="ad-empty-ico"><Icon n="upload" /></span>
                  <b>Choose a photo or video</b>
                  <span>Tap to browse or drag it here<br />Videos up to {MAX_VIDEO_MB} MB</span>
                </div>
              )}
              <input ref={input} type="file" accept="image/*,video/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
            </div>
          )}

          <label className="ad-field"><span>Name of the piece</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Grandad’s Rose" maxLength={60} /></label>
          <label className="ad-field"><span>Placement <em>optional</em></span><input value={placement} onChange={(e) => setPlacement(e.target.value)} placeholder="e.g. Forearm" maxLength={40} /></label>
          <fieldset className="ad-field">
            <legend>Style</legend>
            <div className="ad-seg">
              {STYLES.map((s) => (
                <button key={s.key} type="button" className={style === s.key ? "on" : ""} aria-pressed={style === s.key} onClick={() => setStyle(s.key)}>{s.name}</button>
              ))}
            </div>
          </fieldset>
          {err && <p className="ad-err" role="alert">{err}</p>}
        </div>

        <footer className="ad-drawer-foot">
          {busy && !editing && <div className="ad-progress" aria-label="Upload progress"><i style={{ width: `${Math.round((progress ?? 0) * 100)}%` }} /></div>}
          <div className="ad-drawer-btns">
            <button type="button" className="ad-btn ghost" onClick={onClose} disabled={busy}>Cancel</button>
            <button className="ad-btn primary" disabled={busy || (!editing && !file)}>
              {busy && <span className="ad-spin sm" />}
              {editing ? (busy ? "Saving…" : "Save changes") : busy ? `Uploading ${Math.round((progress ?? 0) * 100)}%` : "Add to website"}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
