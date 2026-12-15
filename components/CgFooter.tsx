import type { Lang } from "@/lib/pages";
import { tr, href } from "@/lib/i18n";
import LogoMark from "./LogoMark";
import { motionConfig } from "@/lib/motion-config";
import { SUB_SLUGS, COMPANIES, NOTES } from "./SubsidiariesDeck";

// U1 unified footer (flag footerStyle "ao"): the Ammar Omar footer (Yousef's FOOTER-SPEC.md + footer-kit, 15 Dec)
// with Connected Group content. Brand block left (A+O mark, name, tagline, round social icons), Companies + Support
// right; hovering a company turns it bold in its colour and a hand-drawn badge shows its one-line note. Under it:
// copyright + Back to top, then the big CONNECTED GROUP whose geometric pattern shows only under the pointer
// (phones: it sweeps across every 5s). Styles: app/cg-footer.css; behaviour: lib/fx/cg-footer.js.
// Company names + notes stay in English in both languages (as on ammaromar.com).
// Social links: PLACEHOLDER (no URLs yet), the icons are not links until Yousef sends them.
const SOCIAL: { label: string; url: string; vb: string; d: string; rule?: "evenodd" }[] = [
  {
    label: "Instagram", url: "", vb: "0 0 25 25",
    d: "M12.2625 2.2103C15.5366 2.2103 15.9249 2.2226 17.2186 2.2818C20.5417 2.4331 22.094 4.0098 22.2452 7.3085C22.3045 8.6011 22.3157 8.9894 22.3157 12.2635C22.3157 15.5386 22.3034 15.9259 22.2452 17.2186C22.0929 20.5141 20.5448 22.094 17.2186 22.2452C15.9249 22.3045 15.5386 22.3167 12.2625 22.3167C8.9884 22.3167 8.6001 22.3045 7.3074 22.2452C3.9761 22.0929 2.4321 20.509 2.2808 17.2176C2.2216 15.9249 2.2093 15.5376 2.2093 12.2625C2.2093 8.9884 2.2226 8.6011 2.2808 7.3074C2.4331 4.0098 3.9812 2.4321 7.3074 2.2808C8.6011 2.2226 8.9884 2.2103 12.2625 2.2103ZM12.2625 0C8.9322 0 8.5153 0.0143 7.2073 0.0736C2.754 0.278 0.279 2.7488 0.0746 7.2063C0.0143 8.5153 0 8.9322 0 12.2625C0 15.5928 0.0143 16.0107 0.0736 17.3187C0.278 21.7721 2.7488 24.247 7.2063 24.4514C8.5153 24.5107 8.9322 24.525 12.2625 24.525C15.5928 24.525 16.0107 24.5107 17.3187 24.4514C21.768 24.247 24.2491 21.7762 24.4504 17.3187C24.5107 16.0107 24.525 15.5928 24.525 12.2625C24.525 8.9322 24.5107 8.5153 24.4514 7.2073C24.2511 2.758 21.7772 0.279 17.3198 0.0746C16.0107 0.0143 15.5928 0 12.2625 0ZM12.2625 5.9657C8.7851 5.9657 5.9657 8.7851 5.9657 12.2625C5.9657 15.7399 8.7851 18.5603 12.2625 18.5603C15.7399 18.5603 18.5593 15.741 18.5593 12.2625C18.5593 8.7851 15.7399 5.9657 12.2625 5.9657ZM12.2625 16.35C10.0052 16.35 8.175 14.5208 8.175 12.2625C8.175 10.0052 10.0052 8.175 12.2625 8.175C14.5198 8.175 16.35 10.0052 16.35 12.2625C16.35 14.5208 14.5198 16.35 12.2625 16.35ZM18.8086 4.2459C17.9952 4.2459 17.3361 4.905 17.3361 5.7174C17.3361 6.5298 17.9952 7.1889 18.8086 7.1889C19.621 7.1889 20.2791 6.5298 20.2791 5.7174C20.2791 4.905 19.621 4.2459 18.8086 4.2459Z",
  },
  {
    label: "LinkedIn", url: "", vb: "0 0 25 25", rule: "evenodd",
    d: "M24.525 3.0656C24.525 1.3736 23.1514 0 21.4594 0L3.0656 0C1.3736 0 0 1.3736 0 3.0656L0 21.4594C0 23.1514 1.3736 24.525 3.0656 24.525L21.4594 24.525C23.1514 24.525 24.525 23.1514 24.525 21.4594L24.525 3.0656ZM7.0321 8.5572L2.9242 8.5572L2.9242 20.9137L7.0321 20.9137L7.0321 8.5572ZM5.0062 2.5996C3.6007 2.5996 2.6824 3.5236 2.6824 4.7347C2.6824 5.9203 3.5728 6.8698 4.9518 6.8698L4.9783 6.8698C6.4107 6.8698 7.3023 5.9203 7.3023 4.7347C7.2757 3.5236 6.4108 2.5996 5.0062 2.5996ZM17.1138 8.2668C14.9348 8.2668 13.9588 9.4651 13.4123 10.3068L13.4123 8.5574L9.3054 8.5574C9.3599 9.7164 9.3054 20.9138 9.3054 20.9138L13.4122 20.9138L13.4122 14.0131C13.4122 13.6437 13.4388 13.2745 13.5477 13.0105C13.8441 12.2728 14.5203 11.5087 15.6549 11.5087C17.1404 11.5087 17.7355 12.6422 17.7355 14.3026L17.7355 20.9138L21.8426 20.9138L21.8426 13.8279C21.8426 10.0324 19.8161 8.2668 17.1138 8.2668Z",
  },
];

