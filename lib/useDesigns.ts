"use client";

import { useEffect, useState } from "react";
import type { GalleryItem } from "./content";
import { isConfigured, listDesigns } from "./supabase";

export type ShowItem = GalleryItem & { id?: string; video?: string };

/** Pieces uploaded in /admin (empty until the first upload). */
export function useDesigns() {
  const [items, setItems] = useState<ShowItem[]>([]);
  const [loaded, setLoaded] = useState(!isConfigured);
  useEffect(() => {
    if (!isConfigured) return;
    listDesigns()
      .then((rows) => {
        setItems(rows.map((r) => ({ id: r.id, title: r.title, placement: r.placement, style: r.style, ...(r.media_type === "video" ? { video: r.media_url } : { image: r.media_url }) })));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  return { items, loaded };
}
