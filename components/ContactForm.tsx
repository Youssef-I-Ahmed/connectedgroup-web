"use client";
import { useState, type FormEvent } from "react";
import type { Lang } from "@/lib/pages";

const L = {
  en: {
    name: "Full Name", phone: "Phone Number", email: "Email", company: "Company / Organization",
    interest: "What are you interested in?", message: "Tell us more about your inquiry…", send: "Send Message",
    sending: "Sending…", ok: "Thanks! Your message was sent. We'll get back to you soon.",
    err: "Something went wrong. Please email us directly", invalid: "Please add your name and a valid email.",
  },
  ar: {
    name: "الاسم بالكامل", phone: "رقم الهاتف", email: "البريد الإلكتروني", company: "الشركة / المؤسسة",
    interest: "ما الذي يهمك؟", message: "أخبرنا المزيد عن استفسارك…", send: "إرسال الرسالة",
    sending: "جارٍ الإرسال…", ok: "شكرًا! تم إرسال رسالتك وهنتواصل معاك قريبًا.",
    err: "حصلت مشكلة. من فضلك راسلنا مباشرة على", invalid: "من فضلك اكتب اسمك وبريد إلكتروني صحيح.",
  },
};
const FALLBACK = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "connect@connected.group";

// variant "desktop": transparent inputs laid over the Figma form (labels/lines come from the design).
// variant "mobile": stacked form styled like the design.
export default function ContactForm({ lang, variant }: { lang: Lang; variant: "desktop" | "mobile" }) {
  const l = L[lang];
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err" | "invalid">("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    if (!data.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || "")) return setState("invalid");
    setState("sending");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, lang }) });
      if (r.status === 422) return setState("invalid");
      if (!r.ok) throw new Error(String(r.status));
      setState("ok");
      (e.target as HTMLFormElement).reset();
    } catch {
      setState("err");
    }
  }

  const field = (name: string, label: string, type = "text", auto?: string) => (
    <label className={`cf-field cf-${name}`}>
      <span className="cf-label">{label}</span>
      {name === "message" ? (
        <textarea name={name} rows={variant === "mobile" ? 3 : 1} aria-label={label} maxLength={5000} />
      ) : (
        <input name={name} type={type} autoComplete={auto} aria-label={label} maxLength={name === "phone" ? 60 : 200} required={name === "name" || name === "email"} />
      )}
    </label>
  );

  return (
    <form className={`cf cf--${variant}`} onSubmit={onSubmit} noValidate>
      {field("name", l.name, "text", "name")}
      {field("phone", l.phone, "tel", "tel")}
      {field("email", l.email, "email", "email")}
      {field("company", l.company, "text", "organization")}
      {field("interest", l.interest)}
      {field("message", l.message)}
      <input className="cf-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="cf-send" type="submit" disabled={state === "sending"} aria-label={l.send}>
        <span>{state === "sending" ? l.sending : l.send}</span>
      </button>
      {(state === "ok" || state === "err" || state === "invalid") && (
        <div className={`cf-toast cf-toast--${state}`} role="status" onClick={() => setState("idle")}>
          {state === "ok" && l.ok}
          {state === "invalid" && l.invalid}
          {state === "err" && (
            <>
              {l.err}{" "}
              {FALLBACK && <a href={`mailto:${FALLBACK}`} dir="ltr">{FALLBACK}</a>}
            </>
          )}
        </div>
      )}
    </form>
  );
}
