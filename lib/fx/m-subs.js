// I2 Infinity path, portrait phones (mobile twin of lib/fx/subs-infinity.js). The eight companies travel
// along one infinity line that fills the screen width while the screen holds still (CSS sticky); the one
// at the crossing is large with its name and note above, the others ride the loops. Tap a mark to go to it.
// Reduced motion: the 2-column grid of logos.
import { setup, reduced, isDesktop, stickyScroll } from "./gsap.js";
import { motionConfig } from "../motion-config";

const PER = 0.5; // screens of scroll per company
const STEP = Math.PI / 5; // spacing along the line

export default function mount(root) {
  const sec = root.querySelector(".view-mobile .m-subs");
  const cards = sec ? [...sec.querySelectorAll(".m-subs__card")] : [];
  const n = cards.length;
  if (!sec || n < 2 || reduced() || isDesktop()) return () => {};
  const rtl = document.documentElement.dir === "rtl";
  const { gsap, ScrollTrigger } = setup();

  const wrap = document.createElement("div");
  wrap.className = motionConfig.mSubsLineColor ? "m-inf m-inf--c" : "m-inf";
  if (motionConfig.subsCaps) wrap.classList.add("m-inf--caps");
  wrap.style.height = `calc(100svh * ${1 + PER * (n - 1)})`;
  wrap.innerHTML = `<div class="m-inf__stage">
      <svg class="m-inf__svg" aria-hidden="true"><path class="m-inf__line" pathLength="1"/></svg>
      <div class="m-inf__text" aria-live="polite"><p class="m-inf__name"></p><p class="m-inf__note"></p></div>
      <p class="m-inf__count" aria-hidden="true"></p>
      <a class="mx-visit" target="_blank" rel="noopener"></a>
    </div>`;
  const stage = wrap.firstElementChild;
  const items = cards.map((c, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "m-inf__item";
    b.setAttribute("aria-label", c.dataset.name || "");
    b.appendChild(c.querySelector("img").cloneNode(true));
    b.addEventListener("click", () => go(i));
    stage.appendChild(b);
    return b;
  });
  sec.appendChild(wrap);
  sec.classList.add("m-subs--inf");
  const svg = stage.querySelector(".m-inf__svg"), line = stage.querySelector(".m-inf__line");
  const nameEl = stage.querySelector(".m-inf__name"), noteEl = stage.querySelector(".m-inf__note"), countEl = stage.querySelector(".m-inf__count");
  const visitEl = stage.querySelector(".mx-visit");
  visitEl.textContent = sec.querySelector(".m-subs__card .mx-visit").textContent;
  const textEl = stage.querySelector(".m-inf__text");

  // geometry in stage px, rebuilt on resize: a figure-eight across the width, a bit taller than a true lemniscate
  let W = 0, H = 0, CX = 0, CY = 0, A = 0, K = 1.7;
  const sx = rtl ? 1 : -1;
  const P = (t) => { const s = Math.sin(t), c = Math.cos(t), q = 1 + s * s; return [CX + sx * A * c / q, CY + K * A * s * c / q]; };
  const layout = () => {
    W = stage.clientWidth; H = stage.clientHeight;
    A = W * 0.44; CX = W / 2; CY = H * 0.6;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.style.top = "0"; svg.style.height = `${H}px`;
    let d = "";
    for (let i = 0; i <= 240; i++) { const [x, y] = P((i / 240) * Math.PI * 2); d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }
    line.setAttribute("d", d + "Z");
    const loopH = K * A * 0.3536;
    textEl.style.top = `${Math.max(96, CY - loopH - 150)}px`;
    countEl.style.top = `${CY + loopH + 44}px`;
    visitEl.style.top = `${CY + loopH + 70}px`;
  };

  let active = -1, k = 0;
  const show = (i) => {
    if (i === active) return;
    active = i;
    nameEl.textContent = cards[i].dataset.name || "";
    noteEl.textContent = cards[i].dataset.note || "";
    visitEl.href = cards[i].dataset.url;
    visitEl.setAttribute("aria-label", `${visitEl.textContent}: ${cards[i].dataset.name}`);
    countEl.textContent = `${String(i + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
    gsap.fromTo([nameEl, noteEl], { opacity: 0, y: 12, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "expo.out", stagger: 0.06, overwrite: true });
    items.forEach((b, j) => b.classList.toggle("is-active", j === i));
    if (motionConfig.mSubsLineColor && cards[i].dataset.color) stage.style.setProperty("--mx-inf-c", cards[i].dataset.color);
  };
  const place = (kk) => {
    k = kk;
    items.forEach((b, i) => {
      const dd = i - kk, ad = Math.abs(dd);
      const [x, y] = P(Math.PI / 2 + dd * STEP);
      const s = 1.55 - Math.min(ad, 1) * 0.8;
      const o = Math.max(0, Math.min(1, 1 - (ad - 2.2)));
      b.style.left = `${x.toFixed(1)}px`;
      b.style.top = `${y.toFixed(1)}px`;
      b.style.setProperty("--s", s.toFixed(3));
      b.style.opacity = o.toFixed(3);
      b.style.zIndex = String(100 - Math.round(ad * 10));
      b.tabIndex = o > 0.05 ? 0 : -1;
    });
    show(Math.max(0, Math.min(n - 1, Math.round(kk))));
  };
  const st = ScrollTrigger.create({
    ...stickyScroll(wrap, stage),
    onUpdate: (s) => place(s.progress * (n - 1)),
    onRefresh: (s) => { layout(); place(s.progress * (n - 1)); },
  });
  layout();
  place(0);
  const draw = gsap.fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut", scrollTrigger: { trigger: wrap, start: "top 70%", once: true } });
  const ro = new ResizeObserver(() => { layout(); place(k); });
  ro.observe(stage);
  ScrollTrigger.refresh();

  function go(i) {
    const y = st.start + (i / (n - 1)) * (st.end - st.start);
    if (window.lenis) window.lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" });
  }

  return () => {
    st.kill(); draw.scrollTrigger && draw.scrollTrigger.kill(); draw.kill(); ro.disconnect();
    wrap.remove();
    sec.classList.remove("m-subs--inf");
    gsap.delayedCall(0, () => ScrollTrigger.refresh());
  };
}
