// I4 Subsidiaries world (flag subsWorld). The group and its eight companies as real places; the O of each logo is
// the door to the next. The stage holds still (CSS sticky) while the page scroll picks the place, so the scroll
// always belongs to the page. The places are a small site of their own in public/subsidiaries-world (source:
// subsidiaries-world/, see its README), shown in a same-origin frame that is dropped when the page is left.
// If the places never open (blocked file, lost graphics), onFail lets SiteShell put I2 back.
// Returns null when the device can't show it (reduced motion, no WebGL2): SiteShell then mounts I2 as before.
import { setup, reduced, isDesktop, stickyScroll } from "./gsap.js";
import { SUB_SITES, SUB_SLUGS } from "../../components/SubsidiariesDeck";
import { motionConfig } from "../motion-config";
import { iphoneLight } from "./iphone.js";

const PLACES = 10; // the group, eight companies, and the group again: the loop closes before the footer
const PER = { desk: 0.35, phone: 0.8 }; // screens of scroll per place

function able() {
  if (reduced()) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch { return false; }
}

// I9 colours at the very top and bottom of each place's picture (phone), for the strips behind the phone's status bar and the browser's bar
const EDGE = [["#626780", "#61392a"], ["#5d6680", "#121824"], ["#303a3f", "#30270a"], ["#8e9dac", "#322d26"], ["#7c553f", "#774c35"], ["#988c8e", "#553512"], ["#273857", "#0c142e"], ["#7f684c", "#856031"], ["#ddced1", "#887585"]];

