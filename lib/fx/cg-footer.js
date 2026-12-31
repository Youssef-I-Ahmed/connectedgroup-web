// U1 unified footer behaviour (flag footerStyle "ao", components/CgFooter.tsx + app/cg-footer.css).
// Desktop: the Figma footer baked into the page frame is hidden and the frame ends where it began, so the new
// footer follows the last section in normal flow. Both views: --vw for the footer's scale unit,
// pointer effects on the wordmark (CSS sweep on touch), and Back to top.
import { setup, reduced, isDesktop, desktopPage } from "./gsap.js";
import { motionConfig } from "../motion-config";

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
      if (Number.isFinite(topU) && topU > 0) {
        const h0 = page.style.getPropertyValue("height"), p0 = page.style.getPropertyPriority("height");
        old.style.display = "none";
        page.style.setProperty("height", `calc(${topU.toFixed(2)} * var(--u))`, "important");
        undo.push(() => { old.style.removeProperty("display"); page.style.setProperty("height", h0, p0); });
      }
    }
  }

  // U4 (flag footerLast) a held scene that ends the page (Values on About, Vision / Mission on Home): its stage stands in the middle of the screen, so the page
  // goes on under it down to the screen's edge, and the footer only shows once the last step is left. CSS adds the room.
  const held = desk && motionConfig.footerLast && (root.querySelector(".view-desktop .mx-orbit-box--scroll") || root.querySelector(".view-desktop > .mx-vms"));
  if (held) {
    const page = desktopPage(root);
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;width:calc(1000 * var(--u))";
    page.appendChild(probe);
    const u = probe.getBoundingClientRect().width / 1000;
    probe.remove();
    page.style.setProperty("--held-end", (+held.dataset.end || (held.getBoundingClientRect().bottom - page.getBoundingClientRect().top) / u).toFixed(2));
    page.style.setProperty("--held-stage", held.dataset.end ? 560 : 380); // the stage's height, as in app/fixes.css
    page.classList.add("cg-held-last");
    undo.push(() => { page.style.removeProperty("--held-end"); page.style.removeProperty("--held-stage"); page.classList.remove("cg-held-last"); });
  }

  // U3 footer reveal (CSS does the sticking, app/cg-footer.css). Two cases CSS can't see:
  // a footer taller than the screen would never show its top, so it goes back to normal flow (.cgf--tall);
  // and tabbing into the footer while the page still covers it scrolls to the end, so the focused link is visible.
  if (desk ? motionConfig.footerReveal : motionConfig.mFooterReveal) {
    const fit = () => foot.classList.toggle("cgf--tall", foot.offsetHeight > window.innerHeight);
    const ro = new ResizeObserver(fit);
    ro.observe(foot);
    window.addEventListener("resize", fit);
    fit();
    const focus = (e) => {
      if (!e.target.matches(":focus-visible") || getComputedStyle(foot).position !== "sticky") return;
      const end = d.scrollHeight - window.innerHeight;
      if (window.lenis) window.lenis.scrollTo(end);
      else window.scrollTo({ top: end, behavior: reduced() ? "auto" : "smooth" });
    };
    foot.addEventListener("focusin", focus);
    undo.push(() => { ro.disconnect(); window.removeEventListener("resize", fit); foot.removeEventListener("focusin", focus); foot.classList.remove("cgf--tall"); });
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

  const { ScrollTrigger } = setup();
  ScrollTrigger.refresh();

  return () => undo.reverse().forEach((f) => f());
}
