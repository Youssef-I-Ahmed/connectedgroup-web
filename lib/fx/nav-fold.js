// S9 Folding header (desktop view, flag navFold): past the top the logo leaves, and the nav pill with the language
// button gathers into one round button in the corner, the group's own A+O mark in gold. Pointing at it (or a tap,
// or Enter) draws the mark again and pours the pages out beside it, the nearest word first. The same idea as the
// wave on Connected Flow and the fingerprint on Connected Identity. Styles: app/fixes.css "S9".
import { motionConfig } from "../motion-config";

const LOGO = `<svg viewBox="0 0 83 43" aria-hidden="true"><g transform="translate(2.52 1.78)"><path pathLength="1" d="M23.17 12.21L20.31 18.04L19.42 19.65L11.92 32.97L7.93 40.08L0 40.08L9.51 23.6L23.17 0Z"/><path pathLength="1" d="M23.13 15.56L22.57 16.61L15.65 28.7L9.12 40.13L13.71 40.13L15.98 35.95L20.44 27.92L23.13 22.93Z"/><path pathLength="1" d="M23.13 29.99L21.62 32.74L18.97 37.5L17.55 40.13L14.75 40.13L18.71 33.2L22.92 25.86L23.13 25.48Z"/></g><path class="o" pathLength="1" transform="translate(25.68 1.76)" d="M52.78 20.09C52.78 20.41 52.78 20.72 52.75 21.02C52.75 21.14 52.75 21.27 52.75 21.4C52.73 21.61 52.71 21.82 52.67 22.05C52.67 22.15 52.67 22.25 52.65 22.34C52.65 22.51 52.62 22.68 52.6 22.86C52.56 23.09 52.52 23.3 52.49 23.53C52.45 23.77 52.39 24.04 52.34 24.29C52.28 24.6 52.22 24.88 52.13 25.17C52 25.72 51.85 26.26 51.67 26.77C51.57 27.04 51.48 27.29 51.37 27.56C51.27 27.81 51.18 28.06 51.05 28.3C50.96 28.57 50.83 28.82 50.71 29.07C50.23 30.04 49.67 30.98 49.05 31.86C48.89 32.07 48.73 32.29 48.57 32.51C48.4 32.72 48.23 32.93 48.07 33.14C47.93 33.29 47.8 33.44 47.67 33.6C47.54 33.75 47.41 33.9 47.26 34.04C46.7 34.63 46.11 35.18 45.49 35.7C45.19 35.95 44.88 36.2 44.54 36.44C43.89 36.92 43.22 37.34 42.51 37.74C42.01 38.02 41.51 38.27 41 38.49C40.79 38.59 40.59 38.68 40.36 38.78C40.34 38.78 40.31 38.78 40.29 38.8C40.1 38.87 39.91 38.95 39.73 39.01C39.52 39.08 39.34 39.16 39.13 39.22C39.08 39.24 39.04 39.25 38.98 39.25C38.68 39.37 38.4 39.45 38.11 39.52C38.07 39.52 38.05 39.52 38.03 39.52C38.01 39.54 37.99 39.54 37.97 39.54C37.58 39.64 37.19 39.73 36.78 39.81C36.54 39.85 36.3 39.9 36.05 39.94C35.31 40.04 34.56 40.11 33.82 40.13C33.78 40.13 33.72 40.13 33.67 40.13C33.22 40.15 32.75 40.13 32.3 40.13C32.16 40.13 32.02 40.11 31.89 40.1C31.67 40.1 31.43 40.08 31.2 40.04C30.96 40.04 30.72 40 30.48 39.96C30.38 39.94 30.31 39.94 30.22 39.92C29.34 39.77 28.48 39.58 27.64 39.33C28.48 39.58 29.32 39.77 30.2 39.92C30.03 39.9 29.86 39.88 29.69 39.85C29.67 39.85 29.64 39.85 29.6 39.85C26.58 39.29 23.65 38.09 21.02 36.25C19.29 35.07 17.72 33.73 16.26 32.22L16.25 32.22C14.81 30.73 13.43 29.22 12.1 27.63C11.99 27.5 11.86 27.35 11.73 27.2L4.89 18.21L0 12.23L0 0L5.71 7.47L13.69 17.87L13.76 17.96L17.33 22.61C18.26 23.91 19.19 25.13 20.31 26.24L22.48 28.42C24.02 29.83 25.74 30.98 27.64 31.86C27.79 31.92 27.94 31.99 28.11 32.05C28.16 32.05 28.22 32.11 28.29 32.13C28.41 32.16 28.52 32.22 28.63 32.24C29.49 32.58 30.4 32.81 31.33 32.93C31.61 32.99 31.89 33 32.17 33.02C32.3 33.02 32.44 33.04 32.58 33.04C32.73 33.04 32.86 33.04 33.01 33.04L33.11 33.04C40.01 33 45.58 27.25 45.58 20.16C45.58 13.07 39.95 7.26 33.01 7.26C26.08 7.26 21.06 12.38 20.48 18.96L15.24 12.21C15.42 11.72 15.65 11.26 15.89 10.78C19.16 4.4 25.68 0.06 33.22 0.06L33.98 0.06C34.28 0.08 34.56 0.1 34.86 0.13C34.97 0.13 35.08 0.13 35.2 0.15C35.44 0.17 35.68 0.21 35.92 0.25C36.17 0.29 36.43 0.32 36.67 0.36C36.95 0.42 37.23 0.48 37.51 0.54C37.77 0.59 38.01 0.67 38.25 0.73C38.85 0.89 39.44 1.08 40.01 1.3C40.25 1.4 40.47 1.47 40.7 1.59C40.7 1.59 40.72 1.59 40.74 1.59C40.98 1.7 41.2 1.8 41.44 1.91C41.44 1.91 41.46 1.91 41.48 1.91C41.78 2.06 42.06 2.22 42.36 2.37C42.4 2.39 42.43 2.41 42.45 2.45C42.68 2.56 42.9 2.68 43.1 2.81C43.22 2.87 43.33 2.94 43.44 3.02C43.63 3.12 43.79 3.23 43.94 3.34C44.06 3.42 44.15 3.48 44.24 3.54C44.48 3.71 44.73 3.9 44.97 4.09C44.99 4.09 45.01 4.09 45.01 4.11C45.27 4.32 45.53 4.53 45.77 4.74C46.03 4.97 46.29 5.2 46.54 5.43C46.54 5.43 46.54 5.43 46.55 5.45C46.78 5.66 46.96 5.85 47.17 6.06C47.23 6.12 47.26 6.15 47.3 6.21C47.34 6.24 47.37 6.27 47.39 6.31C47.42 6.34 47.61 6.56 47.95 6.94C49 8.16 49.89 9.5 50.62 10.95C50.67 11.07 50.73 11.18 50.79 11.29C50.86 11.47 50.94 11.62 51.01 11.79C51.09 11.94 51.14 12.1 51.22 12.25C51.35 12.58 51.48 12.9 51.59 13.22C51.67 13.42 51.72 13.61 51.78 13.82C51.85 14.01 51.91 14.22 51.96 14.41C52 14.51 52.02 14.58 52.04 14.68C52.11 14.91 52.17 15.14 52.22 15.37C52.28 15.59 52.34 15.82 52.37 16.07C52.45 16.38 52.5 16.7 52.54 17.01C52.54 17.03 52.54 17.05 52.54 17.07C52.6 17.39 52.64 17.72 52.67 18.06C52.71 18.38 52.73 18.71 52.75 19.05L52.75 19.07C52.77 19.42 52.78 19.74 52.78 20.09Z"/></svg>`;

