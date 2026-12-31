import type { ReactNode } from "react";
import { fontVars } from "./fonts";
import { motionConfig } from "./motion-config";
import Preloader from "@/components/Preloader";
import "../app/globals.css";
import "../app/generated.css";
import "../app/mobile.css";
import "../app/form-alert.css";
import "../app/fixes.css";
import "../app/mobile-fx.css";
import "../app/cg-footer.css";

// Hide "appear" elements before first paint so they don't flash (skipped for reduced motion).
const preAppear = `try{if(${motionConfig.appear}&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('mx-appear')}catch(e){}`;

// X1b Safari engine (Mac Safari, every iPhone/iPad browser): html.mx-wk, for WebKit-only fixes (app/fixes.css "X1b").
const preWebkit = `try{var u=navigator.userAgent;if(${motionConfig.safariEdges}&&/AppleWebKit/.test(u)&&!/Chrome\\/|Chromium\\//.test(u))document.documentElement.classList.add('mx-wk')}catch(e){}`;

// Every true flag becomes a class on <html> (mxf-<flag>) so CSS-only effects render without JS.
const flagClasses = [
  ...Object.entries(motionConfig).filter(([, v]) => v === true).map(([k]) => `mxf-${k}`),
  `mxt-${motionConfig.typeFace}`,
  `mxm-${motionConfig.textFx}`,
  `mxa-${motionConfig.aboutArtEdge}`,
  `mxp-${motionConfig.preloaderStyle}`,
  `mxn-${motionConfig.navActiveStyle}`,
].join(" ");

export default function RootLayout({ children, lang }: { children: ReactNode; lang: "en" | "ar" }) {
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${fontVars} ${flagClasses}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preAppear }} />
        <script dangerouslySetInnerHTML={{ __html: preWebkit }} />
      </head>
      <body>
        {motionConfig.preloader && <Preloader />}
        {children}
      </body>
    </html>
  );
}
