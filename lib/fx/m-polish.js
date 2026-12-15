// Portrait phones: the smaller desktop effects, re-laid for touch (no pointer, so pointer lights follow scroll).
//  parallax  B1: the About 3D art and the founder photo drift slower than the page.
//  threads   K1: Connect, a thin line links the phone, mail and pin icons; a small light travels along it.
//  light     K2: Connect, a soft warm light wanders over the gold panel from the start, always on (no hover on touch).
//  footer    T1: the footer's top line draws across, then its blocks rise in one after another.
//  wordmark  F3: the big CONNECTED GROUP rises out from under the footer, a dark light sweeps across it with scroll.
// Reduced motion: none of it (everything shows as laid out).
import { setup, reduced, isDesktop, mobileView } from "./gsap.js";
import { wander } from "./connect-fx.js";

export default function mount(root, opts = {}) {
  const mv = mobileView(root);
  if (!mv || isDesktop() || reduced()) return () => {};
  const { gsap, ScrollTrigger } = setup();
  const undo = [];
  const ctx = gsap.context(() => {
    // B1 parallax
    if (opts.parallax) {
      for (const [sel, trig, depth] of [[".m-about2:not(.m-about2--home) :is(.m-about2-artbox, .m-about2 > .m-about2-art)", ".m-about2", 0.18], [".m-founder-img", ".m-founder", 0.08]]) {
        const el = mv.querySelector(sel), tr = mv.querySelector(trig);
        if (!el || !tr) continue;
        el.classList.add("m-px");
        if (opts.founderSettle && trig === ".m-founder") {
          // N4: the cut-out photo rises into place and lands on the band's bottom edge, never past it
          tr.classList.add("m-founder--settle");
          gsap.fromTo(el, { "--mx-py": () => `${tr.offsetHeight * depth}px` }, { "--mx-py": "0px", ease: "none",
            scrollTrigger: { trigger: tr, start: "top bottom", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } });
          continue;
        }
        gsap.fromTo(el, { "--mx-py": "0px" }, { "--mx-py": () => `${tr.offsetHeight * depth}px`, ease: "none",
          scrollTrigger: { trigger: tr, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
      }
    }

    // T1 footer: line draws across, blocks rise in
    const foot = mv.querySelector(".m-footer");
    if (foot && opts.footer) {
      foot.classList.add("m-fl");
      gsap.fromTo(foot, { "--mx-fl": 0 }, { "--mx-fl": 1, duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: foot, start: "top 92%", once: true } });
      const blocks = [...foot.children];
      gsap.from(blocks, { opacity: 0, y: 28, duration: 0.9, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: foot, start: "top 85%", once: true } });
    }

    // F3 wordmark: rises out, a dark light sweeps across with scroll
    const wm = mv.querySelector(".m-wordmark");
    if (wm && opts.wordmark) {
      const t = wm.querySelector("span");
      wm.classList.add("m-wordmark--fx");
      gsap.fromTo(t, { yPercent: 70, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: wm, start: "top bottom", end: "bottom bottom", scrub: true } });
      gsap.fromTo(wm, { "--mx": "-30%" }, { "--mx": "130%", ease: "none", scrollTrigger: { trigger: wm, start: "top bottom", end: "bottom bottom", scrub: 0.6 } });
    }
  });

  // K2 Connect light
  const panel = opts.light && mv.querySelector(".m-contact");
  if (panel) {
    const light = document.createElement("div");
    light.className = opts.glow ? "m-klight m-klight--strong" : "m-klight";
    light.setAttribute("aria-hidden", "true");
    panel.prepend(light);
    const pos = { x: 0.3, y: 0.35 };
    const stop = wander(gsap, pos, () => { light.style.setProperty("--mx-lx", `${(pos.x * 100).toFixed(1)}%`); light.style.setProperty("--mx-ly", `${(pos.y * 100).toFixed(1)}%`); }, opts.glow ? 2.2 : 1);
    undo.push(() => { stop(); light.remove(); });
  }

  // K1 Connect threads
  const ul = opts.threads && mv.querySelector(".m-contact ul");
  if (ul) {
    const icons = [...ul.querySelectorAll(".m-part")];
    if (icons.length >= 2) {
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "m-kthread");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS(NS, "path");
      const dot = document.createElementNS(NS, "circle");
      dot.setAttribute("r", "2.5");
      svg.append(path, dot);
      ul.prepend(svg);
      let len = 0;
      // K5 (opts.glow): one continuous run phone -> pin, so the light passes behind the mail icon instead of jumping
      // over it; the thread is only drawn between icons, the light hides while it is behind one. Brighter and faster.
      let gaps = [];
      const build = () => {
        const u = ul.getBoundingClientRect();
        svg.setAttribute("width", String(u.width)); svg.setAttribute("height", String(u.height));
        const pts = icons.map((ic) => { const r = ic.getBoundingClientRect(); return [r.left + r.width / 2 - u.left, r.top - u.top, r.bottom - u.top]; });
        let d = "";
        gaps = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const [x, , b] = pts[i], [x2, t2] = pts[i + 1];
          d += `M${x.toFixed(1)} ${(b + 6).toFixed(1)}L${x2.toFixed(1)} ${(t2 - 6).toFixed(1)}`;
          gaps.push([b + 6, t2 - 6]);
        }
        path.setAttribute("d", d);
        len = path.getTotalLength();
        path.style.strokeDasharray = `${len}`;
        if (opts.glow) { run.x = pts[0][0]; run.y0 = pts[0][2] + 6; run.y1 = pts[pts.length - 1][1] - 6; }
      };
      const run = { x: 0, y0: 0, y1: 0 };
      build();
      path.style.strokeDashoffset = `${len}`;
      const draw = gsap.to(path, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", scrollTrigger: { trigger: ul, start: "top 85%", once: true } });
      const travel = { t: 0 };
      if (opts.glow) { svg.classList.add("m-kthread--glow"); dot.setAttribute("r", "3"); }
      const loop = opts.glow
        ? gsap.to(travel, { t: 1, duration: 2.2, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 1.4,
            onUpdate: () => {
              const y = run.y0 + travel.t * (run.y1 - run.y0);
              dot.setAttribute("cx", run.x.toFixed(1)); dot.setAttribute("cy", y.toFixed(1));
              // fade out within 5px of an icon edge, hidden behind it
              const inGap = gaps.reduce((m, [a, b]) => Math.max(m, Math.min(y - a, b - y)), -99);
              dot.style.opacity = String(Math.max(0, Math.min(1, (inGap + 1) / 6)));
            } })
        : gsap.to(travel, { t: 1, duration: 3.2, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 1.4,
            onUpdate: () => { if (!len) return; const p = path.getPointAtLength(travel.t * len); dot.setAttribute("cx", p.x.toFixed(1)); dot.setAttribute("cy", p.y.toFixed(1)); } });
      const ro = new ResizeObserver(build);
      ro.observe(ul);
      undo.push(() => { draw.scrollTrigger && draw.scrollTrigger.kill(); draw.kill(); loop.kill(); ro.disconnect(); svg.remove(); });
    }
  }
  ScrollTrigger.refresh();

  return () => {
    ctx.revert();
    undo.forEach((f) => f());
    mv.querySelectorAll(".m-px, .m-fl, .m-wordmark--fx").forEach((el) => el.classList.remove("m-px", "m-fl", "m-wordmark--fx"));
  };
}
