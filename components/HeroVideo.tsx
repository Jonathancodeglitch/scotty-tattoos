"use client";

import { useEffect, useRef } from "react";

/** Scotty's studio clip, playing muted on a loop behind the hero. */
export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) ref.current?.pause();
  }, []);

  return (
    <>
      <video ref={ref} className="hero-video" src="/hero/scotty-reel.mp4" poster="/hero/scotty-reel-poster.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
      <div className="hero-video-shade" aria-hidden="true" />
    </>
  );
}
