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
// Desktop view = wide screens + every phone held sideways (the Figma desktop frame scales to the width).
// Portrait phones get the mobile view. Keep in step with the @media rules in app/*.css.
export const DESKTOP_MQ = "(min-width: 768px), (orientation: landscape) and (min-width: 520px)";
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

// X2 stable viewport height (flag stableVh). On phones and tablets the browser's address bar slides in and out while
// scrolling, which changes window.innerHeight by ~50px many times a second. Anything sized from it (hero pin length,
// 3D logo canvas) then jumped back and forth: the "vibration" on a sideways phone (Yousef 15 Dec). Touch screens keep
// the height measured at load and only re-measure when the width changes (turning the device). Mouse screens: live.
let _sw = 0, _sh = 0;
export function stableHeight(on) {
  if (typeof window === "undefined") return 0;
  if (!on || !window.matchMedia("(hover: none) and (pointer: coarse)").matches) return window.innerHeight;
  if (window.innerWidth !== _sw || !_sh) { _sw = window.innerWidth; _sh = window.innerHeight; }
  else _sh = Math.max(_sh, window.innerHeight); // keep the taller one (bar hidden), like 100lvh
  return _sh;
}

// X4 touch scroll sync (flag touchScrollSync). On a phone/tablet the browser scrolls on its own thread, while the
// pinned hero, the frame video and the fixed 3D logo canvas are moved by script one frame later, so they wobble against
// the page as you swipe (the sideways-phone "vibration", Yousef 15 Dec). ScrollTrigger.normalizeScroll moves the
// scroll onto the same thread as the effects (keeps the swipe momentum) and also stops the address bar sliding.
// Touch screens in the desktop view only (sideways phones, tablets); portrait phones and mouse screens unchanged.
export function mountTouchScrollSync() {
  const { ScrollTrigger } = setup();
  if (!window.matchMedia("(hover: none) and (pointer: coarse)").matches) return () => {};
  ScrollTrigger.normalizeScroll(true);
  return () => ScrollTrigger.normalizeScroll(false);
}
