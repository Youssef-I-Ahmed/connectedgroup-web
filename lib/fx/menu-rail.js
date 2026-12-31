/**
 * Phones: the drawing that runs beside the links in the small menu, as the waves do on Connected Flow.
 * Connected Group: the rays in the left half of the A, at the logo's own slope. One ray for each page, thinner as they rise.
 * It comes in with the card, then plays one round every few seconds. With "reduce motion" on it stands still.
 */
const W = 56; // the drawing's strip, at the side the words start from
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const out = (x) => 1 - (1 - clamp(x)) ** 3;
const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2; };
const bell = (x, s) => Math.exp(-((x / s) ** 2));
const make = (parent, tag, attrs = {}) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  parent.append(el);
  return el;
};
const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, typeof attrs[k] === 'number' ? attrs[k].toFixed(2) : attrs[k]); };

/** A soft band of light that can be moved up and down, used as a mask. */
let ids = 0;
function light(svg, w, h, reach) {
  const id = 'menu-glow' + ids++, defs = make(svg, 'defs'), g = make(defs, 'linearGradient', { id: id + 'g', x1: 0, x2: 0, y1: 0, y2: 1 });
  [[0, 0], [0.5, 1], [1, 0]].forEach(([offset, o]) => make(g, 'stop', { offset, 'stop-color': '#fff', 'stop-opacity': o }));
  const mask = make(defs, 'mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: -h, width: w, height: h * 3 });
  const rect = make(mask, 'rect', { x: 0, width: w, height: reach * 2, fill: `url(#${id}g)` });
  return { url: `url(#${id})`, to: (y, o = 1) => set(rect, { y: y - reach, opacity: o }) };
}

/** Draws it in the card while the menu is open, and takes it away after. Returns what stops it. */
export function menuRail({ card, isOpen, watch = card, every }) {
  const phone = matchMedia('(max-width: 767px)'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = () => [...card.querySelectorAll('a')];
  const current = () => { const i = links().findIndex((l) => l.hasAttribute('aria-current')); return i < 0 ? -9 : i; }; // no page of the menu: out of sight
  let svg = null, raf = 0, gone = 0, shown = false;
  const clear = () => { cancelAnimationFrame(raf); clearTimeout(gone); svg?.parentElement?.remove(); svg = null; };
  const sync = () => {
    const open = isOpen() && phone.matches;
    if (open === shown) return;
    shown = open;
    if (!open) { gone = setTimeout(clear, 500); return; } // the card is still closing
    clear();
    const h = card.scrollHeight, ys = links().map((l) => l.offsetTop + l.offsetHeight / 2);
    const row = document.createElement('li'); // the card is a list
    row.ariaHidden = 'true'; card.append(row);
    svg = make(row, 'svg', { class: 'menu-rail', width: W, height: h, viewBox: `0 0 ${W} ${h}` });
    const frame = draw(svg, ys, W, h, every), start = performance.now();
    let at = current(), before = start;
    if (still) return frame(1, at);
    const tick = (now) => {
      const to = current(), dt = Math.max(0, now - before) / 1000;
      before = now;
      at = Math.abs(to - at) < 0.002 ? to : at + (to - at) * (1 - Math.exp(-dt * 9));
      frame(Math.max(0, now - start) / 1000, at);
      raf = requestAnimationFrame(tick);
    };
    frame(0, at);
    raf = requestAnimationFrame(tick);
  };
  card.dataset.rail = '';
  const eye = new MutationObserver(sync);
  eye.observe(watch, { attributes: true, attributeFilter: ['class'] });
  phone.addEventListener('change', sync);
  sync();
  return () => { eye.disconnect(); phone.removeEventListener('change', sync); clear(); delete card.dataset.rail; };
}

/** Builds the shapes once; the function it returns places them: t = seconds since the menu opened, a = the row of the current page. */
function draw(svg, ys, w, h, every) {
  // 0..1 while a round of len seconds plays, -1 while it rests
  const beat = (t, len) => { const u = t - 1.1, v = u % every; return u >= 0 && v < len ? v / len : -1; };
  const L = 15, R = 41, rise = (R - L) * 212 / 125, n = ys.length, top = ys[0] - 23, bot = ys.at(-1) + 23, id = 'menu-shaft' + ids++;
  make(make(make(svg, 'defs'), 'clipPath', { id }), 'rect', { x: L, y: top, width: R - L, height: bot - top });
  const col = make(svg, 'g', { 'clip-path': `url(#${id})` }), run = light(svg, w, h, 55);
  const ray = i => { const b = 13 + 21 * i / (n - 1), y = ys[i]; return `M${L} ${y + rise / 2 - b / 2}L${R} ${y - rise / 2 - b / 2}V${y - rise / 2 + b / 2}L${L} ${y + rise / 2 + b / 2}Z`; };
  const d = ys.map((_, i) => ray(i)); const dark = d.map(d => make(col, 'path', { d, fill: '#b09b78' }));
  const lit = d.map(d => make(make(col, 'g', { mask: run.url }), 'path', { d, fill: '#ffe9bd' }));
  return (t, a) => {
    dark.forEach((el, i) => {
      const k = out((t - (n - 1 - i) * .07) / .6), near = bell(i - a, .5), c = [[176, 155, 120], [255, 226, 168]], m = `translate(${(-(1 - k) * 30).toFixed(2)} ${((1 - k) * 30 * 212 / 125).toFixed(2)})`;
      el.setAttribute('fill', `rgb(${c[0].map((v, j) => Math.round(v + (c[1][j] - v) * near))})`); el.setAttribute('opacity', ((.5 + .5 * near) * k).toFixed(2));
      el.setAttribute('transform', m); lit[i].setAttribute('transform', m);
    });
    const u = beat(t, 1.6); run.to(bot + 55 - (bot - top + 110) * inOut(u), u < 0 ? 0 : .85);
  };
}
