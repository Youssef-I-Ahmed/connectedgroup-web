import type { Lang } from "@/lib/pages";

// I1 Subsidiaries deck (desktop). The Figma Subsidiaries page is empty between the title and the footer,
// so the eight companies from the footer list sit there as a 4 + 4 grid. lib/fx/deck.js deals them out
// from one stack when the page is ready. Each card shows the company's official lockup (public/subsidiaries/*.svg,
// cropped from Yousef's card-*.svg files) and a Visit link to its own site.
// The page is Connected Group's own, so the group itself is not a card: Connected Flow takes its place (Yousef).
export const SUB_SLUGS = ["flow", "capital", "ventures", "conversions", "knowledge", "systems", "identity", "potential"];
export const COMPANIES: Record<Lang, string[]> = {
  en: ["Connected Flow", "Connected Capital", "Connected Ventures", "Connected Conversions", "Connected Knowledge", "Connected Systems", "Connected Identity", "Connected Potential"],
  ar: ["Connected Flow", "Connected Capital", "Connected Ventures", "Connected Conversions", "Connected Knowledge", "Connected Systems", "Connected Identity", "Connected Potential"],
};

// one-line notes (Yousef), same order as SLUGS; used by the I2 infinity path (lib/fx/subs-infinity.js)
export const NOTES: Record<Lang, string[]> = {
  en: ["Business Automation & Integration", "Funding Access & Financial Solutions", "Business Building & Development", "Customer Acquisition & Conversion", "Personal Learning & Professional Growth", "Technology & Digital Innovation", "Brand Strategy & Communication", "Organisational Learning & Capability Advancement"],
  ar: ["أتمتة الأعمال والتكامل", "الوصول للتمويل والحلول المالية", "بناء الأعمال وتطويرها", "استقطاب العملاء والتحويل", "التعلم الشخصي والنمو المهني", "التقنية والابتكار الرقمي", "استراتيجية العلامة والتواصل", "التعلم المؤسسي وتطوير القدرات"],
};

// I3 brand colour of each lockup (same order as SUB_SLUGS): flow + capital from Yousef, the rest read from the
// lockup SVGs' main fill. The infinity line takes the colour of the company at the crossing (lib/fx/subs-infinity.js).
export const SUB_COLORS = ["#4F585E", "#163D33", "#33201A", "#491017", "#034545", "#151E89", "#D9AB3B", "#4C3C70"];

// I4 web address of each company (same order as SUB_SLUGS): the "Visit site" button in the Subsidiaries world and in its
// fallbacks (deck, infinity paths), and the company names in the footer.
export const SUB_SITES = [
  "https://www.connectedflow.co",
  "https://www.connected-capital.co",
  "https://www.connected-ventures.co",
  "https://www.connectedconversions.co",
  "https://www.connectedknowledge.co",
  "https://www.connected-systems.co",
  "https://www.connected-identity.co",
  "https://www.connected-potential.co",
];
export const VISIT: Record<Lang, string> = { en: "Visit site", ar: "زيارة الموقع" };

export default function SubsidiariesDeck({ lang }: { lang: Lang }) {
  return (
    <section className="mx-deck is-stacked" aria-label={lang === "ar" ? "الشركات" : "Companies"}>
      <ul className="mx-deck__grid">
        {COMPANIES[lang].map((name, i) => (
          <li key={name} className="mx-deck__card" data-name={name} data-note={NOTES[lang][i]} data-color={SUB_COLORS[i]} data-url={SUB_SITES[i]}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mx-deck__logo" src={`/subsidiaries/${SUB_SLUGS[i]}.svg`} alt={name} width={290} height={116} decoding="async" />
            <a className="mx-visit" href={SUB_SITES[i]} target="_blank" rel="noopener" aria-label={`${VISIT[lang]}: ${name}`}>{VISIT[lang]}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
