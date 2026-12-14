// N1 nav logo -> home (desktop): the Figma nav mark (A + O, two svgs, top corner) is not a link in the export.
// Put a transparent <a> over the whole mark that goes to / (EN) or /ar (AR); the page transition picks it up like any link.
// Mounted after footer-fx, which clones the mark for the footer logo, so the clone never carries the link.
import { desktopPage } from "./gsap.js";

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
  a.setAttribute("aria-label", lang === "ar" ? "الرئيسية - كونكتد جروب" : "Connected Group home");
  box.classList.add("mx-homelogo");
  box.appendChild(a);
  return () => {
    a.remove();
    box.classList.remove("mx-homelogo");
  };
}
