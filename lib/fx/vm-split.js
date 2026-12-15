// V3 Vision / Mission sticky split (desktop, Home + About, flag vmSplit). The two cards become one
// section that holds still while you scroll: on one side gold rings that start spread out (the future,
// VISION) and gather into one focused point (execution, MISSION); on the other side VISION's text gives
// way to MISSION's. The frame below is pushed down by the scroll length so nothing overlaps.
// Text is read from the Figma cards, so EN and AR both work. Reduced motion / mobile: cards as before.
import { setup, reduced, desktopPage } from "./gsap.js";

const SECTIONS = { about: ".n-8-6212", home: ".n-3-2096" };
const STAGE = 560; // stage height (frame units)
const RUN = 620; // scroll length while it holds still (frame units)
const RINGS = 6;

export default function mount(root) {
  const page = desktopPage(root);
  const main = page && page.parentElement;
  const key = main && (main.classList.contains("cg-about") ? "about" : main.classList.contains("cg-home") ? "home" : "");
  const sec = key && page.querySelector(`:scope > ${SECTIONS[key]}`);
  if (!sec || reduced() || !window.matchMedia("(min-width: 1100px), (orientation: landscape) and (min-width: 900px) and (min-height: 500px)").matches) return () => {};
  const frame = sec.parentElement;
  const rtl = document.documentElement.dir === "rtl";
  const cards = [...sec.querySelectorAll(":scope > div")].filter((c) => c.querySelectorAll(".tx").length >= 2)
    .sort((a, b) => (a.getBoundingClientRect().left - b.getBoundingClientRect().left) * (rtl ? -1 : 1));
  if (cards.length < 2) return () => {};
  const read = (c) => { const t = [...c.querySelectorAll(".tx")].map((x) => x.textContent.trim()).filter(Boolean); return { title: t[0], text: t.slice(1).join(" ") }; };
  const [vis, mis] = cards.map(read);

  // frame unit in px (same --u the frame uses)
  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;visibility:hidden;width:calc(1000 * var(--u))";
  frame.appendChild(probe);
  const U = () => probe.getBoundingClientRect().width / 1000;
  const u0 = U();
  const secTopU = sec.offsetTop / u0, secHU = sec.offsetHeight / u0;
  const grow = STAGE + RUN - secHU;

  const el = document.createElement("section");
  el.className = "mx-vms";
  el.setAttribute("aria-label", `${vis.title} / ${mis.title}`);
  el.style.top = `calc(${secTopU.toFixed(2)} * var(--u))`;
  el.style.height = `calc(${STAGE + RUN} * var(--u))`;
  const rings = Array.from({ length: RINGS }, (_, i) => `<circle class="mx-vms__ring" style="--i:${i}" cx="0" cy="0" r="1"/>`).join("");
  el.innerHTML = `
    <div class="mx-vms__stage">
      <div class="mx-vms__art" aria-hidden="true"><svg viewBox="-260 -260 520 520">${rings}<circle class="mx-vms__core" cx="0" cy="0" r="1"/></svg></div>
      <div class="mx-vms__copy">
        <div class="mx-vms__item mx-vms__item--a"><h2 class="mx-vms__title">${vis.title}</h2><p class="mx-vms__text">${vis.text}</p></div>
        <div class="mx-vms__item mx-vms__item--b"><h2 class="mx-vms__title">${mis.title}</h2><p class="mx-vms__text">${mis.text}</p></div>
      </div>
    </div>`;
  frame.appendChild(el);
  sec.classList.add("mx-vms-src");

  // push everything that starts below the section's top down by `grow`, and grow the frame
  const below = [...frame.children].filter((k) => k !== sec && k !== el && k !== probe && k.offsetTop > sec.offsetTop + 4 && k.offsetHeight < frame.offsetHeight * 0.9);
  // pushed with margin-top via --mx-push-vm (app/fixes.css .mx-pushed), not translate: other effects translate some of these
  below.forEach((k) => { k.classList.add("mx-pushed"); k.style.setProperty("--mx-push-vm", `calc(${grow.toFixed(2)} * var(--u))`); });
  const h0 = frame.style.getPropertyValue("height"), h0p = frame.style.getPropertyPriority("height");
  frame.style.setProperty("height", `calc(${(frame.offsetHeight / u0 + grow).toFixed(2)} * var(--u))`, "important");

  const stage = el.querySelector(".mx-vms__stage");
  const ringEls = [...el.querySelectorAll(".mx-vms__ring")];
  const core = el.querySelector(".mx-vms__core");
  const paint = (p) => {
    // rings: spread on a wide orbit (p=0) -> gathered, concentric and small (p=1)
    const g = Math.min(1, Math.max(0, (p - 0.15) / 0.7));
    const e = g < 0.5 ? 4 * g * g * g : 1 - Math.pow(-2 * g + 2, 3) / 2;
    ringEls.forEach((c, i) => {
      const a = (i / RINGS) * Math.PI * 2 + e * 0.9;
      const R = 120 * (1 - e);
      c.setAttribute("cx", (Math.cos(a) * R).toFixed(2));
      c.setAttribute("cy", (Math.sin(a) * R).toFixed(2));
      c.setAttribute("r", (110 - e * (96 - i * 13)).toFixed(2));
    });
    core.setAttribute("r", (e * 12).toFixed(2));
    el.style.setProperty("--p", p.toFixed(3));
  };
  paint(0);

  const { gsap, ScrollTrigger } = setup();
  const st = ScrollTrigger.create({
    trigger: el,
    start: () => `top ${Math.max(0, (window.innerHeight - STAGE * U()) / 2)}px`,
    end: () => `+=${RUN * U()}`,
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: (s) => { stage.style.transform = `translate3d(0, ${(s.progress * RUN * U()).toFixed(1)}px, 0)`; paint(s.progress); },
    onRefresh: (s) => { stage.style.transform = `translate3d(0, ${(s.progress * RUN * U()).toFixed(1)}px, 0)`; paint(s.progress); },
  });
  ScrollTrigger.refresh();

  return () => {
    st.kill();
    el.remove(); probe.remove();
    sec.classList.remove("mx-vms-src");
    below.forEach((k) => { k.style.removeProperty("--mx-push-vm"); });
    frame.style.setProperty("height", h0, h0p);
    gsap.delayedCall(0, () => ScrollTrigger.refresh());
  };
}