const T = {
  en: { rights: "All rights reserved.", name: "Connected Group", top: "Back to top" },
  ar: { rights: "جميع الحقوق محفوظة.", name: "كونكتد جروب", top: "العودة للأعلى" },
};

export default function CgFooter({ lang, view }: { lang: Lang; view: "d" | "m" }) {
  const t = tr(lang);
  const c = T[lang];
  const year = 2026;
  const subs = href(lang, "/subsidiaries");
  return (
    <div className={`cgf cgf--${view} cgf--reveal`} data-cgf="">
      <footer className="ao-ft">
        <div className="ao-ft__in">
          <div className="ao-ft__left">
            <div className="ao-ft__brand">
              <LogoMark uid={`cgf${view}`} className="ao-ft__mark" tight />
              <span>{t("CONNECTED GROUP")}</span>
            </div>
            <p className="ao-ft__tag">{t("EVERYTHING CONNECTS, EVERYTHING EVOLVES!")}</p>
            <div className="ao-ft__social">
              {SOCIAL.map((s) => {
                const icon = (
                  <svg viewBox={s.vb} aria-hidden="true"><path d={s.d} fillRule={s.rule || "nonzero"} /></svg>
                );
                return s.url ? (
                  <a key={s.label} href={s.url} aria-label={s.label} target="_blank" rel="noopener noreferrer">{icon}</a>
                ) : (
                  <span key={s.label} className="ao-ft__soc" aria-label={s.label} role="img">{icon}</span>
                );
              })}
            </div>
          </div>
          <nav className="ao-ft__nav" aria-label={lang === "ar" ? "روابط الفوتر" : "Footer"}>
            <div className="ao-ft__col">
              <h4>{t("Companies")}</h4>
              {COMPANIES.en.map((name, i) => (
                <a key={name} className="ao-ft__co" data-co={SUB_SLUGS[i]} href={`${subs}#${SUB_SLUGS[i]}`}>
                  <span className="ao-ft__co-name" data-text={name}>{name}</span>
                  <span className="ao-ft__doodle" dir="ltr">
                    <span className="ao-ft__doodle-txt">{NOTES.en[i]}</span>
                    <svg className="ao-ft__doodle-arrow" viewBox="0 0 40 24" aria-hidden="true">
                      <path d="M2 18c8-1 16-5 22-11M24 7c-.5 3 0 5 .8 7M24 7c-3 .3-5 1.2-6.6 2.4" />
                    </svg>
                  </span>
                </a>
              ))}
            </div>
            <div className="ao-ft__col">
              <h4>{t("Support")}</h4>
              <a href={href(lang, "/connect")}>{t("Connect")}</a>
            </div>
          </nav>
        </div>
      </footer>
      <div className="cgf-bar">
        <span>{lang === "ar" ? `${c.rights} © ${year} ${c.name}` : `© ${year} ${c.name}. ${c.rights}`}</span>
        <button type="button" className="cgf-top" data-cgf-top="">
          {c.top}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div className={`cgf-wm${motionConfig.footerWmFx === "sheen" ? " cgf-wm--sheen" : ""}`} aria-hidden="true" data-text="CONNECTED GROUP">CONNECTED GROUP</div>
    </div>
  );
}