// S12 the thinking of Connected Flow's waves: a menu first, three lines, and the lines are made of the logo and do what it does.
// Three stripes cut on the slope of the A, solid gold at rest; while they move the A's three rays of light run
// through and out of their right ends (they wait outside the window, so nothing is cut when the icon is still).
export const LINES = `<svg class="lines" viewBox="0 0 28 28" aria-hidden="true"><path d="M2.42 4.4H28L25.58 8.6H0Z"/><g transform="translate(18.4 4) skewX(-30)"><svg width="12" height="5"><g class="m rays" style="--p:0"><path d="M-9.3 0h1.9v5h-1.9z"/><path d="M-5.4 0h1.4v5h-1.4z"/><path d="M-2.2 0h0.9v5h-0.9z"/></g></svg></g><path d="M2.42 11.9H22.5L20.08 16.1H0Z"/><g transform="translate(12.9 11.5) skewX(-30)"><svg width="12" height="5"><g class="m rays" style="--p:1"><path d="M-9.3 0h1.9v5h-1.9z"/><path d="M-5.4 0h1.4v5h-1.4z"/><path d="M-2.2 0h0.9v5h-0.9z"/></g></svg></g><path d="M2.42 19.4H17L14.58 23.6H0Z"/><g transform="translate(7.4 19) skewX(-30)"><svg width="12" height="5"><g class="m rays" style="--p:2"><path d="M-9.3 0h1.9v5h-1.9z"/><path d="M-5.4 0h1.4v5h-1.4z"/><path d="M-2.2 0h0.9v5h-0.9z"/></g></svg></g></svg>`;

