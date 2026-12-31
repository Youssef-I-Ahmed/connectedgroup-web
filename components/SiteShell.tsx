"use client";
import { useEffect, useState, type ReactNode } from "react";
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
import mountSubsWorld from "@/lib/fx/subs-world.js";
import mountValuesOrbit from "@/lib/fx/values-orbit.js";
import mountTextFx from "@/lib/fx/text-fx.js";
import mountVmSplit from "@/lib/fx/vm-split.js";
import mountAboutFx from "@/lib/fx/about-fx.js";
import mountConnectFx from "@/lib/fx/connect-fx.js";
import mountFooterFx from "@/lib/fx/footer-fx.js";
import mountFooterFlow from "@/lib/fx/footer-flow.js";
import mountCgFooter from "@/lib/fx/cg-footer.js";
import mountHomeLink from "@/lib/fx/home-link.js";
import mountMHeader from "@/lib/fx/m-header.js";
import mountMHero from "@/lib/fx/m-hero.js";
import mountMVm from "@/lib/fx/m-vm.js";
import mountMOrbit from "@/lib/fx/m-orbit.js";
import mountMSubs from "@/lib/fx/m-subs.js";
import mountMPolish from "@/lib/fx/m-polish.js";
import { mountRefreshOnAppear, mountTouchScrollSync, DESKTOP_MQ } from "@/lib/fx/gsap.js";

export default function SiteShell({ children, lang, slug }: { children: ReactNode; lang: Lang; slug: Slug }) {
  // Which view is showing (desktop frame vs portrait mobile). Turning the phone switches views, so every
  // effect is torn down and mounted again for the view that is now on screen.
  const [desk, setDesk] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MQ);
    const on = () => setDesk(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (desk === null) return;
    const root = document.documentElement;
    const ao = motionConfig.footerStyle === "ao"; // U1: the new footer replaces the Figma one and its effects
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
    if (motionConfig.touchScrollSync && motionConfig.heroVideo && desk && slug === "home") cleanups.push(mountTouchScrollSync());
    if (motionConfig.stickyNav) cleanups.push(mountStickyNav(root), mountMHeader(root));
    if (motionConfig.headingReveal && motionConfig.textFx === "off") cleanups.push(mountHeadingReveal(root));
    if (motionConfig.heroVideo && slug === "home") cleanups.push(mountHeroVideo(root));
    // portrait phones: the same hero video + 3D logo hand-off in the mobile view (each m-* module is a no-op on desktop and vice versa)
    const l3m = motionConfig.logo3d && motionConfig.homeAboutMobile;
    if (motionConfig.heroVideo && slug === "home") cleanups.push(mountMHero(root, { logo3d: l3m }));
    if (motionConfig.logo3d && motionConfig.heroVideo && (desk ? motionConfig.homeAboutDesktop : l3m) && slug === "home") cleanups.push(mountLogo3d(root));
    if (motionConfig.parallax) cleanups.push(mountParallax(root));
    if (motionConfig.ringZoom) cleanups.push(mountRingZoom(root));
    if (slug === "connect")
      cleanups.push(mountConnectFx(root, { threads: motionConfig.connectThreads, light: motionConfig.connectLight, fields: motionConfig.connectFields, send: motionConfig.connectSend }));
    if (slug === "about" && (motionConfig.aboutSheen || motionConfig.aboutPortrait || motionConfig.aboutHighlight))
      cleanups.push(mountAboutFx(root, { sheen: motionConfig.aboutSheen, sheenLoop: motionConfig.aboutSheenLoop, portrait: motionConfig.aboutPortrait, highlight: motionConfig.aboutHighlight }));
    const infinity = () => { if (motionConfig.subsDeck && motionConfig.subsInfinity && slug === "subsidiaries") cleanups.push(mountSubsInfinity(root), mountMSubs(root)); };
    let world = motionConfig.subsDeck && motionConfig.subsWorld && slug === "subsidiaries" ? mountSubsWorld(root, { lang, onFail: () => { world?.(); world = null; infinity(); } }) : null;
    if (world) cleanups.push(() => world?.());
    else infinity();
    if (motionConfig.valuesOrbit && slug === "about") cleanups.push(mountValuesOrbit(root, { scroll: motionConfig.valuesOrbitScroll, one: motionConfig.valuesOneScroll }), mountMOrbit(root, { one: motionConfig.valuesOneScroll, still: motionConfig.mNoTouchFx }));
    if (motionConfig.valuesLine) cleanups.push(mountValuesLine(root));
    if (motionConfig.vmSplit && (slug === "about" || slug === "home")) cleanups.push(mountVmSplit(root), mountMVm(root));
    cleanups.push(mountMPolish(root, { parallax: motionConfig.parallax, founderSettle: motionConfig.mFounderSettle, threads: slug === "connect" && motionConfig.connectThreads, light: slug === "connect" && motionConfig.connectLight, glow: motionConfig.mConnectGlow, footer: !ao && motionConfig.footerFlow, wordmark: !ao && motionConfig.wordmark && motionConfig.wordmarkReveal }));
    if (motionConfig.progressBar) cleanups.push(mountProgress());
    if (motionConfig.cardLift) cleanups.push(mountCardLift(root));
    if (motionConfig.wordmark && !ao) cleanups.push(mountWordmark(root, { reveal: motionConfig.wordmarkReveal, spot: motionConfig.wordmarkSpot }));
    if (!ao) cleanups.push(mountFooterFx(root, { cta: motionConfig.footerCta, extras: motionConfig.footerExtras, grid: motionConfig.footerGrid, preview: motionConfig.footerPreview, ask: motionConfig.footerAsk, news: motionConfig.footerNews, logo: motionConfig.footerLogo, slug }));
    if (motionConfig.navLogoHome) cleanups.push(mountHomeLink(root, { lang }));
    if (ao) cleanups.push(mountCgFooter(root));
    else if (motionConfig.footerFlow || motionConfig.footerCurtain) cleanups.push(mountFooterFlow(root, { stagger: motionConfig.footerFlow, curtain: motionConfig.footerCurtain }));
    if (motionConfig.pageTransition && motionConfig.preloader) cleanups.push(mountPageTransition());
    if (motionConfig.cursor) cleanups.push(mountCursor());
    if (!world && motionConfig.subsDeck && !motionConfig.subsInfinity && slug === "subsidiaries") cleanups.push(mountDeck(root));
    return () => {
      cleanups.reverse().forEach((c) => c && c());
      root.classList.remove("mx-hover", "mx-appear");
    };
  }, [slug, lang, desk]);

  const other = lang === "en" ? "ar" : "en";
  const path = slug === "home" ? "" : `/${slug}`;
  const href = other === "ar" ? `/ar${path}` : path || "/";
  return (
    <>
      {children}
      {motionConfig.langSwitch && (
        <a className="mx-lang" href={href} hrefLang={other} lang={other}>
          {other === "ar" ? (motionConfig.langFull ? "العربية" : "عربي") : "EN"}
        </a>
      )}
    </>
  );
}
