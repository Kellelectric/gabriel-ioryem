# Gabriel Ioryem: Personal Executive Website

Personal digital identity for **Gabriel Ioryem**, Electrical Engineer, Entrepreneur, and Founder & CEO of Kell Electricals Ltd (Abuja, Nigeria).

This is **not** the company website. The corporate site is [kellelectricals.com](https://kellelectricals.com).

## Design system

See `DESIGN.md`. In short: one night without power on an Abuja street, then daylight. One typeface (Archivo) and one light source (lamp yellow).

## Homepage

- `index.html`, `assets/home.css`, `assets/home.js`: the page, its styles and its behaviour
- `assets/home-model.mjs`: the night's timeline and the backup planner arithmetic, kept separate so they can be tested
- `assets/house.js` and `assets/house/`: the opening night on the homepage. The pictures are rendered in Blender (`src/house/`) and moved by one small shader, using a depth map for each. `w` is for wide screens, `r` for phones (AVIF, 1400 by 2660, enough for a 3x screen) and `t` for phones without AVIF; `b` is the second state (power cut, rooms off, generator on, lightning) and `d` the depth map. `fly-*.bin` holds the frames the camera flies through between two stops (`t` for phones, `w` for wide screens). Cars, rain, exhaust and the path of the lightning are drawn by the shader.
- `src/night.js`: the 3D street behind the studies and calculators, drawn with three.js. It is bundled to `assets/night.js`. Edit the source, then rebuild:

```bash
npm install --no-save three@0.188.0 esbuild
npx esbuild src/night.js --banner:js="/* Includes three.js r188, MIT License, Copyright 2010-2026 three.js authors */" --bundle --minify --format=esm --legal-comments=none --outfile=assets/night.js
```

- `assets/home-sound.js`: the optional sound, made in the browser. Off until the visitor taps "Turn sound on". The sound and skip buttons are only shown on wide screens.
- Reviews are quoted word for word from Google and Trustpilot, as shown on kellelectricals.com/testimonials. Keep the name and source with each one.
- After changing `home.css`, `home.js`, `house.js` or `night.js`, raise the `?v=` number where it is linked, so returning visitors get the new file.
- The first picture shows at once and the others load behind it. With data saver on or without WebGL, the pictures change as still pictures.
- The message form has no backend. It opens the visitor's own WhatsApp or email with the message filled in.

## Other pages

- `assets/site.css`: shared header, footer, tokens and buttons
- `assets/study.css`, `assets/directory.css`, `assets/tools.css`, `assets/notfound.css`, `assets/cv.css`: page types
- `assets/photo.js`: brings the pictures on the studies, CV and 404 pages to life. Any element with `data-photo` gets a canvas over its picture that uses a depth map (`data-deep`) to move the view with scrolling, the pointer or a drag. With `data-lit` it also fades from the picture before the power comes on to the one after. `LIFE` at the top sets how the light arrives on each page. The still picture stays with data saver on, without WebGL, and for visitors who prefer reduced motion.
- `assets/photo/`: for each study, `<name>.webp` (before the power comes on, 2000 by 1000), `<name>-900.webp` (1200 wide, for phones), `<name>-lit.webp`, `<name>-deep.webp`, `<name>-share.jpg` (1200 by 630, shown when the link is shared) and the closer picture `<name>-close`. Rendered by `src/house/hero.sh` and finished by `src/house/hero.py`.
- `assets/scene.js` and `assets/scenes.js`: the calculators' 3D bench, which changes with the figures. `assets/studies/bench.webp` is the still picture behind it.
- `assets/cards/`: the photographic pictures on the study cards, `-tall` (900 by 1300) for phones and `-wide` (1600 by 1000). Rendered in Blender with `src/house/cards.py` and `render.py`, then cut by `crop.py`.
- `assets/calls/`: the pictures beside “What people call me about”, 1800 by 1130 and 1100 by 691 for phones. Rendered with `src/house/calls.py` and cut by `crop-calls.py`.
- After changing `photo.js`, `night.js`, `scenes.js`, `scene.js` or a stylesheet, raise its `?v=` number wherever it is linked.
- `assets/fonts/archivo.woff2`: self-hosted, SIL Open Font License. three.js is MIT licensed.

## Local preview

Serve the folder with any static server (for example `python3 -m http.server`) and open http://localhost:8000.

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
