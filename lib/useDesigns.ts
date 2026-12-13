"use client";

import { useEffect, useState } from "react";
import { GALLERY, type GalleryItem } from "./content";
import { isConfigured, listDesigns } from "./supabase";

export type ShowItem = GalleryItem & { id?: string; video?: string };

/** Pieces uploaded in /admin, or the sample sketches until the first upload. */
export function useDesigns() {
  const [items, setItems] = useState<ShowItem[]>(GALLERY);
  const [loaded, setLoaded] = useState(!isConfigured);
  useEffect(() => {
    if (!isConfigured) return;
    listDesigns()
      .then((rows) => {
        if (rows.length) setItems(rows.map((r) => ({ id: r.id, title: r.title, placement: r.placement, style: r.style, ...(r.media_type === "video" ? { video: r.media_url } : { image: r.media_url }) })));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  return { items, loaded };
}
