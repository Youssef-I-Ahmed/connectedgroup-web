// B1 Soft parallax (desktop): hero photo (home) and the 3D art (about) drift slower than the page.
// Moves via the `translate` property through --mx-py so it never fights Figma transforms,
// the AR mirror (scale) or the hero intro (transform animation). Rest state = Figma.
import { setup, reduced, desktopPage } from "./gsap.js";

const TARGETS = [
  { sel: ".cg-home .n-3-840", trigger: ".cg-home .n-3-840", depth: 0.22 },
  { sel: ".cg-about .n-8-3073", trigger: ".cg-about .n-35-13046", depth: 0.16 },
  { sel: ".cg-home .n-8-3073", trigger: ".cg-home .mx-ha", depth: 0.16 }, // G1 home About uses the About page art
];

export default function mount(root) {
  const page = desktopPage(root);
  if (!page || reduced()) return () => {};
  const { gsap } = setup();
  const ctx = gsap.context(() => {
    for (const t of TARGETS) {
      const el = root.querySelector(t.sel);
      const trig = root.querySelector(t.trigger);
      if (!el || !trig) continue;
      if (el.querySelector(".mx-hv")) continue; // F1 hero video owns the hero while pinned
      el.classList.add("mx-px");
      gsap.fromTo(el, { "--mx-py": "0px" }, {
        "--mx-py": () => `${trig.offsetHeight * t.depth}px`,
        ease: "none",
        scrollTrigger: { trigger: trig, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
    }
  });
  return () => {
    ctx.revert();
    root.querySelectorAll(".mx-px").forEach((el) => el.classList.remove("mx-px"));
  };
}
