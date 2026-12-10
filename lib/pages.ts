import pages from "./generated/pages.json";
import ar from "../i18n/ar.json";

export type Lang = "en" | "ar";
export const SLUGS = ["home", "about", "subsidiaries", "careers", "news", "connect"] as const;
export type Slug = (typeof SLUGS)[number];

type PageData = { height: number; width: number; html: string };
const data = pages as unknown as Record<string, PageData>; // pages.json also holds `_parts` (mobile fragments)
const dict = ar as Record<string, string>;

const unescape = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function getPage(slug: Slug, lang: Lang): PageData {
  const p = data[slug];
  if (lang === "en") return p;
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
  home: { en: "Connected Group", ar: "كونكتد جروب" },
  about: { en: "About | Connected Group", ar: "من نحن | كونكتد جروب" },
  subsidiaries: { en: "Subsidiaries | Connected Group", ar: "الشركات التابعة | كونكتد جروب" },
  careers: { en: "Careers | Connected Group", ar: "الوظائف | كونكتد جروب" },
  news: { en: "News | Connected Group", ar: "الأخبار | كونكتد جروب" },
  connect: { en: "Connect | Connected Group", ar: "تواصل | كونكتد جروب" },
};
