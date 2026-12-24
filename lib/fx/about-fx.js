// A2-A4 About first two sections (desktop).
//  sheen: a soft light runs across the gold 3D art once it is in, then follows the pointer (CSS ::after, --mx-sx);
//         sheenLoop: it also runs across on its own every 5s while the pointer is away.
//  portrait: "The man behind it all" photo opens from a circle (the O of the logo) to full as the section scrolls in.
//  highlight: the founder paragraph reads in word by word as you scroll (faded -> full).
// Reduced motion: nothing moves, everything shows as in Figma.
import { setup, wordSplit, reduced, desktopPage, isDesktop } from "./gsap.js";
import { motionConfig } from "../motion-config";

export default function mount(root, opts = {}) {
  const page = desktopPage(root);
  if (!page || !page.closest(".cg-about") || !isDesktop() || reduced()) return () => {};
  const { gsap, SplitText } = setup();
  const undo = [];
  const ctx = gsap.context(() => {
    const art = page.querySelector(".n-8-3073");
    const hero = page.querySelector(".n-35-13048");
    if (opts.sheen && art && hero) {
      art.classList.add("mx-sheen");
      const flipped = document.documentElement.dir === "rtl" && !motionConfig.arTrueLogo;
      const st = { v: -0.4 };
      const set = () => art.style.setProperty("--mx-sx", st.v.toFixed(3));
      set();
      let follow = false, lastMove = 0, run = null, loop = null;
      // A2b sheenLoop: once the pointer has been still (or away) for 2.5s, the light runs across again every 5s.
      // (The zone covers the whole hero, so pointerleave alone rarely fires: go by the last move instead.)
      const pass = () => {
        if (performance.now() - lastMove < 2500) return;
        run = gsap.fromTo(st, { v: -0.4 }, { v: 1.4, duration: 1.8, ease: "power2.inOut", onUpdate: set });
      };
      gsap.to(st, { v: 1.4, duration: 1.8, delay: 0.9, ease: "power2.inOut", onUpdate: set, onComplete: () => {
        follow = true;
        if (opts.sheenLoop) loop = setInterval(pass, 5000);
      } });
      const qv = gsap.quickTo(st, "v", { duration: 0.9, ease: "power3.out", onUpdate: set });
      const onMove = (e) => {
        lastMove = performance.now();
        if (!follow) return;
        if (run) { run.kill(); run = null; }
        const r = art.getBoundingClientRect();
        let x = (e.clientX - r.left) / r.width;
        if (flipped) x = 1 - x; // mirrored art mirrors its ::after too
        qv(Math.max(-0.4, Math.min(1.4, x)));
      };
      const zone = page.querySelector(".n-8-3069") || hero;
      const onLeave = () => { lastMove = 0; if (follow) qv(1.4); };
      zone.parentElement.addEventListener("pointermove", onMove);
      zone.parentElement.addEventListener("pointerleave", onLeave);
      undo.push(() => {
        clearInterval(loop);
        zone.parentElement.removeEventListener("pointermove", onMove);
        zone.parentElement.removeEventListener("pointerleave", onLeave);
        art.classList.remove("mx-sheen");
        art.style.removeProperty("--mx-sx");
      });
    }
    const photo = page.querySelector(".n-8-6435");
    const band = page.querySelector(".n-8-4540");
    if (opts.portrait && photo && band) {
      photo.classList.add("mx-preveal");
      gsap.fromTo(photo, { "--mx-pr": "13%" }, {
        "--mx-pr": "86%", ease: "none",
        scrollTrigger: { trigger: band, start: "top 70%", end: "top 0%", scrub: 0.6, invalidateOnRefresh: true },
      });
      undo.push(() => photo.classList.remove("mx-preveal"));
    }
    const para = page.querySelector(".n-8-4711");
    if (opts.highlight && para) {
      const txs = [...para.querySelectorAll(".tx")];
      const split = SplitText.create(txs.length ? txs : para, { type: "words", wordsClass: "mx-hl-w", ...wordSplit() });
      gsap.set(split.words, { opacity: 0.18 });
      gsap.to(split.words, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: para, start: "top 85%", end: "bottom 75%", scrub: 0.5, invalidateOnRefresh: true },
      });
      undo.push(() => split.revert());
    }
  });
  return () => { ctx.revert(); undo.forEach((f) => f()); };
}
