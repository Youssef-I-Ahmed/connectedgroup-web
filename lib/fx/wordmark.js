// H2 Wordmark (desktop): big "CONNECTED GROUP" under the footer; a gold light follows the pointer across the letters.
import { isDesktop } from "./gsap.js";

export default function mount(root) {
  if (!isDesktop()) return () => {};
  const wrap = root.querySelector(".view-desktop.cg-wrap");
  if (!wrap) return () => {};
  const el = document.createElement("div");
  el.className = "mx-wordmark";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<span class="mx-wordmark__t">CONNECTED GROUP</span>';
  wrap.appendChild(el);
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  el.addEventListener("pointermove", onMove);
  return () => { el.removeEventListener("pointermove", onMove); el.remove(); };
}
