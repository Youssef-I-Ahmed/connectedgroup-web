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
