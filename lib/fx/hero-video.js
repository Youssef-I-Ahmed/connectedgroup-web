// F1 Hero scroll video (home, desktop). The hero photo box gets a canvas that plays a frame
// sequence (dusk -> morning -> building morphs into the gold logo, Higgsfield Seedance 2.5)
// scrubbed by scroll while the page is pinned. Flag off / reduced motion = Figma photo as before.
// Frames: public/hero-seq/d/001..181.webp (1600x900, 12fps). Loaded coarse-to-fine so any
// scroll position has a nearby frame quickly; the poster (frame 1) is set in CSS (no flash).
import { motionConfig } from "../motion-config";
import { setup, reduced, stableHeight, isDesktop } from "./gsap.js";

const N = 181;
const SEQ = motionConfig.heroFrames === "restored" ? "r" : "d"; // r = Yousef's restored frames at 1920x1080 (15 Dec), d = the old 1600x900 set
const src = (i) => `/hero-seq/${SEQ}/${String(i + 1).padStart(3, "0")}.webp`;
// Frame landmarks in the clip (12fps): sky is dark until ~5s, morph runs ~8s-11s, logo holds after.
const DARK_END = 52;
const TEXT_FADE = [92, 112];
const TINT = [126, 160];
// AR: the hero box is mirrored (Figma AR layout), so the building sits left of the text. The logo
// must not read mirrored, so during the morph the canvas cross-fades to an un-mirrored draw.
const UNMIRROR = [100, 120];
export const PIN_VH = 2.8; // scroll distance of the pin, in viewport heights
export const HERO_PIN_ID = "cg-hero-pin";

function heroPinDistance(hero) {
  const height = stableHeight(motionConfig.stableVh);
  const touch = window.matchMedia("(any-pointer: coarse)").matches;
  return Math.round((touch ? Math.min(height, hero.offsetHeight) : height) * PIN_VH);
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));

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

  // ---- frames, coarse to fine ----
  const imgs = new Array(N);
  const ok = new Uint8Array(N);
  let alive = true;
  let current = 0;
  const order = [];
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
  if (!order.includes(N - 1)) order.splice(1, 0, N - 1);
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
    im.src = src(i);
    imgs[i] = im;
  };
  for (let k = 0; k < 6; k++) pump();

  // ---- drawing ----
  let cw = 0, ch = 0;
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.round(host.clientWidth * dpr);
    const height = Math.round(host.clientHeight * dpr);
    if (width === cw && height === ch) return;
    cw = width;
    ch = height;
    canvas.width = cw;
    canvas.height = ch;
    drawn = "";
    draw(current);
  };
  const nearest = (i) => {
    for (let d = 0; d < N; d++) {
      if (i - d >= 0 && ok[i - d]) return i - d;
      if (i + d < N && ok[i + d]) return i + d;
    }
    return -1;
  };
  const rtl = document.documentElement.dir === "rtl";
  let drawn = "";
  function draw(i) {
    const j = nearest(i);
    if (j < 0 || !cw) return;
    const flip = rtl ? clamp01((i - UNMIRROR[0]) / (UNMIRROR[1] - UNMIRROR[0])) : 0;
    const key = `${j}|${cw}x${ch}|${flip.toFixed(2)}`;
    if (key === drawn) return;
    const im = imgs[j];
    const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx2d.globalAlpha = 1;
    ctx2d.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    if (flip > 0) {
      ctx2d.save();
      ctx2d.globalAlpha = flip;
      ctx2d.translate(cw, 0);
      ctx2d.scale(-1, 1);
      ctx2d.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
      ctx2d.restore();
    }
    drawn = key;
    host.classList.add("is-live");
  }

  // ---- scroll ----
  const apply = (p) => {
    const f = Math.round(p * (N - 1));
    current = f;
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
  size();
  apply(0);
  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => {
    alive = false;
    ro.disconnect();
    gctx.revert();
    host.remove();
    wrap.style.removeProperty("--mx-hero-pin");
    main.classList.remove("mx-hv-dark");
    if (text) text.style.opacity = "";
    root.classList.remove("mx-hv-on");
  };
}
