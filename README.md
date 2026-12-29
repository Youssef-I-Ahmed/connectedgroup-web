# ConnectedGroup site

Next.js (App Router) clone of the Figma Site "connected group", EN + AR (`/ar`, RTL).

## Design source → code
- `design/connected-group.site` is the Figma Sites file (File → Save local copy).
- `npm run convert` decodes it with `tools/convert-fig.mjs` and writes:
  - `app/generated.css` (never edit; put fixes in `app/fixes.css`)
  - `lib/generated/pages.json` (page HTML), `public/figma/*` (images), `i18n/strings.en.json`
- Arabic text lives in `i18n/ar.json` (keyed by the English string).
- Units are `calc(N*var(--u))`, 1280 design units = viewport width.

## Routes
`/`, `/about`, `/subsidiaries` (Figma `/careers-3`), `/careers`, `/news` (Figma `/careers-2`), `/connect`, and the same under `/ar`.

## Motion
Flags in `lib/motion-config.ts`. Design-native behaviors (hover, appear, typewriter) are on; effects in `lib/fx/*.js`.

## Subsidiaries world
`/subsidiaries` shows the group and its eight companies as real 3D places; the page scroll picks the place (flag `subsWorld`, `lib/fx/subs-world.js`).
- Company web addresses for the "Visit site" button: `SUB_SITES` in `components/SubsidiariesDeck.tsx`. Empty = no button.
- One scroll, one company (flag `subsOneScroll`): a wheel turn, trackpad push, swipe or arrow press moves exactly one place, however hard it is. On phones the picture runs under the browser bars; `EDGE` in `lib/fx/subs-world.js` holds the strip colours.
- Sharpness: the canvas is as fine as the screen (up to 3x); the scene behind it is drawn smaller and gathered over several frames (`gather` in `subsidiaries-world/src/post.js`). A slow machine gets a smaller scene, not a coarser picture. Test on integrated graphics.
- Source of the places: `subsidiaries-world/` (its own small Vite project). After a change: `cd subsidiaries-world && npm install && npm run build`, which rewrites `public/subsidiaries-world/`. Never edit that folder by hand.
