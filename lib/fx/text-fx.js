// M Heading entrance (desktop, flag textFx). Takes over the big headings from the typewriter and the
// C1 mask: "blur" = the words come into focus one after another, "stretch" = the letters start wide
// apart and draw together. Runs once per heading when it scrolls in (after the preloader on first view).
// Reduced motion: headings are simply there.
import { setup, reduced, desktopPage, mobileView, isDesktop } from "./gsap.js";

// portrait phones: the same roles in the mobile view (Vision/Mission + values titles come from m-vm / m-orbit)
const M_HEADS = ".m-hero h1, .m-about2 h1, .m-about2 h2, .m-founder h2, .m-values h2, .m-simple h1, .m-contact h1, .m-card h3";
const HEADS = ".n-3-162, .n-12-11608, .n-12-12503, .n-42-13087, .n-3-1507, .n-11-11585, .n-12-11605, .n-4-166, .n-3-2060, .n-3-2065, .n-8-6215, .n-8-6220";

export default function mount(root, mode) {
  const page = isDesktop() ? desktopPage(root) : mobileView(root);
  if (!page) return () => {};
  const heads = [...page.querySelectorAll(isDesktop() ? HEADS : M_HEADS)];
  heads.forEach((el) => el.setAttribute("data-mx-tfx", mode));
  if (reduced() || !heads.length) return () => heads.forEach((el) => el.removeAttribute("data-mx-tfx"));

  const { gsap, SplitText } = setup();
  const splits = [];
  let ctx = null;
  const run = () => {
    ctx = gsap.context(() => {
      for (const el of heads) {
        const tx = el.querySelector(".tx") || el;
        const st = { trigger: el, start: "top 90%", once: true };
        if (mode === "stretch") {
          gsap.from(tx, { letterSpacing: "0.45em", opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: st });
        } else {
          const split = SplitText.create(tx, { type: "words", wordsClass: "mx-tfx-w" });
          splits.push(split);
          gsap.from(split.words, { opacity: 0, filter: "blur(12px)", yPercent: 35, duration: 1, ease: "expo.out", stagger: 0.08, scrollTrigger: st });
        }
      }
    });
  };
  const d = document.documentElement;
  const waiting = d.classList.contains("mx-ps-on") && !d.classList.contains("mx-ps-off");
  if (waiting) window.addEventListener("cg:ready", run, { once: true });
  else run();
  return () => {
    window.removeEventListener("cg:ready", run);
    ctx && ctx.revert();
    splits.forEach((s) => s.revert());
    heads.forEach((el) => el.removeAttribute("data-mx-tfx"));
  };
}
