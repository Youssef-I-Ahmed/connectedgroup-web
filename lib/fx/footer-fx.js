// H4 CTA band + H5 footer extras (desktop).
// H4 (flag footerCta): a "Let's connect" band right before the footer on every page but Connect; the footer
//   and anything under it in the frame move down by the band's height. Copy is PLACEHOLDER (T below).
// H5 (flag footerExtras): a thin bar under the footer with the copyright line and Back to top; the footer's
//   social icons turn gold on hover (CSS).
import { desktopPage } from "./gsap.js";

// PLACEHOLDER copy: replace with the official wording.
const T = {
  en: { title: "Let's connect.", text: "Tell us what you're building, and we'll bring in the part of the group that fits.", cta: "Start a conversation", rights: "Connected Group. All rights reserved.", top: "Back to top" },
  ar: { title: "لنتواصل.", text: "أخبرنا بما تبنيه، وسنجمعك بالجزء المناسب من المجموعة.", cta: "ابدأ المحادثة", rights: "كونكتد جروب. جميع الحقوق محفوظة.", top: "العودة للأعلى" },
};
const BAND = 300; // band height (frame units)

export default function mount(root, { cta, extras, slug }) {
  const page = desktopPage(root);
  const wrap = root.querySelector(".view-desktop.cg-wrap");
  if (!page || !wrap || !window.matchMedia("(min-width: 768px)").matches) return () => {};
  const ar = document.documentElement.lang === "ar";
  const t = T[ar ? "ar" : "en"];
  const undo = [];

  // the footer = the frame child holding the tagline (last match: the home hero has the same line)
  const tag = [...page.querySelectorAll(".tx")].filter((x) => /EVERYTHING CONNECTS|كل شيء يتصل/.test(x.textContent)).pop();
  let foot = tag;
  while (foot && foot.parentElement !== page) foot = foot.parentElement;

  const fit = foot && slug !== "connect";
  let u = 1, band = null, below = [];
  if (fit) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;width:calc(1000 * var(--u))";
    page.appendChild(probe);
    u = probe.getBoundingClientRect().width / 1000;
    probe.remove();
  }

  if (cta && fit) {
    // visual top (some effects translate the footer, which offsetTop ignores)
    const topU = (foot.getBoundingClientRect().top - page.getBoundingClientRect().top) / u;
    band = document.createElement("section");
    band.className = "mx-band";
    band.style.top = `calc(${topU.toFixed(2)} * var(--u))`;
    band.innerHTML = `<div class="mx-band__in"><div><h2 class="mx-band__title">${t.title}</h2><p class="mx-band__text">${t.text}</p></div>
      <a class="mx-band__cta" href="${ar ? "/ar/connect" : "/connect"}">${t.cta}</a></div>`;
    page.appendChild(band);
    below = [...page.children].filter((k) => k !== band && k.offsetTop >= foot.offsetTop - 2 && k.offsetHeight < page.offsetHeight * 0.9);
    below.forEach((k) => { k.classList.add("mx-pushed"); k.style.setProperty("--mx-push-cta", `calc(${BAND} * var(--u))`); });
    undo.push(() => { band.remove(); below.forEach((k) => k.style.removeProperty("--mx-push-cta")); });
  }

  if (fit) {
    // the frame ends a little under the footer's last line (its box runs on empty, and effects above
    // grow or shrink the frame), so no blank gap and nothing clipped
    const h0 = page.style.getPropertyValue("height"), p0 = page.style.getPropertyPriority("height");
    const pTop = page.getBoundingClientRect().top;
    const last = Math.max(...[...foot.querySelectorAll(".tx, svg, img")].map((x) => x.getBoundingClientRect().bottom));
    const hU = (last - pTop) / u + 90;
    // the page background (the big shape behind everything) keeps its Figma height: stretch it to the new bottom
    const bgs = [...page.children].filter((k) => k !== band && k !== foot && !below.includes(k) && k.offsetHeight > page.offsetHeight * 0.5);
    const bg0 = bgs.map((k) => [k.style.getPropertyValue("height"), k.style.getPropertyPriority("height")]);
    bgs.forEach((k) => k.style.setProperty("height", `calc(${(hU - (k.getBoundingClientRect().top - pTop) / u).toFixed(2)} * var(--u))`, "important"));
    page.style.setProperty("height", `calc(${hU.toFixed(2)} * var(--u))`, "important");
    undo.push(() => { bgs.forEach((k, i) => k.style.setProperty("height", ...bg0[i])); page.style.setProperty("height", h0, p0); });
  }

  if (extras) {
    if (foot) {
      foot.classList.add("mx-foot");
      const icons = [...foot.querySelectorAll("svg")].filter((v) => { const r = v.getBoundingClientRect(); return r.width > 15 && r.width < 48 && Math.abs(r.width - r.height) < 4; }).map((v) => v.parentElement.parentElement);
      icons.forEach((i) => i.classList.add("mx-social"));
      undo.push(() => { foot.classList.remove("mx-foot"); icons.forEach((i) => i.classList.remove("mx-social")); });
    }
    const bar = document.createElement("div");
    bar.className = "mx-fbar";
    bar.innerHTML = `<span>© ${new Date().getFullYear()} ${t.rights}</span><button type="button" class="mx-fbar__top">${t.top}<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    const wm = wrap.querySelector(":scope > .mx-wordmark");
    wm ? wrap.insertBefore(bar, wm) : wrap.appendChild(bar);
    const toTop = () => (window.lenis ? window.lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo({ top: 0, behavior: "smooth" }));
    bar.querySelector("button").addEventListener("click", toTop);
    undo.push(() => bar.remove());
  }
  return () => undo.reverse().forEach((f) => f());
}
