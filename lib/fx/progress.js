// E3 Progress line (desktop): thin gold line at the top fills with page scroll.
import { isDesktop } from "./gsap.js";

export default function mount() {
  if (!isDesktop()) return () => {};
  const bar = document.createElement("div");
  bar.className = "mx-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let raf = 0;
  const update = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    bar.remove();
  };
}
