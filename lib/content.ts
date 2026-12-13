// Editable text content: gallery, FAQ and reviews.

export type StyleKey = "realism" | "fineline" | "lettering" | "coverup";

export const STYLES: { key: StyleKey; name: string; tag: string; blurb: string }[] = [
  { key: "realism", name: "Black & grey realism", tag: "B&G realism", blurb: "Smooth shading and soft gradients that bring portraits, animals and keepsakes to life in black and grey." },
  { key: "fineline", name: "Fine line", tag: "Fine line", blurb: "Delicate single-needle line work for small, subtle and botanical pieces." },
  { key: "lettering", name: "Lettering & script", tag: "Lettering & script", blurb: "Names, dates and quotes hand-lettered in a script I draw just for you." },
  { key: "coverup", name: "Cover-ups", tag: "Cover-up", blurb: "Old ink you’ve outgrown, redrawn and covered with something you’ll love." },
];

export type GalleryItem = {
  title: string;
  placement: string;
  style: StyleKey;
  /** Path to a real photo in /public/work, e.g. "/work/grandads-rose.jpg". If left out, the sketch drawing is shown. */
  image?: string;
  /** Which placeholder sketch to draw when there is no photo. */
  sketch?: "rose" | "dagger" | "swallow" | "serpent" | "moon" | "banner";
};

export const GALLERY: GalleryItem[] = [
  { title: "Grandad’s Rose", placement: "Forearm", style: "realism", sketch: "rose" },
  { title: "Heart & Dagger", placement: "Upper arm", style: "realism", sketch: "dagger" },
  { title: "Homeward Swallow", placement: "Collarbone", style: "fineline", sketch: "swallow" },
  { title: "Serpent Cover-up", placement: "Calf", style: "coverup", sketch: "serpent" },
  { title: "Night Watch", placement: "Inner wrist", style: "fineline", sketch: "moon" },
  { title: "Familia Banner", placement: "Chest", style: "lettering", sketch: "banner" },
];

export const FAQS: { q: string; a: string }[] = [
  { q: "Do you do walk-ins?", a: "I work by appointment only, so every custom piece gets my full attention. Consults are free and can be in person or online." },
  { q: "Will I see the design before the session?", a: "Yes. You get the drawing before your appointment and up to two rounds of changes, so you love it before anything is inked." },
  { q: "Can you tattoo a design I found online?", a: "Bring it as a reference. I’ll draw an original take on it, because I never copy another artist’s work." },
  { q: "Do you travel?", a: "Yes. I’m based in Benin City and available to travel for bookings. Message me on WhatsApp with your location and idea." },
  { q: "Is the deposit refundable?", a: "A 50% deposit is required to book, and it comes off your final price. With 48 hours’ notice it moves to a new date at no cost." },
];

export const AFTERCARE = [
  "Keep the wrap on for 2–4 hours.",
  "Wash gently with unscented soap, pat dry.",
  "Thin layer of aftercare balm, 2–3 times a day.",
  "No pools, sun or scratching for 2 weeks.",
];

/**
 * Reviews. These are SAMPLE reviews from the mockup, not real clients.
 * The reviews section stays hidden while SHOW_REVIEWS is false.
 * Replace these with real client quotes, then set SHOW_REVIEWS to true.
 */
export const SHOW_REVIEWS = false;

export const REVIEWS: { quote: string; name: string; detail: string }[] = [
  { quote: "I came in with a messy idea about my grandad and left with a piece I still stare at every day. The drawing was perfect on the first try.", name: "Jamie R.", detail: "Forearm · Black & grey realism" },
  { quote: "Spotless studio, zero pressure and the line work is unreal. Healed beautifully thanks to the aftercare kit.", name: "Priya S.", detail: "Ribs · Fine line" },
  { quote: "He turned an old cover-up nobody else would touch into my favourite tattoo. Worth every week on the waitlist.", name: "Marcus D.", detail: "Shoulder · Cover-up" },
];
