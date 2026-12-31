// Mobile layout (no mobile frame in Figma): same content, colors, fonts and art as the
// desktop design, restacked for 390px. Units: calc(N*var(--m)), 390 units = viewport width.
import type { Lang, Slug } from "@/lib/pages";
import { tr, href } from "@/lib/i18n";
import Part from "./Part";
import LogoMark from "../LogoMark";
import CgFooter from "../CgFooter";
import MobileMenu from "./MobileMenu";
import ContactForm from "../ContactForm";
import FooterExtras from "./FooterExtras";
import { SUB_SLUGS, COMPANIES as SUB_NAMES, NOTES as SUB_NOTES, SUB_COLORS, SUB_SITES, VISIT } from "../SubsidiariesDeck";
import { motionConfig } from "@/lib/motion-config";

const AO_FOOT = motionConfig.footerStyle === "ao";

// N3 (flag mPhoneIcon): clean phone-in-talk icon; the Figma part's outer wave sat off its place (Yousef 15 Dec).
// Keeps the m-part class so the Connect thread (lib/fx/m-polish.js) finds it like the other icons.
function PhoneIcon() {
  return (
    <span className="m-part m-phone" aria-hidden="true">
      <svg viewBox="2 2 20 20" width="100%" height="100%">
        <path fill="#fff" d="M20 15.5c-1.25 0-2.45-.2-3.57-.57-.35-.11-.74-.03-1.02.24l-2.2 2.2c-2.83-1.44-5.15-3.75-6.59-6.59l2.2-2.21c.28-.26.36-.65.25-1C8.7 6.45 8.5 5.25 8.5 4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.5c0-.55-.45-1-1-1zM19 12h2c0-4.97-4.03-9-9-9v2c3.87 0 7 3.13 7 7zm-4 0h2c0-2.76-2.24-5-5-5v2c1.66 0 3 1.34 3 3z" />
      </svg>
    </span>
  );
}

const IMG = {
  hero: "/figma/1e882f60669f1ac3b7694c81ce8918a09a23d9a2.jpg",
  art3d: "/figma/5bad1e10b21feefd0eb260856a8549069a8b0c96.png",
  portrait: "/figma/3fe56658011f5b34c519f5d0acf2a0c22559f78d.png",
};

const NAV: Array<[string, string, Slug]> = [
  ["Home", "/", "home"],
  ["About", "/about", "about"],
  ["Subsidiaries", "/subsidiaries", "subsidiaries"],
  ["Careers", "/careers", "careers"],
  ["NEWS", "/news", "news"],
  ["Connect", "/connect", "connect"],
];

const ABOUT =
  "Connected Group is an interconnected ecosystem of specialised businesses, platforms, brands, and initiatives, united by one foundational belief… meaningful growth begins with connection. We believe that when individuals and organisations connect more deeply with their values, purpose, potential, and source, they unlock new perspectives, possibilities, and ways to evolve. Through complementary expertise, innovative solutions, and meaningful experiences, we bring this belief to life: creating connections that empower progress, elevate potential, and move life and business forward.";
const VISION =
  "To shape a more connected world where individuals and organisations realise their highest potential, elevate their possibilities, and continuously evolve.";
const MISSION =
  "To turn the power of connection into meaningful impact by bringing together specialised expertise, innovative solutions, and transformative experiences that empower individuals and organisations to achieve greater fulfilment, progress, and sustainable growth.";
const FOUNDER =
  "Connected Group was founded by Ammar Omar, a Life Decoder whose philosophy is rooted in understanding the deeper connections between people, purpose, and the different dimensions of life. With 14 years of experience as a business, executive, and wealth coach, Ammar has worked with founders, executives, and professionals to decode the principles and patterns shaping their thoughts, emotions, decisions, and ambitions. His belief that meaningful evolution begins with deeper connection is the foundation of Connected Group. Through this vision, he brings together specialised businesses, platforms, and experiences designed to help individuals and organisations unlock potential, create new possibilities, and elevate the way they live and work.";
