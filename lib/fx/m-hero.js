// F1 hero scroll video, portrait phones (mobile twin of lib/fx/hero-video.js). The same frame sequence
// (dusk -> morning -> the building morphs into the gold logo) plays with scroll while the hero holds
// still (CSS sticky inside .m-hero-run, which is made PIN_VH screens taller).
// Portrait framing: the 16:9 frames start as "cover" on the building, and during the morph the camera
// pulls back so the whole logo fits the screen width; the frame's edges feather into the video's own
// warm backdrop, so there is no hard edge. Reduced motion / flag off: the photo hero as before.
import { motionConfig } from "../motion-config";
import { iphoneLight } from "./iphone.js";
import { setup, reduced, isDesktop, stickyScroll } from "./gsap.js";
import { PIN_VH } from "./hero-video.js";
import { HERO_FRAME_COUNT as N, heroSequence, frameSrc } from "./hero-frames.js";
import { frameStore, canStore } from "./frame-store.js";

const TEXT_FADE = [84, 108];
const ZOOM = [96, 150]; // frames over which the camera pulls back to the whole logo
const TINT = [126, 160];
const LOGO_FILL = 0.86; // logo width / screen width at the end
// backdrop = the video's last frame tones (top -> bottom), also app/mobile-fx.css --m-vbg
const BG = [[0, "rgb(178,148,111)"], [0.2, "rgb(185,159,125)"], [0.5, "rgb(197,171,139)"], [0.8, "rgb(205,183,154)"], [1, "rgb(207,186,157)"]];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function mount(root, opts = {}) {
  const run = root.querySelector(".view-mobile.mp-home .m-hero-run");
  const hero = run && run.querySelector(".m-hero");
  const text = hero && hero.querySelector(".m-hero-text");
  if (!hero || reduced() || isDesktop()) return () => {};
  const { gsap, ScrollTrigger } = setup();
  // F2 heroPortrait: tall phones play the 9:16 take (hero-frames.js); it already fills the screen,
  // so the camera stays on "cover" until the logo needs to fit the width.
  const seq = heroSequence();
  const src = (i) => frameSrc(seq, i);
  const FW = seq.width, FH = seq.height, LOGO = seq.logoBox, DARK_END = seq.darkEnd;

  const host = document.createElement("div");
  host.className = "m-hv";
  host.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas");
  const shade = document.createElement("div");
  shade.className = "m-hv-shade";
  const tint = document.createElement("div");
  tint.className = "m-hv-tint";
  host.append(canvas, shade, tint);
  const cue = document.createElement("div");
  cue.className = "m-hv-cue";
  cue.setAttribute("aria-hidden", "true");
  hero.prepend(host);
  hero.append(cue);
  const ctx = canvas.getContext("2d");
  const off = document.createElement("canvas"); // frame + feather mask, composited onto the backdrop
  const octx = off.getContext("2d");

  // ---- frames, coarse to fine (frame 1 first so the hero is never empty) ----
  const imgs = new Array(N), ok = new Uint8Array(N);
  let alive = true, current = 0, next = 0;
  const order = [0, N - 1];
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
  const pump = () => {
    if (!alive || next >= order.length) return;
    const i = order[next++];
    const im = new Image();
    im.decoding = "async";
    im.onload = () => { ok[i] = 1; if (Math.abs(i - current) < 3) { drawn = ""; draw(current); } pump(); };
    im.onerror = pump;
    im.src = src(i);
    imgs[i] = im;
  };
  let cw = 0, ch = 0, dpr = 1, drawn = "";
  const store = motionConfig.heroLight && canStore() // L2
    ? frameStore(N, src, { ahead: 5, loads: 4, ready: () => { drawn = ""; draw(current); } }) : null;
  if (!store) for (let k = 0; k < 4; k++) pump();
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, motionConfig.mSharp3d && seq.portrait && !iphoneLight() ? FW / Math.max(1, hero.clientWidth) : 2, 3); // no finer than the frames themselves
    cw = Math.round(hero.clientWidth * dpr);
    ch = Math.round(hero.clientHeight * dpr);
    canvas.width = off.width = cw;
    canvas.height = off.height = ch;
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
  // where the frame (FW x FH layout units) sits for frame i (canvas px): cover -> logo fits the width
  const frameRect = (i) => {
    const s0 = Math.max(cw / FW, ch / FH);
    const s1 = (cw * LOGO_FILL) / (FW * (LOGO[2] - LOGO[0]));
    // the vertical take: keep "cover" (no zoom, no feathered edges) when the logo already fits
    const z = seq.portrait && s1 >= s0 ? 0 : ease(clamp01((i - ZOOM[0]) / (ZOOM[1] - ZOOM[0])));
    const s = s0 * Math.pow(s1 / s0, z);
    const fx = 0.5 + ((LOGO[0] + LOGO[2]) / 2 - 0.5) * z, fy = 0.5 + ((LOGO[1] + LOGO[3]) / 2 - 0.5) * z;
    const w = FW * s, h = FH * s;
    return { x: cw / 2 - fx * w, y: ch * (0.5 + 0.04 * z) - fy * h, w, h, z };
  };
  // for the 3D logo hand-off (lib/fx/logo-3d.js): the last frame's rect in CSS px, viewport coords
  hero.__mxFrameRect = () => {
    const r = hero.getBoundingClientRect(), f = frameRect(N - 1);
    return [r.left + f.x / dpr, r.top + f.y / dpr, f.w / dpr, f.h / dpr];
  };
  hero.__mxLogoBox = LOGO;
  hero.__mxFrameAspect = FW / FH;
  let logoBackdrop = null;
  // the logo-free frame 181 backdrop (logo-3d.js) only matches the 16:9 take
  if (!seq.portrait) hero.__mxSetLogoBackdrop = (image) => {
    if (logoBackdrop === image) return;
    logoBackdrop = image;
    hero.classList.toggle("m-hv-reconstructed", !!image);
    drawn = "";
    draw(current);
  };
  const bg = () => {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    BG.forEach(([o, c]) => g.addColorStop(o, c));
    return g;
  };
  function draw(i) {
    const backdrop = i === N - 1 && logoBackdrop;
    const got = store && !backdrop ? store.frame(i) : null;
    const j = backdrop ? N - 1 : store ? (got ? got.i : -1) : nearest(i);
    if (j < 0 || !cw) return;
    const r = frameRect(i);
    const key = `${j}|${cw}x${ch}|${r.z.toFixed(3)}`;
    if (key === drawn) return;
    drawn = key;
    const im = backdrop || (got ? got.im : imgs[j]);
    if (r.z <= 0) { ctx.drawImage(im, r.x, r.y, r.w, r.h); return; }
    // feather the frame's edges into the backdrop once it no longer covers the screen
    octx.globalCompositeOperation = "source-over";
    octx.clearRect(0, 0, cw, ch);
    octx.drawImage(im, r.x, r.y, r.w, r.h);
    octx.globalCompositeOperation = "destination-in";
    const fy = r.h * 0.16 * r.z, fxw = r.w * 0.1 * r.z;
    const gv = octx.createLinearGradient(0, r.y, 0, r.y + r.h);
    gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(Math.min(0.49, fy / r.h), "#000");
    gv.addColorStop(Math.max(0.51, 1 - fy / r.h), "#000"); gv.addColorStop(1, "rgba(0,0,0,0)");
    octx.fillStyle = gv; octx.fillRect(0, 0, cw, ch);
    const gh = octx.createLinearGradient(r.x, 0, r.x + r.w, 0);
    gh.addColorStop(0, "rgba(0,0,0,0)"); gh.addColorStop(Math.min(0.49, fxw / r.w), "#000");
    gh.addColorStop(Math.max(0.51, 1 - fxw / r.w), "#000"); gh.addColorStop(1, "rgba(0,0,0,0)");
    octx.fillStyle = gh; octx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = bg();
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(off, 0, 0);
  }

  // ---- scroll ----
  const l3 = !!opts.logo3d;
  const apply = (p) => {
    const f = Math.round(p * (N - 1));
    current = f;
    store?.want(f);
    draw(f);
    hero.classList.toggle("is-dark", f < DARK_END);
    const tf = clamp01((f - TEXT_FADE[0]) / (TEXT_FADE[1] - TEXT_FADE[0]));
    if (text) { text.style.opacity = String(1 - tf); text.style.transform = `translate3d(0, ${(-40 * tf).toFixed(1)}px, 0)`; }
    cue.style.opacity = String(1 - clamp01(p * 12));
    if (!l3) tint.style.opacity = String(clamp01((f - TINT[0]) / (TINT[1] - TINT[0])) * 0.55);
  };

  run.style.height = `calc(100lvh * ${1 + PIN_VH})`; // lvh = the screen with the address bar hidden, so no band shows under the hero
  root.classList.add("m-hv-on");
  const st = ScrollTrigger.create({
    ...stickyScroll(run, hero),
    refreshPriority: 10,
    onUpdate: (s) => apply(s.progress),
    onRefresh: (s) => apply(s.progress),
  });
  const ro = new ResizeObserver(size);
  ro.observe(hero);
  size();
  apply(0);
  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => {
    alive = false;
    store?.stop();
    ro.disconnect();
    st.kill();
    host.remove(); cue.remove();
    delete hero.__mxFrameRect;
    delete hero.__mxSetLogoBackdrop;
    delete hero.__mxLogoBox;
    delete hero.__mxFrameAspect;
    run.style.height = "";
    hero.classList.remove("is-dark", "m-hv-reconstructed");
    if (text) { text.style.opacity = ""; text.style.transform = ""; }
    root.classList.remove("m-hv-on");
    gsap.delayedCall(0, () => ScrollTrigger.refresh());
  };
}
