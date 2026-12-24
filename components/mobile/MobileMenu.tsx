"use client";
import { useEffect, useRef, useState } from "react";
import { iconMotion, LINES, playEvery8 } from "@/lib/fx/nav-fold";
import { motionConfig } from "@/lib/motion-config";

type Item = { href: string; label: string; active: boolean };
export default function MobileMenu({ items, langHref, langLabel, langCode, menuLabel }: {
  items: Item[]; langHref: string; langLabel: string; langCode: string; menuLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const btn = burger.current!;
    if (motionConfig.mMenuIcon) return playEvery8(iconMotion(btn), () => btn.offsetWidth > 0 && btn.ariaExpanded !== "true");
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("m-menu-open", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <button ref={burger} className={`m-burger${motionConfig.mMenuIcon ? " has-icon" : ""}${open ? " is-open" : ""}`} aria-label={menuLabel} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span /><span /><span />
        {motionConfig.mMenuIcon && <i dangerouslySetInnerHTML={{ __html: LINES }} />}
      </button>
      <nav className={`m-menu${open ? " is-open" : ""}`} aria-hidden={!open}>
        <ul>
          {items.map((it, i) => (
            <li key={it.href} style={{ ["--i" as string]: i }}>
              <a href={it.href} aria-current={it.active ? "page" : undefined} tabIndex={open ? 0 : -1}>{it.label}</a>
            </li>
          ))}
        </ul>
        <a className="m-menu-lang" href={langHref} hrefLang={langCode} lang={langCode} tabIndex={open ? 0 : -1}>{langLabel}</a>
      </nav>
    </>
  );
}
