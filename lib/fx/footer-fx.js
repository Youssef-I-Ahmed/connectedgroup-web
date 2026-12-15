// H4 CTA band + H5 footer extras (desktop).
// H4 (flag footerCta): a "Let's connect" band right before the footer on every page but Connect; the footer
//   and anything under it in the frame move down by the band's height. Copy is PLACEHOLDER (T below).
// H5 (flag footerExtras): a thin bar under the footer with the copyright line and Back to top; the footer's
//   social icons turn gold on hover (CSS).
import { desktopPage } from "./gsap.js";

// PLACEHOLDER copy: replace with the official wording.
const T = {
  en: { title: "Let's connect.", text: "Tell us what you're building, and we'll bring in the part of the group that fits.", cta: "Start a conversation", rights: "Connected Group. All rights reserved.", top: "Back to top" },
  ar: { title: "لنتواصل.", text: "أخبرنا بما تبنيه، وسنجمعك بالجزء المناسب من المجموعة.", cta: "ابدأ المحادثة", rights: "كونكتد جروب. جميع الحقوق محفوظة.", top: "العودة للأعلى" },
};
const BAND = 300; // band height (frame units)

// F1 (flag footerGrid): Companies in two columns of four; F4 (flag footerPreview): hovering a company shows
//   a one-line note on what it does under the list (notes in D, from Yousef).
// F2 (flag footerAsk): "Ready to connect?" + a link to Connect under the social icons.
// F5 (flag footerNews): email field with an underline under the tagline; it goes through the contact form
//   route (/api/contact, same inbox) marked "Newsletter".
const D = { // footer order: Flow (in place of Group, see below), Capital, Ventures, Conversions, Knowledge, Systems, Identity, Potential
  en: ["Business Automation & Integration", "Funding Access & Financial Solutions", "Business Building & Development", "Customer Acquisition & Conversion",
    "Personal Learning & Professional Growth", "Technology & Digital Innovation", "Brand Strategy & Communication", "Organisational Learning & Capability Advancement"],
  ar: ["أتمتة الأعمال والتكامل", "الوصول للتمويل والحلول المالية", "بناء الأعمال وتطويرها", "استقطاب العملاء والتحويل",
    "التعلم الشخصي والنمو المهني", "التقنية والابتكار الرقمي", "استراتيجية العلامة والتواصل", "التعلم المؤسسي وتطوير القدرات"],
};
const T2 = {
  en: { ask: "Ready to connect?", go: "Start a conversation", news: "Get group news by email", email: "Your email", join: "Subscribe", ok: "Thanks, you're on the list.", err: "Couldn't subscribe right now. Please try again, or email us:" },
  ar: { ask: "مستعد للتواصل؟", go: "ابدأ المحادثة", news: "اشترك في أخبار المجموعة", email: "بريدك الإلكتروني", join: "اشترك", ok: "شكراً، تم تسجيلك.", err: "تعذر الاشتراك الآن. حاول مرة أخرى أو راسلنا:" },
};

