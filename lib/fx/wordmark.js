// H2 Wordmark (desktop): big "CONNECTED GROUP" under the footer; a light follows the pointer across the letters.
// F3: opts.reveal = the letters rise out from under the footer as the page end comes into view (scrubbed);
//     opts.spot = "gold" (H2) or "dark" (letters darken under the pointer).
import { isDesktop, reduced, setup } from "./gsap.js";

export default function mount(root, opts = {}) {
  if (!isDesktop()) return () => {};
  const wrap = root.querySelector(".view-desktop.cg-wrap");
  if (!wrap) return () => {};
  const el = document.createElement("div");
  el.className = `mx-wordmark mx-wordmark--${opts.spot === "dark" ? "dark" : "gold"}`;
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<span class="mx-wordmark__t">CONNECTED GROUP</span>';
  wrap.appendChild(el);
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const onLeave = () => { el.style.removeProperty("--mx"); el.style.removeProperty("--my"); };
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);
  let tw = null;
  if (opts.reveal && !reduced()) {
    const { gsap } = setup();
    const t = el.querySelector(".mx-wordmark__t");
    tw = gsap.fromTo(t, { yPercent: 70, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
  }
  return () => {
    if (tw) { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); }
    el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); el.remove();
  };
}
