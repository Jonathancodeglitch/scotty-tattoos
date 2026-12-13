import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { LOCATION, MIN_PRICE_NGN, SITE_URL, SOCIALS, WHATSAPP_DISPLAY } from "@/lib/site";
import { SettingsProvider } from "@/lib/useSettings";
import "./globals.css";

const inter = localFont({ src: "./fonts/inter.woff2", weight: "400 600", variable: "--font-inter", display: "swap" });
const oswald = localFont({ src: "./fonts/oswald.woff2", weight: "500 700", variable: "--font-oswald", display: "swap" });
const blackletter = localFont({ src: "./fonts/unifrakturcook-bold.woff2", weight: "700", variable: "--font-blackletter", display: "swap" });

const description =
  "Custom tattoos drawn by hand in Benin City, Nigeria. Black & grey realism, fine line, lettering & script and cover-ups. Strictly by appointment. Book a session on WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Scotty Tattoo Studio | Custom Tattoos in Benin City",
  description,
  keywords: ["tattoo Benin City", "tattoo artist Benin City", "custom tattoo Nigeria", "fine line tattoo", "cover-up tattoo", "Scotty tattoos"],
  openGraph: {
    title: "Scotty Tattoo Studio | Custom Tattoos in Benin City",
    description,
    url: "/",
    siteName: "Scotty Tattoo Studio",
    images: [{ url: "/logo.png", width: 520, height: 592, alt: "Scotty Tattoo Studio logo" }],
    locale: "en_NG",
    type: "website",
  },
  twitter: { card: "summary", title: "Scotty Tattoo Studio", description, images: ["/logo.png"] },
};

export const viewport: Viewport = { themeColor: "#0d0d0d" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TattooParlor",
  name: "Scotty Tattoo Studio",
  description,
  url: SITE_URL,
  image: `${SITE_URL}/logo.png`,
  telephone: WHATSAPP_DISPLAY.replace(/\s/g, ""),
  priceRange: `From ₦${MIN_PRICE_NGN.toLocaleString("en-NG")}`,
  address: { "@type": "PostalAddress", addressLocality: LOCATION.city, addressRegion: LOCATION.region, addressCountry: "NG" },
  sameAs: [SOCIALS.instagram.url, SOCIALS.tiktok.url],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${oswald.variable} ${blackletter.variable}`}>
      <body id="top">
        <SettingsProvider>{children}</SettingsProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