// S11 a menu icon of three stripes, their ends cut along the two legs of the A (from Yousef's sketches)
const BARS = `<svg class="bars" viewBox="0 0 32 32" aria-hidden="true"><g class="b" style="--p:0"><path d="M3 6H29L25.22 11.4H4.62Z"/></g><g class="b" style="--p:1"><path d="M5.28 13.6H23.68L19.9 19H6.9Z"/></g><g class="b" style="--p:2"><path d="M7.56 21.2H18.36L14.58 26.6H9.18Z"/></g></svg>`;

// S10 the left side of the mark alone, the A with its light stripes: the same shape as the cursor (lib/fx/cursor.js)
// and the light that crosses the footer's big name.
const LEFT = `<svg class="left" viewBox="0 0 57 42" aria-hidden="true"><g transform="translate(2.52 1.78)"><path pathLength="1" d="M23.17 12.21L20.31 18.04L19.42 19.65L11.92 32.97L7.93 40.08L0 40.08L9.51 23.6L23.17 0Z"/><path class="ray" pathLength="1" style="--p:0" d="M23.13 15.56L22.57 16.61L15.65 28.7L9.12 40.13L13.71 40.13L15.98 35.95L20.44 27.92L23.13 22.93Z"/><path class="ray" pathLength="1" style="--p:1" d="M23.13 29.99L21.62 32.74L18.97 37.5L17.55 40.13L14.75 40.13L18.71 33.2L22.92 25.86L23.13 25.48Z"/><path class="ray" pathLength="1" style="--p:2" d="M23.13 34.78L22.49 35.93L21.02 38.57L20.16 40.08L18.63 40.08L20.89 36.2L23.13 32.26Z"/></g><path pathLength="1" d="M25.68 1.76L56.4 41.86L48.5 41.86L25.68 13.99Z"/></svg>`;

/** Runs the icon's parts, and brings each one to rest at the end of its own round. */
export function iconMotion(btn) {
  let moving = false;
  btn.addEventListener("animationiteration", (e) => {
    if (moving) return;
    const part = e.target;
    part.style.animationPlayState = "paused";
    part.getAnimations().forEach((a) => (a.currentTime = 0)); // the event comes a frame or two late: rest exactly on the drawing
  });
  return (on) => {
    moving = on;
    if (on) btn.querySelectorAll(".lines .m").forEach((p) => (p.style.animationPlayState = "running"));
  };
}

/** Touch screens have no hover, so the icon plays by itself every mLoopSec seconds while ready(); keep() = something else wants it running. */
export function playAgain(move, ready, keep = () => false) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let rest = 0;
  const play = () => {
    if (document.hidden || !ready()) return;
    move(true);
    clearTimeout(rest);
    rest = window.setTimeout(() => keep() || move(false), 1600);
  };
  const first = window.setTimeout(play, 1200), loop = window.setInterval(play, motionConfig.mLoopSec * 1000);
  return () => { clearTimeout(first); clearTimeout(rest); clearInterval(loop); };
}

