"use client";

import { useEffect, useRef, useState } from "react";

/** Scotty's studio clip, playing muted on a loop behind the hero. The button lets visitors pause it. */
export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ref.current?.pause();
      setPlaying(false);
    }
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); }
  };

  return (
    <>
      <video ref={ref} className="hero-video" src="/hero/scotty-reel.mp4" poster="/hero/scotty-reel-poster.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
      <div className="hero-video-shade" aria-hidden="true" />
      <button type="button" className="hero-video-btn" onClick={toggle} aria-label={playing ? "Pause background video" : "Play background video"}>
        {playing ? (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        )}
      </button>
    </>
  );
}
