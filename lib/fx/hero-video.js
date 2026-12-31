// F1 Hero scroll video (home, desktop). The hero photo box gets a canvas that plays a frame
// sequence (dusk -> morning -> building morphs into the gold logo, Higgsfield Seedance 2.5)
// scrubbed by scroll while the page is pinned. Flag off / reduced motion = Figma photo as before.
// Frames: public/hero-seq/d/001..181.webp (1600x900, 12fps). Loaded coarse-to-fine so any
// scroll position has a nearby frame quickly; the poster (frame 1) is set in CSS (no flash).
import { motionConfig } from "../motion-config";
import { setup, reduced, stableHeight, isDesktop } from "./gsap.js";
import { frameStore, canStore } from "./frame-store.js";

export const HERO_FRAME_COUNT = 181;
const N = HERO_FRAME_COUNT;
const SEQ = motionConfig.heroFrames === "restored" ? "r" : "d"; // r = Yousef's restored frames at 1920x1080 (15 Dec), d = the old 1600x900 set
// F3 heroArTrueLogo: AR plays its own frames (public/hero-seq/ra, tools/hero-ar-frames.py) until the
// building has slid from the left to the middle; from there on they are the same frames as EN.
const AR_FRAMES = 139;
const AR_TRUE = !!motionConfig.heroArTrueLogo && SEQ === "r";
const src = (i, ar) => `/hero-seq/${ar && i < AR_FRAMES ? "ra" : SEQ}/${String(i + 1).padStart(3, "0")}.webp`;
// Frame landmarks in the clip (12fps): sky is dark until ~5s, morph runs ~8s-11s, logo holds after.
const DARK_END = 52;
const TEXT_FADE = [92, 112];
const TINT = [126, 160];
// AR with heroArTrueLogo off: the hero box is mirrored (Figma AR layout), so the building sits left of the text. The logo
// must not read mirrored, so during the morph the canvas cross-fades to an un-mirrored draw.
const UNMIRROR = [100, 120];
const REFRAME = [108, 160];
const FRAME_WIDTH = 1600;
const FRAME_HEIGHT = 900;
export const PIN_VH = 2.8; // scroll distance of the pin, in viewport heights
export const HERO_PIN_ID = "cg-hero-pin";
// Bounds of the monogram in frame 181, as fractions of the video frame.
export const HERO_LOGO_BOX = [0.2275, 0.2667, 0.7538, 0.8111];

function heroPinDistance(hero) {
  const height = stableHeight(motionConfig.stableVh);
  const touch = window.matchMedia("(any-pointer: coarse)").matches;
  return Math.round((touch ? Math.min(height, hero.offsetHeight) : height) * PIN_VH);
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));

function frameRect(width, height, visibleHeight, frame) {
  const cover = Math.max(width / FRAME_WIDTH, height / FRAME_HEIGHT);
  const coverWidth = FRAME_WIDTH * cover;
  const coverHeight = FRAME_HEIGHT * cover;
  const coverX = (width - coverWidth) / 2;
  const coverY = (height - coverHeight) / 2;
  const [left, top, right, bottom] = HERO_LOGO_BOX;
  const padding = Math.min(24, visibleHeight * 0.08);
  if (frame <= REFRAME[0] || (
    coverY + coverHeight * top >= padding
    && coverY + coverHeight * bottom <= visibleHeight - padding
    && coverX + coverWidth * left >= padding
    && coverX + coverWidth * right <= width - padding
  )) {
    return { x: coverX, y: coverY, w: coverWidth, h: coverHeight, reframe: 0 };
  }

  const t = clamp01((frame - REFRAME[0]) / (REFRAME[1] - REFRAME[0]));
  const reframe = t * t * (3 - 2 * t);
  const fit = Math.min(
    cover,
    (width - 2 * padding) / (FRAME_WIDTH * (right - left)),
    (visibleHeight - 2 * padding) / (FRAME_HEIGHT * (bottom - top)),
  );
  const scale = cover + (fit - cover) * reframe;
  const w = FRAME_WIDTH * scale, h = FRAME_HEIGHT * scale;
  const fitY = (visibleHeight - FRAME_HEIGHT * fit * (top + bottom)) / 2;
  return { x: (width - w) / 2, y: coverY + (fitY - coverY) * reframe, w, h, reframe };
}

