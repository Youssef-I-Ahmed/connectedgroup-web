// B2 Ring zoom-through (home, desktop): once the About section is centered (exact Figma frame),
// scrolling on pushes the camera into the gold ring around the text. The ring's own box clips it.
import { setup, reduced, desktopPage } from "./gsap.js";

export default function mount(root) {
  const page = desktopPage(root);
  const box = page && page.querySelector(".n-22-7161");
  const section = page && page.querySelector(".n-22-7160");
  if (!box || !section || reduced()) return () => {};
  const { gsap } = setup();
  const ring = document.createElement("div");
  ring.className = "mx-ring";
  while (box.firstChild) ring.appendChild(box.firstChild);
  box.appendChild(ring);
  const ctx = gsap.context(() => {
    gsap.fromTo(ring, { "--mx-rs": 1 }, {
      "--mx-rs": 1.32,
      ease: "power1.in",
      scrollTrigger: { trigger: section, start: "center center", end: "bottom top", scrub: 0.6 },
    });
  });
  return () => {
    ctx.revert();
    while (ring.firstChild) box.appendChild(ring.firstChild);
    ring.remove();
  };
}
