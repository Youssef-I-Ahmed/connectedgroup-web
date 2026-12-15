// K1-K4 Connect page (desktop).
//  threads: a thin cream line runs down the gold panel and links the phone, mail and pin icons (drawn on load),
//           a small light keeps travelling along it; the three rows come in one after another.
//  light:   a soft warm light on the gold panel follows the pointer (drifts slowly when idle).
//  fields:  the form lines draw in one after another; the focused field's line turns gold and its label goes gold.
//  send:    Send Message fills with gold from the reading side on hover.
// Reduced motion: no drawing, no travelling light, no pointer light; focus colour stays.
import { setup, reduced, desktopPage } from "./gsap.js";

const ICONS = [".n-3-1497", ".n-3-1502", ".n-3-1494"]; // phone row, mail row, pin icon (top -> bottom)
const ROWS = [".n-3-1497", ".n-3-1502", ".n-3-1494", ".n-3-1506"];
const LINES = [".n-3-1521", ".n-3-1525", ".n-3-1523", ".n-3-1531", ".n-3-1527", ".n-3-1528"];

// Always-on light path for touch screens: two slow sines (a Lissajous loop) so it never repeats a straight line.
// pos is in panel fractions; set() writes it to CSS. Returns stop().
export function wander(gsap, pos, set, speed = 1) {
  const t0 = gsap.ticker.time;
  const tick = (time) => {
    const t = (time - t0) * speed + 1.2;
    pos.x = 0.5 + 0.34 * Math.sin(t * 0.55);
    pos.y = 0.48 + 0.3 * Math.sin(t * 0.37 + 0.8);
    set();
  };
  tick(gsap.ticker.time);
  gsap.ticker.add(tick);
  return () => gsap.ticker.remove(tick);
}

export default function mount(root, opts = {}) {
  const page = desktopPage(root);
  if (!page || !page.closest(".cg-connect") || !window.matchMedia("(min-width: 1100px), (orientation: landscape) and (min-width: 900px) and (min-height: 500px)").matches) return () => {};
  const html = document.documentElement;
  const flags = ["threads", "light", "fields", "send"].filter((k) => opts[k]);
  flags.forEach((k) => html.classList.add(`mxk-${k}`));
  const undo = [() => flags.forEach((k) => html.classList.remove(`mxk-${k}`))];
  const still = reduced();
  const { gsap } = setup();
  const ctx = gsap.context(() => {
    const panel = page.querySelector(".n-3-1480");

    if (opts.threads && panel) {
      const icons = ICONS.map((s) => page.querySelector(s)).filter(Boolean);
      if (icons.length === 3) {
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "mx-kthread");
        svg.setAttribute("aria-hidden", "true");
        const path = document.createElementNS(NS, "path");
        const dot = document.createElementNS(NS, "circle");
        dot.setAttribute("r", "3");
        svg.append(path, dot);
        page.appendChild(svg);
        const draw = () => {
          const f = page.getBoundingClientRect();
          // rows hold the icon at their start edge (square, as tall as the row)
          const rtl = html.dir === "rtl";
          const c = icons.map((i) => { const r = i.getBoundingClientRect(); const s = r.height / 2; return [(rtl ? r.right - s : r.left + s) - f.left, r.top + s - f.top, s + 12]; });
          svg.setAttribute("width", f.width); svg.setAttribute("height", f.height);
          svg.setAttribute("viewBox", `0 0 ${f.width} ${f.height}`);
          // from under the heading, through the gaps between the icons, fading out under the pin
          const top = c[0][1] - 110, end = c[2][1] + 130;
          let d = `M${c[0][0]} ${top} L${c[0][0]} ${c[0][1] - c[0][2]}`;
          for (let i = 0; i < 2; i++) d += ` M${c[i][0]} ${c[i][1] + c[i][2]} L${c[i + 1][0]} ${c[i + 1][1] - c[i + 1][2]}`;
          d += ` M${c[2][0]} ${c[2][1] + c[2][2]} L${c[2][0]} ${end}`;
          path.setAttribute("d", d);
          return { x: c[0][0], top, end };
        };
        let g = draw();
        const len = () => path.getTotalLength();
        if (!still) {
          gsap.set(path, { strokeDasharray: len(), strokeDashoffset: len() });
          gsap.to(path, { strokeDashoffset: 0, duration: 1.6, delay: 0.5, ease: "power2.inOut", onComplete: () => gsap.set(path, { clearProps: "strokeDasharray,strokeDashoffset" }) });
          gsap.from(ROWS.map((s) => page.querySelector(s)).filter(Boolean), { opacity: 0, x: html.dir === "rtl" ? 18 : -18, duration: 0.9, ease: "expo.out", stagger: 0.18, delay: 0.6 });
          const st = { y: 0 };
          gsap.set(dot, { attr: { cx: g.x, cy: g.top } });
          gsap.fromTo(st, { y: 0 }, { y: 1, duration: 5.5, delay: 2.2, ease: "sine.inOut", repeat: -1, repeatDelay: 1.2,
            onUpdate: () => { dot.setAttribute("cx", g.x); dot.setAttribute("cy", g.top + (g.end - g.top) * st.y); dot.style.opacity = String(Math.sin(Math.PI * st.y)); } });
        } else dot.remove();
        const onResize = () => { g = draw(); };
        window.addEventListener("resize", onResize);
        undo.push(() => { window.removeEventListener("resize", onResize); svg.remove(); });
      }
    }

    if (opts.light && panel && !still) {
      const light = document.createElement("div");
      light.className = "mx-klight";
      light.setAttribute("aria-hidden", "true");
      panel.appendChild(light);
      const pos = { x: 0.3, y: 0.35 };
      const set = () => { light.style.setProperty("--mx-lx", `${(pos.x * 100).toFixed(1)}%`); light.style.setProperty("--mx-ly", `${(pos.y * 100).toFixed(1)}%`); };
      set();
      // touch screens (phones, tablets): no hover, so the light wanders over the panel on its own from the
      // first frame and never stops (lib/fx/m-polish.js does the same in the portrait view)
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const stop = wander(gsap, pos, set);
        undo.push(() => { stop(); light.remove(); });
      } else {
      const idle = gsap.to(pos, { x: 0.7, y: 0.65, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1, onUpdate: set });
      const qx = gsap.quickTo(pos, "x", { duration: 1.2, ease: "power3.out", onUpdate: set });
      const qy = gsap.quickTo(pos, "y", { duration: 1.2, ease: "power3.out" });
      const onMove = (e) => {
        const r = panel.getBoundingClientRect();
        if (e.clientX > r.right + 40 || e.clientX < r.left - 40) return;
        idle.pause();
        qx((e.clientX - r.left) / r.width); qy((e.clientY - r.top) / r.height);
      };
      const onLeave = () => idle.resume();
      page.addEventListener("pointermove", onMove);
      page.addEventListener("pointerleave", onLeave);
      undo.push(() => { page.removeEventListener("pointermove", onMove); page.removeEventListener("pointerleave", onLeave); light.remove(); });
      }
    }

    if (opts.fields && !still) {
      const lines = LINES.map((s) => page.querySelector(s)).filter(Boolean);
      gsap.from(lines, { scaleX: 0, transformOrigin: html.dir === "rtl" ? "100% 50%" : "0% 50%", duration: 1.1, ease: "expo.out", stagger: 0.1, delay: 0.7 });
    }
  });
  return () => { ctx.revert(); undo.forEach((f) => f()); };
}
