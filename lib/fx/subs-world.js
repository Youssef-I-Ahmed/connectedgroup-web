// I4 Subsidiaries world (flag subsWorld). The group and its eight companies as real places; the O of each logo is
// the door to the next. The stage holds still (CSS sticky) while the page scroll picks the place, so the scroll
// always belongs to the page. The places are a small site of their own in public/subsidiaries-world (source:
// subsidiaries-world/, see its README), shown in a same-origin frame that is dropped when the page is left.
// If the places never open (blocked file, lost graphics), onFail lets SiteShell put I2 back.
// Returns null when the device can't show it (reduced motion, no WebGL2): SiteShell then mounts I2 as before.
import { setup, reduced, isDesktop, stickyScroll } from "./gsap.js";
import { SUB_SITES, SUB_SLUGS } from "../../components/SubsidiariesDeck";
import { motionConfig } from "../motion-config";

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

export default function mount(root, { lang, onFail }) {
  const main = root.querySelector(isDesktop() ? ".view-desktop > .cg-subsidiaries" : ".view-mobile > main");
  if (!main || !able()) return null;
  const { ScrollTrigger } = setup();
  const d = document.documentElement;

  const sec = document.createElement("section");
  sec.className = "mx-world";
  sec.setAttribute("aria-label", lang === "ar" ? "الشركات" : "Companies");
  // desktop: a place is worth `presses` Arrow Down presses, and the same number of wheel notches (100px each) on any screen
  const presses = isDesktop() ? motionConfig.subsPresses : 0;
  sec.style.height = presses ? `calc(100svh + ${presses * 100 * (PLACES - 1)}px)` : `calc(100svh * ${1 + (isDesktop() ? PER.desk : PER.phone) * (PLACES - 1)})`;
  const stage = document.createElement("div");
  stage.className = "mx-world__stage";
  sec.appendChild(stage);
  main.appendChild(sec);
  d.classList.add("mx-world-on");
  // phones: the header sits in the flow above; the world starts under it
  const head = isDesktop() ? null : root.querySelector(".view-mobile > .m-header");
  if (head) sec.style.marginTop = `${-head.offsetHeight}px`;

  let place = -1, frame = null, late = 0;
  const send = (m) => frame?.contentWindow?.postMessage({ toLoop: m }, location.origin);
  const pick = (s) => {
    const k = Math.round(s.progress * (PLACES - 1));
    if (k !== place) { place = k; send({ place }); }
  };
  const st = ScrollTrigger.create({ ...stickyScroll(sec, stage), onUpdate: pick, onRefresh: pick });
  const go = (k, now) => {
    const y = st.start + (Math.max(0, Math.min(PLACES - 1, k)) / (PLACES - 1)) * (st.end - st.start);
    window.lenis?.resize(); // the page has just grown
    if (window.lenis) window.lenis.scrollTo(y, { immediate: !!now, force: !!now }); else window.scrollTo({ top: y, behavior: now ? "instant" : "smooth" });
  };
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
    if (!dir || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable], [role=dialog]"))) return;
    if (press(dir, e.repeat)) e.preventDefault();
  };
  // the footer's company links (/subsidiaries#flow ...) land in that company's place
  const onHash = (e) => { const i = SUB_SLUGS.indexOf(location.hash.slice(1)); if (i >= 0) go(i + 1, !e); };
  const onLink = (e) => { const a = e.target instanceof Element && e.target.closest("a[href*='#']"); if (a && a.pathname === location.pathname && a.hash === location.hash) setTimeout(() => onHash(e)); };
  const seen = new IntersectionObserver(([e]) => send({ run: e.isIntersecting }));
  const onMessage = (e) => {
    const m = e.data?.connectedLoop;
    if (!m || e.origin !== location.origin || e.source !== frame?.contentWindow) return;
    if (m.hello) send({ place: Math.max(0, place), sites: SUB_SITES });
    if (m.fail) onFail();
    if (m.open) { clearTimeout(late); stage.classList.add("is-open"); seen.observe(stage); }
    if (m.go !== undefined) go(m.go);
    if (m.step) go(place + m.step);
    if (m.key && !press(m.key, m.repeat)) { if (presses) window.scrollBy({ top: m.key * 100, behavior: "smooth" }); else if (!m.repeat) go(place + m.key); }
  };
  window.addEventListener("message", onMessage);
  window.addEventListener("hashchange", onHash);
  window.addEventListener("keydown", onKey);
  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("pointerdown", onWheel);
  document.addEventListener("click", onLink);
  ScrollTrigger.refresh();
  onHash();
  place = Math.round(((window.scrollY - st.start) / Math.max(1, st.end - st.start)) * (PLACES - 1));
  place = Math.max(0, Math.min(PLACES - 1, place));

  frame = document.createElement("iframe");
  frame.className = "mx-world__frame";
  frame.title = sec.getAttribute("aria-label");
  frame.src = `/subsidiaries-world/${lang === "ar" ? "ar/" : ""}index.html?embed&drive=${place}${motionConfig.subsCaps ? "&caps" : ""}${motionConfig.subsFastCam ? "&fast" : ""}${motionConfig.subsLazyBuild ? "&lazy" : ""}`;
  frame.addEventListener("load", () => { if (!stage.classList.contains("is-open")) late = setTimeout(onFail, 12000); });
  stage.appendChild(frame);

  return () => {
    clearTimeout(late);
    window.removeEventListener("message", onMessage);
    window.removeEventListener("hashchange", onHash);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("pointerdown", onWheel);
    document.removeEventListener("click", onLink);
    seen.disconnect();
    st.kill();
    sec.remove();
    d.classList.remove("mx-world-on");
  };
}
