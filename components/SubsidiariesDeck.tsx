import type { Lang } from "@/lib/pages";
import Part from "./mobile/Part";

// I1 Subsidiaries deck (desktop). The Figma Subsidiaries page is empty between the title and the footer,
// so the eight companies from the footer list sit there as a 4 + 4 grid. lib/fx/deck.js deals them out
// from one stack when the page is ready. No company links or logos yet: cards are not links.
const COMPANIES: Record<Lang, string[]> = {
  en: ["Connected Group", "Connected Capital", "Connected Ventures", "Connected Conversions", "Connected Knowledge", "Connected Systems", "Connected Identity", "Connected Potential"],
  ar: ["كونكتد جروب", "كونكتد كابيتال", "كونكتد فنتشرز", "كونكتد كونفرجنز", "كونكتد نولدج", "كونكتد سيستمز", "كونكتد آيدنتيتي", "كونكتد بوتنشال"],
};

export default function SubsidiariesDeck({ lang }: { lang: Lang }) {
  return (
    <section className="mx-deck is-stacked" aria-label={lang === "ar" ? "الشركات" : "Companies"}>
      <ul className="mx-deck__grid">
        {COMPANIES[lang].map((name) => (
          <li key={name} className="mx-deck__card">
            <Part name="logo" w="calc(56 * var(--ud))" className="mx-deck__mark" />
            <span className="mx-deck__name">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
