# Gabriel Ioryem: Personal Executive Website

Personal digital identity for **Gabriel Ioryem**, Electrical Engineer, Entrepreneur, and Founder & CEO of Kell Electricals Ltd (Abuja, Nigeria).

This is **not** the company website. The corporate site is [kellelectricals.com](https://kellelectricals.com).

## Design system

See `DESIGN.md` for the full visual system (colours, typography, spacing, rationale).

**Core tokens**
- Forest `#13322C`
- Ivory `#F7F4EF`
- Copper `#D9925A` (accent), with `#8C4519` for small text on light surfaces
- Signal yellow `#F2C230` (only for live indicators)
- Typography: Cormorant Garamond (display), Inter (UI and body), IBM Plex Mono (technical labels)

## Features

- Editorial single-page layout (Hero → Distribution board → Profile → Expertise → Approach → Guiding principle → Project references → Technical studies → Tools → Contact)
- Signature details: an arch portrait outlined by a live conductor, an interactive distribution board (main breaker and toggle switches that light up a building drawing, redraw an illustrative daily load chart and pre-fill the project brief), the disciplines drawn as a single-line diagram, an approach list whose conductor fills on scroll, a reference schedule table, an AC-waveform band and an oversized footer wordmark
- Studio portraits in `assets/`: `gabriel-ioryem-portrait.webp` and `gabriel-ioryem-portrait-640.webp` (hero, large and phone sizes) and `gabriel-ioryem-profile.webp` (profile)
- Multi-step low-friction contact flow (one question at a time)
- Advanced but restrained motion
- Accessibility: skip link, ARIA, focus styles, reduced-motion
- SEO: meta tags, Open Graph share card (`assets/share/`), Person structured data, Apple touch icon
- Performance budgets for CSS and JS are measured gzipped (see `tests/homepage-performance.test.mjs`), so stylesheets stay readable rather than hand-minified
- Responsive

## Local preview

Serve the folder with any static server (for example `python3 -m http.server`) and open http://localhost:8000. Share images live in `assets/share/`.

## Contact: project brief

The homepage contact section is a six-step project brief. When it is complete, the visitor sends it
themselves on WhatsApp (Kell Electricals, +234 814 020 5895, set as `WHATSAPP` in `assets/portfolio.js`)
or by email (gabrielioryem@kellelectricals.com). The site has no backend and transmits nothing.

## Fonts

Fonts are self-hosted in `assets/fonts/` (Latin subsets of Cormorant Garamond and Inter, SIL Open
Font License) and declared in `assets/fonts.css`. No requests go to Google Fonts.

## Stylesheets

- `assets/executive.css`: homepage
- `assets/site.css`: shared header, footer, tokens and buttons for every other page
- `assets/study.css`, `assets/directory.css`, `assets/tools.css`, `assets/notfound.css`, `assets/cv.css`: page types

## Tests

```bash
node --test tests/*.test.mjs
```

## Deploy

The live site runs on Cloudflare Workers at https://gabriel.kellelectricals.com as the `gabriel-ioryem` Worker. Merging to `main` does not publish it. To publish, run this from the project folder:

```bash
npx wrangler deploy
```

`wrangler.jsonc` holds the settings, `_headers` the security and cache headers, and `.assetsignore` the files kept off the public site.

## License

All content © Gabriel Ioryem / Kell Electricals Ltd. All rights reserved.
