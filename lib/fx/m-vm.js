// V3 Vision / Mission, portrait phones (mobile twin of lib/fx/vm-split.js). The two cards become one
// screen that holds still while you scroll (CSS sticky): gold rings spread out (VISION) gather into one
// point (MISSION) above, and VISION's text gives way to MISSION's below. Text is read from the cards,
// so EN and AR both work. Reduced motion: the cards as before.
import { setup, reduced, isDesktop } from "./gsap.js";

const RINGS = 6;
const RUN = 1.3; // screens of scroll while it holds still

export default function mount(root) {
  const sec = root.querySelector(".view-mobile .m-cards");
  if (!sec || reduced() || isDesktop()) return () => {};
  const cards = [...sec.querySelectorAll(".m-card")];
  if (cards.length < 2) return () => {};
  const read = (c) => ({ title: c.querySelector("h3")?.textContent.trim() || "", text: c.querySelector("p")?.textContent.trim() || "" });
  const [vis, mis] = cards.map(read);
  const esc = (t) => t.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

  const el = document.createElement("section");
  el.className = "m-vms";
  el.setAttribute("aria-label", `${vis.title} / ${mis.title}`);
  el.style.height = `calc(100svh * ${1 + RUN})`;
  const rings = Array.from({ length: RINGS }, (_, i) => `<circle class="m-vms__ring" style="--i:${i}" cx="0" cy="0" r="1"/>`).join("");
  el.innerHTML = `
    <div class="m-vms__stage">
      <div class="m-vms__art" aria-hidden="true"><svg viewBox="-260 -260 520 520">${rings}<circle class="m-vms__core" cx="0" cy="0" r="1"/></svg></div>
      <div>
        <div class="m-vms__copy">
          <div class="m-vms__item m-vms__item--a"><h2 class="m-vms__title">${esc(vis.title)}</h2><p class="m-vms__text">${esc(vis.text)}</p></div>
          <div class="m-vms__item m-vms__item--b"><h2 class="m-vms__title">${esc(mis.title)}</h2><p class="m-vms__text">${esc(mis.text)}</p></div>
        </div>
        <div class="m-vms__dots" aria-hidden="true"><i></i><i></i></div>
      </div>
    </div>`;
  sec.after(el);
  sec.classList.add("m-vms-src");

  const ringEls = [...el.querySelectorAll(".m-vms__ring")];
  const core = el.querySelector(".m-vms__core");
  const paint = (p) => {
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
    trigger: el, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true,
    onUpdate: (s) => paint(s.progress), onRefresh: (s) => paint(s.progress),
  });
  // the stage rises into place the first time
  const intro = gsap.from(el.querySelector(".m-vms__stage > div"), { opacity: 0, y: 40, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 75%", once: true } });
  ScrollTrigger.refresh();

  return () => {
    st.kill(); intro.scrollTrigger && intro.scrollTrigger.kill(); intro.kill();
    el.remove();
    sec.classList.remove("m-vms-src");
    gsap.delayedCall(0, () => ScrollTrigger.refresh());
  };
}
