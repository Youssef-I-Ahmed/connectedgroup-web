// E1 Lenis Smooth Scroll: inertial wheel scrolling, synced with ScrollTrigger. Touch stays native.
import Lenis from "lenis";
import { setup, reduced } from "./gsap.js";

export default function mount() {
  if (reduced()) return () => {};
  const { gsap, ScrollTrigger } = setup();
  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  window.lenis = lenis; // H5 back to top scrolls through Lenis
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  // Pause while the mobile menu is open
  const mo = new MutationObserver(() => {
    if (document.documentElement.classList.contains("m-menu-open")) lenis.stop();
    else lenis.start();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => {
    mo.disconnect();
    gsap.ticker.remove(tick);
    lenis.destroy();
    if (window.lenis === lenis) delete window.lenis;
  };
}
