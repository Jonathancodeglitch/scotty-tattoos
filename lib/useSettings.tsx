"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_SETTINGS, withDefaults, type SiteSettings } from "./siteSettings";
import { getSettings, isConfigured } from "./supabase";

const CACHE = "scotty-settings";
const Ctx = createContext<{ settings: SiteSettings; setSettings: (s: SiteSettings) => void }>({
  settings: DEFAULT_SETTINGS,
  setSettings: () => {},
});

/** Loads the settings saved in /admin once per visit (remembered for the next visit) and shares them with the site. */
export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  useEffect(() => {
    if (!isConfigured) return;
    try {
      const cached = localStorage.getItem(CACHE);
      if (cached) setSettings(withDefaults(JSON.parse(cached)));
    } catch {}
    getSettings()
      .then((saved) => {
        if (!saved) return;
        setSettings(withDefaults(saved));
        try { localStorage.setItem(CACHE, JSON.stringify(saved)); } catch {}
      })
      .catch(() => {});
  }, []);
  return <Ctx.Provider value={{ settings, setSettings }}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx).settings;
export const useSetSettings = () => useContext(Ctx).setSettings;
