// O1 One scroll, one scene (flag valuesOneScroll): while a held section is on screen, one turn of the wheel, one trackpad
// push, one swipe or one arrow press moves exactly one step, however hard or fast it is. The same rules as the Subsidiaries
// places (lib/fx/subs-world.js). Unlike there, the section sits in the middle of a page, so a fast scroll that runs into it is
// caught at its first step (or its last, coming from below), and past either end the scroll belongs to the page again.
//   el      the tall section; the stage inside it is CSS sticky, so moving the page inside it is never visible
//   st      its ScrollTrigger (start / end = where the stage holds)
//   n       number of steps; show(i) puts step i on screen
// Returns { owns, go, stop }. owns() = a gesture picked the step on screen, so the scroll position must not pick another.
const BUSY = 700; // ms a step takes to be read as a move; a new push inside this time is the tail of the last one

export function oneScroll({ el, st, n, show }) {
  const d = document.documentElement;
  let cur = 0, mine = false, prev = window.scrollY, input = -1e4, moved = -1e4, quiet = 0, finger = false, free = 0;
  const clamp = (i) => Math.max(0, Math.min(n - 1, i));
  const at = (i) => st.start + (i / (n - 1)) * (st.end - st.start);
  const inside = (y = window.scrollY) => y >= st.start - 2 && y <= st.end + 2;
  const jump = (y) => { if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo({ top: y, behavior: "instant" }); prev = window.scrollY; };
  // the stage stands still, so the page can go straight to where the step belongs
  const go = (i) => { cur = clamp(i); mine = true; free = 0; moved = performance.now(); show(cur); jump(at(cur)); };

  // one move. false = it belongs to the page (before the first step or after the last)
  const move = (dir) => {
    const to = cur + dir;
    if (to < 0 || to > n - 1) { free = dir; mine = false; return false; }
    go(to);
    return true;
  };

  // a scroll that arrives from outside stops at the near end; one that nobody asked for (what is left of a fling) is undone
  const onScroll = () => {
    const y = window.scrollY, was = prev, recent = performance.now() - input < 1500;
    prev = y;
    if (mine) {
      if (!inside(y) && !recent) { mine = false; return; } // a link or a script took the page elsewhere
      if (!finger && Math.abs(y - at(cur)) > 2) jump(at(cur));
      return settle();
    }
    const down = was < st.start - 2 && y >= st.start - 2, up = was > st.end + 2 && y <= st.end + 2;
    if ((down || up) && recent) { // without a recent wheel, finger or arrow it is a link, Back to top or the scrollbar: let it pass
      const now = performance.now();
      spent = true; pushed = now; low = 0; sum = 0; way = down ? 1 : -1; last = now;
      cur = down ? 0 : n - 1; mine = true; free = 0; moved = now; show(cur);
      if (!finger) jump(at(cur));
      return settle();
    }
    if (!inside(y)) free = 0;
  };
  const settle = () => { clearTimeout(quiet); quiet = setTimeout(() => { if (mine && !finger && Math.abs(window.scrollY - at(cur)) > 1) jump(at(cur)); }, 140); };

  // wheel + trackpad: a trackpad keeps sending after the fingers have left, so only a fresh push counts
  let last = 0, way = 0, size = 0, pushed = -1e4, sum = 0, low = 0, spent = false;
  const onWheel = (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || d.classList.contains("m-menu-open")) return;
    const now = performance.now(), dir = Math.sign(e.deltaY);
    input = now;
    if (!inside()) return;
    if (!mine && !free) { cur = clamp(Math.round(((window.scrollY - st.start) / (st.end - st.start)) * (n - 1))); mine = true; }
    if (free && free === dir) return; // on its way out
    if (free) { free = 0; mine = true; }
    const a = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1), since = now - pushed;
    const notch = (!!e.wheelDeltaY && e.wheelDeltaY % 120 === 0 && a >= 20) || (a >= 80 && Math.abs(a - size) < 1);
    const turned = dir !== way, paused = now - last > 170, ready = since > BUSY;
    if (turned || (paused && (!notch || ready))) { sum = 0; size = 0; low = 0; spent = false; }
    if (spent && (notch ? ready : since > 280 && low && a > low * 1.7 + 8)) { spent = false; sum = 0; low = 0; }
    last = now; way = dir; size = notch || !size ? a : size * 0.7 + a * 0.3; sum += a;
    if (since > 200) low = low ? Math.min(low, size) : size;
    if (!spent && sum >= 10) {
      spent = true; pushed = now; low = 0;
      if (!move(dir)) return; // the page takes it from here
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  };

  // touch: inside, the finger never scrolls the page; 24px of it is one step
  let from = null, held = false;
  const onStart = (e) => {
    finger = true; input = performance.now();
    held = e.touches.length === 1 && inside();
    from = held ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    if (held && !mine) { cur = clamp(Math.round(((window.scrollY - st.start) / (st.end - st.start)) * (n - 1))); mine = true; free = 0; }
  };
  const onTouch = (e) => {
    input = performance.now();
    if (!held || e.touches.length > 1 || d.classList.contains("m-menu-open")) return;
    const dy = from ? from.y - e.touches[0].clientY : 0, dx = from ? from.x - e.touches[0].clientX : 0;
    if (from && dy && Math.abs(dy) >= Math.abs(dx) && ((dy > 0 && cur >= n - 1) || (dy < 0 && cur <= 0))) { held = false; mine = false; free = Math.sign(dy); return; }
    if (e.cancelable) e.preventDefault();
    if (from && Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) { from = null; move(Math.sign(dy)); }
  };
  const onEnd = (e) => { if (e.touches.length) return; finger = false; held = false; input = performance.now(); if (mine) settle(); };

  const onKey = (e) => {
    const dir = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!dir) { input = -1e4; if (["Home", "End", "PageUp", "PageDown", " "].includes(e.key)) mine = false; return; }
    input = performance.now();
    if (!inside() || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable], [role=dialog], [role=tab]"))) return;
    if (e.repeat && performance.now() - moved < BUSY) { e.preventDefault(); return; }
    if (!mine && !free) { cur = clamp(Math.round(((window.scrollY - st.start) / (st.end - st.start)) * (n - 1))); mine = true; }
    if (free === dir) return;
    if (move(dir)) e.preventDefault();
  };
  // a press on a link, a button or the scrollbar hands the scroll back
  const onPress = (e) => { if (e.pointerType !== "touch") { input = -1e4; if (e.target === d) mine = false; } };
  const onClick = (e) => { if (!el.contains(e.target)) { input = -1e4; mine = false; } };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", onWheel, { passive: false, capture: true });
  window.addEventListener("touchstart", onStart, { passive: true });
  el.addEventListener("touchmove", onTouch, { passive: false });
  window.addEventListener("touchend", onEnd, { passive: true });
  window.addEventListener("touchcancel", onEnd, { passive: true });
  window.addEventListener("keydown", onKey);
  window.addEventListener("pointerdown", onPress);
  document.addEventListener("click", onClick, true);
  return {
    owns: () => mine,
    at,
    go,
    stop() {
      clearTimeout(quiet);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPress);
      document.removeEventListener("click", onClick, true);
    },
  };
}
