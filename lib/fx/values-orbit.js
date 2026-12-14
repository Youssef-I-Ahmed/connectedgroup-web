// V2 Values orbit (About, desktop): the 7-value timeline becomes one compact block. The numbers 01-07
// sit on a ring; a gold hand points at the active one and its title + text fade in beside the ring.
// Hover, click or arrow keys pick a value; while nobody has touched it, it steps on by itself every
// few seconds when in view (not with reduced motion). The values' text is read from the Figma nodes,
// so EN and AR both work. The section is ~half as tall, so the footer moves up (app/fixes.css).
import { desktopPage, reduced } from "./gsap.js";

const STEP_MS = 5000;

export default function mount(root) {
  const page = desktopPage(root);
  const box = page && page.querySelector(".cg-about .n-4-168");
  if (!box || !window.matchMedia("(min-width: 768px)").matches) return () => {};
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

  const onOver = (e) => { const b = e.target.closest(".mx-orbit__dot"); if (b) { stopAuto(); show(dots.indexOf(b)); } };
  const onClick = onOver;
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

  return () => {
    io.disconnect(); clearInterval(timer); clearTimeout(fadeT);
    el.remove();
    box.classList.remove("mx-orbit-box");
    root.classList.remove("mx-orbit-on");
  };
}
