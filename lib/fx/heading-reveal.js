// C1 Heading mask reveal (desktop): big headings that have no Figma behavior of their own
// (no typewriter, not inside an "appear" block) rise line by line from behind a mask.
import { setup, reduced, desktopPage } from "./gsap.js";

export default function mount(root) {
  const page = desktopPage(root);
  if (!page) return () => {};
  const show = (el) => el.style.setProperty("visibility", "visible");
  const u = page.getBoundingClientRect().width / 1280;
  const heads = [...page.querySelectorAll(".tx")]
    .map((tx) => tx.parentElement)
    .filter((el) => {
      if (el.closest("[data-appear], [data-fx], .n-3-160")) return false;
      const cs = getComputedStyle(el);
      return parseFloat(cs.fontSize) >= 26 * u && +cs.fontWeight >= 700;
    });
  if (!heads.length) return () => {};
  if (reduced()) { heads.forEach(show); return () => {}; }

  const { gsap, SplitText } = setup();
  const splits = [];
  const ctx = gsap.context(() => {
    for (const el of heads) {
      const split = SplitText.create(el.querySelector(".tx"), { type: "lines", mask: "lines", linesClass: "mx-hd-line" });
      splits.push(split);
      show(el);
      gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    }
  });
  return () => {
    ctx.revert();
    splits.forEach((s) => s.revert());
  };
}
