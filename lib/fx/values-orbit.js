// V2 Values orbit (About, desktop): the 7-value timeline becomes one compact block. The numbers 01-07
// sit on a ring; a gold hand points at the active one and its title + text fade in beside the ring.
// Hover, click or arrow keys pick a value; while nobody has touched it, it steps on by itself every
// few seconds when in view (not with reduced motion). The values' text is read from the Figma nodes,
// so EN and AR both work. The section is ~half as tall, so the footer moves up (app/fixes.css).
// Scroll mode (opts.scroll, flag valuesOrbitScroll): the block holds still while you scroll and the
// scroll steps through the values one by one; hover still previews a value and click jumps the scroll
// to it. The frame below is pushed down by the scroll length. Reduced motion: no hold, as before.
import { setup, desktopPage, reduced } from "./gsap.js";

const STEP_MS = 5000;
const STAGE = 380; // block height (frame units)
const PER = 150; // scroll length per value while it holds still (frame units)

export default function mount(root, opts = {}) {
  const page = desktopPage(root);
  const box = page && page.querySelector(".cg-about .n-4-168");
  if (!box || !window.matchMedia("(min-width: 1100px), (orientation: landscape) and (min-width: 900px) and (min-height: 500px)").matches) return () => {};
  const items = [...box.children].filter((k) => k.children.length >= 2 && k.textContent.trim() && !/^(0\d\s*){5,}$/.test(k.textContent.trim()))
    .sort((a, b) => a.offsetTop - b.offsetTop)
    .map((k) => {
      const parts = [...k.querySelectorAll(".tx")].map((t) => t.textContent.trim()).filter(Boolean);
      return { title: parts[0] || "", text: parts.slice(1).join(" ") };
    });
  if (items.length < 3) return () => {};
  const rtl = document.documentElement.dir === "rtl";
  const n = items.length;
  const pad = (i) => String(i + 1).padStart(2, "0");

  const el = document.createElement("div");
  el.className = "mx-orbit";
  el.innerHTML = `
    <div class="mx-orbit__ring" role="tablist" aria-orientation="vertical">
      <div class="mx-orbit__track"></div>
      <div class="mx-orbit__hand"></div>
      <div class="mx-orbit__num" aria-hidden="true"></div>
      ${items.map((it, i) => {
        const a = (-90 + (i * 360) / n) * (Math.PI / 180);
        const x = 50 + 50 * Math.cos(a) * (rtl ? -1 : 1), y = 50 + 50 * Math.sin(a);
        return `<button type="button" role="tab" class="mx-orbit__dot" id="mx-ov-t${i}" aria-controls="mx-ov-p" aria-selected="false" tabindex="-1" style="left:${x.toFixed(3)}%;top:${y.toFixed(3)}%"><span>${pad(i)}</span><span class="mx-sr">${it.title}</span></button>`;
      }).join("")}
    </div>
    <div class="mx-orbit__panel" id="mx-ov-p" role="tabpanel" aria-live="polite">
      <h3 class="mx-orbit__title"></h3>
      <p class="mx-orbit__text"></p>
    </div>`;
  box.appendChild(el);
  box.classList.add("mx-orbit-box");
  root.classList.add("mx-orbit-on");

  const dots = [...el.querySelectorAll(".mx-orbit__dot")];
  const hand = el.querySelector(".mx-orbit__hand");
  const num = el.querySelector(".mx-orbit__num");
  const panel = el.querySelector(".mx-orbit__panel");
  const title = el.querySelector(".mx-orbit__title");
  const text = el.querySelector(".mx-orbit__text");
  let cur = -1, turns = 0, fadeT = 0;
  const show = (i, focus = false) => {
    i = (i + n) % n;
    if (i === cur) return;
    // shortest way round, accumulated so the hand never spins back the long way
    const prev = cur < 0 ? 0 : cur;
    let d = i - prev; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
    turns += d;
    cur = i;
    hand.style.setProperty("--a", `${(turns * 360 / n) * (rtl ? -1 : 1)}deg`);
    dots.forEach((b, k) => { const on = k === i; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
    if (focus) dots[i].focus();
    panel.classList.remove("is-in");
    clearTimeout(fadeT);
    fadeT = setTimeout(() => {
      title.textContent = items[i].title;
      text.textContent = items[i].text;
      num.textContent = pad(i);
      void panel.offsetWidth;
      panel.classList.add("is-in");
    }, reduced() ? 0 : 180);
  };

  let touched = false, timer = 0, inView = false;
  const stopAuto = () => { touched = true; clearInterval(timer); timer = 0; };
  const auto = () => {
    clearInterval(timer); timer = 0;
    if (!touched && inView && !reduced()) timer = setInterval(() => show(cur + 1), STEP_MS);
  };
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; auto(); }, { threshold: 0.5 });
  io.observe(el);

  const scroll = opts.scroll && !reduced() ? pinOnScroll() : null;
  if (scroll) stopAuto();

  const onOver = (e) => { const b = e.target.closest(".mx-orbit__dot"); if (b) { stopAuto(); show(dots.indexOf(b)); } };
  const onClick = (e) => { const b = e.target.closest(".mx-orbit__dot"); if (!b) return; stopAuto(); show(dots.indexOf(b)); if (scroll) scroll.go(dots.indexOf(b)); };
  const onKey = (e) => {
    const k = e.key;
    const fwd = k === "ArrowDown" || k === (rtl ? "ArrowLeft" : "ArrowRight");
    const back = k === "ArrowUp" || k === (rtl ? "ArrowRight" : "ArrowLeft");
    if (!fwd && !back && k !== "Home" && k !== "End") return;
    e.preventDefault(); stopAuto();
    show(k === "Home" ? 0 : k === "End" ? n - 1 : cur + (fwd ? 1 : -1), true);
  };
  el.addEventListener("pointerover", onOver);
  el.addEventListener("click", onClick);
  el.addEventListener("keydown", onKey);
  show(0);

  function pinOnScroll() {
    const frame = box.parentElement;
    const { gsap, ScrollTrigger } = setup();
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;width:calc(1000 * var(--u))";
    frame.appendChild(probe);
    const U = () => probe.getBoundingClientRect().width / 1000;
    const u0 = U();
    const RUN = PER * (n - 1);
    // the box grows by RUN; everything below it in the frame moves down by RUN, with margin-top via
    // --mx-push-ov (app/fixes.css .mx-pushed), not translate: some of these nodes are translated already
    const below = [...frame.children].filter((k) => k !== box && k !== probe && k.offsetTop > box.offsetTop + 4 && k.offsetHeight < frame.offsetHeight * 0.9);
    below.forEach((k) => { k.classList.add("mx-pushed"); k.style.setProperty("--mx-push-ov", `calc(${RUN} * var(--u))`); });
    const h0 = frame.style.getPropertyValue("height"), h0p = frame.style.getPropertyPriority("height");
    frame.style.setProperty("height", `calc(${(frame.offsetHeight / u0 + RUN).toFixed(2)} * var(--u))`, "important");
    box.style.setProperty("height", `calc(${STAGE + RUN} * var(--u))`, "important");
    box.classList.add("mx-orbit-box--scroll");
    let last = -1;
    const apply = (s) => {
      el.style.transform = `translate3d(0, ${(s.progress * RUN * U()).toFixed(1)}px, 0)`;
      const i = Math.min(n - 1, Math.floor(s.progress * n));
      if (i !== last) { last = i; if (s.isActive || s.progress > 0) show(i); }
    };
    const st = ScrollTrigger.create({
      trigger: box,
      start: () => `top ${Math.max(0, (window.innerHeight - STAGE * U()) / 2)}px`,
      end: () => `+=${RUN * U()}`,
      invalidateOnRefresh: true,
      onUpdate: apply,
      onRefresh: apply,
    });
    ScrollTrigger.refresh();
    return {
      go(i) {
        const y = st.start + ((i + 0.5) / n) * (st.end - st.start);
        last = i;
        if (window.lenis) window.lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" });
      },
      kill() {
        st.kill(); probe.remove();
        el.style.transform = "";
        below.forEach((k) => { k.style.removeProperty("--mx-push-ov"); });
        frame.style.setProperty("height", h0, h0p);
        box.style.removeProperty("height");
        box.classList.remove("mx-orbit-box--scroll");
        gsap.delayedCall(0, () => ScrollTrigger.refresh());
      },
    };
  }

  return () => {
    if (scroll) scroll.kill();
    io.disconnect(); clearInterval(timer); clearTimeout(fadeT);
    el.remove();
    box.classList.remove("mx-orbit-box");
    root.classList.remove("mx-orbit-on");
  };
}
