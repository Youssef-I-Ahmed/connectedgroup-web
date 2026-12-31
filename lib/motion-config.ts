// Every motion/effect is behind a flag. Old options stay; flip to compare.
// Design-native = behaviors that exist in the Figma file itself.
export const motionConfig = {
  // design-native (from Figma behaviors)
  hover: true, // nav/buttons scale on hover (Figma "hover" behavior)
  appear: true, // sections slide up 150px + fade on view/load (Figma "appear")
  typewriter: true, // headings typed out with caret (Figma Typewriter code behavior)
  // site UI not in the design
  langSwitch: true, // small EN / عربي link in the nav
  langFull: true, // S2 the Arabic button says "العربية" on every view, as on ammaromar.com (components/SiteShell.tsx, components/mobile/MobileView.tsx). false = "عربي"
  navActive: true, // S3 desktop nav: the current page's tab has a 1.5px line under it, as on ammaromar.com (lib/pages.ts sets aria-current, app/fixes.css draws it). The phone menu already shows it in gold
  navActiveStyle: "softGold" as "softGold" | "line", // S6 what marks the current tab on desktop: "softGold" = a soft tinted pill behind the word (Yousef's pick, the standard for all sites), "line" = the 1.5px line (app/fixes.css). Hover keeps its scale either way
  navHideFrom: "top" as "top" | "hero", // S7 desktop nav leaves on scroll down and is back on any scroll up; "top" = from 140px, as on ammaromar.com, "hero" = only after 60% of the first screen (lib/fx/sticky-nav.js)
  navFold: true, // S9 desktop: past the top the whole header folds into one round button in the corner, the A+O mark in gold; the pages and the language pour out of it when it is pointed at or tapped (as on Connected Flow and Connected Identity). lib/fx/nav-fold.js. false = S7 (header hides going down, returns going up)
  navFoldMark: "lines" as "lines" | "bars" | "left" | "logo", // S10/S11 what is drawn in that button: "lines" = a menu icon of three lines, solid at rest, the A's rays of light running out of their right ends for as long as it is open, as the waves run on Connected Flow; "bars" = a menu icon of three stripes drawn from the logo, wide to narrow, their ends cut like the legs of the A; "left" = the left side of the mark, the A with its light stripes, like the cursor and the light on the footer's big name; "logo" = the whole A+O mark
  mMenuIcon: true, // S13 phones: the phone's menu button shows the same moving icon as the desktop's (it plays every mLoopSec) and turns into the X when open. false = three plain lines (components/mobile/MobileMenu.tsx)
  mMenuSmall: true, // S14 phones: the phone menu is a small card that drops out under the round button, with the language beside the button and the page still in view, as on Connected Flow and Connected Identity. false = the menu over the whole screen (components/mobile/MobileMenu.tsx, app/mobile-fx.css)
  mMenuRail: true, // S17 phones: a moving drawing beside the links of the small phone menu: the rays of the A at the logo's slope, one for each page, a light rising through them every mLoopSec (lib/fx/menu-rail.js, app/mobile-fx.css). false = links only
  navLogoMoves: true, // S8 desktop: the logo leaves and comes back with the nav pill and the language button, as one header (lib/fx/home-link.js moves it into the sticky header). false = the logo stays at the top of the page
  navLogoUnify: true, // S4 desktop nav logo: the visible mark is 77 wide, 30 from the edge, 40 from the top on every page, and the nav pill is centered on About too; Figma had the mark 76 wide and 2.5 further in on Home, Subsidiaries, Careers and News (app/fixes.css)
  mHoverLoop: true, // S5 phones: what hover plays on desktop plays by itself every mLoopSec: wordmark light, About art light (app/cg-footer.css, app/mobile-fx.css). false = 5s
  // polish layer (not in Figma)
  smoothScroll: true, // E1 Lenis inertial wheel scroll (lib/fx/lenis.js)
  stickyNav: true, // E2 nav pill stays on screen, hides on scroll down (lib/fx/sticky-nav.js)
  navLogoHome: true, // N1 desktop nav logo is a link to the home page (/ or /ar) (lib/fx/home-link.js); mobile logo already links home
  heroIntro: true, // A1 home hero: photo settles from 1.12 zoom, subtitle + button rise from a mask (CSS, app/fixes.css)
  headingReveal: true, // C1 big headings rise line by line from a mask (lib/fx/heading-reveal.js)
  parallax: true, // B1 hero photo + about 3D art drift slower than the page (lib/fx/parallax.js)
  ringZoom: true, // B2 home About: scrolling past zooms into the gold ring (lib/fx/ring-zoom.js)
  valuesLine: true, // D1 About values: line fills on scroll, numbers turn gold when reached (lib/fx/values-line.js)
  heroVideo: true, // F1 home hero: scroll scrubs a frame sequence dusk -> morning -> logo while the page is pinned (lib/fx/hero-video.js, desktop)
  homeAboutDesktop: true, // G1 home About = the About page's About section (3D A+O art + text), desktop (lib/pages.ts, app/fixes.css .mx-ha). Off = Figma gold-ring About
  heroBackdropVideo: true, // C1 home: behind the 3D logo hand-off, the flat tan becomes the video's last-frame gradient (darker top, lighter cream bottom), desktop (app/fixes.css). false = flat rgb(176,155,120)
  homeAboutMobile: true, // G1 same swap on mobile (components/mobile/MobileView.tsx). Off = ring art About
  logo3d: true, // L1 home: after the hero video ends on the logo, a real 3D logo (GLB, Three.js) takes over and travels into About, replacing the static art (lib/fx/logo-3d.js, desktop)
  logo3dHQ: true, // Live gold with scroll-controlled rotation. Frame 181 reconstruction is the rendering fallback.
  spacing: true, // tighter section gaps + footer band + softer justified text (app/fixes.css, .mx-sp)
  safariEdges: true, // X1b Safari engine only (html.mx-wk): the centered page clips top/bottom with clip-path, because WebKit turns overflow-y: clip into clip on both sides and cut the nav logo + side backgrounds (MacBook/iPad). Chrome keeps overflow-y: clip untouched (lib/RootLayout.tsx, app/fixes.css). false = as before
  stableVh: true, // X2 phones + tablets: hero pin length + 3D logo canvas use the height measured at load (re-measured only when the device turns), not innerHeight, which changes whenever the address bar slides; that was the sideways-phone vibration (lib/fx/gsap.js stableHeight). false = innerHeight as before
  pageFill: true, // X3 short pages on tall screens (iPad News/Careers): page background under the footer is the footer beige, not white (app/fixes.css). false = white
  touchScrollSync: true, // X4 sideways phones + tablets (touch, desktop view): ScrollTrigger.normalizeScroll, so the pinned hero / frame video / 3D logo move in the same frame as the swipe instead of one frame behind (the vibration) (lib/fx/gsap.js). false = browser scrolls on its own as before
  fitScale: true, // S1 desktop stops scaling past --u-max (app/fixes.css); content centered, backgrounds full width
  grain: true, // G1 film grain over the solid colours, desktop (app/fixes.css)
  meshBg: true, // G2 soft mesh gradient on the flat bands, slow drift, desktop (app/fixes.css)
  progressBar: true, // E3 thin gold scroll-progress line at the top, desktop (lib/fx/progress.js)
  cardLift: true, // G1 Vision/Mission cards lift on hover + gold light follows the pointer, desktop (lib/fx/card-lift.js)
  ctaCalm: true, // G4 hero Subsidiaries button: no spinning ring / big glow; thin light edge, deeper gold + firmer shadow on hover, no scale (app/fixes.css)
  ctaGlow: false, // G2 gold light travels round the hero Subsidiaries button, warm fill on hover, desktop (CSS)
  lightHover: true, // G3 Send Message: gold ring + glow on hover, desktop (CSS)
  wordmark: true, // H2 big CONNECTED GROUP under the footer, gold light follows the pointer, desktop (lib/fx/wordmark.js)
  typeScale: true, // L1 Major Third type scale (16 base), start-aligned body, one family, 8pt gaps, desktop (app/fixes.css)
  contrastFix: true, // K1 darker gold for Vision/Mission titles + Connect panel so text passes WCAG AA, desktop (app/fixes.css)
  preloader: true, // A2 logo fills with real load progress, then splits on the diagonal (first visit), desktop (components/Preloader.tsx)
  pageTransition: true, // E4 halves close over the page on link click, open on arrival, desktop, needs preloader (lib/fx/page-transition.js)
  cursor: true, // E5 small gold arrow follows the pointer, grows on links, hides in text fields, desktop pointer only (lib/fx/cursor.js)
  subsDeck: true, // I1 Subsidiaries: 8 company cards deal out from one stack into a 4 + 4 grid, desktop (components/SubsidiariesDeck.tsx + lib/fx/deck.js)
  valuesOrbit: true, // V2 About values: numbers on a ring, the active value fades in beside it; ~half the height of the timeline, desktop (lib/fx/values-orbit.js). false = D1 timeline
  valuesOrbitScroll: true, // V2b About values: the orbit holds still while scrolling steps through the values; hover previews, click jumps the scroll to a value (lib/fx/values-orbit.js). false = V2 autoplay orbit
  vmSplit: true, // V3 Home + About: Vision / Mission as one section that holds still while rings gather and VISION gives way to MISSION, desktop (lib/fx/vm-split.js)
  footerCta: false, // H4 "Let's connect" band before the footer (not on Connect), PLACEHOLDER copy in lib/fx/footer-fx.js, desktop
  footerExtras: true, // H5 copyright + Back to top bar under the footer, gold social icons on hover, desktop (lib/fx/footer-fx.js)
  footerGrid: true, // F1 footer Companies in two columns of four, desktop (lib/fx/footer-fx.js)
  footerPreview: true, // F4 hover a company in the footer: its row turns gold and a one-line note shows under the list, desktop
  footerAsk: true, // F2 "Ready to connect?" + link to Connect under the footer social icons, desktop
  footerNews: true, // F5 newsletter email field under the tagline; sends through /api/contact (same inbox, marked Newsletter), desktop
  footerLogo: true, // F6 the A+O mark from the nav before CONNECTED GROUP + tagline in the footer, desktop (lib/fx/footer-fx.js)
  footerFlow: true, // T1 upper footer: its top line draws across, then its blocks rise in one after another, desktop (lib/fx/footer-flow.js)
  footerCurtain: true, // T2 lower footer (copyright + big wordmark) sits still under the page and the page slides up off it, desktop
  wordmarkReveal: true, // F3 the big CONNECTED GROUP rises out from under the footer as you reach the end, desktop (lib/fx/wordmark.js)
  aboutSheen: true, // A2 About hero: a soft light runs across the gold 3D art, then follows the pointer (lib/fx/about-fx.js)
  aboutSheenLoop: true, // A2b desktop: besides following the pointer, the light also runs across the art on its own every 5s while the pointer is away (lib/fx/about-fx.js). false = A2 (one run, then pointer only)
  mAboutSheen: true, // A2c phone About art: the same light runs across on open, then every 5s (components/mobile/MobileView.tsx .m-about2-artbox, app/mobile-fx.css)
  mFounderSettle: true, // N4 phone About: the Ammar Omar photo rises into place as its band scrolls in and lands on the band's bottom edge; never hangs over the next section (lib/fx/m-polish.js). false = B1 parallax (photo drifts down past the band)
  aboutPortrait: false, // A3 About founder photo opens from a circle (the logo's O) to full as the section scrolls in
  aboutHighlight: false, // A4 About founder paragraph reads in word by word on scroll (faded -> full)
  connectThreads: true, // K1 Connect: a thin line links the phone, mail and pin icons on the gold panel, a small light travels along it (lib/fx/connect-fx.js)
  connectLight: true, // K2 Connect: soft warm light on the gold panel follows the pointer, drifts when idle
  connectFields: true, // K3 Connect: form lines draw in; the focused field's line and label turn gold
  mPhoneIcon: true, // N3 phone Connect: clean phone icon (components/mobile/MobileView.tsx PhoneIcon); false = the Figma part (its outer wave sits off)
  mConnectGlow: true, // K5 phone Connect: the wandering panel light is brighter and ~2x faster; the thread light runs phone -> pin in one go, hidden behind the mail icon instead of jumping over it, brighter and faster (lib/fx/m-polish.js). false = K1/K2 as before
  connectSend: true, // K4 Connect: Send Message fills with gold from the reading side on hover
  subsInfinity: true, // I2 Subsidiaries: the 8 companies travel along one big infinity line while the block holds still on scroll; the one at the crossing shows its name + note (lib/fx/subs-infinity.js). false = I1 deck grid
  subsWorld: true, // I4 Subsidiaries: the group and its eight companies as real 3D places, the O of each logo is the door to the next; the page scroll picks the place (lib/fx/subs-world.js, public/subsidiaries-world). Needs subsDeck. Reduced motion or no WebGL2 = I2. false = I2
  subsCaps: true, // I5 Subsidiaries page: every word in capitals (notes, buttons, and the signs, flags, banners and drone words inside the 3D places), desktop + phone (?caps in subsidiaries-world/, .mx-inf--caps, .m-inf--caps). false = only the company names
  subsFastCam: true, // I6 Subsidiaries 3D: the camera reaches the next company in about 1s instead of 2 (?fast in subsidiaries-world/src/main.js). false = the slow flight
  subsLazyBuild: true, // I7 Subsidiaries 3D: only the place ahead is made ready, the others while the visitor stands still, so nothing heavy runs during a move (?lazy in subsidiaries-world/src/main.js). false = all nine at once right after opening
  subsOneScroll: true, // I9 Subsidiaries 3D: one turn of the wheel, one trackpad push, one swipe or one arrow press = exactly one company, however hard or fast it is, as on Connected Flow (lib/fx/subs-world.js). Phones: the picture also runs under the browser's bars. false = I8 on desktop, free scroll on phones
  subsPresses: 3, // I8 Subsidiaries 3D, desktop: Arrow Down presses per company; the wheel is worth the same, 100px a notch (lib/fx/subs-world.js). 0 = 35% of the screen per company, about 8 presses
  footerStyle: "ao" as "figma" | "ao", // U1 footer: "ao" = the Ammar Omar footer (FOOTER-SPEC.md / footer-kit) with Connected Group content, desktop + phone (components/CgFooter.tsx, app/cg-footer.css, lib/fx/cg-footer.js); turns off the old footer effects below. "figma" = the Figma footer + H5/F1-F6/T1/T2/H2/F3
  heroPortrait: true, // F2 phone view on tall screens (taller than 4:5): the hero scroll video plays the vertical 9:16 take (public/hero-seq/p, 1080x1920, 4.7 MB, Higgsfield 17 Dec) instead of cropping the 16:9 one; the 3D logo hand-off cross-fades there (lib/fx/hero-frames.js, lib/fx/m-hero.js). Desktop view (incl. upright tablets) keeps 16:9: its hero box is wide. false = 16:9 frames as before
  heroFrames: "restored" as "old" | "restored", // F1 hero scroll frames: "restored" = Yousef's sharper d-restored set at 1920x1080 (public/hero-seq/r, 8.8 MB), "old" = public/hero-seq/d 1600x900 (5.6 MB). Desktop + mobile
  arTrueLogo: true, // F4 Arabic: the gold 3D logo on About (desktop + phone) and the phone hero photo are never mirrored, so the mark reads A then O (app/fixes.css, app/mobile.css, app/mobile-fx.css, lib/fx/about-fx.js). false = mirrored as before
  heroArTrueLogo: true, // F3 Arabic home hero, desktop: the building reads A then O like the logo, still standing left of the text, and slides to the middle as it turns into the logo; heading and subtitle break in two lines, as in English (public/hero-seq/ra, tools/hero-ar-frames.py, app/fixes.css). Needs heroFrames "restored". false = mirrored building that cross-fades to the right way round
  cursorStyle: "mark" as "arrow" | "logo" | "gold" | "mark", // C7/C8 custom cursor shape: "mark" = C8 Yousef's .cur (20 Dec, public/cursor/arrow-mark.png, the AO mark's striped leg as a gold arrow, tip is the click point), "gold" = Yousef's glowing gold arrow image (20 Dec, public/cursor/arrow-gold.png, tip is the click point), "logo" = C6 left half of the AO mark (Λ, gold), "arrow" = E5 small dark arrow
  subsLineColor: true, // I3 Subsidiaries infinity line: thicker (3px), line + the one-line note take the brand colour of the company at the crossing (SUB_COLORS in components/SubsidiariesDeck.tsx), desktop. false = thin gold line, gold note
  mLogoMark: true, // N2 phone header logo = the full A+O mark (components/LogoMark.tsx). false = the Figma logo part, which shows only the O
  mSubsLineColor: true, // I3 same on portrait phones (lib/fx/m-subs.js, app/mobile-fx.css). false = thin gold line, gold note
  preloaderStyle: "line" as "split" | "curtain" | "portal" | "line", // P preloader + page transition look: "split" = A2/E4 dark diagonal halves, "curtain" = P1 beige curtain, mark fills with %, curved lift, next page name on transitions, "portal" = P2 the O opens into a hole that grows over the screen, "line" = P3 the mark is drawn by a gold line, a horizon line runs across and the screen splits top/bottom; page change closes the halves onto the line (components/Preloader.tsx)
  preloaderSnappy: true, // P3b line preloader: the screen splits right as the line runs across (halves start at 0.2s, not 0.55s; line 0.45s; mark fades at once), and the heading effects wait 0.32s so they don't stall the split on slower laptops (components/Preloader.tsx, app/fixes.css). false = P3 timing ("the line stays alone a moment", Yousef 15 Dec)
  preloaderOnce: false, // P false = the preloader plays on every full page load (refresh / new visit); true = old behaviour, only the first load in a tab (components/Preloader.tsx)
  aboutArtEdge: "top" as "figma" | "clip" | "top", // A1 About hero 3D art at the section edge: "figma" = as before (hard cut a bit inside the next section), "clip" = cut exactly where the hero ends, "top" = whole art floats over the next section
  wordmarkSpot: "dark" as "gold" | "dark", // F3 pointer light on the big wordmark: "gold" = H2 as before, "dark" = letters darken under the pointer
  footerTopFlow: true, // U2 desktop footer top row (brand + Subsidiaries + Support) at Connected Flow's sizes (Yousef's inspect, 21 Dec): grid minmax(0,1fr) 268px 55px inside 1177px, brand flush to the start edge, Support flush to the end; px sizes on big screens (no shrinking on short laptop screens), scales down only under 1280 wide (app/cg-footer.css .cgf--flow). false = U1 sizes (space-around, scale follows screen height)
  footerRtl: true, // U4 Arabic desktop footer mirrored like Connected Flow's: brand far right, then the companies, Support far left (app/cg-footer.css). false = the English column order
  footerReveal: true, // U3 footer reveal as on ammaromar.com, desktop view: the footer waits still under the page and the last section (28px rounded bottom corners + soft shadow) lifts off it; screens 560px tall and up (app/cg-footer.css, lib/fx/cg-footer.js). false = footer follows the page
  mFooterRtl: true, // U4 same in the phone view. false = the English column order
  mFooterReveal: true, // U3 same reveal in the phone view. false = footer follows the page
  footerWmFx: "sheen" as "pattern" | "sheen", // W1 big CONNECTED GROUP under the AO footer, under the pointer: "sheen" = the logo's light stripes (thick band, then thinner + fainter) sit under the pointer and glide after it (lib/fx/cg-footer.js, app/cg-footer.css .cgf-wm--sheen); phones: a slow pass every 5s. "pattern" = the Ammar Omar pattern spot as before
  // ----- meeting of 31 Dec -----
  refreshTop: true, // R1 a refresh opens the page at its top, Subsidiaries at its first place; Back and Forward still return to where the visitor was (lib/RootLayout.tsx). false = the browser's own way
  valuesOneScroll: true, // O1 About values: one wheel turn, swipe or arrow press = exactly one value, desktop + phone (lib/fx/one-scroll.js). false = V2b (free scroll steps through them)
  mLoopSec: 3, // S15 touch screens: seconds between two runs of everything that plays by itself in place of a hover: menu icon, About light, footer name, Subsidiaries places. The one number for all of them; 8 = S5
  mNoTouchFx: true, // P2 phones: nothing answers a tap or a finger except links and buttons that lead somewhere: the Values numbers, the Subsidiaries places and the press effects stay still. Desktop hover untouched. false = as before
  mMenuStays: true, // S16 phones: going down, only the logo leaves; the menu button stays on every page (lib/fx/m-header.js, app/mobile-fx.css). false = both leave
  newsFill: true, // N5 News: the page's sheet always covers the whole first screen, so the footer no longer shows under it (app/fixes.css). false = as tall as its text
  footerLast: true, // U4 the footer never shows before the page's content is over: every page's sheet covers the whole first screen, and when a held scene ends the page (Values, Vision / Mission) its last step covers the screen too (lib/fx/cg-footer.js, app/cg-footer.css). false = the footer can peek out under them
  mFillArt: true, // N6 phones, News + Careers: the gold 3D logo of the About page fills the space the text leaves on the first screen; where the text already fills it, no logo (app/mobile-fx.css). false = text only
  heroLight: true, // L2 home: the page opens after a few hero frames, the rest follow; only the frames around the scroll are kept unpacked in memory (lib/fx/frame-store.js); the 3D logo is built once the page is open (lib/fx/logo-3d.js). false = all 181 first
  lightPaint: true, // L3 film grain without a blend layer over the whole page, and the soft gold drift redrawn 10 times a second instead of 60 (app/fixes.css, app/mobile-fx.css). Same look. false = as before
  mSharp3d: true, // L4 phones: the gold 3D logo is drawn at the screen's own fineness, up to 3x (lib/fx/logo-3d.js). false = 2x at most
  iphoneLight: true, // L7 iPhones only: the gold 3D logo and the hero frames at 2x, and the Subsidiaries places with fewer pixels behind the same picture (lib/fx/iphone.js, ?iphone in subsidiaries-world/src/main.js). false = as on every other phone
  subsLight: true, // L5 Subsidiaries 3D: while nothing moves but the background, it is drawn 30 times a second; full speed for every move, show and pointer; water mirrors every second frame (?light in subsidiaries-world/src/main.js). false = always full
  subsTrueLogos: true, // L6 Subsidiaries 3D: the second colour of each logo as in the company's own file: Capital's bar green, Potential's strokes fading purple, Conversions' palm, Flow's two greys (?true in subsidiaries-world/). false = gold / pink ones
  // T: heading face (desktop, EN). "inter" = current L1 look. "montserrat" = the face of the official
  // subsidiary lockups + footer wordmark. "archivo" = Archivo Expanded, wide architectural grotesk.
  typeFace: "montserrat" as "inter" | "montserrat" | "archivo",
  // M: heading entrance (desktop, replaces typewriter + C1 mask on big headings). "off" = typewriter + C1 as before.
  // "blur" = words come into focus one after another. "stretch" = letters start wide apart and draw together.
  textFx: "blur" as "off" | "blur" | "stretch",
} as const;

export type MotionConfig = typeof motionConfig;
