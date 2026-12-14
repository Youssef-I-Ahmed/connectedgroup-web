// Transitions between the last section, the upper footer and the lower footer (desktop).
// T1 (opts.stagger, flag footerFlow): when the upper footer comes in, its top line draws across from the
//    start edge, then its blocks rise in one after another (brand, tagline, icons, columns, links).
// T2 (opts.curtain, flag footerCurtain): the lower footer (copyright bar + big wordmark) sits still at the
//    bottom of the screen and the page slides up off it like a curtain.
// Reduced motion: no T1 movement (everything shown); the curtain stays (it is position, not animation).
import { setup, reduced, desktopPage, isDesktop } from "./gsap.js";

export default function mount(root, opts = {}) {
  if (!isDesktop()) return () => {};
  const page = desktopPage(root);
  const wrap = root.querySelector(".view-desktop.cg-wrap");
  if (!page || !wrap) return () => {};
  const undo = [];

  const tag = [...page.querySelectorAll(".tx")].filter((x) => /EVERYTHING CONNECTS|كل شيء يتصل/.test(x.textContent)).pop();
  let foot = tag;
  while (foot && foot.parentElement !== page) foot = foot.parentElement;

  if (opts.stagger && foot && !reduced()) {
    const { gsap } = setup();
    const inner = foot.firstElementChild;
    inner.classList.add("mx-fl-line");
    const brand = [...foot.querySelectorAll(".tx")];
    const items = [...new Set([
      ...brand.map((t) => t.parentElement),
      ...foot.querySelectorAll(".mx-social, .mx-fask > *, .mx-fnews > *"),
    ])].filter((el) => !el.closest(".mx-fco__cap") && !el.querySelector(".mx-social, .mx-fnews"));
    // reading order: by row band, then along the line
    const rtl = document.documentElement.dir === "rtl";
    const pos = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
    items.sort((a, b) => {
      const A = pos.get(a), B = pos.get(b);
      const colA = A.left > foot.getBoundingClientRect().left + foot.offsetWidth / 2, colB = B.left > foot.getBoundingClientRect().left + foot.offsetWidth / 2;
      if (colA !== colB) return (colA ? 1 : -1) * (rtl ? -1 : 1);
      return A.top - B.top || (A.left - B.left) * (rtl ? -1 : 1);
    });
    gsap.set(items, { opacity: 0, y: 14 });
    inner.style.setProperty("--mx-fl", "0");
    const tl = gsap.timeline({ paused: true });
    tl.to(inner, { "--mx-fl": 1, duration: 0.9, ease: "power3.inOut" })
      .to(items, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.035 }, 0.25);
    const st = setup().ScrollTrigger.create({ trigger: foot, start: "top 85%", once: true, onEnter: () => tl.play() });
    undo.push(() => { st.kill(); tl.kill(); gsap.set(items, { clearProps: "opacity,transform" }); inner.classList.remove("mx-fl-line"); inner.style.removeProperty("--mx-fl"); });
  }

  if (opts.curtain) {
    const parts = [wrap.querySelector(":scope > .mx-fbar"), wrap.querySelector(":scope > .mx-wordmark")].filter(Boolean);
    if (parts.length) {
      const lower = document.createElement("div");
      lower.className = "mx-lower";
      wrap.insertBefore(lower, parts[0]);
      parts.forEach((p) => lower.appendChild(p));
      root.classList.add("mx-curtain");
      undo.push(() => { parts.forEach((p) => wrap.insertBefore(p, lower)); lower.remove(); root.classList.remove("mx-curtain"); });
      const { ScrollTrigger } = setup();
      ScrollTrigger.refresh();
    }
  }

  return () => undo.reverse().forEach((f) => f());
}
