"use client";
import { useEffect, useRef, useState } from "react";
import { menuRail } from "@/lib/fx/menu-rail";
import { iconMotion, LINES, playAgain, tapAway } from "@/lib/fx/nav-fold";
import { motionConfig } from "@/lib/motion-config";

const small = motionConfig.mMenuSmall;
type Item = { href: string; label: string; active: boolean };
export default function MobileMenu({ items, langHref, langLabel, langCode, menuLabel }: {
  items: Item[]; langHref: string; langLabel: string; langCode: string; menuLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const btn = burger.current!;
    if (motionConfig.mMenuIcon) return playAgain(iconMotion(btn), () => btn.offsetWidth > 0 && btn.ariaExpanded !== "true");
  }, []);
  useEffect(() => {
    if (small) return tapAway(() => burger.current?.ariaExpanded === "true", ".m-header :is(a, button, ul)", () => setOpen(false));
  }, []);
  useEffect(() => {
    const el = nav.current!;
    if (small && motionConfig.mMenuRail) return menuRail({ card: el.querySelector("ul")!, watch: el, isOpen: () => el.classList.contains("is-open"), every: motionConfig.mLoopSec });
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("m-menu-open", open);
    document.documentElement.classList.toggle("m-menu-full", open && !small);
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
      <nav ref={nav} className={`${small ? "m-mini" : "m-menu"}${open ? " is-open" : ""}`} aria-hidden={!open}>
        <ul>
          {items.map((it, i) => (
            <li key={it.href} style={{ ["--i" as string]: i }}>
              <a href={it.href} aria-current={it.active ? "page" : undefined} tabIndex={open ? 0 : -1}>{it.label}</a>
            </li>
          ))}
        </ul>
        <a className={small ? "m-mini-lang" : "m-menu-lang"} href={langHref} hrefLang={langCode} lang={langCode} tabIndex={open ? 0 : -1}>{langLabel}</a>
      </nav>
    </>
  );
}