export default function mount(root) {
  const main = root.querySelector(".view-desktop .cg-page.cg-home");
  const hero = main && main.querySelector(".n-3-840");
  const text = main && main.querySelector(".n-3-160");
  if (!main || !hero || reduced()) return () => {};
  if (!isDesktop()) return () => {};
  const { gsap, ScrollTrigger } = setup();
  const wrap = main.parentElement;

  const host = document.createElement("div");
  host.className = "mx-hv";
  const canvas = document.createElement("canvas");
  const tint = document.createElement("div");
  tint.className = "mx-hv-tint";
  host.append(canvas, tint);
  hero.appendChild(host);
  const ctx2d = canvas.getContext("2d");

  const rtl = document.documentElement.dir === "rtl";
  const arTrue = rtl && AR_TRUE;

  // ---- frames, coarse to fine ----
  const imgs = new Array(N);
  const ok = new Uint8Array(N);
  let alive = true;
  let current = 0;
  const order = [0, N - 1];
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
  let next = 0;
  const pump = () => {
    if (!alive || next >= order.length) return;
    const i = order[next++];
    const im = new Image();
    im.decoding = "async";
    im.onload = () => {
      ok[i] = 1;
      if (Math.abs(i - current) < 3) draw(current);
      pump();
    };
    im.onerror = pump;
    im.src = src(i, arTrue);
    imgs[i] = im;
  };
  const store = motionConfig.heroLight && canStore() // L2
    ? frameStore(N, (i) => src(i, arTrue), { ahead: 8, loads: 6, ready: () => { drawn = ""; draw(current); } }) : null;
  if (!store) for (let k = 0; k < 6; k++) pump();

  // ---- drawing ----
  let cw = 0, ch = 0, cssWidth = 0, cssHeight = 0, visibleHeight = 0;
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = host.clientWidth, height = host.clientHeight;
    const visible = Math.min(height, stableHeight(motionConfig.stableVh));
    const pixelWidth = Math.round(width * dpr), pixelHeight = Math.round(height * dpr);
    if (width === cssWidth && height === cssHeight && visible === visibleHeight && pixelWidth === cw && pixelHeight === ch) return;
    cssWidth = width;
    cssHeight = height;
    visibleHeight = visible;
    if (cw !== pixelWidth) canvas.width = cw = pixelWidth;
    if (ch !== pixelHeight) canvas.height = ch = pixelHeight;
    drawn = "";
    draw(current);
  };
  // The video and Three.js must use the same frame even when the hero is taller than the screen.
  hero.__mxFrameRect = () => {
    const r = host.getBoundingClientRect();
    const f = frameRect(cssWidth, cssHeight, visibleHeight, N - 1);
    return [r.left + f.x, r.top + f.y, f.w, f.h];
  };
  const nearest = (i) => {
    for (let d = 0; d < N; d++) {
      if (i - d >= 0 && ok[i - d]) return i - d;
      if (i + d < N && ok[i + d]) return i + d;
    }
    return -1;
  };
  let drawn = "";
  let logoBackdrop = null;
  hero.__mxSetLogoBackdrop = (image) => {
    if (logoBackdrop === image) return;
    logoBackdrop = image;
    drawn = "";
    draw(current);
  };
  function draw(i) {
    const backdrop = i === N - 1 && logoBackdrop;
    const got = store && !backdrop ? store.frame(i) : null;
    const j = backdrop ? N - 1 : store ? (got ? got.i : -1) : nearest(i);
    if (j < 0 || !cw || !ch) return;
    const flip = rtl && !arTrue ? clamp01((i - UNMIRROR[0]) / (UNMIRROR[1] - UNMIRROR[0])) : 0;
    const f = frameRect(cssWidth, cssHeight, visibleHeight, i);
    const key = `${j}|${flip.toFixed(2)}|${f.reframe.toFixed(3)}`;
    if (key === drawn) return;
    const im = backdrop || (got ? got.im : imgs[j]);
    const sx = cw / cssWidth, sy = ch / cssHeight;
    const x = f.x * sx, y = f.y * sy, w = f.w * sx, h = f.h * sy;
    ctx2d.clearRect(0, 0, cw, ch);
    ctx2d.drawImage(im, x, y, w, h);
    if (flip > 0) {
      ctx2d.save();
      ctx2d.globalAlpha = flip;
      ctx2d.translate(cw, 0);
      ctx2d.scale(-1, 1);
      ctx2d.drawImage(im, x, y, w, h);
      ctx2d.restore();
    }
    if (f.reframe > 0) {
      // Feather any exposed frame edges into the same warm backdrop as the mobile hero.
      ctx2d.globalCompositeOperation = "destination-out";
      const edgeX = w * 0.1 * f.reframe, edgeY = h * 0.14 * f.reframe;
      for (const [x1, y1, x2, y2] of [
        [x, 0, x + edgeX, 0], [x + w, 0, x + w - edgeX, 0],
        [0, y, 0, y + edgeY], [0, y + h, 0, y + h - edgeY],
      ]) {
        const edge = ctx2d.createLinearGradient(x1, y1, x2, y2);
        edge.addColorStop(0, "#000");
        edge.addColorStop(1, "transparent");
        ctx2d.fillStyle = edge;
        ctx2d.fillRect(0, 0, cw, ch);
      }
      ctx2d.globalCompositeOperation = "destination-over";
      const backdrop = ctx2d.createLinearGradient(0, 0, 0, visibleHeight * sy);
      backdrop.addColorStop(0, "#b2946f");
      backdrop.addColorStop(0.5, "#c5ab8b");
      backdrop.addColorStop(1, "#cfba9d");
      ctx2d.fillStyle = backdrop;
      ctx2d.fillRect(0, 0, cw, ch);
      ctx2d.globalCompositeOperation = "source-over";
    }
    drawn = key;
    host.classList.add("is-live");
  }

  // ---- scroll ----
  const apply = (p) => {
    const f = Math.round(p * (N - 1));
    current = f;
    store?.want(f);
    if (f >= TEXT_FADE[0]) root.classList.add("mx-hv-advanced");
    draw(f);
    main.classList.toggle("mx-hv-dark", f < DARK_END);
    if (text) text.style.opacity = String(1 - clamp01((f - TEXT_FADE[0]) / (TEXT_FADE[1] - TEXT_FADE[0])));
    tint.style.opacity = String(clamp01((f - TINT[0]) / (TINT[1] - TINT[0])));
  };

  const gctx = gsap.context(() => {
    ScrollTrigger.create({
      id: HERO_PIN_ID,
      trigger: main,
      start: "top top",
      end: () => `+=${heroPinDistance(hero)}`,
      pin: main,
      pinSpacing: true,
      scrub: true,
      refreshPriority: 10, // first: everything below is measured with the pin spacing in place
      invalidateOnRefresh: true,
      onUpdate: (st) => apply(st.progress),
      onRefresh: (st) => {
        wrap.style.setProperty("--mx-hero-pin", `${st.end - st.start}px`);
        apply(st.progress);
      },
    });
  });
  root.classList.add("mx-hv-on");
  const ro = new ResizeObserver(size);
  ro.observe(host);
  window.addEventListener("resize", size);
  size();
  apply(0);
  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => {
    alive = false;
    store?.stop();
    ro.disconnect();
    window.removeEventListener("resize", size);
    gctx.revert();
    host.remove();
    delete hero.__mxFrameRect;
    delete hero.__mxSetLogoBackdrop;
    wrap.style.removeProperty("--mx-hero-pin");
    main.classList.remove("mx-hv-dark");
    if (text) text.style.opacity = "";
    root.classList.remove("mx-hv-on", "mx-hv-advanced");
  };
}
