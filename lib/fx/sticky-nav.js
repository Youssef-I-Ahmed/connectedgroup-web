// E2 Smart Sticky Nav (desktop): the Figma nav pill + language pill stay on screen,
// hide while scrolling down, come back on scroll up, and get a solid backdrop once off the hero.
// <body> is a size container (for --u), which traps position:fixed, so the pills are moved
// into a fixed host that is a sibling of <body> and is itself the --u container.
import { desktopPage, reduced } from "./gsap.js";
import { motionConfig } from "../motion-config";
import mountFold from "./nav-fold.js";

export default function mount(root) {
  const page = desktopPage(root);
  if (!page) return () => {};
  const nav = [...page.querySelectorAll("div")].find(
    (d) => d.parentElement === page && d.querySelectorAll(":scope > a").length >= 5,
  );
  const lang = document.querySelector(".mx-lang");
  const items = [nav, lang].filter(Boolean);
  if (!items.length) return () => {};

  const host = document.createElement("div");
  host.className = "cg-page mx-navhost";
  host.setAttribute("dir", document.documentElement.dir || "ltr");
  const inner = document.createElement("div");
  inner.className = "mx-navhost-in";
  host.appendChild(inner);
  document.documentElement.appendChild(host);

  const homes = items.map((el) => ({ el, parent: el.parentNode, next: el.nextSibling }));
  nav && nav.classList.add("mx-navpill");
  items.forEach((el) => inner.appendChild(el));

  const fold = motionConfig.navFold && nav ? mountFold({ host, nav, lang }) : null; // S9

  let last = window.scrollY;
  let raf = 0;
  const still = reduced();
  const update = () => {
    raf = 0;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const from = motionConfig.navHideFrom === "top" ? 140 : vh * 0.6;
    host.classList.toggle("is-solid", y > from); // it can come back anywhere past this, over text too
    if (fold) fold.set(y > 140);
    else if (!still) {
      if (y > from && y > last + 4) host.classList.add("is-hidden");
      else if (y < last - 4 || y < from) host.classList.remove("is-hidden");
    }
    last = y;
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  const onFocus = () => host.classList.remove("is-hidden");
  window.addEventListener("scroll", onScroll, { passive: true });
  host.addEventListener("focusin", onFocus);
  update();

  return () => {
    window.removeEventListener("scroll", onScroll);
    host.removeEventListener("focusin", onFocus);
    cancelAnimationFrame(raf);
    fold?.stop();
    nav && nav.classList.remove("mx-navpill");
    homes.forEach(({ el, parent, next }) => parent.insertBefore(el, next && next.parentNode === parent ? next : null));
    host.remove();
  };
}
