// A2-A4 About first two sections (desktop).
//  sheen: a soft light runs across the gold 3D art once it is in, then follows the pointer (CSS ::after, --mx-sx).
//  portrait: "The man behind it all" photo opens from a circle (the O of the logo) to full as the section scrolls in.
//  highlight: the founder paragraph reads in word by word as you scroll (faded -> full).
// Reduced motion: nothing moves, everything shows as in Figma.
import { setup, reduced, desktopPage } from "./gsap.js";

export default function mount(root, opts = {}) {
  const page = desktopPage(root);
  if (!page || !page.closest(".cg-about") || !window.matchMedia("(min-width: 768px), (orientation: landscape) and (min-width: 520px)").matches || reduced()) return () => {};
  const { gsap, SplitText } = setup();
  const undo = [];
  const ctx = gsap.context(() => {
    const art = page.querySelector(".n-8-3073");
    const hero = page.querySelector(".n-35-13048");
    if (opts.sheen && art && hero) {
      art.classList.add("mx-sheen");
      const rtl = document.documentElement.dir === "rtl";
      const st = { v: -0.4 };
      const set = () => art.style.setProperty("--mx-sx", st.v.toFixed(3));
      set();
      let follow = false;
      gsap.to(st, { v: 1.4, duration: 1.8, delay: 0.9, ease: "power2.inOut", onUpdate: set, onComplete: () => { follow = true; } });
      const qv = gsap.quickTo(st, "v", { duration: 0.9, ease: "power3.out", onUpdate: set });
      const onMove = (e) => {
        if (!follow) return;
        const r = art.getBoundingClientRect();
        let x = (e.clientX - r.left) / r.width;
        if (rtl) x = 1 - x; // the art is mirrored in AR, so is its ::after
        qv(Math.max(-0.4, Math.min(1.4, x)));
      };
      const zone = page.querySelector(".n-8-3069") || hero;
      const onLeave = () => follow && qv(1.4);
      zone.parentElement.addEventListener("pointermove", onMove);
      zone.parentElement.addEventListener("pointerleave", onLeave);
      undo.push(() => {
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
      const split = SplitText.create(txs.length ? txs : para, { type: "words", wordsClass: "mx-hl-w" });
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
