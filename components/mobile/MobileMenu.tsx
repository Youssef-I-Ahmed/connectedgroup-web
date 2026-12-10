"use client";
import { useEffect, useState } from "react";

type Item = { href: string; label: string; active: boolean };
export default function MobileMenu({ items, langHref, langLabel, langCode, menuLabel }: {
  items: Item[]; langHref: string; langLabel: string; langCode: string; menuLabel: string;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("m-menu-open", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <button className={`m-burger${open ? " is-open" : ""}`} aria-label={menuLabel} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span /><span /><span />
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
