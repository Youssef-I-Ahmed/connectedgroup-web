// V2b Values orbit, portrait phones (mobile twin of lib/fx/values-orbit.js scroll mode). The 7-value list
// becomes one screen that holds still while you scroll (CSS sticky): the numbers sit on a ring, a gold hand
// points at the active one and its title + text fade in under the ring; scrolling steps through the values,
// tapping a number jumps the scroll to it. Text is read from the list, so EN and AR both work.
// O1 (opts.one): one swipe moves one value (lib/fx/one-scroll.js). P2 (opts.still): the numbers do not answer a tap.
// Reduced motion: the list (with the D1 line) as before.
import { setup, reduced, isDesktop, stickyScroll } from "./gsap.js";
import { oneScroll } from "./one-scroll.js";

const PER = 0.42; // screens of scroll per value

export default function mount(root, opts = {}) {
  const sec = root.querySelector(".view-mobile .m-values");
  const ol = sec && sec.querySelector("ol");
  const head = sec && sec.querySelector("h2");
  if (!ol || reduced() || isDesktop()) return () => {};
  const items = [...ol.children].map((li) => ({ title: li.querySelector("h3")?.textContent.trim() || "", text: li.querySelector("p")?.textContent.trim() || "" }));
  const n = items.length;
  if (n < 3) return () => {};
  const rtl = document.documentElement.dir === "rtl";
  const pad = (i) => String(i + 1).padStart(2, "0");
  const esc = (t) => t.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

  const el = document.createElement("div");
  el.className = "m-orbit";
  el.style.height = `calc(100svh * ${1 + PER * (n - 1)})`;
  el.innerHTML = `
    <div class="m-orbit__stage">
      <div class="m-orbit__head"></div>
      <div class="m-orbit__ring" role="tablist">
        <div class="m-orbit__track"></div>
        <div class="m-orbit__hand"></div>
        <div class="m-orbit__num" aria-hidden="true"></div>
        ${items.map((it, i) => {
          const a = (-90 + (i * 360) / n) * (Math.PI / 180);
          const x = 50 + 50 * Math.cos(a) * (rtl ? -1 : 1), y = 50 + 50 * Math.sin(a);
          return `<button type="button" role="tab" class="m-orbit__dot" aria-controls="m-ov-p" aria-selected="false" tabindex="-1" style="left:${x.toFixed(3)}%;top:${y.toFixed(3)}%"><span aria-hidden="true">${pad(i)}</span><span class="mx-sr">${esc(it.title)}</span></button>`;
        }).join("")}
      </div>
      <div class="m-orbit__panel" id="m-ov-p" role="tabpanel" aria-live="polite">
        <h3 class="m-orbit__title"></h3>
        <p class="m-orbit__text"></p>
      </div>
    </div>`;
  // the OUR VALUES heading moves into the held screen (put back on cleanup)
  const headSlot = el.querySelector(".m-orbit__head");
  if (head) { head.classList.add("m-values-h"); headSlot.appendChild(head); }
  ol.classList.add("m-orbit-src");
  ol.after(el);

  const dots = [...el.querySelectorAll(".m-orbit__dot")];
  const hand = el.querySelector(".m-orbit__hand");
  const num = el.querySelector(".m-orbit__num");
  const panel = el.querySelector(".m-orbit__panel");
  const title = el.querySelector(".m-orbit__title");
  const text = el.querySelector(".m-orbit__text");
  let cur = -1, turns = 0, fadeT = 0;
  const show = (i) => {
    i = Math.max(0, Math.min(n - 1, i));
    if (i === cur) return;
    const prev = cur < 0 ? 0 : cur;
    let d = i - prev; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
    turns += d;
    cur = i;
    hand.style.setProperty("--a", `${(turns * 360 / n) * (rtl ? -1 : 1)}deg`);
    dots.forEach((b, k) => { const on = k === i; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
    panel.classList.remove("is-in");
    clearTimeout(fadeT);
    fadeT = setTimeout(() => {
      title.textContent = items[i].title;
      text.textContent = items[i].text;
      num.textContent = pad(i);
      void panel.offsetWidth;
      panel.classList.add("is-in");
    }, 160);
  };

  const { gsap, ScrollTrigger } = setup();
  let step = null;
  const pick = (s) => { if (!step?.owns()) show(opts.one ? Math.round(s.progress * (n - 1)) : Math.floor(s.progress * n * 0.9999)); };
  const st = ScrollTrigger.create({
    ...stickyScroll(el, el.firstElementChild),
    onUpdate: (s) => pick(s),
    onRefresh: (s) => pick(s),
  });
  step = opts.one ? oneScroll({ el, st, n, show }) : null;
  const go = (i) => {
    if (step) { step.go(i); return; }
    const y = st.start + ((i + 0.5) / n) * (st.end - st.start);
    if (window.lenis) window.lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" });
  };
  const onClick = (e) => { const b = e.target.closest(".m-orbit__dot"); if (b) { show(dots.indexOf(b)); go(dots.indexOf(b)); } };
  const onKey = (e) => {
    const k = e.key;
    const fwd = k === "ArrowDown" || k === (rtl ? "ArrowLeft" : "ArrowRight");
    const back = k === "ArrowUp" || k === (rtl ? "ArrowRight" : "ArrowLeft");
    if (!fwd && !back) return;
    e.preventDefault();
    const i = Math.max(0, Math.min(n - 1, cur + (fwd ? 1 : -1)));
    show(i); go(i); dots[i].focus();
  };
  if (opts.still) el.classList.add("m-orbit--still");
  else el.addEventListener("click", onClick);
  el.addEventListener("keydown", onKey);
  show(0);
  const intro = gsap.from(el.querySelector(".m-orbit__ring"), { opacity: 0, scale: 0.85, rotate: -30, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 80%", once: true } });
  ScrollTrigger.refresh();

  return () => {
    step?.stop(); st.kill(); intro.scrollTrigger && intro.scrollTrigger.kill(); intro.kill();
    clearTimeout(fadeT);
    el.removeEventListener("click", onClick);
    el.removeEventListener("keydown", onKey);
    if (head) { head.classList.remove("m-values-h"); sec.insertBefore(head, sec.firstChild); }
    el.remove();
    ol.classList.remove("m-orbit-src");
    gsap.delayedCall(0, () => ScrollTrigger.refresh());
  };
}
