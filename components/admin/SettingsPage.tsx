"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_SETTINGS, waLink, withDefaults, type SiteSettings } from "@/lib/siteSettings";
import { compressImage, getSettings, publicUrl, saveSettings, uploadFile } from "@/lib/supabase";
import { useSetSettings } from "@/lib/useSettings";

const SETUP_SQL = `create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
drop policy if exists "settings are public" on public.site_settings;
create policy "settings are public" on public.site_settings for select using (true);
drop policy if exists "admin can write settings" on public.site_settings;
create policy "admin can write settings" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;`;

const P = {
  up: <path d="M18 15l-6-6-6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  plus: <path d="M12 5v14M5 12h14" />,
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />,
  check: <path d="M5 12l5 5L20 7" />,
  link: <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />,
};
const Ico = ({ n }: { n: keyof typeof P }) => (
  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
);

const SECTIONS = [
  ["contact", "Contact & booking"], ["socials", "Socials"], ["pricing", "Pricing"], ["topbar", "Top bar"],
  ["about", "About me"], ["faq", "FAQ"], ["aftercare", "Aftercare"], ["reviews", "Reviews"],
] as const;

function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function RowTools({ i, n, onMove, onRemove }: { i: number; n: number; onMove: (d: -1 | 1) => void; onRemove: () => void }) {
  return (
    <div className="ad-row-tools">
      <button type="button" onClick={() => onMove(-1)} disabled={i === 0} aria-label="Move up" title="Move up"><Ico n="up" /></button>
      <button type="button" onClick={() => onMove(1)} disabled={i === n - 1} aria-label="Move down" title="Move down"><Ico n="down" /></button>
      <button type="button" className="danger" onClick={onRemove} aria-label="Remove" title="Remove"><Ico n="trash" /></button>
    </div>
  );
}

/** Editable list of short texts. */
function TextList({ items, onChange, placeholder, addLabel, multiline }: {
  items: string[]; onChange: (v: string[]) => void; placeholder: string; addLabel: string; multiline?: boolean;
}) {
  return (
    <div className="ad-list-edit">
      {items.map((t, i) => (
        <div className="ad-list-row" key={i}>
          <span className="ad-list-n">{i + 1}</span>
          {multiline
            ? <textarea rows={3} value={t} placeholder={placeholder} onChange={(e) => onChange(items.map((x, k) => (k === i ? e.target.value : x)))} />
            : <input value={t} placeholder={placeholder} onChange={(e) => onChange(items.map((x, k) => (k === i ? e.target.value : x)))} />}
          <RowTools i={i} n={items.length} onMove={(d) => onChange(move(items, i, d))} onRemove={() => onChange(items.filter((_, k) => k !== i))} />
        </div>
      ))}
      <button type="button" className="ad-add" onClick={() => onChange([...items, ""])}><Ico n="plus" />{addLabel}</button>
    </div>
  );
}

function Card({ id, title, hint, children }: { id: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="ad-set-card" id={`set-${id}`}>
      <header><h2>{title}</h2>{hint && <p>{hint}</p>}</header>
      <div className="ad-set-body">{children}</div>
    </section>
  );
}

function F({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="ad-field">
      <span>{label}</span>
      {children}
      {hint && <small className="ad-hint-s">{hint}</small>}
    </label>
  );
}