export default function mount({ host, nav, lang }) {
  const ar = document.documentElement.lang === "ar";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "mx-fold";
  btn.innerHTML = { lines: LINES, bars: BARS, left: LEFT, logo: LOGO }[motionConfig.navFoldMark];
  const label = (on) => { btn.setAttribute("aria-expanded", String(on)); btn.setAttribute("aria-label", ar ? (on ? "إخفاء الصفحات" : "عرض الصفحات") : on ? "Hide pages" : "Show pages"); };
  label(false);
  host.prepend(btn);
  host.classList.add("mx-folds");
  [...nav.children].reverse().forEach((a, i) => a.style.setProperty("--d", `${i * 0.03}s`));

  // how far each piece travels from its own place to the button; measured at rest
  const measure = () => {
    const pieces = [nav, lang].filter(Boolean);
    pieces.forEach((p) => { p.style.transition = "none"; p.style.transform = "none"; });
    btn.style.transition = "none"; btn.style.transform = "none";
    const b = btn.getBoundingClientRect(), n = nav.getBoundingClientRect(), rtl = document.documentElement.dir === "rtl";
    host.style.setProperty("--nav-x", `${rtl ? b.right + 8 - n.left : b.left - 8 - n.right}px`);
    host.style.setProperty("--nav-y", `${b.top + b.height / 2 - n.top - n.height / 2}px`);
    if (lang) { const l = lang.getBoundingClientRect(); host.style.setProperty("--lang-x", `${b.left + b.width / 2 - l.left - l.width / 2}px`); host.style.setProperty("--lang-y", `${b.bottom + 8 - l.top}px`); }
    [...pieces, btn].forEach((p) => { p.style.removeProperty("transform"); void p.offsetWidth; p.style.removeProperty("transition"); });
  };
  measure();
  document.fonts?.ready.then(measure);
  window.addEventListener("resize", measure);

  let folded = false, open = false, leaving = 0, finger = false;
  // lines: the icon moves while the header folds and for as long as it is open, then each part finishes its round and rests
  const move = iconMotion(btn);
  const show = (on) => { clearTimeout(leaving); on = on && folded; if (on === open) return; open = on; host.classList.toggle("is-open", on); move(on); label(on); };
  const parts = [btn, nav, lang].filter(Boolean);
  const enter = (e) => { if (e.pointerType !== "touch") show(true); };
  const leave = (e) => { if (e.pointerType !== "touch") { clearTimeout(leaving); leaving = setTimeout(() => show(false), 320); } };
  const down = (e) => { finger = e.pointerType === "touch"; if (!parts.some((p) => p.contains(e.target))) show(false); };
  const click = (e) => show(e.detail && !finger ? true : !open); // a mouse has already opened it by pointing
  const key = (e) => { if (e.key === "Escape" && open) { if (parts.slice(1).some((p) => p.contains(document.activeElement))) btn.focus(); show(false); } };
  const out = (e) => { if (e.relatedTarget && !host.contains(e.relatedTarget)) show(false); };
  parts.forEach((p) => { p.addEventListener("pointerenter", enter); p.addEventListener("pointerleave", leave); });
  btn.addEventListener("click", click);
  const still = matchMedia("(hover: none)").matches ? playAgain(move, () => folded && !open, () => open) : null; // iPad
  document.addEventListener("pointerdown", down);
  document.addEventListener("keydown", key);
  host.addEventListener("focusout", out);

  return {
    set(on) { if (on === folded) return; folded = on; if (!on) show(false); host.classList.toggle("is-folded", on); move(on); if (on) setTimeout(() => open || move(false), 900); },
    stop() {
      clearTimeout(leaving);
      still?.();
      window.removeEventListener("resize", measure);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
      parts.forEach((p) => { p.removeEventListener("pointerenter", enter); p.removeEventListener("pointerleave", leave); });
      [...nav.children].forEach((a) => a.style.removeProperty("--d"));
      btn.remove();
    },
  };
}

/** Phones' small menu: a touch anywhere else puts it away, and that touch does nothing more (it must not follow a link lying under it). */
export function tapAway(isOpen, inside, close) {
  let at = -1e4;
  const down = (e) => {
    at = -1e4;
    if (!isOpen() || (e.target).closest(inside)) return;
    at = e.timeStamp;
    close();
  };
  const click = (e) => { if (e.timeStamp - at < 600) { e.preventDefault(); e.stopPropagation(); } at = -1e4; };
  document.addEventListener("pointerdown", down);
  document.addEventListener("click", click, true);
  return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("click", click, true); };
}
