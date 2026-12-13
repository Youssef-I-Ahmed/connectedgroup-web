// I1 Deck fan-out (desktop, Subsidiaries): the eight company cards start as one stack in the middle of the
// grid and deal out to their places, once, when the page is ready (after the preloader / page transition).
// Cards also get the G1 lift + edge glow on hover.
import { setup, isDesktop, reduced } from "./gsap.js";

const TILT = [-7, 4, -3, 6, -5, 3, -2, 5];

export default function mount(root) {
  const deck = root.querySelector(".view-desktop .mx-deck");
  if (!deck || !isDesktop()) return () => {};
  const cards = [...deck.querySelectorAll(".mx-deck__card")];
  const onMove = (e) => {
    const c = e.currentTarget, r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${e.clientX - r.left}px`);
    c.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  cards.forEach((c) => { c.classList.add("mx-lift"); c.addEventListener("pointermove", onMove); });

  let tl = null, io = null;
  const { gsap } = setup();
  const deal = () => {
    const g = deck.getBoundingClientRect();
    const cx = g.left + g.width / 2, cy = g.top + g.height / 2;
    deck.classList.add("is-dealing");
    tl = gsap.timeline({ onComplete: () => { gsap.set(cards, { clearProps: "transform,zIndex,opacity" }); deck.classList.remove("is-dealing"); } });
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      gsap.set(c, { zIndex: cards.length - i });
      tl.from(c, { x: cx - (r.left + r.width / 2), y: cy - (r.top + r.height / 2), rotation: TILT[i % TILT.length], scale: 0.92, opacity: 0, duration: 0.9, ease: "expo.out" }, 0.15 + i * 0.09);
    });
    deck.classList.remove("is-stacked");
  };
  const start = () => {
    io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); io = null; deal(); } }, { threshold: 0.35 });
    io.observe(deck);
  };
  const d = document.documentElement;
  const waiting = !reduced() && (d.classList.contains("mx-ps-on") && !d.classList.contains("mx-ps-off"));
  if (reduced()) deck.classList.remove("is-stacked");
  else waiting ? window.addEventListener("cg:ready", start, { once: true }) : start();

  return () => {
    window.removeEventListener("cg:ready", start);
    io && io.disconnect();
    tl && tl.kill();
    gsap.set(cards, { clearProps: "transform,zIndex,opacity" });
    deck.classList.remove("is-stacked", "is-dealing");
    cards.forEach((c) => { c.classList.remove("mx-lift"); c.removeEventListener("pointermove", onMove); });
  };
}