// F6 (flag footerLogo): the A+O mark from the nav sits before CONNECTED GROUP + tagline in the footer.
export default function mount(root, { cta, extras, slug, grid, preview, ask, news, logo }) {
  const page = desktopPage(root);
  const wrap = root.querySelector(".view-desktop.cg-wrap");
  if (!page || !wrap || !window.matchMedia("(min-width: 1100px), (orientation: landscape) and (min-width: 900px) and (min-height: 500px)").matches) return () => {};
  const ar = document.documentElement.lang === "ar";
  const t = T[ar ? "ar" : "en"];
  const undo = [];

  // the footer = the frame child holding the tagline (last match: the home hero has the same line)
  const tag = [...page.querySelectorAll(".tx")].filter((x) => /EVERYTHING CONNECTS|كل شيء يتصل/.test(x.textContent)).pop();
  let foot = tag;
  while (foot && foot.parentElement !== page) foot = foot.parentElement;

  const fit = !!foot;
  let u = 1, band = null, below = [];
  if (fit) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;width:calc(1000 * var(--u))";
    page.appendChild(probe);
    u = probe.getBoundingClientRect().width / 1000;
    probe.remove();
  }

  if (cta && fit) {
    // visual top (some effects translate the footer, which offsetTop ignores)
    const topU = (foot.getBoundingClientRect().top - page.getBoundingClientRect().top) / u;
    band = document.createElement("section");
    band.className = "mx-band";
    band.style.top = `calc(${topU.toFixed(2)} * var(--u))`;
    band.innerHTML = `<div class="mx-band__in"><div><h2 class="mx-band__title">${t.title}</h2><p class="mx-band__text">${t.text}</p></div>
      <a class="mx-band__cta" href="${ar ? "/ar/connect" : "/connect"}">${t.cta}</a></div>`;
    page.appendChild(band);
    below = [...page.children].filter((k) => k !== band && k.offsetTop >= foot.offsetTop - 2 && k.offsetHeight < page.offsetHeight * 0.9);
    below.forEach((k) => { k.classList.add("mx-pushed"); k.style.setProperty("--mx-push-cta", `calc(${BAND} * var(--u))`); });
    undo.push(() => { band.remove(); below.forEach((k) => k.style.removeProperty("--mx-push-cta")); });
  }

  if (foot && logo) {
    const brandTx = [...foot.querySelectorAll(".tx")].find((x) => /^(CONNECTED GROUP|كونكتد جروب)$/.test(x.textContent.trim()));
    // block = title + tagline; its parent holds it at (0,0)
    let block = brandTx; while (block && block.parentElement && !/EVERYTHING CONNECTS|كل شيء يتصل/.test(block.textContent)) block = block.parentElement;
    // the nav mark = a 20-80px tall node with exactly two big svgs (A + O); Connect also has an older Figma mark made of many slices
    const bigSvgs = (k) => [...k.querySelectorAll("svg")].filter((v) => v.getBoundingClientRect().height > 15);
    const nav = [...page.querySelectorAll(":scope > div, :scope > div > div")].find((k) => bigSvgs(k).length === 2 && k.getBoundingClientRect().height < 80 && k.getBoundingClientRect().height > 20 && !foot.contains(k));
    const svgs = nav ? bigSvgs(nav) : [];
    if (block && block.parentElement && svgs.length === 2) {
      const mark = document.createElement("div");
      mark.className = "mx-flogo";
      mark.setAttribute("aria-hidden", "true");
      const [a, o] = svgs.map((v) => v.parentElement.cloneNode(true));
      // gradient fills point at ids (url(#g7)) that also exist in the hidden mobile view: copy each gradient
      // in under a unique id so the clone never resolves to a display:none one
      [a, o].forEach((c, ci) => {
        const sv = c.querySelector("svg");
        let defs = sv.querySelector("defs");
        if (!defs) { defs = document.createElementNS("http://www.w3.org/2000/svg", "defs"); sv.prepend(defs); }
        sv.querySelectorAll("[fill^='url('], [stroke^='url(']").forEach((el) => {
          ["fill", "stroke"].forEach((attr) => {
            const m = /url\(#([^)]+)\)/.exec(el.getAttribute(attr) || "");
            if (!m) return;
            const src = (nav.querySelector(`[id="${m[1]}"]`)) || document.getElementById(m[1]);
            if (!src) return;
            const nid = `mx-fl${ci}-${m[1]}`;
            if (!sv.querySelector(`[id="${nid}"]`)) { const g = src.cloneNode(true); g.id = nid; defs.appendChild(g); }
            el.setAttribute(attr, `url(#${nid})`);
          });
        });
        // some pages use a light nav mark (on the gold hero): the footer always gets the gold one
        sv.querySelectorAll("stop").forEach((st) => st.setAttribute("stop-color", "rgb(176,155,120)"));
        sv.querySelectorAll("[fill]:not([fill^='url(']):not([fill='none'])").forEach((el) => el.setAttribute("fill", "rgb(176,155,120)"));
      });
      a.className = "mx-flogo__a"; o.className = "mx-flogo__o";
      mark.append(a, o);
      block.parentElement.insertBefore(mark, block);
      block.classList.add("mx-fbrand");
      undo.push(() => { mark.remove(); block.classList.remove("mx-fbrand"); });
    }
  }

  if (foot && (grid || preview)) {
    const head = [...foot.querySelectorAll(".tx")].find((x) => /^(Companies|الشركات)$/.test(x.textContent.trim()));
    let col = head; while (col && col.parentElement && col.parentElement.children.length < 5) col = col.parentElement;
    col = head && col && col.parentElement; // the column: heading block + 8 rows
    const rows = col ? [...col.children].slice(1) : [];
    if (rows.length === 8) {
      col.classList.add("mx-fco");
      // the site is Connected Group's own, so the first row names Connected Flow instead (Yousef)
      const first = rows[0].querySelector(".tx");
      if (first && /^(Connected Group|كونكتد جروب)$/.test(first.textContent.trim())) {
        const was = first.textContent;
        first.textContent = ar ? "كونكتد فلو" : "Connected Flow";
        undo.push(() => { first.textContent = was; });
      }
      if (grid) {
        // tops in frame units (px would go stale when --u changes: resize, fit-scale)
        const pr = document.createElement("div");
        pr.style.cssText = "position:absolute;visibility:hidden;width:calc(1000 * var(--u))";
        col.appendChild(pr);
        const cu = pr.getBoundingClientRect().width / 1000;
        pr.remove();
        const tops = rows.slice(0, 4).map((r) => `calc(${(r.offsetTop / cu).toFixed(2)} * var(--u))`);
        rows.forEach((r, i) => { r.classList.add("mx-fco__row"); if (i >= 4) { r.style.top = tops[i - 4]; r.style.insetInlineStart = "calc(190 * var(--u))"; } });
        col.classList.add("mx-fco--grid");
      }
      undo.push(() => { col.classList.remove("mx-fco", "mx-fco--grid"); rows.forEach((r) => { r.classList.remove("mx-fco__row", "is-on"); r.style.top = ""; r.style.insetInlineStart = ""; }); });
      if (preview) {
        const d = D[ar ? "ar" : "en"];
        const cap = document.createElement("p");
        cap.className = "mx-fco__cap";
        cap.setAttribute("aria-live", "polite");
        col.appendChild(cap);
        const on = (i) => { rows.forEach((r, k) => r.classList.toggle("is-on", k === i)); cap.textContent = i < 0 ? "" : d[i]; cap.classList.toggle("is-in", i >= 0); };
        const ls = rows.map((r, i) => { const f = () => on(i); r.addEventListener("pointerenter", f); return f; });
        const off = () => on(-1);
        col.addEventListener("pointerleave", off);
        undo.push(() => { rows.forEach((r, i) => r.removeEventListener("pointerenter", ls[i])); col.removeEventListener("pointerleave", off); cap.remove(); });
      }
    }
  }

  if (foot && (ask || news)) {
    const t2 = T2[ar ? "ar" : "en"];
    const brand = [...foot.querySelectorAll(".tx")].find((x) => /EVERYTHING CONNECTS|كل شيء يتصل/.test(x.textContent));
    let left = brand; while (left && left.parentElement !== foot.firstElementChild) left = left.parentElement; // left column
    if (left) {
      const box = document.createElement("div");
      box.className = "mx-fask";
      box.innerHTML = (news ? `<form class="mx-fnews" novalidate><label class="mx-fnews__l" for="mx-fnews-e">${t2.news}</label>
          <div class="mx-fnews__row"><input id="mx-fnews-e" type="email" name="email" autocomplete="email" placeholder="${t2.email}" required><button type="submit">${t2.join}</button></div>
          <p class="mx-fnews__s" role="status"></p></form>` : "")
        + (ask ? `<p class="mx-fask__q">${t2.ask}</p><a class="mx-fask__a" href="${ar ? "/ar/connect" : "/connect"}">${t2.go}<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>` : "");
      left.appendChild(box);
      const form = box.querySelector("form");
      const onSubmit = async (e) => {
        e.preventDefault();
        const st = form.querySelector(".mx-fnews__s"), inp = form.querySelector("input");
        const email = inp.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { inp.focus(); st.textContent = t2.email; st.dataset.s = "err"; return; }
        st.textContent = ""; form.classList.add("is-busy");
        try {
          const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Newsletter signup", email, interest: "Newsletter", message: "Newsletter signup from the footer", lang: ar ? "ar" : "en" }) });
          if (!r.ok) throw 0;
          st.textContent = t2.ok; st.dataset.s = "ok"; inp.value = "";
        } catch {
          const mail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
          st.textContent = mail ? `${t2.err} ` : t2.err.replace(/[:：]\s*$/, ".").replace(/ أو راسلنا\.$/, ".").replace(/, or email us\.$/, ".");
          if (mail) { const a = document.createElement("a"); a.href = `mailto:${mail}`; a.dir = "ltr"; a.textContent = mail; st.appendChild(a); }
          st.dataset.s = "err";
        }
        form.classList.remove("is-busy");
      };
      if (form) form.addEventListener("submit", onSubmit);
      undo.push(() => { if (form) form.removeEventListener("submit", onSubmit); box.remove(); });
    }
  }

  if (fit) {
    // the frame ends a little under the footer's last line (its box runs on empty, and effects above
    // grow or shrink the frame), so no blank gap and nothing clipped
    const h0 = page.style.getPropertyValue("height"), p0 = page.style.getPropertyPriority("height");
    const pTop = page.getBoundingClientRect().top;
    const last = Math.max(...[...foot.querySelectorAll(".tx, svg, img, .mx-fask")].map((x) => x.getBoundingClientRect().bottom));
    const hU = (last - pTop) / u + 90;
    // the page background (the big shape behind everything) keeps its Figma height: stretch it to the new bottom
    const bgs = [...page.children].filter((k) => k !== band && k !== foot && !below.includes(k) && k.offsetHeight > page.offsetHeight * 0.5 && k.offsetWidth > page.offsetWidth * 0.8); // full-width shapes only (not the Connect gold panel)
    const bg0 = bgs.map((k) => [k.style.getPropertyValue("height"), k.style.getPropertyPriority("height")]);
    bgs.forEach((k) => k.style.setProperty("height", `calc(${(hU - (k.getBoundingClientRect().top - pTop) / u).toFixed(2)} * var(--u))`, "important"));
    page.style.setProperty("height", `calc(${hU.toFixed(2)} * var(--u))`, "important");
    undo.push(() => { bgs.forEach((k, i) => k.style.setProperty("height", ...bg0[i])); page.style.setProperty("height", h0, p0); });
  }

  if (extras) {
    if (foot) {
      foot.classList.add("mx-foot");
      const icons = [...foot.querySelectorAll("svg")].filter((v) => { const r = v.getBoundingClientRect(); return r.width > 15 && r.width < 48 && Math.abs(r.width - r.height) < 4; }).map((v) => v.parentElement.parentElement);
      icons.forEach((i) => i.classList.add("mx-social"));
      undo.push(() => { foot.classList.remove("mx-foot"); icons.forEach((i) => i.classList.remove("mx-social")); });
    }
    const bar = document.createElement("div");
    bar.className = "mx-fbar";
    bar.innerHTML = `<span>© ${new Date().getFullYear()} ${t.rights}</span><button type="button" class="mx-fbar__top">${t.top}<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    const wm = wrap.querySelector(":scope > .mx-wordmark");
    wm ? wrap.insertBefore(bar, wm) : wrap.appendChild(bar);
    const toTop = () => (window.lenis ? window.lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo({ top: 0, behavior: "smooth" }));
    bar.querySelector("button").addEventListener("click", toTop);
    undo.push(() => bar.remove());
  }
  return () => undo.reverse().forEach((f) => f());
}
