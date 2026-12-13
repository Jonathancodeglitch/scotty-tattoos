"use client";

import type { StyleKey } from "@/lib/content";

/** "See examples" link: jumps to the gallery and filters it to one style. */
export default function StyleLink({ style }: { style: StyleKey }) {
  return (
    <a
      className="go"
      href="#designs"
      onClick={() => window.dispatchEvent(new CustomEvent<StyleKey>("scotty:filter", { detail: style }))}
    >
      See examples &rarr;
    </a>
  );
}