export default function mount(root, { lang, onFail }) {
  const main = root.querySelector(isDesktop() ? ".view-desktop > .cg-subsidiaries" : ".view-mobile > main");
  if (!main || !able()) return null;
  const { ScrollTrigger } = setup();
  const d = document.documentElement;

  const sec = document.createElement("section");
  sec.className = "mx-world";
  sec.setAttribute("aria-label", lang === "ar" ? "الشركات" : "Companies");
  // desktop: a place is worth `presses` Arrow Down presses, and the same number of wheel notches (100px each) on any screen
  const one = motionConfig.subsOneScroll, bars = one && !isDesktop();
  const presses = isDesktop() && !one ? motionConfig.subsPresses : 0;
  sec.style.height = presses ? `calc(100svh + ${presses * 100 * (PLACES - 1)}px)` : `calc(${bars ? 100 : 0}lvh + 100svh * ${(bars ? 0 : 1) + (one || isDesktop() ? PER.desk : PER.phone) * (PLACES - 1)})`;
  const stage = document.createElement("div");
  stage.className = `mx-world__stage${bars ? " is-tall" : ""}`;
  sec.appendChild(stage);
  main.appendChild(sec);
  d.classList.add("mx-world-on");
  // phones: the header sits in the flow above; the world starts under it
  const head = isDesktop() ? null : root.querySelector(".view-mobile > .m-header");
  if (head) sec.style.marginTop = `${-head.offsetHeight}px`;

  // the height left while the browser's bars are showing: the words stay above it
  const small = () => { const p = document.createElement("i"); p.style.cssText = "position:absolute;height:100svh;visibility:hidden"; stage.appendChild(p); const h = p.offsetHeight; p.remove(); return h; };

  let place = -1, frame = null, late = 0;
  const send = (m) => frame?.contentWindow?.postMessage({ toLoop: m }, location.origin);
  const pick = (s) => {
    if (one) { if (place >= 0 && st) settle(); return; }
    const k = Math.round(s.progress * (PLACES - 1));
    if (k !== place) { place = k; send({ place }); }
  };
  let st = null;
  st = ScrollTrigger.create({ ...stickyScroll(sec, stage), onUpdate: pick, onRefresh: pick });
  const go = (k, now) => {
    if (one) enter(Math.max(0, Math.min(PLACES - 1, k)));
    const y = st.start + (Math.max(0, Math.min(PLACES - 1, k)) / (PLACES - 1)) * (st.end - st.start);
    window.lenis?.resize(); // the page has just grown
    if (window.lenis) window.lenis.scrollTo(y, { immediate: !!now, force: !!now }); else window.scrollTo({ top: y, behavior: now ? "instant" : "smooth" });
  };
  // I9 one move = one place. The stage stands still while the page scrolls under it, so the scroll itself never picks a place:
  // a move does, and the scroll is brought to where that place belongs.
  let moved = -1e4, quiet = 0;
  const strips = () => { if (!bars) return; const [a, b] = EDGE[Math.max(0, place) % EDGE.length]; stage.style.setProperty("--top", a); stage.style.setProperty("--foot", b); d.style.backgroundColor = window.scrollY < st.end - 2 ? a : ""; };
  const enter = (k) => { if (k === place) return; moved = performance.now(); place = k; // only a real change of place holds back the next move
    send({ place }); strips(); };
  const inside = () => window.scrollY < st.end + 2 && window.scrollY > st.start - 2;
  // a scroll nobody asked for (scrollbar, a fling up from the footer): once it rests, the page goes back to the place on screen, or to the one it was dragged to
  const settle = () => {
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      if (performance.now() - moved < 1300) return settle();
      strips();
      if (window.scrollY >= st.end - 2) { enter(PLACES - 1); return; }
      const k = Math.round(((window.scrollY - st.start) / (st.end - st.start)) * (PLACES - 1));
      const to = dragging ? k : place;
      if (to !== place || Math.abs(window.scrollY - st.start - (to / (PLACES - 1)) * (st.end - st.start)) > 2) go(to, true);
      dragging = false;
    }, 160);
  };
  let dragging = false; // the scrollbar is held
  const onBar = (e) => { dragging = e.target === d; };
  // returns false when the move belongs to the page (above the first place, or down in the footer)
  const move = (dir) => {
    const y = window.scrollY, rest = d.scrollHeight - window.innerHeight - st.end;
    if (y > st.end + 2) { if (dir > 0 || y - st.end > window.innerHeight) return false; go(PLACES - 1); return true; }
    if (dir < 0 && place <= 0) return false;
    if (dir > 0 && place >= PLACES - 1) { moved = performance.now(); clearTimeout(quiet); const to = st.end + Math.min(rest, window.innerHeight * 0.9); if (window.lenis) window.lenis.scrollTo(to); else window.scrollTo({ top: to, behavior: "smooth" }); return true; }
    go(place + dir);
    return true;
  };
  // Wheel and trackpad, the same rules as Connected Flow: a trackpad keeps sending after the fingers have left, so only a fresh push counts;
  // a wheel's notch is told by its own count (120 each), because its pixels shrink with the display scale.
  let last = 0, way = 0, size = 0, pushed = -1e4, sum = 0, low = 0, spent = false;
  const BUSY = motionConfig.subsFastCam ? 850 : 1500; // the flight to the next place
  const onTurn = (e) => {
    if (!inside() && !(window.scrollY - st.end < window.innerHeight && e.deltaY < 0)) return;
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || d.classList.contains("m-menu-open")) return;
    const dir = Math.sign(e.deltaY), now = performance.now();
    if (dir < 0 && place <= 0 && window.scrollY <= st.start + 2) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const a = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1), since = now - pushed;
    const notch = (!!e.wheelDeltaY && e.wheelDeltaY % 120 === 0 && a >= 20) || (a >= 80 && Math.abs(a - size) < 1), turned = dir !== way, paused = now - last > 170, ready = since > BUSY;
    if (turned || (paused && (!notch || ready))) { sum = 0; size = 0; low = 0; spent = false; }
    if (spent && (notch ? ready : since > 280 && low && a > low * 1.7 + 8)) { spent = false; sum = 0; low = 0; } // the push dies away to its lowest; rising well clear of that is a new one
    last = now; way = dir; size = notch || !size ? a : size * 0.7 + a * 0.3; sum += a;
    if (since > 200) low = low ? Math.min(low, size) : size;
    if (!spent && sum >= 10) { spent = true; pushed = now; low = 0; move(dir); }
  };
  // a finger on the footer pulling the page down: back to the last place, not past it
  let finger = null;
  const onFinger = (e) => { finger = e.touches.length === 1 && window.scrollY > st.end + 2 ? e.touches[0].clientY : null; };
  const onPull = (e) => { if (finger === null || e.touches[0].clientY - finger < 24 || window.scrollY - st.end > window.innerHeight * 0.5) return; finger = null; if (e.cancelable) e.preventDefault(); move(-1); };

  // Arrow Up / Down: one press = 1/presses of a place, counted from the place's own stop. A held key goes at about two places a second.
  let pressed = 0, goal = null; // goal = where the last press is heading, so quick presses add up
  const onWheel = () => { goal = null; };
  const press = (dir, repeat) => {
    const y = goal !== null && performance.now() - pressed < 1200 ? goal : window.scrollY;
    if (!presses || y < st.start - 2 || y > st.end + 2 || (dir > 0 ? y > st.end - 2 : y < st.start + 2)) return false;
    if (repeat && performance.now() - pressed < 160) return true;
    pressed = performance.now();
    const at = ((y - st.start) / (st.end - st.start)) * (PLACES - 1) * presses;
    const k = (dir > 0 ? Math.floor(at + 1.05) : Math.ceil(at - 1.05)) / presses;
    goal = st.start + (Math.max(0, Math.min(PLACES - 1, k)) / (PLACES - 1)) * (st.end - st.start);
    go(k);
    return true;
  };
  const onKey = (e) => {
    const dir = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (one && dir && e.repeat && performance.now() - moved < BUSY && inside()) { e.preventDefault(); return; }
    if (!dir || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable], [role=dialog]"))) return;
    if (one ? move(dir) : press(dir, e.repeat)) e.preventDefault();
  };
  // the footer's company links (/subsidiaries#flow ...) land in that company's place
  const onHash = (e) => { const i = SUB_SLUGS.indexOf(location.hash.slice(1)); if (i >= 0) go(i + 1, !e); };
  const onLink = (e) => { const a = e.target instanceof Element && e.target.closest("a[href*='#']"); if (a && a.pathname === location.pathname && a.hash === location.hash) setTimeout(() => onHash(e)); };
  const seen = new IntersectionObserver(([e]) => send({ run: e.isIntersecting }));
  const onMessage = (e) => {
    const m = e.data?.connectedLoop;
    if (!m || e.origin !== location.origin || e.source !== frame?.contentWindow) return;
    if (m.hello) send({ place: Math.max(0, place), sites: SUB_SITES, one, foot: bars ? stage.offsetHeight - small() : 0 });
    if (m.fail) onFail();
    if (m.open) { clearTimeout(late); stage.classList.add("is-open"); seen.observe(stage); }
    if (m.go !== undefined) go(m.go);
    if (m.step) { if (one) { if (performance.now() - moved > 420) move(m.step); } else go(place + m.step); }
    if (m.key && one) { if (!m.repeat || performance.now() - moved > BUSY) move(m.key); return; }
    if (m.key && !press(m.key, m.repeat)) { if (presses) window.scrollBy({ top: m.key * 100, behavior: "smooth" }); else if (!m.repeat) go(place + m.key); }
  };
  window.addEventListener("message", onMessage);
  window.addEventListener("hashchange", onHash);
  window.addEventListener("keydown", onKey);
  window.addEventListener("wheel", onWheel, { passive: true });
  if (one) {
    window.addEventListener("wheel", onTurn, { passive: false, capture: true });
    window.addEventListener("pointerdown", onBar);
    window.addEventListener("touchstart", onFinger, { passive: true });
    window.addEventListener("touchmove", onPull, { passive: false });
  }
  window.addEventListener("pointerdown", onWheel);
  document.addEventListener("click", onLink);
  ScrollTrigger.refresh();
  onHash();
  place = Math.round(((window.scrollY - st.start) / Math.max(1, st.end - st.start)) * (PLACES - 1));
  place = Math.max(0, Math.min(PLACES - 1, place));

  strips();

  frame = document.createElement("iframe");
  frame.className = "mx-world__frame";
  frame.title = sec.getAttribute("aria-label");
  frame.src = `/subsidiaries-world/${lang === "ar" ? "ar/" : ""}index.html?embed&drive=${place}${motionConfig.subsCaps ? "&caps" : ""}${motionConfig.subsFastCam ? "&fast" : ""}${motionConfig.subsLazyBuild ? "&lazy" : ""}${motionConfig.subsLight ? "&light" : ""}${iphoneLight() ? "&iphone" : ""}${motionConfig.subsTrueLogos ? "&true" : ""}${motionConfig.mNoTouchFx ? "&quiet" : ""}&every=${motionConfig.mLoopSec}`;
  frame.addEventListener("load", () => { if (!stage.classList.contains("is-open")) late = setTimeout(onFail, 12000); });
  stage.appendChild(frame);

  return () => {
    clearTimeout(late);
    window.removeEventListener("message", onMessage);
    window.removeEventListener("hashchange", onHash);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("wheel", onWheel);
    clearTimeout(quiet);
    window.removeEventListener("wheel", onTurn, { capture: true });
    window.removeEventListener("pointerdown", onBar);
    window.removeEventListener("touchstart", onFinger);
    window.removeEventListener("touchmove", onPull);
    d.style.backgroundColor = "";
    window.removeEventListener("pointerdown", onWheel);
    document.removeEventListener("click", onLink);
    seen.disconnect();
    st.kill();
    sec.remove();
    d.classList.remove("mx-world-on");
  };
}
