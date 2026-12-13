"use client";

import { useEffect } from "react";

/**
 * Light, fast site motion:
 *  - sections fade in with a small lift as they scroll into view (a short stagger in grids)
 *  - header gets a shadow once you scroll
 * No parallax, no scroll-linked effects, nothing running while you scroll except one cheap check.
 * Visitors with "reduce motion" turned on get a still page.
 */
const REVEAL = [
  ".head-row", ".process .intro", ".pull .wrap > *", ".filters", ".card", ".center",
  ".sty", ".step", ".minbox", ".factor", ".faq .wrap > div:first-child", ".qa",
  ".portrait", ".about .wrap > div:last-child", ".booking .wrap > div", ".rev",
].join(",");

export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector(".site-header");
    const cleanups: (() => void)[] = [];

    const onHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
    onHeader();
    window.addEventListener("scroll", onHeader, { passive: true });
    cleanups.push(() => window.removeEventListener("scroll", onHeader));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => cleanups.forEach((f) => f());

    root.classList.add("motion");
    cleanups.push(() => root.classList.remove("motion"));

    const show = (el: Element) => el.classList.add("is-in");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }),
      { threshold: 0 }
    );
    cleanups.push(() => io.disconnect());

    const marked: HTMLElement[] = [];
    const mark = (el: HTMLElement) => {
      if (marked.includes(el)) return;
      const sib = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(REVEAL)) : [];
      el.setAttribute("data-reveal", "");
      el.style.setProperty("--d", `${Math.min(Math.max(0, sib.indexOf(el)), 4) * 60}ms`);
      marked.push(el);
      // Anything already on screen shows straight away, so nothing blinks on load.
      if (el.getBoundingClientRect().top < innerHeight) show(el); else io.observe(el);
    };
    document.querySelectorAll<HTMLElement>(REVEAL).forEach(mark);

    // Gallery filter: cards swapped in by the filter simply fade in.
    const grid = document.querySelector(".gallery .grid");
    const mo = grid && new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((n) => {
      if (n instanceof HTMLElement && n.classList.contains("card")) {
        n.setAttribute("data-reveal", "");
        requestAnimationFrame(() => requestAnimationFrame(() => show(n)));
      }
    })));
    if (grid && mo) { mo.observe(grid, { childList: true }); cleanups.push(() => mo.disconnect()); }

    // Safety net: never leave anything hidden (fast scrolls, odd screen sizes).
    const failsafe = window.setTimeout(() => marked.forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) show(el);
    }), 1500);
    cleanups.push(() => window.clearTimeout(failsafe));

    cleanups.push(() => marked.forEach((el) => {
      el.removeAttribute("data-reveal");
      el.classList.remove("is-in");
      el.style.removeProperty("--d");
    }));
    return () => cleanups.reverse().forEach((f) => f());
  }, []);

  return null;
}
