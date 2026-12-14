// D1 Values scrub line draw (About): the timeline line fills as you scroll; each number turns gold
// and its value lights up when the line reaches it. Desktop (Figma nodes) and mobile (.m-values).
import { setup, reduced, desktopPage, mobileView } from "./gsap.js";

function wire(gsap, { track, fill, nums, items, start }) {
  nums.forEach((n) => n.classList.add("mx-vn"));
  items.forEach((it) => it && it.classList.add("mx-vi"));
  // the circle's own disc (Figma nests it at different depths)
  nums.forEach((n) => {
    const disc = [...n.querySelectorAll("div")].find((d) => parseFloat(getComputedStyle(d).borderTopLeftRadius) > 0);
    disc && disc.classList.add("mx-vdisc");
  });
  let marks = [];
  const measure = () => {
    const t = track.getBoundingClientRect();
    marks = nums.map((n) => {
      const r = n.getBoundingClientRect();
      return (r.top + r.height / 2 - t.top) / t.height;
    });
  };
  const paint = (p) => {
    nums.forEach((n, i) => {
      const on = p >= marks[i] - 0.001;
      n.classList.toggle("mx-on", on);
      items[i] && items[i].classList.toggle("mx-on", on);
    });
  };
  gsap.fromTo(fill, { "--mx-vp": 0 }, {
    "--mx-vp": 1,
    ease: "none",
    scrollTrigger: {
      trigger: track, start: `top ${start}`, end: `bottom ${start}`, scrub: 0.4,
      onRefresh: (st) => { measure(); paint(st.progress); },
      onUpdate: (st) => paint(st.progress),
    },
  });
}

export default function mount(root) {
  if (reduced()) return () => {};
  const { gsap } = setup();
  const made = [];
  const ctx = gsap.context(() => {
    // desktop
    const page = desktopPage(root);
    const box = page && page.querySelector(".cg-about .n-4-168");
    if (box && !box.classList.contains("mx-orbit-box")) {
      const kids = [...box.children];
      const line = kids.find((k) => k.querySelector("svg path") && !k.textContent.trim());
      const col = kids.find((k) => /^(0\d){5,}$/.test(k.textContent.replace(/\s/g, "")));
      if (line && col) {
        const fill = line.cloneNode(true);
        fill.classList.add("mx-vfill");
        line.classList.add("mx-vbase");
        line.after(fill);
        made.push(fill);
        const nums = [...col.children];
        const items = kids.filter((k) => k !== line && k !== col && k !== fill && k.textContent.trim())
          .sort((a, b) => a.offsetTop - b.offsetTop);
        wire(gsap, { track: col, fill, nums, items, start: "62%" });
      }
    }
    // mobile
    const mv = mobileView(root);
    const ol = mv && mv.querySelector(".mp-about .m-values ol, .m-values ol");
    if (ol && !ol.classList.contains("m-orbit-src")) { // V2b mobile orbit replaces the list
      ol.classList.add("mx-vtrack");
      const lis = [...ol.children];
      wire(gsap, { track: ol, fill: ol, nums: lis.map((li) => li.querySelector(".m-num")), items: lis, start: "70%" });
    }
  });
  return () => {
    ctx.revert();
    made.forEach((el) => el.remove());
    root.querySelectorAll(".mx-vbase, .mx-vn, .mx-vi, .mx-vdisc, .mx-vtrack").forEach((el) => el.classList.remove("mx-vbase", "mx-vn", "mx-vi", "mx-vdisc", "mx-on", "mx-vtrack"));
  };
}
