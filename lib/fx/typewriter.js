// Figma "Typewriter" code behavior: types the text in, caret blinks, optional loop (erase + retype).
// Timings from the Figma component: 50ms/char, start delay 1s, back delay 3s.
const START_DELAY = 1000;
const BACK_DELAY = 3000;

function split(el) {
  const tx = el.querySelector(".tx") || el;
  const chars = [];
  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const ch of child.textContent) {
          const s = document.createElement("span");
          s.className = "mx-tw-c";
          s.textContent = ch;
          frag.appendChild(s);
          chars.push(s);
        }
        child.replaceWith(frag);
      } else walk(child);
    }
  };
  walk(tx);
  const caret = document.createElement("span");
  caret.className = "mx-tw-caret";
  caret.setAttribute("aria-hidden", "true");
  return { chars, caret, tx };
}

export default function mount(root) {
  const els = [...root.querySelectorAll('[data-fx="typewriter"]:not([data-mx-tfx])')]; // M textFx takes the big desktop headings
  if (!els.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const timers = [];
  const ios = [];
  const restore = [];
  for (const el of els) {
    const original = (el.querySelector(".tx") || el).innerHTML;
    el.setAttribute("aria-label", (el.textContent || "").trim());
    const { chars, caret, tx } = split(el);
    restore.push(() => ((el.querySelector(".tx") || el).innerHTML = original));
    const speed = Number(el.dataset.speed || 50);
    const loop = el.dataset.loop === "true";
    let idx = 0;
    const render = () => {
      chars.forEach((c, i) => c.classList.toggle("mx-tw-hide", i >= idx));
      const anchor = chars[idx - 1];
      if (anchor) anchor.after(caret);
      else if (chars[0]) chars[0].before(caret);
    };
    render();
    tx.classList.add("mx-tw-on");
    const run = (forward) => {
      const t = setTimeout(() => {
        caret.classList.add("mx-tw-typing");
        const step = setInterval(() => {
          idx += forward ? 1 : -1;
          render();
          if ((forward && idx >= chars.length) || (!forward && idx <= 0)) {
            clearInterval(step);
            caret.classList.remove("mx-tw-typing");
            if (loop) run(!forward);
          }
        }, speed);
        timers.push(() => clearInterval(step));
      }, forward ? START_DELAY : BACK_DELAY);
      timers.push(() => clearTimeout(t));
    };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        run(true);
      }
    });
    io.observe(el);
    ios.push(io);
  }
  return () => {
    timers.forEach((c) => c());
    ios.forEach((io) => io.disconnect());
    restore.forEach((r) => r());
  };
}
