"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { STYLES, type StyleKey } from "@/lib/content";
import { useSettings } from "@/lib/useSettings";
import { useDesigns, type ShowItem } from "@/lib/useDesigns";
import BookButton from "./BookButton";
import Sketch from "./Sketch";

const tagFor = (k: StyleKey) => STYLES.find((s) => s.key === k)?.tag ?? "";
const altFor = (g: ShowItem) => `${g.title} tattoo${g.placement ? ` on the ${g.placement.toLowerCase()}` : ""}`;
const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}`;

/** Bento sizes: a repeating rhythm of wide and tall tiles between regular ones. */
const sizeFor = (i: number) => (i % 10 === 0 ? "w" : i % 10 === 4 ? "t" : i % 10 === 7 ? "w" : "");

type Kind = "all" | "image" | "video";
type View = "grid" | "list";

const Ico = ({ d }: { d: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

/** Muted clip that plays only while on screen and reports its length. */
function TileVideo({ src, label, onDuration }: { src: string; label: string; onDuration?: (s: number) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} src={`${src}#t=0.1`} muted loop playsInline preload="metadata" aria-label={label}
      onLoadedMetadata={(e) => onDuration?.(e.currentTarget.duration)} />
  );
}

function Media({ g, i, onDuration }: { g: ShowItem; i: number; onDuration?: (s: number) => void }) {
  if (g.video) return <TileVideo src={g.video} label={altFor(g)} onDuration={onDuration} />;
  // eslint-disable-next-line @next/next/no-img-element
  if (g.image) return <img src={g.image} alt={altFor(g)} loading="lazy" />;
  return g.sketch ? <span className="gb-sketch"><Sketch kind={g.sketch} id={`gb${i}-${g.sketch}`} /></span> : null;
}

