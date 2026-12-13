# Scotty Tattoo Studio website

One-page site built with Next.js 16, from the approved mockup (v10). It builds to plain static files, so it can be hosted almost anywhere.

## Run it on your computer

You need Node.js 20 or newer (https://nodejs.org).

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build     # writes the finished site to /out
npm start         # previews /out locally
```

## Deploy

**Vercel (easiest):** push this folder to a GitHub repo, go to vercel.com > Add New > Project, import the repo and click Deploy. No settings needed. Add your domain under Project > Settings > Domains.

**Netlify / Cloudflare Pages:** build command `npm run build`, publish directory `out`.

**Ordinary web hosting (cPanel etc.):** run `npm run build` and upload the contents of `out/` to `public_html`.

## Where to change things

| What | File |
|---|---|
| WhatsApp number, social links, minimum price, deposit, domain | `lib/site.ts` |
| Gallery pieces, FAQ, aftercare, reviews | `lib/content.ts` |
| Section text and layout | `components/Sections.tsx` |
| Colours and styling | `app/globals.css` |

### Before launch
- **Facebook:** put Scotty's real profile URL in `lib/site.ts` (it opens a Facebook search for now).
- **Domain:** set `SITE_URL` in `lib/site.ts`.
- **Gallery photos:** put photos in `public/work/` and add `image: "/work/your-photo.jpg"` to the item in `lib/content.ts`. Items without a photo show the placeholder sketch.
- **Portrait:** see the comment in the `About` section of `components/Sections.tsx`.
- **Reviews:** the three reviews are samples, so the section is hidden. Replace them with real quotes in `lib/content.ts` and set `SHOW_REVIEWS = true`.
# scotty-tattoos
