"use client";

import { useEffect, useRef, useState } from "react";
import { STYLES, type StyleKey } from "@/lib/content";
import { useDesigns } from "@/lib/useDesigns";
import { useSettings } from "@/lib/useSettings";
import Sketch from "./Sketch";

/** How many pieces the homepage shows; the rest are on /gallery. */
const HOME_LIMIT = 6;

/** Muted looping clip that only plays while it is on screen, to keep phones fast. */
export function GalleryVideo({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className="photo" src={`${src}#t=0.1`} muted loop playsInline preload="metadata" aria-label={label} />;
}

export default function Gallery() {
  const [filter, setFilter] = useState<StyleKey | "all">("all");
  useEffect(() => {
    const onFilter = (e: Event) => setFilter((e as CustomEvent<StyleKey>).detail);
    window.addEventListener("scotty:filter", onFilter);
    return () => window.removeEventListener("scotty:filter", onFilter);
  }, []);

  const { items: all, loaded } = useDesigns();
  const instagram = useSettings().socials.instagram;
  const empty = loaded && all.length === 0;
  const items = (filter === "all" ? all : all.filter((g) => g.style === filter)).slice(0, HOME_LIMIT);
  const tagFor = (k: StyleKey) => STYLES.find((s) => s.key === k)?.tag ?? "";

  return (
    <section className="gallery" id="designs">
      <div className="wrap">
        <div className="head-row">
          <div>
            <div className="eyebrow">From the sketchbook</div>
            <h2>Drawn for one.<br />Worn by one.</h2>
          </div>
          <p>A few of my recent custom designs. Each one was drawn from scratch after a consultation, then tattooed once and retired. I never repeat a custom piece.</p>
        </div>
        {empty ? (
          <div className="soon">
            <h3>New work coming soon</h3>
            <p>Fresh pieces are on their way. Until then, see my latest work on <a href={instagram.url} target="_blank" rel="noopener noreferrer">Instagram {instagram.handle}</a>.</p>
          </div>
        ) : (
        <>
        <div className="filters" role="group" aria-label="Filter designs by style">
          <button type="button" className={filter === "all" ? "on" : ""} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All</button>
          {STYLES.map((s) => (
            <button key={s.key} type="button" className={filter === s.key ? "on" : ""} aria-pressed={filter === s.key} onClick={() => setFilter(s.key)}>
              {s.name}
            </button>
          ))}
        </div>
        <div className="grid">
          {items.map((item, i) => (
            <figure className="card" key={item.id ?? item.title}>
              <div className="art">
                <span className="tag">{tagFor(item.style)}</span>
                {item.video ? (
                  <GalleryVideo src={item.video} label={`${item.title} tattoo${item.placement ? ` on the ${item.placement.toLowerCase()}` : ""}`} />
                ) : item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="photo" src={item.image} alt={`${item.title} tattoo${item.placement ? ` on the ${item.placement.toLowerCase()}` : ""}`} loading="lazy" />
                ) : item.sketch ? (
                  <Sketch kind={item.sketch} id={`art${i}-${item.sketch}`} />
                ) : null}
              </div>
              <figcaption className="meta">
                <h3>{item.title}</h3>
                {item.placement && <span>{item.placement}</span>}
              </figcaption>
            </figure>
          ))}
          {loaded && items.length === 0 && <p className="empty">New pieces in this style are on Instagram.</p>}
        </div>
        <div className="center">
          <a className="btn ghost" href="/gallery/">See the full gallery</a>
        </div>
        </>
        )}
      </div>
    </section>
  );
}
