// E5 Arrow cursor (desktop, fine pointer): a small arrow sits on the pointer, tilts a little with the movement,
// and grows with a gold edge over links and buttons. Text fields keep the native caret.
import { isDesktop, reduced } from "./gsap.js";

export default function mount() {
  if (!isDesktop() || reduced() || !matchMedia("(pointer: fine)").matches) return () => {};
  const d = document.documentElement;
  const el = document.createElement("div");
  el.className = "mx-arrow";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 2l15.5 6.6-6.7 2.2-2.2 6.7z"/></svg>';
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
