// L2 heroLight: the hero's 181 frames, for hero-video.js (desktop) and m-hero.js (phones).
// Before: every frame was asked for at once, the browser held the page's load (and so the preloader) until all 9 MB had
// arrived, and each frame drawn stayed unpacked in memory (8 MB each), which is what makes an iPhone drop a page.
// Now: a first few frames spread over the whole clip come with the page, the rest after it has loaded. They are kept as
// they were downloaded; only the frames around the one on screen are unpacked, off the main thread, and given back after.
// frame(i) = the nearest frame that can be drawn right now, or null. want(i) = the scroll is at frame i.
const FIRST = 24; // one frame in 24 comes before the page's load
export function frameStore(N, src, { ahead, loads, ready }) {
  const blobs = new Array(N), open = new Map(), opening = new Set();
  const stop = new AbortController();
  let alive = true, at = 0, dir = 1, next = 0, first = 0;
  const order = [0, N - 1];
  for (let i = 0; i < N; i += FIRST) if (!order.includes(i)) order.push(i);
  first = order.length;
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
  // unpacked: the first and the last frame always, and a window that leans the way the scroll goes
  const wanted = () => {
    const w = new Set([at]);
    for (let k = 1; k <= ahead; k++) { w.add(at + k * dir); if (k <= ahead / 2) w.add(at - k * dir); }
    for (const i of [...w]) if (i < 0 || i >= N) w.delete(i);
    w.add(0); w.add(N - 1);
    return w;
  };
  const unpack = () => {
    if (!alive) return;
    const w = wanted();
    // while the exact frame is on its way the nearest one stays, so there is always something to draw
    if (open.has(at) || !blobs[at]) for (const [i, b] of open) if (!w.has(i) && i !== nearest(at)) { b.close(); open.delete(i); }
    for (const i of w) {
      if (opening.size >= 4) break;
      if (!blobs[i] || open.has(i) || opening.has(i)) continue;
      opening.add(i);
      createImageBitmap(blobs[i]).then((b) => {
        opening.delete(i);
        if (!alive || (!wanted().has(i) && open.size > 2 * ahead + 4)) { b.close(); if (alive) unpack(); return; }
        open.set(i, b);
        if (Math.abs(i - at) <= Math.abs(nearest(at) - at)) ready(at);
        unpack();
      }, () => { opening.delete(i); });
    }
  };
  const nearest = (i) => {
    let best = -1;
    for (const k of open.keys()) if (best < 0 || Math.abs(k - i) < Math.abs(best - i)) best = k;
    return best;
  };
  const pump = (end) => {
    if (!alive || next >= end) return;
    const i = order[next++];
    fetch(src(i), { signal: stop.signal }).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => { blobs[i] = b; unpack(); }).catch(() => {}).finally(() => pump(end));
  };
  for (let k = 0; k < loads; k++) pump(first);
  const rest = () => { next = Math.max(next, first); for (let k = 0; k < loads; k++) pump(N); };
  if (document.readyState === "complete") rest(); else window.addEventListener("load", rest, { once: true });
  return {
    want(i) { if (i === at) return; dir = Math.sign(i - at) || dir; at = i; unpack(); },
    frame(i) { const j = nearest(i); return j < 0 ? null : { i: j, im: open.get(j) }; },
    stop() { alive = false; stop.abort(); window.removeEventListener("load", rest); for (const b of open.values()) b.close(); open.clear(); },
  };
}
export const canStore = () => typeof createImageBitmap === "function";