const VALUES: Array<[string, string]> = [
  ["Purposeful Connection", "We believe meaningful progress begins with genuine connection… to ourselves, our purpose, our people, and the world around us."],
  ["Ownership", "We take responsibility for our decisions, actions, and outcomes, approaching every commitment with accountability and integrity."],
  ["Excellence", "We pursue high standards in everything we do, continuously challenging ourselves to deliver exceptional value."],
  ["Depth", "We look beyond the surface, seeking deeper understanding, knowledge, and insight before taking action."],
  ["Wisdom", "We turn knowledge and experience into thoughtful decisions and purposeful action."],
  ["Creativity", "We challenge conventional thinking and transform ideas into innovative solutions and new possibilities."],
  ["Continuous Evolution", "We embrace change, learn from experience, and remain committed to becoming better in everything we do."],
];
const COMPANIES = [
  "Connected Group",
  "Connected Capital",
  "Connected Ventures",
  "Connected Conversions",
  "Connected Knowledge",
  "Connected Systems",
  "Connected Identity",
  "Connected Potential",
];
const CAREERS =
  "We believe that meaningful progress happens when the right people, ideas, and opportunities come together. At Connected Group, we bring together diverse businesses, disciplines, and perspectives, creating an environment where talent can make an impact, ideas can take shape, and people can continuously evolve. Whether you're an experienced professional, an emerging talent, or someone driven to challenge what's possible, there's room to make your mark within our ecosystem.";
const NEWS =
  "Explore the latest developments, announcements, milestones, and stories from across Connected Group and its ecosystem. From new ventures and strategic partnerships to innovative initiatives and meaningful achievements, discover how we're turning connections into progress and possibilities into reality.";

