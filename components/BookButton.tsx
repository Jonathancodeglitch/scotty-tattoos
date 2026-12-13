"use client";

import { waLink } from "@/lib/siteSettings";
import { useSettings } from "@/lib/useSettings";
import { WhatsAppIcon } from "./icons";

/** Red brand "Book a session" button. Opens a WhatsApp chat with Scotty. */
export default function BookButton({ className = "", icon = false, message, label = "Book a session" }: { className?: string; icon?: boolean; message?: string; label?: string }) {
  const st = useSettings();
  return (
    <a className={`btn wa-btn ${className}`.trim()} href={waLink(st, message)} target="_blank" rel="noopener noreferrer">
      {icon && <WhatsAppIcon className="wa" />}
      {label}
    </a>
  );
}

/** Naira amount. The display font has no ₦ glyph, so it draws an N with a double strike and keeps ₦ for screen readers. */
export function Naira({ amount }: { amount: number }) {
  return (
    <>
      <span className="ngn" aria-hidden="true">N</span>
      <span className="sr-only">₦</span>
      {amount.toLocaleString("en-NG")}
    </>
  );
}
