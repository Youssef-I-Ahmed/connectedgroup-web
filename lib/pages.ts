import pages from "./generated/pages.json";
import ar from "../i18n/ar.json";
import { motionConfig } from "./motion-config";
import { EN_COPY } from "./copy";

export type Lang = "en" | "ar";
export const SLUGS = ["home", "about", "subsidiaries", "careers", "news", "connect"] as const;
export type Slug = (typeof SLUGS)[number];

type PageData = { height: number; width: number; html: string };
const data = pages as unknown as Record<string, PageData>; // pages.json also holds `_parts` (mobile fragments)
const dict = ar as Record<string, string>;

const unescape = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Outer HTML of the first element with exactly this class (balanced <div> count).
function node(html: string, cls: string): string {
  const start = html.indexOf(`<div class="${cls}"`);
  if (start < 0) return "";
  const re = /<(\/?)div\b/g;
  re.lastIndex = start;
  let depth = 0;
  for (let m; (m = re.exec(html)); ) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(start, html.indexOf(">", m.index) + 1);
  }
  return "";
}

// G1 (flag homeAboutDesktop): the home gold-ring About (bg 22-7160, ring 22-7242, text 22-7238) is
// replaced by the About page's About section (bg 8-3069 + art/text 35-13048), same markup and
// Figma coordinates, inside a .mx-ha box at the old section's spot. Sections below move in fixes.css.
function homeWithAboutSection(html: string): string {
  const about = data.about.html;
  const box = `<div class="mx-ha">${node(about, "n-8-3069")}${node(about, "n-35-13048")}</div>`;
  let out = html;
  for (const cls of ["n-22-7242", "n-22-7238"]) out = out.replace(node(out, cls), "");
  return out.replace(node(out, "n-22-7160"), box);
}

const homeHtml = (() => {
  const h = data.home.html;
  return motionConfig.homeAboutDesktop ? homeWithAboutSection(h) : h;
})();

// S3 (flag navActive): mark the current page's link in the nav pill (the first six links of every page).
function withCurrent(html: string, slug: Slug): string {
  if (!motionConfig.navActive) return html;
  const path = slug === "home" ? "/" : `/${slug}`;
  return html.replace(new RegExp(`(<a class="[^"]*" href="${path}")( data-link data-i18n="(?:Home|About|Subsidiaries|Careers|News|Connect)")`, "i"), '$1 aria-current="page"$2');
}

export function getPage(slug: Slug, lang: Lang): PageData {
  const src = slug === "home" ? { ...data.home, html: homeHtml } : data[slug];
  const p = { ...src, html: withCurrent(src.html, slug) };
  if (lang === "en") {
    const html = p.html.replace(
      /data-i18n="([^"]*)"><span class="tx">([\s\S]*?)<\/span>/g,
      (m, key: string) => { const t = EN_COPY[unescape(key)]; return t ? `data-i18n="${key}"><span class="tx">${escape(t)}</span>` : m; },
    );
    return { ...p, html };
  }
  let html = p.html.replace(
    /data-i18n="([^"]*)"><span class="tx">([\s\S]*?)<\/span><\/(div|a)>/g,
    (m, key: string, inner: string, tag: string) => {
      const t = dict[unescape(key)];
      if (!t) return m;
      return `data-i18n="${key}" lang="ar"><span class="tx">${escape(t)}</span></${tag}>`;
    },
  );
  html = html.replace(/href="\/([^"]*)"/g, (_m, rest: string) => `href="/ar${rest ? "/" + rest : ""}"`);
  return { ...p, html };
}

export const TITLES: Record<Slug, { en: string; ar: string }> = {
  home: { en: "Connected Group", ar: "Connected Group" },
  about: { en: "About | Connected Group", ar: "من نحن | Connected Group" },
  subsidiaries: { en: "Subsidiaries | Connected Group", ar: "الشركات التابعة | Connected Group" },
  careers: { en: "Careers | Connected Group", ar: "الوظائف | Connected Group" },
  news: { en: "News | Connected Group", ar: "الأخبار | Connected Group" },
  connect: { en: "Connect | Connected Group", ar: "تواصل | Connected Group" },
};