export default function SettingsPage({ onExpired }: { onExpired: () => void }) {
  const [saved, setSaved] = useState<SiteSettings | null>(null);
  const [draft, setDraft] = useState<SiteSettings | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const setLive = useSetSettings();

  useEffect(() => {
    getSettings()
      .then((v) => { const s = withDefaults(v); setSaved(s); setDraft(s); setState("ready"); })
      .catch((x) => {
        if ((x as Error).message === "SETTINGS_TABLE_MISSING") setState("missing");
        else { setErr((x as Error).message); setState("error"); }
      });
  }, []);

  const dirty = !!draft && !!saved && JSON.stringify(draft) !== JSON.stringify(saved);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(""), 2600); };
  const fail = (x: unknown) => { const m = (x as Error).message; if (/expired/i.test(m)) onExpired(); else setErr(m); };

  if (state === "loading" || (!draft && state === "ready")) return <div className="ad-center ad-pad"><span className="ad-spin" aria-label="Loading" /></div>;
  if (state === "missing") {
    return (
      <div className="ad-set-wrap">
        <header className="ad-head"><div><p className="ad-kicker">Whole website</p><h1>Site settings</h1></div></header>
        <div className="ad-set-card">
          <header><h2>One quick step first</h2><p>Settings need a small table in Supabase. In Supabase, open SQL Editor, click New query, paste this, press Run, then refresh this page.</p></header>
          <div className="ad-set-body">
            <pre className="ad-code">{SETUP_SQL}</pre>
            <button type="button" className="ad-btn ghost" onClick={() => { navigator.clipboard?.writeText(SETUP_SQL); flash("Copied"); }}>Copy SQL</button>
          </div>
        </div>
        {toast && <div className="ad-toast" role="status">{toast}</div>}
      </div>
    );
  }
  if (state === "error" || !draft) return <p className="ad-err" role="alert">{err || "Could not load the settings."}</p>;

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setDraft({ ...draft, [k]: v });

  const save = async () => {
    setSaving(true); setErr("");
    try {
      const clean: SiteSettings = {
        ...draft,
        topbar: { ...draft.topbar, notes: draft.topbar.notes.map((s) => s.trim()).filter(Boolean) },
        about: { ...draft.about, paragraphs: draft.about.paragraphs.map((s) => s.trim()).filter(Boolean), highlights: draft.about.highlights.map((s) => s.trim()).filter(Boolean) },
        faqs: draft.faqs.filter((f) => f.q.trim() && f.a.trim()),
        aftercare: draft.aftercare.map((s) => s.trim()).filter(Boolean),
        reviews: { ...draft.reviews, items: draft.reviews.items.filter((r) => r.quote.trim() && r.name.trim()) },
      };
      await saveSettings(clean);
      setSaved(clean); setDraft(clean); setLive(clean);
      try { localStorage.setItem("scotty-settings", JSON.stringify(clean)); } catch {}
      flash("Saved. The website is updated.");
    } catch (x) { fail(x); } finally { setSaving(false); }
  };

  const pickPhoto = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErr("Please choose a photo."); return; }
    setPhotoBusy(true); setErr("");
    try {
      const body = await compressImage(f, 1400);
      const path = `site/about-${Date.now()}.jpg`;
      await uploadFile(path, body);
      set("about", { ...draft.about, photo: publicUrl(path) });
    } catch (x) { fail(x); } finally { setPhotoBusy(false); if (photoInput.current) photoInput.current.value = ""; }
  };

  const d = draft;
  const num = (v: string) => Number(v.replace(/[^\d]/g, "")) || 0;

  return (
    <div className="ad-set-wrap">
      <header className="ad-head">
        <div><p className="ad-kicker">Whole website</p><h1>Site settings</h1></div>
        <div className="ad-save-top">
          <span className={`ad-dirty${dirty ? " on" : ""}`}>{dirty ? "Unsaved changes" : <><Ico n="check" />All saved</>}</span>
          <button type="button" className="ad-btn primary" disabled={!dirty || saving} onClick={save}>{saving && <span className="ad-spin sm" />}{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </header>

      <nav className="ad-set-nav" aria-label="Settings sections">
        {SECTIONS.map(([id, label]) => <a key={id} href={`#set-${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`set-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>{label}</a>)}
      </nav>

      {err && <p className="ad-err" role="alert">{err} <button type="button" className="ad-link" onClick={() => setErr("")}>Dismiss</button></p>}

      <Card id="contact" title="Contact & booking" hint="Every “Book a session” button opens WhatsApp with this number and message.">
        <div className="ad-2col">
          <F label="WhatsApp number" hint="Country code and number, digits only. e.g. 2347058104151">
            <input inputMode="numeric" value={d.whatsapp.number} onChange={(e) => set("whatsapp", { ...d.whatsapp, number: e.target.value.replace(/[^\d]/g, "") })} />
          </F>
          <F label="Number as shown on the site" hint="e.g. +234 705 810 4151">
            <input value={d.whatsapp.display} onChange={(e) => set("whatsapp", { ...d.whatsapp, display: e.target.value })} />
          </F>
        </div>
        <F label="Message that’s pre-filled in the chat">
          <textarea rows={2} value={d.whatsapp.message} onChange={(e) => set("whatsapp", { ...d.whatsapp, message: e.target.value })} />
        </F>
        <a className="ad-test" href={waLink(d)} target="_blank" rel="noopener noreferrer"><Ico n="link" />Test the WhatsApp link</a>
      </Card>

      <Card id="socials" title="Socials" hint="Shown in the top bar, the booking section and the footer.">
        {(["instagram", "tiktok", "facebook"] as const).map((k) => (
          <div className="ad-2col" key={k}>
            <F label={`${k === "tiktok" ? "TikTok" : k[0].toUpperCase() + k.slice(1)} name`}>
              <input value={d.socials[k].handle} onChange={(e) => set("socials", { ...d.socials, [k]: { ...d.socials[k], handle: e.target.value } })} />
            </F>
            <F label="Link">
              <input type="url" value={d.socials[k].url} onChange={(e) => set("socials", { ...d.socials, [k]: { ...d.socials[k], url: e.target.value } })} />
            </F>
          </div>
        ))}
      </Card>

      <Card id="pricing" title="Pricing" hint="Used in the pricing box, the booking section, the process steps and the footer.">
        <div className="ad-2col">
          <F label="Minimum price (₦)">
            <span className="ad-affix"><i>₦</i><input inputMode="numeric" value={d.pricing.minPrice ? d.pricing.minPrice.toLocaleString("en-NG") : ""} onChange={(e) => set("pricing", { ...d.pricing, minPrice: num(e.target.value) })} /></span>
          </F>
          <F label="Deposit (%)">
            <span className="ad-affix right"><input inputMode="numeric" value={d.pricing.deposit || ""} onChange={(e) => set("pricing", { ...d.pricing, deposit: Math.min(100, num(e.target.value)) })} /><i>%</i></span>
          </F>
        </div>
      </Card>

      <Card id="topbar" title="Top bar" hint="The thin black bar at the very top of the site (on phones it shows in the menu).">
        <F label="Location"><input value={d.topbar.location} onChange={(e) => set("topbar", { ...d.topbar, location: e.target.value })} /></F>
        <div className="ad-field"><span>Notes</span>
          <TextList items={d.topbar.notes} onChange={(v) => set("topbar", { ...d.topbar, notes: v })} placeholder="e.g. Strictly by appointment" addLabel="Add note" />
        </div>
        <F label="Announcement (optional)" hint="Shows as a red strip above the whole site, e.g. “Books closed until March” or “Guest spot in Lagos, 12–14 Jan”. Leave empty to hide.">
          <input value={d.topbar.notice} onChange={(e) => set("topbar", { ...d.topbar, notice: e.target.value })} />
        </F>
        {d.topbar.notice.trim() && <div className="ad-preview-notice">{d.topbar.notice}</div>}
      </Card>

      <Card id="about" title="About me" hint="The photo and text in the “Hey, I’m Scotty” section.">
        <div className="ad-photo">
          <div className="ad-photo-box">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {d.about.photo ? <img src={d.about.photo} alt="About photo" /> : <span>No photo yet</span>}
            {photoBusy && <span className="ad-photo-busy"><span className="ad-spin" /></span>}
          </div>
          <div className="ad-photo-actions">
            <button type="button" className="ad-btn ghost" onClick={() => photoInput.current?.click()} disabled={photoBusy}><Ico n="upload" />{d.about.photo ? "Replace photo" : "Upload photo"}</button>
            {d.about.photo && <button type="button" className="ad-link" onClick={() => set("about", { ...d.about, photo: "" })}>Remove photo</button>}
            <small className="ad-hint-s">A portrait photo works best (4:5).</small>
            <input ref={photoInput} type="file" accept="image/*" hidden onChange={(e) => pickPhoto(e.target.files?.[0])} />
          </div>
        </div>
        <div className="ad-field"><span>Paragraphs</span>
          <TextList multiline items={d.about.paragraphs} onChange={(v) => set("about", { ...d.about, paragraphs: v })} placeholder="Write a paragraph…" addLabel="Add paragraph" />
        </div>
        <F label="Quote"><textarea rows={2} value={d.about.quote} onChange={(e) => set("about", { ...d.about, quote: e.target.value })} /></F>
        <div className="ad-field"><span>Highlights</span>
          <TextList items={d.about.highlights} onChange={(v) => set("about", { ...d.about, highlights: v })} placeholder="e.g. Licensed & fully insured" addLabel="Add highlight" />
        </div>
      </Card>

      <Card id="faq" title="FAQ" hint="The first question shows open on the site.">
        <div className="ad-list-edit">
          {d.faqs.map((f, i) => (
            <div className="ad-obj" key={i}>
              <div className="ad-obj-head"><span className="ad-list-n">{i + 1}</span>
                <RowTools i={i} n={d.faqs.length} onMove={(dir) => set("faqs", move(d.faqs, i, dir))} onRemove={() => set("faqs", d.faqs.filter((_, k) => k !== i))} />
              </div>
              <input value={f.q} placeholder="Question" aria-label="Question" onChange={(e) => set("faqs", d.faqs.map((x, k) => (k === i ? { ...x, q: e.target.value } : x)))} />
              <textarea rows={3} value={f.a} placeholder="Answer" aria-label="Answer" onChange={(e) => set("faqs", d.faqs.map((x, k) => (k === i ? { ...x, a: e.target.value } : x)))} />
            </div>
          ))}
          <button type="button" className="ad-add" onClick={() => set("faqs", [...d.faqs, { q: "", a: "" }])}><Ico n="plus" />Add question</button>
        </div>
      </Card>

      <Card id="aftercare" title="Aftercare" hint="The numbered aftercare steps in the FAQ section.">
        <TextList items={d.aftercare} onChange={(v) => set("aftercare", v)} placeholder="e.g. Keep the wrap on for 2–4 hours." addLabel="Add step" />
      </Card>

      <Card id="reviews" title="Reviews" hint="Real client reviews. The section stays hidden until you switch it on.">
        <label className="ad-switch">
          <input type="checkbox" checked={d.reviews.show} onChange={(e) => set("reviews", { ...d.reviews, show: e.target.checked })} />
          <span className="ad-switch-ui" aria-hidden="true" />
          <span>{d.reviews.show ? "Reviews are shown on the website" : "Reviews are hidden"}</span>
        </label>
        {JSON.stringify(d.reviews.items) === JSON.stringify(DEFAULT_SETTINGS.reviews.items) && (
          <p className="ad-warn">These are sample reviews, not real clients. Replace them before switching the section on.</p>
        )}
        <div className="ad-list-edit">
          {d.reviews.items.map((r, i) => (
            <div className="ad-obj" key={i}>
              <div className="ad-obj-head"><span className="ad-list-n">{i + 1}</span>
                <RowTools i={i} n={d.reviews.items.length} onMove={(dir) => set("reviews", { ...d.reviews, items: move(d.reviews.items, i, dir) })} onRemove={() => set("reviews", { ...d.reviews, items: d.reviews.items.filter((_, k) => k !== i) })} />
              </div>
              <textarea rows={3} value={r.quote} placeholder="What the client said" aria-label="Review" onChange={(e) => set("reviews", { ...d.reviews, items: d.reviews.items.map((x, k) => (k === i ? { ...x, quote: e.target.value } : x)) })} />
              <div className="ad-2col tight">
                <input value={r.name} placeholder="Client name, e.g. Ada O." aria-label="Client name" onChange={(e) => set("reviews", { ...d.reviews, items: d.reviews.items.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} />
                <input value={r.detail} placeholder="Tattoo, e.g. Forearm · Fine line" aria-label="Tattoo" onChange={(e) => set("reviews", { ...d.reviews, items: d.reviews.items.map((x, k) => (k === i ? { ...x, detail: e.target.value } : x)) })} />
              </div>
            </div>
          ))}
          <button type="button" className="ad-add" onClick={() => set("reviews", { ...d.reviews, items: [...d.reviews.items, { quote: "", name: "", detail: "" }] })}><Ico n="plus" />Add review</button>
        </div>
      </Card>

      <div className={`ad-savebar${dirty ? " on" : ""}`} aria-hidden={!dirty}>
        <span>You have unsaved changes</span>
        <div>
          <button type="button" className="ad-btn ghost" onClick={() => setDraft(saved)} disabled={saving} tabIndex={dirty ? 0 : -1}>Discard</button>
          <button type="button" className="ad-btn primary" onClick={save} disabled={saving} tabIndex={dirty ? 0 : -1}>{saving && <span className="ad-spin sm" />}{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </div>
      {toast && <div className="ad-toast" role="status">{toast}</div>}
    </div>
  );
}
