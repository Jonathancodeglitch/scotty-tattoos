// Everything Scotty can change from /admin > Site settings.
// The values below are the defaults: the site shows them until settings are saved in the admin.

import { AFTERCARE, FAQS, REVIEWS, SHOW_REVIEWS } from "./content";
import { DEFAULT_BOOKING_MESSAGE, DEPOSIT_PERCENT, LOCATION, MIN_PRICE_NGN, SOCIALS, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "./site";

export type Social = { handle: string; url: string };
export type Faq = { q: string; a: string };
export type Review = { quote: string; name: string; detail: string };

export type SiteSettings = {
  whatsapp: { number: string; display: string; message: string };
  socials: { instagram: Social; tiktok: Social; facebook: Social };
  pricing: { minPrice: number; deposit: number };
  topbar: { location: string; notes: string[]; notice: string };
  about: { photo: string; paragraphs: string[]; quote: string; highlights: string[] };
  faqs: Faq[];
  aftercare: string[];
  reviews: { show: boolean; items: Review[] };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  whatsapp: { number: WHATSAPP_NUMBER, display: WHATSAPP_DISPLAY, message: DEFAULT_BOOKING_MESSAGE },
  socials: {
    instagram: { handle: SOCIALS.instagram.handle, url: SOCIALS.instagram.url },
    tiktok: { handle: SOCIALS.tiktok.handle, url: SOCIALS.tiktok.url },
    facebook: { handle: SOCIALS.facebook.handle, url: SOCIALS.facebook.url },
  },
  pricing: { minPrice: MIN_PRICE_NGN, deposit: DEPOSIT_PERCENT },
  topbar: { location: `${LOCATION.city}, ${LOCATION.country}`, notes: ["Strictly by appointment", "Available for travel"], notice: "" },
  about: {
    photo: "",
    paragraphs: [
      "I’ve been drawing since before I could hold a tattoo machine. After more than a decade tattooing, I opened my own studio with one rule: every client gets an original drawing.",
      "I specialise in black & grey realism, fine line, lettering & script and cover-ups, so whatever your idea is, I’ll draw it in the style that suits it best.",
    ],
    quote: "I don’t sell tattoos off a wall. I draw your story, then I put it on you.",
    highlights: ["Licensed & fully insured", "Private, appointment-only studio", "Available for travel", "Cover-ups & rework welcome"],
  },
  faqs: FAQS,
  aftercare: AFTERCARE,
  reviews: { show: SHOW_REVIEWS, items: REVIEWS },
};

/** Fills any missing fields from the defaults, so older saved settings never break the site. */
export function withDefaults(saved: Partial<SiteSettings> | null | undefined): SiteSettings {
  const d = DEFAULT_SETTINGS;
  const s = saved ?? {};
  return {
    whatsapp: { ...d.whatsapp, ...s.whatsapp },
    socials: {
      instagram: { ...d.socials.instagram, ...s.socials?.instagram },
      tiktok: { ...d.socials.tiktok, ...s.socials?.tiktok },
      facebook: { ...d.socials.facebook, ...s.socials?.facebook },
    },
    pricing: { ...d.pricing, ...s.pricing },
    topbar: { ...d.topbar, ...s.topbar },
    about: { ...d.about, ...s.about },
    faqs: s.faqs ?? d.faqs,
    aftercare: s.aftercare ?? d.aftercare,
    reviews: { ...d.reviews, ...s.reviews },
  };
}

/** WhatsApp chat link; uses the saved booking message unless another message is given. */
export function waLink(s: SiteSettings, message?: string) {
  const num = s.whatsapp.number.replace(/\D/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(message ?? s.whatsapp.message)}`;
}