export default function MobileView({ slug, lang }: { slug: Slug; lang: Lang }) {
  const t = tr(lang);
  const h = (p: string) => href(lang, p);
  const other = lang === "en" ? "ar" : "en";
  const path = slug === "home" ? "/" : `/${slug}`;

  const Cards = () => (
    <section className="m-cards" data-appear="view">
      {[
        ["VISION", VISION],
        ["MISSION", MISSION],
      ].map(([k, v]) => (
        <article className="m-card" key={k}>
          <h3>{t(k)}</h3>
          <p>{t(v)}</p>
        </article>
      ))}
    </section>
  );

  return (
    <div className={`view-mobile mp-${slug}`}>
      <header className={`m-header${slug === "home" ? " m-header--over" : ""}`}>
        <a href={h("/")} className="m-logo" aria-label="Connected Group">
          {motionConfig.mLogoMark ? <LogoMark uid="mh" className="m-logo__mark" /> : <Part name="logo" w="calc(64 * var(--m))" />}
        </a>
        <MobileMenu
          items={NAV.map(([label, p, s]) => ({ href: h(p), label: t(label), active: s === slug }))}
          langHref={href(other, path)}
          langLabel={other === "ar" ? (motionConfig.langFull ? "العربية" : "عربي") : "English"}
          langCode={other}
          menuLabel={lang === "ar" ? "القائمة" : "Menu"}
        />
      </header>

      <main>
        {slug === "home" && (
          <>
            {/* m-hero-run = scroll runway: lib/fx/m-hero.js makes it tall and the hero sticks while the frames play */}
            <div className="m-hero-run">
            <section className="m-hero">
              <img src={IMG.hero} alt="" className="m-hero-img" fetchPriority="high" />
              <div className="m-hero-text" data-appear="load">
                <h1 data-fx="typewriter" data-loop="true" data-speed="50">
                  <span className="tx">{t("CONNECTIONS THAT ELEVATE.")}</span>
                </h1>
                <p>{t("EVERYTHING CONNECTS, EVERYTHING EVOLVES!")}</p>
                <a className="m-btn" href={h("/subsidiaries")}>{t("Subsidiaries")}</a>
              </div>
            </section>
            </div>
            {motionConfig.homeAboutMobile ? (
              // G1: same About section as the About page (h2 here: the hero owns the h1)
              <section className="m-about2 m-about2--home">
                {motionConfig.mAboutSheen ? <div className="m-about2-artbox"><img src={IMG.art3d} alt="" className="m-about2-art" /></div> : <img src={IMG.art3d} alt="" className="m-about2-art" />}
                <div className="m-about2-text" data-appear="view">
                  <h2>{t("ABOUT CONNECTED GROUP")}</h2>
                  <p>{t(ABOUT)}</p>
                </div>
              </section>
            ) : (
              <section className="m-about">
                <div className="m-about-art">
                  <Part name="homeArt" w="calc(640 * var(--m))" />
                </div>
                <div className="m-about-text" data-appear="view">
                  <h2>{t("ABOUT CONNECTED GROUP")}</h2>
                  <p>{t(ABOUT)}</p>
                </div>
              </section>
            )}
            <Cards />
          </>
        )}

        {slug === "about" && (
          <>
            <section className="m-about2">
              {motionConfig.mAboutSheen ? <div className="m-about2-artbox"><img src={IMG.art3d} alt="" className="m-about2-art" /></div> : <img src={IMG.art3d} alt="" className="m-about2-art" />}
              <div className="m-about2-text" data-appear="view">
                <h1>{t("ABOUT CONNECTED GROUP")}</h1>
                <p>{t(ABOUT)}</p>
              </div>
            </section>
            <section className="m-founder">
              <div className="m-founder-text" data-appear="view">
                <h2>{t("THE MAN BEHIND IT ALL")}</h2>
                <p>{t(FOUNDER)}</p>
              </div>
              <img src={IMG.portrait} alt={lang === "ar" ? "Ammar Omar" : "Ammar Omar"} className="m-founder-img" />
            </section>
            <Cards />
            <section className="m-values">
              <h2 data-fx="typewriter" data-loop="false" data-speed="50">
                <span className="tx">{t("OUR VALUES")}</span>
              </h2>
              <ol>
                {VALUES.map(([k, v], i) => (
                  <li key={k} data-appear="view">
                    <span className="m-num">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{t(k)}</h3>
                      <p>{t(v)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}

        {(slug === "careers" || slug === "news" || slug === "subsidiaries") && (
          <section className="m-simple" data-appear="load">
            <h1 data-fx="typewriter" data-loop="false" data-speed="50">
              <span className="tx">{t(slug === "careers" ? "CAREERS" : slug === "news" ? "NEWS" : "Subsidiaries")}</span>
            </h1>
            {slug === "careers" && <p className="m-kicker">{t("Connect your talent with opportunities that elevate you!")}</p>}
            {slug === "careers" && <p>{t(CAREERS)}</p>}
            {slug === "news" && <p>{t(NEWS)}</p>}
            {/* N6: the gold logo fills what the text leaves of the first screen (app/mobile-fx.css) */}
            {motionConfig.mFillArt && slug !== "subsidiaries" && <div className="m-fill" aria-hidden="true"><div className="m-fill__room"><i /></div></div>}
          </section>
        )}

        {slug === "subsidiaries" && (
          // the eight companies (same as the desktop deck); lib/fx/m-subs.js turns the grid into the infinity path
          <section className="m-subs" aria-label={lang === "ar" ? "الشركات" : "Companies"}>
            <ul className="m-subs__grid">
              {SUB_NAMES[lang].map((name, i) => (
                <li key={name} className="m-subs__card" data-name={name} data-note={SUB_NOTES[lang][i]} data-color={SUB_COLORS[i]} data-url={SUB_SITES[i]} data-appear="view">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/subsidiaries/${SUB_SLUGS[i]}.svg`} alt={name} width={290} height={116} decoding="async" />
                  <a className="mx-visit" href={SUB_SITES[i]} target="_blank" rel="noopener" aria-label={`${VISIT[lang]}: ${name}`}>{VISIT[lang]}</a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {slug === "connect" && (
          <>
            <section className="m-contact">
              <h1>{t("Let’s CONNECT!")}</h1>
              <ul>
                <li>{motionConfig.mPhoneIcon ? <PhoneIcon /> : <Part name="iconPhone" w="calc(24 * var(--m))" />}<span dir="ltr">+971 3 733 3677</span></li>
                <li><Part name="iconMail" w="calc(24 * var(--m))" /><span dir="ltr">connect@connected.group</span></li>
                <li><Part name="iconPin" w="calc(24 * var(--m))" /><span>{t("132 Dartmouth Street Boston, Massachusetts 02156 United States")}</span></li>
              </ul>
            </section>
            <section className="m-form">
              <ContactForm lang={lang} variant="mobile" />
            </section>
          </>
        )}
      </main>

      {AO_FOOT ? (
        <CgFooter lang={lang} view="m" />
      ) : (
        <>
          <footer className="m-footer">
            <div className="m-flogo"><Part name="logo" w="calc(58 * var(--m))" /></div>
            <p className="m-brand">{t("CONNECTED GROUP")}</p>
            <p className="m-tag">{t("EVERYTHING CONNECTS, EVERYTHING EVOLVES!")}</p>
            <div className="m-social">
              <Part name="social1" w="calc(25 * var(--m))" />
              <Part name="social2" w="calc(25 * var(--m))" />
            </div>
            <div className="m-cols">
              <div>
                <h4>{t("Subsidiaries")}</h4>
                <ul>{COMPANIES.map((c) => <li key={c}>{t(c)}</li>)}</ul>
              </div>
              <div>
                <h4>{t("Support")}</h4>
                <ul><li><a href={h("/connect")}>{t("Connect")}</a></li></ul>
              </div>
            </div>
            <FooterExtras lang={lang} />
          </footer>
          <div className="m-wordmark" aria-hidden="true"><span>CONNECTED GROUP</span></div>
        </>
      )}
    </div>
  );
}