/** The full gallery page: bento grid or list, filter by type and style, search, tap to open full screen. */
export default function GalleryPage() {
  const { items: all, loaded } = useDesigns();
  const SOCIALS = useSettings().socials;
  const [kind, setKind] = useState<Kind>("all");
  const [style, setStyle] = useState<StyleKey | "all">("all");
  const [q, setQ] = useState("");
  const [view, setView] = useState<View>("grid");
  const [open, setOpen] = useState<number | null>(null);
  const [durations, setDurations] = useState<Record<string, number>>({});

  const term = q.trim().toLowerCase();
  const items = all.filter((g) =>
    (kind === "all" || (kind === "video" ? !!g.video : !g.video)) &&
    (style === "all" || g.style === style) &&
    (!term || `${g.title} ${g.placement} ${tagFor(g.style)}`.toLowerCase().includes(term)));
  const n = (k: Kind) => (k === "all" ? all.length : all.filter((g) => (k === "video" ? !!g.video : !g.video)).length);
  const keyOf = (g: ShowItem) => g.id ?? g.title;
  const setDur = (g: ShowItem) => (s: number) => setDurations((d) => (d[keyOf(g)] ? d : { ...d, [keyOf(g)]: s }));

  // Start on a style when linked as /gallery/?style=fineline
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("style");
    if (s && STYLES.some((x) => x.key === s)) setStyle(s as StyleKey);
  }, []);

  return (
    <>
      <section className="gp-hero">
        <div className="wrap">
          <a className="gp-back" href="/#designs">&larr; Back to home</a>
          <div className="eyebrow">The full collection</div>
          <h1>The gallery</h1>
          <p>Every piece here was drawn by hand for one person, then tattooed once. Tap any piece to see it up close.</p>
        </div>
      </section>

      <section className="gp-body">
        <div className="wrap">
          <div className="gb-bar">
            <div className="gb-tabs" role="group" aria-label="Show">
              {(["all", "image", "video"] as Kind[]).map((k) => (
                <button key={k} type="button" className={kind === k ? "on" : ""} aria-pressed={kind === k} onClick={() => setKind(k)}>
                  {k === "all" ? "All" : k === "image" ? "Photos" : "Videos"}
                  <i>{n(k)}</i>
                </button>
              ))}
            </div>
            <div className="gb-tools">
              <label className="gb-search">
                <Ico d={<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>} />
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tattoos…" aria-label="Search tattoos" />
              </label>
              <div className="gb-view" role="group" aria-label="Layout">
                <button type="button" className={view === "grid" ? "on" : ""} aria-pressed={view === "grid"} onClick={() => setView("grid")} aria-label="Grid view" title="Grid view">
                  <Ico d={<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />} />
                </button>
                <button type="button" className={view === "list" ? "on" : ""} aria-pressed={view === "list"} onClick={() => setView("list")} aria-label="List view" title="List view">
                  <Ico d={<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />} />
                </button>
              </div>
            </div>
          </div>

          <div className="gb-styles" role="group" aria-label="Filter by style">
            <button type="button" className={style === "all" ? "on" : ""} aria-pressed={style === "all"} onClick={() => setStyle("all")}>All styles</button>
            {STYLES.map((s) => (
              <button key={s.key} type="button" className={style === s.key ? "on" : ""} aria-pressed={style === s.key} onClick={() => setStyle(s.key)}>{s.name}</button>
            ))}
          </div>

          <p className="gb-group">
            <Ico d={<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>} />
            Latest work <span>{loaded ? `${items.length} ${items.length === 1 ? "piece" : "pieces"}` : ""}</span>
          </p>

          {!loaded ? (
            <div className="gb-grid">{Array.from({ length: 7 }).map((_, i) => <div key={i} className={`gb-tile gb-skel ${sizeFor(i)}`} />)}</div>
          ) : items.length === 0 ? (
            <p className="gp-empty">Nothing matches yet. New work goes up on <a href={SOCIALS.instagram.url} target="_blank" rel="noopener noreferrer">Instagram</a> first.</p>
          ) : view === "grid" ? (
            <ul className="gb-grid" key={`${kind}-${style}-${term}`}>
              {items.map((g, i) => (
                <li key={keyOf(g)} className={`gb-tile ${sizeFor(i)}`} style={{ ["--i" as string]: i % 12 }}>
                  <button type="button" onClick={() => setOpen(i)} aria-label={`Open ${g.title}`}>
                    <Media g={g} i={i} onDuration={setDur(g)} />
                    {g.video && (
                      <span className="gb-badge">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
                        {durations[keyOf(g)] ? fmt(durations[keyOf(g)]) : "Video"}
                      </span>
                    )}
                    <span className="gb-cap">
                      <small>{tagFor(g.style)}</small>
                      <b>{g.title}</b>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="gb-list" key={`l-${kind}-${style}-${term}`}>
              {items.map((g, i) => (
                <li key={keyOf(g)} style={{ ["--i" as string]: i % 12 }}>
                  <button type="button" onClick={() => setOpen(i)} aria-label={`Open ${g.title}`}>
                    <span className="gb-thumb"><Media g={g} i={i} onDuration={setDur(g)} /></span>
                    <span className="gb-li-text">
                      <b>{g.title}</b>
                      <small>{[tagFor(g.style), g.placement].filter(Boolean).join(" · ")}</small>
                    </span>
                    <span className="gb-li-type">{g.video ? (durations[keyOf(g)] ? `Video · ${fmt(durations[keyOf(g)])}` : "Video") : "Photo"}</span>
                    <Ico d={<path d="M9 18l6-6-6-6" />} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="gp-cta">
            <div>
              <h2>Want one drawn for you?</h2>
              <p>Tell me your idea on WhatsApp and I&rsquo;ll get back to you to set up a free consult.</p>
            </div>
            <div className="gp-cta-btns">
              <BookButton />
              <a className="btn ghost" href={SOCIALS.instagram.url} target="_blank" rel="noopener noreferrer">More on Instagram</a>
            </div>
          </div>
        </div>
      </section>

      {open !== null && items[open] && (
        <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </>
  );
}

function Lightbox({ items, index, onIndex, onClose }: { items: ShowItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const g = items[index];
  const prev = useCallback(() => onIndex((index - 1 + items.length) % items.length), [index, items.length, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % items.length), [index, items.length, onIndex]);
  const touch = useRef<number | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => { document.body.style.overflow = ""; before?.focus?.(); };
  }, []);

  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={g.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
        touch.current = null;
      }}
    >
      <button ref={closeBtn} type="button" className="lb-close" onClick={onClose} aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      {items.length > 1 && (
        <>
          <button type="button" className="lb-nav prev" onClick={prev} aria-label="Previous">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <button type="button" className="lb-nav next" onClick={next} aria-label="Next">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </>
      )}
      <figure className="lb-fig" key={index}>
        <div className={`lb-media${g.image || g.video ? "" : " sketch"}`}>
          {g.video ? (
            <video src={g.video} controls autoPlay muted loop playsInline />
          ) : g.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={g.image} alt={altFor(g)} />
          ) : g.sketch ? (
            <Sketch kind={g.sketch} id={`lb-${g.sketch}`} />
          ) : null}
        </div>
        <figcaption className="lb-cap">
          <div>
            <span className="gp-tag">{tagFor(g.style)}</span>
            <b>{g.title}</b>
            {g.placement && <small>{g.placement}</small>}
          </div>
          <span className="lb-count">{index + 1} / {items.length}</span>
        </figcaption>
      </figure>
    </div>
  );
}
