"use client";

import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/site";
import { useSettings } from "@/lib/useSettings";
import BookButton from "./BookButton";
import Socials from "./Socials";

export default function Header() {
  const [open, setOpen] = useState(false);
  const { topbar } = useSettings();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    {topbar.notice.trim() && <div className="notice-bar" role="status">{topbar.notice}</div>}
    <header className="site-header">
      <div className="util">
        <div className="wrap">
          <span>
            <b>{topbar.location}</b>
            {topbar.notes.filter(Boolean).map((n, i) => (
              <span key={i}><span className="dot">&#9670;</span>{n}</span>
            ))}
          </span>
          <span>
            <Socials className="ui" />
          </span>
        </div>
      </div>
      <nav aria-label="Main">
        <div className="wrap">
          <a className="brand" href="/#top" onClick={() => setOpen(false)}>
            <span className="bl">Scotty</span>
            <small>TATTOO STUDIO</small>
          </a>
          <ul className="nav-links">
            {NAV_LINKS.map((l) => (
              <li key={l.href}><a href={`/${l.href}`}>{l.label}</a></li>
            ))}
          </ul>
          <div className="nav-right">
            <BookButton />
            <button
              className={`burger${open ? " is-open" : ""}`}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
        <div id="mobile-menu" className={`mobile-menu${open ? " is-open" : ""}`} hidden={!open}>
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href}><a href={`/${l.href}`} onClick={() => setOpen(false)}>{l.label}</a></li>
            ))}
          </ul>
          <BookButton icon className="mm-book" />
          <Socials className="socials mm-socials" />
          <p className="mm-note">{[topbar.location, ...topbar.notes].filter(Boolean).join(" · ")}</p>
        </div>
      </nav>
    </header>
    </>
  );
}
