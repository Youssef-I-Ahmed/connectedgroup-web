// Figma "appear" behavior: element enters from offset + opacity when in view (or on load).
// Values per element come from generated.css (--ap-*). Reduced motion: no animation.
export default function mount(root) {
  const els = [...root.querySelectorAll("[data-appear]")];
  if (!els.length) return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach((el) => el.classList.add("mx-ap-in"));
    return () => {};
  }
  const show = (el) => el.classList.add("mx-ap-in");
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          show(e.target);
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.15 },
  );
  els.forEach((el) => {
    if (el.dataset.appear === "load") requestAnimationFrame(() => requestAnimationFrame(() => show(el)));
    else io.observe(el);
  });
  return () => io.disconnect();
}
