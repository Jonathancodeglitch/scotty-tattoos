// Central place for Scotty's details. Change a value here and it updates everywhere on the site.

// The live address, used for link previews (WhatsApp, Instagram), the sitemap and Google.
// Set NEXT_PUBLIC_SITE_URL on Vercel when you get your own domain, e.g. https://scottytattoos.com
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://scotty-tattoos.vercel.app").replace(/\/$/, "");

export const WHATSAPP_NUMBER = "2347058104151"; // international format, no "+" or spaces
export const WHATSAPP_DISPLAY = "+234 705 810 4151";

export const DEFAULT_BOOKING_MESSAGE =
  "Hi Scotty! I'd like to book a session. Here's my idea:";

/** Link that opens a WhatsApp chat with Scotty, with an optional pre-filled message. */
export function whatsappLink(message: string = DEFAULT_BOOKING_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const SOCIALS = {
  instagram: { label: "Instagram", handle: "@scotty__tattoos", url: "https://www.instagram.com/scotty__tattoos/" },
  tiktok: { label: "TikTok", handle: "@scottytatz", url: "https://www.tiktok.com/@scottytatz" },
  // TODO: replace with Scotty's real Facebook profile URL. For now it opens a Facebook search for his name.
  facebook: { label: "Facebook", handle: "Elvidy Scott", url: "https://www.facebook.com/search/top?q=Elvidy%20Scott" },
} as const;

export const LOCATION = {
  city: "Benin City",
  region: "Edo State",
  country: "Nigeria",
  // Studio: 18 Ugbor Village Road, before NIPCO Filling Station, GRA, Benin City
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=18+Ugbor+Village+Road%2C+GRA%2C+Benin+City%2C+Edo+State%2C+Nigeria",
};

export const MIN_PRICE_NGN = 60000;
export const DEPOSIT_PERCENT = 50;

export const NAV_LINKS = [
  { href: "#designs", label: "Designs" },
  { href: "#styles", label: "Styles" },
  { href: "#process", label: "Process" },
  { href: "#about", label: "About" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];
