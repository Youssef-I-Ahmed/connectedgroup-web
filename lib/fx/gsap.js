// Shared GSAP setup for lib/fx/* effects. Registers plugins once and exposes helpers.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

let ready = false;
export function setup() {
  if (!ready && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    ready = true;
  }
  return { gsap, ScrollTrigger, SplitText };
}

export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isDesktop = () => window.matchMedia("(min-width: 768px)").matches;
// Visible page root for the current view (desktop Figma clone or mobile view).
export const desktopPage = (root) => root.querySelector(".view-desktop .cg-page > div");
export const mobileView = (root) => root.querySelector(".view-mobile");

// Figma "appear" moves blocks by 150 units; re-measure triggers once they settle.
export function mountRefreshOnAppear(root) {
  const { ScrollTrigger } = setup();
  let t;
  const onEnd = (e) => {
    if (!(e.target instanceof Element) || !e.target.hasAttribute("data-appear")) return;
    clearTimeout(t);
    t = setTimeout(() => ScrollTrigger.refresh(), 120);
  };
  const onLoad = () => ScrollTrigger.refresh();
  root.addEventListener("transitionend", onEnd);
  window.addEventListener("load", onLoad);
  document.fonts?.ready.then(onLoad);
  return () => {
    clearTimeout(t);
    root.removeEventListener("transitionend", onEnd);
    window.removeEventListener("load", onLoad);
  };
}
