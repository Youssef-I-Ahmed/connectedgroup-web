// U1 unified footer behaviour (flag footerStyle "ao", components/CgFooter.tsx + app/cg-footer.css).
// Desktop: the Figma footer baked into the page frame is hidden and the frame ends where it began, so the new
// footer follows the last section. Both views: --vw for the footer's scale unit, the pattern spot follows the
// pointer over the big CONNECTED GROUP (touch screens: CSS sweep instead), Back to top, the brand / tagline /
// icons / headings / links rise in one after another when the footer comes in (GSAP, power3.out 0.7s, 0.03s
// apart, starting at 92% of the screen), and on touch screens the first tap on a company shows its note
// (second tap follows the link).
import { setup, reduced, isDesktop, desktopPage } from "./gsap.js";

export default function mount(root) {
  const undo = [];
  const d = document.documentElement;

  // --vw (the kit's scale unit reads it; clientWidth leaves out the scrollbar)
  const setVW = () => d.style.setProperty("--vw", `${d.clientWidth}px`);
  setVW();
  window.addEventListener("resize", setVW);
  undo.push(() => window.removeEventListener("resize", setVW));

  const desk = isDesktop();
  const foot = [...root.querySelectorAll("[data-cgf]")].find((f) => f.classList.contains(desk ? "cgf--d" : "cgf--m"));
  if (!foot) return () => undo.forEach((f) => f());

  // desktop: cut the Figma footer out of the page frame
  if (desk) {
    const page = desktopPage(root);
    const tag = page && [...page.querySelectorAll(".tx")].filter((x) => /EVERYTHING CONNECTS|كل شيء يتصل/.test(x.textContent)).pop();
    let old = tag;
    while (old && old.parentElement !== page) old = old.parentElement;
    if (page && old) {
      const probe = document.createElement("div");
      probe.style.cssText = "position:absolute;visibility:hidden;width:calc(1000 * var(--u))";
      page.appendChild(probe);
      const u = probe.getBoundingClientRect().width / 1000;
      probe.remove();
      const topU = (old.getBoundingClientRect().top - page.getBoundingClientRect().top) / u;
      const h0 = page.style.getPropertyValue("height"), p0 = page.style.getPropertyPriority("height");
      old.style.display = "none";
      page.style.setProperty("height", `calc(${topU.toFixed(2)} * var(--u))`, "important");
      undo.push(() => { old.style.removeProperty("display"); page.style.setProperty("height", h0, p0); });
    }
  }

  // big wordmark: pattern spot under the pointer (mouse only)
  // W1 (.cgf-wm--sheen): the logo's light stripes follow the pointer instead, gliding after it (--cgf-sx in px)
  const wm = foot.querySelector(".cgf-wm");
  if (wm && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const sheen = wm.classList.contains("cgf-wm--sheen");
    let target = 0, x = null, raf = 0;
    const tick = () => {
      x += (target - x) * (reduced() ? 1 : 0.12);
      const em = parseFloat(getComputedStyle(wm).fontSize);
      wm.style.setProperty("--cgf-sx", `${(x - 1.2 * em).toFixed(1)}px`);
      raf = Math.abs(target - x) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e) => {
      const r = wm.getBoundingClientRect();
      if (sheen) {
        target = e.clientX - r.left;
        if (x === null || !wm.classList.contains("is-lit")) x = target;
        if (!raf) raf = requestAnimationFrame(tick);
      } else {
        wm.style.setProperty("--wx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        wm.style.setProperty("--wy", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      }
      wm.classList.add("is-lit");
    };
    const leave = () => wm.classList.remove("is-lit");
    wm.addEventListener("pointermove", move);
    wm.addEventListener("pointerleave", leave);
    undo.push(() => { cancelAnimationFrame(raf); wm.removeEventListener("pointermove", move); wm.removeEventListener("pointerleave", leave); });
  }

  // Back to top (through Lenis when it runs, so the smooth scroll isn't fought)
  const top = foot.querySelector("[data-cgf-top]");
  if (top) {
    const go = () => (window.lenis ? window.lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }));
    top.addEventListener("click", go);
    undo.push(() => top.removeEventListener("click", go));
  }

  // touch: first tap on a company shows its note, a second tap follows the link
  if (matchMedia("(hover: none)").matches) {
    const cos = [...foot.querySelectorAll(".ao-ft__co")];
    const tap = (e) => {
      const a = e.currentTarget;
      if (a.classList.contains("is-open")) return;
      e.preventDefault();
      cos.forEach((c) => c.classList.toggle("is-open", c === a));
    };
    const away = (e) => { if (!e.target.closest(".ao-ft__co")) cos.forEach((c) => c.classList.remove("is-open")); };
    cos.forEach((c) => c.addEventListener("click", tap));
    document.addEventListener("click", away);
    undo.push(() => { cos.forEach((c) => c.removeEventListener("click", tap)); document.removeEventListener("click", away); });
  }

  const { gsap, ScrollTrigger } = setup();
  if (!reduced()) {
    const items = [...foot.querySelectorAll(".ao-ft__brand, .ao-ft__tag, .ao-ft__social > *, .ao-ft__col h4, .ao-ft__col > a")];
    gsap.set(items, { opacity: 0, y: 22 });
    // the footer sits sticky under the page, so time it off the page's bottom edge (= the footer's top as it shows)
    const host = foot.parentElement.querySelector(":scope > main") || foot;
    const st = ScrollTrigger.create({
      trigger: host, start: host === foot ? "top 92%" : "bottom 92%", once: true,
      onEnter: () => gsap.to(items, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.03 }),
    });
    undo.push(() => { st.kill(); gsap.killTweensOf(items); gsap.set(items, { clearProps: "opacity,transform" }); });
  }
  ScrollTrigger.refresh();

  return () => undo.reverse().forEach((f) => f());
}
