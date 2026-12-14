// E4 Split page transition (desktop): on an internal link click the two halves of the preloader close
// over the page, then we navigate; the next page boots closed and opens (components/Preloader.tsx).
import { isDesktop, reduced } from "./gsap.js";

export default function mount() {
  if (!isDesktop() || reduced()) return () => {};
  const d = document.documentElement;
  const onClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    sessionStorage.setItem("cg-pt", "1");
    // P1: the next page's name shows on the curtain while it is down
    const name = (a.textContent || "").trim().replace(/\s+/g, " ");
    d.style.setProperty("--mx-ptn", JSON.stringify(name));
    sessionStorage.setItem("cg-ptn", name);
    d.classList.remove("mx-ps-off");
    d.classList.add("mx-ps-on", "mx-ps-closing");
    setTimeout(() => { location.href = url.href; }, 650);
  };
  const onShow = (e) => { if (e.persisted) d.classList.remove("mx-ps-on", "mx-ps-closing"), d.classList.add("mx-ps-off"); };
  document.addEventListener("click", onClick, true);
  window.addEventListener("pageshow", onShow);
  return () => { document.removeEventListener("click", onClick, true); window.removeEventListener("pageshow", onShow); };
}
