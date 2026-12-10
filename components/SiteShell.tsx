"use client";
import { useEffect, type ReactNode } from "react";
import { motionConfig } from "@/lib/motion-config";
import type { Lang, Slug } from "@/lib/pages";
import mountAppear from "@/lib/fx/appear.js";
import mountTypewriter from "@/lib/fx/typewriter.js";

export default function SiteShell({ children, lang, slug }: { children: ReactNode; lang: Lang; slug: Slug }) {
  useEffect(() => {
    const root = document.documentElement;
    const cleanups: Array<() => void> = [];
    if (motionConfig.hover) root.classList.add("mx-hover");
    if (motionConfig.appear) {
      root.classList.add("mx-appear");
      cleanups.push(mountAppear(root));
    }
    if (motionConfig.typewriter) cleanups.push(mountTypewriter(root));
    return () => {
      cleanups.forEach((c) => c && c());
      root.classList.remove("mx-hover", "mx-appear");
    };
  }, [slug]);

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
