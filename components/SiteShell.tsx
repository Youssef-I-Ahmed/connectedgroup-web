"use client";
import { useEffect, type ReactNode } from "react";
import { motionConfig } from "@/lib/motion-config";
import type { Lang, Slug } from "@/lib/pages";
import mountAppear from "@/lib/fx/appear.js";
import mountTypewriter from "@/lib/fx/typewriter.js";
import mountLenis from "@/lib/fx/lenis.js";
import mountStickyNav from "@/lib/fx/sticky-nav.js";
import mountHeadingReveal from "@/lib/fx/heading-reveal.js";
import mountParallax from "@/lib/fx/parallax.js";
import mountRingZoom from "@/lib/fx/ring-zoom.js";
import mountValuesLine from "@/lib/fx/values-line.js";
import mountHeroVideo from "@/lib/fx/hero-video.js";
import mountLogo3d from "@/lib/fx/logo-3d.js";
import mountProgress from "@/lib/fx/progress.js";
import mountCardLift from "@/lib/fx/card-lift.js";
import mountWordmark from "@/lib/fx/wordmark.js";
import mountPageTransition from "@/lib/fx/page-transition.js";
import mountCursor from "@/lib/fx/cursor.js";
import mountDeck from "@/lib/fx/deck.js";
import mountSubsInfinity from "@/lib/fx/subs-infinity.js";
import mountValuesOrbit from "@/lib/fx/values-orbit.js";
import mountTextFx from "@/lib/fx/text-fx.js";
import mountVmSplit from "@/lib/fx/vm-split.js";
import mountAboutFx from "@/lib/fx/about-fx.js";
import mountConnectFx from "@/lib/fx/connect-fx.js";
import mountFooterFx from "@/lib/fx/footer-fx.js";
import mountFooterFlow from "@/lib/fx/footer-flow.js";
import mountHomeLink from "@/lib/fx/home-link.js";
import { mountRefreshOnAppear } from "@/lib/fx/gsap.js";

export default function SiteShell({ children, lang, slug }: { children: ReactNode; lang: Lang; slug: Slug }) {
  useEffect(() => {
    const root = document.documentElement;
    const cleanups: Array<() => void> = [];
    if (motionConfig.hover) root.classList.add("mx-hover");
    if (motionConfig.appear) {
      root.classList.add("mx-appear");
      cleanups.push(mountAppear(root));
    }
    if (motionConfig.textFx !== "off") cleanups.push(mountTextFx(root, motionConfig.textFx));
    if (motionConfig.typewriter) cleanups.push(mountTypewriter(root));
    cleanups.push(mountRefreshOnAppear(root));
    if (motionConfig.smoothScroll) cleanups.push(mountLenis());
    if (motionConfig.stickyNav) cleanups.push(mountStickyNav(root));
    if (motionConfig.headingReveal && motionConfig.textFx === "off") cleanups.push(mountHeadingReveal(root));
    if (motionConfig.heroVideo && slug === "home") cleanups.push(mountHeroVideo(root));
    if (motionConfig.logo3d && motionConfig.heroVideo && motionConfig.homeAboutDesktop && slug === "home") cleanups.push(mountLogo3d(root));
    if (motionConfig.parallax) cleanups.push(mountParallax(root));
    if (motionConfig.ringZoom) cleanups.push(mountRingZoom(root));
    if (slug === "connect")
      cleanups.push(mountConnectFx(root, { threads: motionConfig.connectThreads, light: motionConfig.connectLight, fields: motionConfig.connectFields, send: motionConfig.connectSend }));
    if (slug === "about" && (motionConfig.aboutSheen || motionConfig.aboutPortrait || motionConfig.aboutHighlight))
      cleanups.push(mountAboutFx(root, { sheen: motionConfig.aboutSheen, portrait: motionConfig.aboutPortrait, highlight: motionConfig.aboutHighlight }));
    if (motionConfig.subsDeck && motionConfig.subsInfinity && slug === "subsidiaries") cleanups.push(mountSubsInfinity(root));
    if (motionConfig.valuesOrbit && slug === "about") cleanups.push(mountValuesOrbit(root, { scroll: motionConfig.valuesOrbitScroll }));
    if (motionConfig.valuesLine) cleanups.push(mountValuesLine(root));
    if (motionConfig.vmSplit && (slug === "about" || slug === "home")) cleanups.push(mountVmSplit(root));
    if (motionConfig.progressBar) cleanups.push(mountProgress());
    if (motionConfig.cardLift) cleanups.push(mountCardLift(root));
    if (motionConfig.wordmark) cleanups.push(mountWordmark(root, { reveal: motionConfig.wordmarkReveal, spot: motionConfig.wordmarkSpot }));
    cleanups.push(mountFooterFx(root, { cta: motionConfig.footerCta, extras: motionConfig.footerExtras, grid: motionConfig.footerGrid, preview: motionConfig.footerPreview, ask: motionConfig.footerAsk, news: motionConfig.footerNews, logo: motionConfig.footerLogo, slug }));
    if (motionConfig.navLogoHome) cleanups.push(mountHomeLink(root, { lang }));
    if (motionConfig.footerFlow || motionConfig.footerCurtain) cleanups.push(mountFooterFlow(root, { stagger: motionConfig.footerFlow, curtain: motionConfig.footerCurtain }));
    if (motionConfig.pageTransition && motionConfig.preloader) cleanups.push(mountPageTransition());
    if (motionConfig.cursor) cleanups.push(mountCursor());
    if (motionConfig.subsDeck && !motionConfig.subsInfinity && slug === "subsidiaries") cleanups.push(mountDeck(root));
    return () => {
      cleanups.forEach((c) => c && c());
      root.classList.remove("mx-hover", "mx-appear");
    };
  }, [slug, lang]);

  const other = lang === "en" ? "ar" : "en";
  const path = slug === "home" ? "" : `/${slug}`;
  const href = other === "ar" ? `/ar${path}` : path || "/";
  return (
    <>
      {children}
      {motionConfig.langSwitch && (
        <a className="mx-lang" href={href} hrefLang={other} lang={other}>
          {other === "ar" ? "عربي" : "EN"}
        </a>
      )}
    </>
  );
}
