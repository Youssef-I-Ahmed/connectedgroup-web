// E5 Arrow cursor (desktop, fine pointer): a small arrow sits on the pointer, tilts a little with the movement,
// and grows with a gold edge over links and buttons. Text fields keep the native caret.
import { isDesktop, reduced } from "./gsap.js";
import { motionConfig } from "../motion-config";

// C6 logo cursor (cursorStyle "logo", Yousef's Paint sketch 15 Dec): the left half of the AO mark as a Λ.
// Left leg + its three stripes are the mark's own path; the right leg is the mark's diagonal carried straight
// down to the base. The tip of the Λ is the click point (apex at 25.7, 1.8 in the 0 0 57 42 box).
const LOGO_SVG = `<svg viewBox="0 0 57 42" width="36" height="27"><g transform="translate(2.52 1.78)"><path d="M23.17 12.21L20.31 18.04L19.42 19.65L11.92 32.97L7.93 40.08L0 40.08L9.51 23.6L23.17 0ZM23.13 15.56L22.57 16.61L15.65 28.7L9.12 40.13L13.71 40.13L15.98 35.95L20.44 27.92L23.13 22.93ZM23.13 29.99L21.62 32.74L18.97 37.5L17.55 40.13L14.75 40.13L18.71 33.2L22.92 25.86L23.13 25.48ZM23.13 34.78L22.49 35.93L21.02 38.57L20.16 40.08L18.63 40.08L20.89 36.2L23.13 32.26Z"/></g><path d="M25.68 1.76L56.4 41.86L48.5 41.86L25.68 13.99Z"/></svg>`;

export default function mount() {
  if (!isDesktop() || reduced() || !matchMedia("(pointer: fine)").matches) return () => {};
  const d = document.documentElement;
  const el = document.createElement("div");
  const style = motionConfig.cursorStyle;
  el.className = style === "logo" ? "mx-arrow mx-arrow--logo" : style === "gold" ? "mx-arrow mx-arrow--gold"
    : style === "mark" ? "mx-arrow mx-arrow--mark" : "mx-arrow";
  el.setAttribute("aria-hidden", "true");
  // C7 gold cursor: Yousef's glowing arrow (20 Dec), cut from its black background with the glow kept as transparency.
  el.innerHTML = style === "logo" ? LOGO_SVG
    : style === "gold" ? '<img src="/cursor/arrow-gold.png" width="38" height="38" alt="" draggable="false">'
    // C8 mark cursor: Yousef's .cur (20 Dec), the AO mark's striped leg as an arrow, gold with its soft glow.
    : style === "mark" ? '<img src="/cursor/arrow-mark.png" width="40" height="36" alt="" draggable="false">'
    : '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 2l15.5 6.6-6.7 2.2-2.2 6.7z"/></svg>';
  document.body.appendChild(el);
  d.classList.add("mx-cursor-on");
  // Position is 1:1 with the pointer (no lag, clicks land where the tip is); only a small tilt
  // (max 30deg) leans toward horizontal movement and settles back when the pointer stops.
  let x = -100, y = -100, px = x, tilt = 0, raf = 0, shown = false;
  const loop = () => {
    const vx = x - px; px = x;
    const target = Math.max(-30, Math.min(30, vx * 1.5));
    tilt += (target - tilt) * 0.15;
    el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt.toFixed(2)}deg)`;
    raf = Math.abs(tilt) > 0.1 || Math.abs(vx) > 0 ? requestAnimationFrame(loop) : 0;
  };
  const onMove = (e) => {
    x = e.clientX; y = e.clientY;
    if (!shown) { px = x; shown = true; el.classList.add("is-on"); }
    if (!raf) raf = requestAnimationFrame(loop);
    const t = e.target instanceof Element ? e.target : null;
    el.classList.toggle("is-link", !!t?.closest("a, button, [role=button], label"));
    el.classList.toggle("is-text", !!t?.closest("input, textarea, select, [contenteditable]"));
  };
  const onLeave = () => { el.classList.remove("is-on"); shown = false; };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerleave", onLeave);
    d.classList.remove("mx-cursor-on");
    el.remove();
  };
}
