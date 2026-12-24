// N1 nav logo -> home (desktop): the Figma nav mark (A + O, two svgs, top corner) is not a link in the export.
// Put a transparent <a> over the whole mark that goes to / (EN) or /ar (AR); the page transition picks it up like any link.
// Mounted after footer-fx, which clones the mark for the footer logo, so the clone never carries the link.
// S8 (flag navLogoMoves): the mark then moves into the sticky header (lib/fx/sticky-nav.js, mounted before this), so the logo,
// the nav pill and the language button hide and come back together. The mark is cream over the gold areas and gold elsewhere.
import { desktopPage } from "./gsap.js";
import { motionConfig } from "../motion-config";

// the gold areas a page can put behind the logo: home's About section, About's first screen, Connect's panel
const GOLD = ".cg-home .mx-ha, .cg-about .n-8-3069, .cg-connect .n-3-1480";

export default function mount(root, { lang }) {
  const page = desktopPage(root);
  if (!page) return () => {};
  const top = page.getBoundingClientRect().top;
  const bigSvgs = (k) => [...k.querySelectorAll("svg")].filter((v) => v.getBoundingClientRect().height > 15);
  const box = [...page.querySelectorAll(":scope > div, :scope > div > div")].find((k) => {
    if (k.closest(".mx-foot")) return false;
    const r = k.getBoundingClientRect();
    return bigSvgs(k).length === 2 && r.height > 20 && r.height < 80 && r.width < 160 && r.top - top < 140;
  });
  if (!box) return () => {};
  const a = document.createElement("a");
  a.className = "mx-homelink";
  a.href = lang === "ar" ? "/ar" : "/";
  a.setAttribute("aria-label", lang === "ar" ? "الرئيسية - Connected Group" : "Connected Group home");
  box.classList.add("mx-homelogo");
  box.appendChild(a);
  const header = motionConfig.navLogoMoves && document.querySelector(".mx-navhost-in");
  const home = { parent: box.parentNode, next: box.nextSibling };
  const slot = document.createElement("div");
  if (header) {
    slot.className = "mx-navlogo";
    slot.appendChild(box);
    header.prepend(slot);
  }
  let raf = 0;
  const tone = () => {
    raf = 0;
    const r = box.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top - slot.getBoundingClientRect().top + r.height / 2; // where it rests, also while it is hidden above the screen
    const over = [...page.querySelectorAll(GOLD)].some((el) => {
      const g = el.getBoundingClientRect();
      return g.top <= y && g.bottom > y && g.right > 0 && (page.closest(".cg-connect") ? g.left <= x && g.right > x : true);
    });
    // home: the hero video turns gold for the last third of its scroll (--mx-hero-pin, set by lib/fx/hero-video.js), then hands over to the section
    const about = page.querySelector(".mx-ha");
    const pin = about ? parseFloat(getComputedStyle(about).getPropertyValue("--mx-hero-pin")) : 0;
    const videoGold = pin > 0 && window.scrollY > pin * 0.65 && about.getBoundingClientRect().bottom > y;
    slot.classList.toggle("is-light", over || videoGold);
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(tone); };
  if (header) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    tone();
  }
  return () => {
    if (header) {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      home.parent.insertBefore(box, home.next && home.next.parentNode === home.parent ? home.next : null);
      slot.remove();
    }
    a.remove();
    box.classList.remove("mx-homelogo");
  };
}
