"use client";

import { waLink } from "@/lib/siteSettings";
import { useSettings } from "@/lib/useSettings";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./icons";

export default function Socials({ className = "socials", withWhatsApp = true, iconClass }: { className?: string; withWhatsApp?: boolean; iconClass?: string }) {
  const st = useSettings();
  const SOCIALS = st.socials;
  return (
    <div className={className}>
      <a href={SOCIALS.instagram.url} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${SOCIALS.instagram.handle}`}><InstagramIcon className={iconClass} /></a>
      <a href={SOCIALS.tiktok.url} target="_blank" rel="noopener noreferrer" aria-label={`TikTok ${SOCIALS.tiktok.handle}`}><TikTokIcon className={iconClass} /></a>
      <a href={SOCIALS.facebook.url} target="_blank" rel="noopener noreferrer" aria-label={`Facebook ${SOCIALS.facebook.handle}`}><FacebookIcon className={iconClass} /></a>
      {withWhatsApp && (
        <a href={waLink(st)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><WhatsAppIcon className={iconClass} /></a>
      )}
    </div>
  );
}
