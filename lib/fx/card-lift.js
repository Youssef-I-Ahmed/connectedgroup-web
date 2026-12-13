// G1 Card lift + edge glow (desktop): Vision / Mission cards rise on hover and a gold light follows the pointer.
import { isDesktop } from "./gsap.js";

const CARDS = ".n-3-2058, .n-3-2063, .n-8-6213, .n-8-6218";

export default function mount(root) {
  if (!isDesktop()) return () => {};
  const cards = [...root.querySelectorAll(`.view-desktop :is(${CARDS})`)];
  const onMove = (e) => {
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${e.clientX - r.left}px`);
    c.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  cards.forEach((c) => { c.classList.add("mx-lift"); c.addEventListener("pointermove", onMove); });
  return () => cards.forEach((c) => { c.classList.remove("mx-lift"); c.removeEventListener("pointermove", onMove); });
}
