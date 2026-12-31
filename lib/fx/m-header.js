// E2 sticky header, portrait phones (mobile twin of lib/fx/sticky-nav.js): the header stays on screen,
// hides while scrolling down, comes back on scroll up, and gets a solid backdrop once off the top
// (on home: once the hero has played). S16 mMenuStays: only the logo hides, the menu button stays (CSS). CSS: app/mobile-fx.css.
import { isDesktop, reduced } from "./gsap.js";
import { motionConfig } from "../motion-config";

export default function mount(root) {
  const head = root.querySelector(".view-mobile .m-header");
  if (!head || isDesktop()) return () => {};
  const run = root.querySelector(".view-mobile .m-hero-run");
  const still = reduced();
  let last = window.scrollY, raf = 0;
  const update = () => {
    raf = 0;
    const y = window.scrollY;
    const edge = run ? run.offsetHeight - window.innerHeight * 0.4 : 40;
    head.classList.toggle("is-solid", y > edge);
    if (!still && !document.documentElement.classList.contains("m-menu-open")) {
      if (y > Math.max(edge, 120) && y > last + 4) head.classList.add("is-hidden");
      else if (y < last - 4 || y <= Math.max(edge, 120)) head.classList.remove("is-hidden");
    }
    last = y;
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  // S16: the menu button never left, so only the logo getting the focus brings the logo back
  const onFocus = (e) => { if (!motionConfig.mMenuStays || e.target.closest(".m-logo")) head.classList.remove("is-hidden"); };
  window.addEventListener("scroll", onScroll, { passive: true });
  head.addEventListener("focusin", onFocus);
  update();
  return () => {
    window.removeEventListener("scroll", onScroll);
    head.removeEventListener("focusin", onFocus);
    cancelAnimationFrame(raf);
    head.classList.remove("is-solid", "is-hidden");
  };
}
