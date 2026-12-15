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
// V1 (15 Dec): desktop view = 1100px+ wide, or landscape 900px+ wide and 500px+ tall (laptops, iPad landscape).
// Everything else gets the phone view: phones (portrait AND sideways, they are under 500px tall), iPad/tablets held upright.
// Before: every screen 768+ wide or sideways got the 1280 desktop frame, tiny on an upright iPad and 300px tall on a sideways phone.
// Keep in step with the @media rules in app/*.css (same three numbers).
export const DESKTOP_MQ = "(min-width: 1100px), (orientation: landscape) and (min-width: 900px) and (min-height: 500px)";
export const isDesktop = () => window.matchMedia(DESKTOP_MQ).matches;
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
