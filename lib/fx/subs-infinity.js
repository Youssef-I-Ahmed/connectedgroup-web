// I2 Infinity path (desktop, Subsidiaries, flag subsInfinity). Every company mark is an infinity, so the eight
// companies travel along one big infinity line. The block holds still while you scroll; the company at the
// crossing is large with its name and note, the others ride the loops on either side. Click a mark to go to it.
// The frame below is pushed down by the scroll length (like the V2b values orbit). Reduced motion: the grid.
import { setup, isDesktop, reduced, stickyScroll, pushSections } from "./gsap.js";
import { motionConfig } from "../motion-config";

const W = 1158, STAGE = 600; // stage in frame units (deck width)
const PER = 170; // scroll per company (frame units)
const CX = W / 2, CY = 350, A = 500; // infinity centre and half width
const STEP = Math.PI / 5; // spacing along the line; items 3+ away fade out before the far crossing

export default function mount(root) {
  const deck = root.querySelector(".view-desktop .mx-deck");
  if (!deck || !isDesktop()) return () => {};
  if (reduced()) { deck.classList.remove("is-stacked"); return () => {}; }
  const frame = root.querySelector(".view-desktop .cg-page > div");
  const cards = [...deck.querySelectorAll(".mx-deck__card")];
  const n = cards.length;
  if (!frame || n < 2) return () => {};
  const rtl = document.documentElement.dir === "rtl";
  const { gsap, ScrollTrigger } = setup();

  // LTR: the next company waits on the right loop, the last one leaves on the left; AR mirrors it
  const sx = rtl ? 1 : -1;
  const P = (t) => { const s = Math.sin(t), c = Math.cos(t), q = 1 + s * s; return [CX + sx * A * c / q, CY + A * s * c / q]; };

  const stage = document.createElement("div");
  stage.className = motionConfig.subsLineColor ? "mx-inf mx-inf--c" : "mx-inf";
  if (motionConfig.subsCaps) stage.classList.add("mx-inf--caps");
  let d = "";
  for (let i = 0; i <= 240; i++) { const [x, y] = P((i / 240) * Math.PI * 2); d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }
  stage.innerHTML = `<svg class="mx-inf__svg" viewBox="0 0 ${W} ${STAGE}" preserveAspectRatio="none" aria-hidden="true"><path class="mx-inf__line" d="${d}Z" pathLength="1"/></svg>
    <div class="mx-inf__text" aria-live="polite"><p class="mx-inf__name"></p><p class="mx-inf__note"></p><a class="mx-visit" target="_blank" rel="noopener"></a></div>
    <p class="mx-inf__count" aria-hidden="true"></p>`;
  const items = cards.map((c, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "mx-inf__item";
    b.setAttribute("aria-label", c.dataset.name || "");
    b.appendChild(c.querySelector("img").cloneNode(true));
    b.addEventListener("click", () => go(i));
    stage.appendChild(b);
    return b;
  });
  deck.appendChild(stage);
  deck.classList.add("mx-deck--inf");
  deck.classList.remove("is-stacked");
  const nameEl = stage.querySelector(".mx-inf__name"), noteEl = stage.querySelector(".mx-inf__note"), countEl = stage.querySelector(".mx-inf__count");
  const visitEl = stage.querySelector(".mx-visit");
  visitEl.textContent = deck.querySelector(".mx-deck__card .mx-visit").textContent;

  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;visibility:hidden;width:calc(1000 * var(--u))";
  frame.appendChild(probe);
  const u0 = probe.getBoundingClientRect().width / 1000;
  const RUN = PER * (n - 1);
  // layout tops (offsetTop), not screen boxes: the page title is still sliding in (appear) when this runs
  const dTop = deck.offsetTop;
  const below = [...frame.children].filter((k) => k !== probe && k.offsetTop > dTop + 4 && k.offsetHeight < frame.offsetHeight * 0.9);
  // the old grid took ~400u; the stage needs STAGE + RUN
  const extra = STAGE + RUN - 400;
  const undoPush = pushSections(below, "--mx-push-ov", `calc(${extra} * var(--u))`);
  const h0 = frame.style.getPropertyValue("height"), h0p = frame.style.getPropertyPriority("height");
  frame.style.setProperty("height", `calc(${(frame.offsetHeight / u0 + extra).toFixed(2)} * var(--u))`, "important");
  deck.style.setProperty("height", `calc(${STAGE + RUN} * var(--u))`);

  let active = -1;
  const show = (i) => {
    if (i === active) return;
    active = i;
    nameEl.textContent = cards[i].dataset.name || "";
    noteEl.textContent = cards[i].dataset.note || "";
    visitEl.href = cards[i].dataset.url;
    visitEl.setAttribute("aria-label", `${visitEl.textContent}: ${cards[i].dataset.name}`);
    countEl.textContent = `${String(i + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
    gsap.fromTo([nameEl, noteEl], { opacity: 0, y: 14, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out", stagger: 0.06, overwrite: true });
    items.forEach((b, j) => b.classList.toggle("is-active", j === i));
    if (motionConfig.subsLineColor && cards[i].dataset.color) stage.style.setProperty("--mx-inf-c", cards[i].dataset.color);
  };
  const place = (k) => {
    items.forEach((b, i) => {
      const dd = i - k, ad = Math.abs(dd);
      const [x, y] = P(Math.PI / 2 + dd * STEP);
      const s = 1.8 - Math.min(ad, 1) * 1;
      const o = Math.max(0, Math.min(1, 1 - (ad - 2.2)));
      b.style.left = `${(x / W) * 100}%`;
      b.style.top = `${(y / STAGE) * 100}%`;
      b.style.setProperty("--s", s.toFixed(3));
      b.style.opacity = o.toFixed(3);
      b.style.zIndex = String(100 - Math.round(ad * 10));
      b.tabIndex = o > 0.05 ? 0 : -1;
    });
    show(Math.max(0, Math.min(n - 1, Math.round(k))));
  };
  const apply = (s) => place(s.progress * (n - 1));
  const st = ScrollTrigger.create({
    ...stickyScroll(deck, stage),
    onUpdate: apply,
    onRefresh: apply,
  });
  place(0);
  // the line draws itself in the first time the stage comes into view
  const line = stage.querySelector(".mx-inf__line");
  const draw = gsap.fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut", scrollTrigger: { trigger: deck, start: "top 80%", once: true } });
  ScrollTrigger.refresh();

  function go(i) {
    const y = st.start + (i / (n - 1)) * (st.end - st.start);
    if (window.lenis) window.lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" });
  }

  return () => {
    st.kill(); draw.scrollTrigger?.kill(); draw.kill(); probe.remove(); stage.remove();
    deck.classList.remove("mx-deck--inf");
    deck.style.removeProperty("height");
    undoPush();
    frame.style.setProperty("height", h0, h0p);
    gsap.delayedCall(0, () => ScrollTrigger.refresh());
  };
}
