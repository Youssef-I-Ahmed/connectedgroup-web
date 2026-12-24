"use client";
// Mobile footer extras, same as desktop (lib/fx/footer-fx.js F2/F5/H5): newsletter field (sends through
// /api/contact marked Newsletter), "Ready to connect?" link, then a bar with the copyright and Back to top.
import { useState } from "react";
import type { Lang } from "@/lib/pages";

const COPY = {
  en: { ask: "Ready to connect?", go: "Start a conversation", news: "Get group news by email", email: "Your email", join: "Subscribe",
    ok: "Thanks, you're on the list.", err: "Couldn't subscribe right now. Please try again.", bad: "Please enter a valid email.",
    rights: "Connected Group. All rights reserved.", top: "Back to top" },
  ar: { ask: "مستعد للتواصل؟", go: "ابدأ المحادثة", news: "اشترك في أخبار المجموعة", email: "بريدك الإلكتروني", join: "اشترك",
    ok: "شكراً، تم تسجيلك.", err: "تعذر الاشتراك الآن. حاول مرة أخرى.", bad: "اكتب بريداً إلكترونياً صحيحاً.",
    rights: "Connected Group. جميع الحقوق محفوظة.", top: "العودة للأعلى" },
};

const Arrow = ({ up = false }: { up?: boolean }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d={up ? "M8 13V3M3.5 7.5 8 3l4.5 4.5" : "M3 8h10M8.5 3.5 13 8l-4.5 4.5"} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function FooterExtras({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err" | "bad">("idle");
  const submit = async (e: { preventDefault(): void; currentTarget: HTMLFormElement }) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setState("bad");
    setState("busy");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Newsletter signup", email, interest: "Newsletter", message: "Newsletter signup from the footer", lang }) });
      setState(r.ok ? "ok" : "err");
    } catch { setState("err"); }
  };
  const toTop = () => {
    const w = window as unknown as { lenis?: { scrollTo: (y: number) => void } };
    if (w.lenis) w.lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const msg = state === "ok" ? t.ok : state === "err" ? t.err : state === "bad" ? t.bad : "";
  return (
    <>
      <div className="m-fask">
        <form className={`m-fnews${state === "busy" ? " is-busy" : ""}`} onSubmit={submit} noValidate>
          <label className="m-fnews__l" htmlFor="m-fnews-e">{t.news}</label>
          <div className="m-fnews__row">
            <input id="m-fnews-e" type="email" name="email" autoComplete="email" placeholder={t.email} required />
            <button type="submit">{t.join}</button>
          </div>
          <p className="m-fnews__s" role="status" data-s={state}>{msg}</p>
        </form>
        <p className="m-fask__q">{t.ask}</p>
        <a className="m-fask__a" href={lang === "ar" ? "/ar/connect" : "/connect"}>{t.go}<Arrow /></a>
      </div>
      <div className="m-fbar">
        <span>© {new Date().getFullYear()} {t.rights}</span>
        <button type="button" onClick={toTop}>{t.top}<Arrow up /></button>
      </div>
    </>
  );
}
