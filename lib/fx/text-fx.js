// M Heading entrance (desktop, flag textFx). Takes over the big headings from the typewriter and the
// C1 mask: "blur" = the words come into focus one after another, "stretch" = the letters start wide
// apart and draw together. Runs once per heading when it scrolls in (after the preloader on first view).
// Reduced motion: headings are simply there.
import { setup, wordSplit, reduced, desktopPage, mobileView, isDesktop } from "./gsap.js";

// portrait phones: the same roles in the mobile view (Vision/Mission + values titles come from m-vm / m-orbit)
const M_HEADS = ".m-hero h1, .m-about2 h1, .m-about2 h2, .m-founder h2, .m-values h2, .m-simple h1, .m-contact h1, .m-card h3";
const HEADS = ".n-3-162, .n-12-11608, .n-12-12503, .n-42-13087, .n-3-1507, .n-11-11585, .n-12-11605, .n-4-166, .n-3-2060, .n-3-2065, .n-8-6215, .n-8-6220";

export default function mount(root, mode) {
  const page = isDesktop() ? desktopPage(root) : mobileView(root);
  if (!page) return () => {};
  const heads = [...page.querySelectorAll(isDesktop() ? HEADS : M_HEADS)];
  heads.forEach((el) => {
    el.setAttribute("data-mx-tfx", mode);
    // This effect owns these headings: show them (C1's pre-paint hide kept NEWS / LET'S CONNECT! invisible for
    // 2.5s), and stop a Figma "appear" box around them from sliding 150px at the same time (CAREERS jumped).
    el.style.visibility = "visible";
    const ap = el.parentElement && el.parentElement.closest("[data-appear]");
    if (ap && ap.contains(el) && ap.offsetHeight < window.innerHeight) { ap.style.transition = "none"; ap.classList.add("mx-ap-in"); }
  });
  if (reduced() || !heads.length) return () => heads.forEach((el) => el.removeAttribute("data-mx-tfx"));

  const { gsap, SplitText } = setup();
  const splits = [];
  const ctx = gsap.context(() => {});
  // Hide the words now, while the preloader / page-change cover is still closed, then bring them in as soon as
  // the cover starts to open ("cg:open"). Before: they sat visible behind the cover, vanished at "cg:ready"
  // (~1.3s after arrival) and only then came back, which read as the heading lagging (Yousef 15 Dec).
  const items = heads.map((el) => {
    const tx = el.querySelector(".tx") || el;
    if (mode === "stretch") {
      ctx.add(() => gsap.set(tx, { letterSpacing: "0.45em", opacity: 0 }));
      return { el, targets: tx, to: { letterSpacing: "normal", opacity: 1, duration: 1.4, ease: "expo.out" } };
    }
    const split = SplitText.create(tx, { type: "words", wordsClass: "mx-tfx-w", ...wordSplit() });
    splits.push(split);
    ctx.add(() => gsap.set(split.words, { opacity: 0, filter: "blur(12px)", yPercent: 35 }));
    return { el, targets: split.words, to: { opacity: 1, filter: "blur(0px)", yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.07, clearProps: "filter,willChange" } };
  });
  let started = false;
  const run = () => {
    if (started) return;
    started = true;
    ctx.add(() => {
      for (const it of items) gsap.to(it.targets, { ...it.to, scrollTrigger: { trigger: it.el, start: "top 90%", once: true } });
    });
  };
  const d = document.documentElement;
  const waiting = d.classList.contains("mx-ps-on") && !d.classList.contains("mx-ps-off");
  if (waiting && !d.classList.contains("mx-ps-open")) {
    window.addEventListener("cg:open", run, { once: true });
    window.addEventListener("cg:ready", run, { once: true });
  } else run();
  return () => {
    window.removeEventListener("cg:open", run);
    window.removeEventListener("cg:ready", run);
    ctx.revert();
    splits.forEach((s) => s.revert());
    heads.forEach((el) => { el.removeAttribute("data-mx-tfx"); el.style.removeProperty("visibility"); });
  };
}
