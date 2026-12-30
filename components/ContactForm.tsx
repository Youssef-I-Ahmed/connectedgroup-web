"use client";
import { useState, type FormEvent } from "react";
import FormAlert, { type FormAlertState } from "./FormAlert";
import type { Lang } from "@/lib/pages";

const L = {
  en: {
    name: "Full Name", phone: "Phone Number", email: "Email", company: "Company / Organization",
    interest: "What are you interested in?", message: "Tell us more about your inquiry…", send: "Send Message",
    alerts: {
      check: "Almost there",
      sending: ["Sending…", "Your message is on its way."],
      sent: ["Message sent", "Thank you for reaching out. We will get back to you soon."],
      failed: ["Message not sent", "Something went wrong. Please try again or email us at"],
      close: "Close",
    },
    errors: { name: "Please add your name", email: "Please add your email", format: "Please check this email, e.g. name@example.com" },
  },
  ar: {
    name: "الاسم بالكامل", phone: "رقم الهاتف", email: "البريد الإلكتروني", company: "الشركة / المؤسسة",
    interest: "ما الذي يهمك؟", message: "أخبرنا المزيد عن استفسارك…", send: "إرسال الرسالة",
    alerts: {
      check: "راجع بياناتك من فضلك",
      sending: ["جارٍ الإرسال…", "لحظات وتصل رسالتك."],
      sent: ["تم إرسال رسالتك", "شكرًا لتواصلك، سنرد عليك في أقرب وقت."],
      failed: ["لم يتم الإرسال", "حدث خطأ ما. حاول مرة أخرى أو راسلنا على"],
      close: "إغلاق",
    },
    errors: { name: "من فضلك اكتب اسمك", email: "من فضلك اكتب بريدك الإلكتروني", format: "راجع البريد الإلكتروني، مثال: name@example.com" },
  },
};
type Errors = { name?: string; email?: string };
const FALLBACK = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "connect@connected.group";

// variant "desktop": transparent inputs laid over the Figma form (labels/lines come from the design).
// variant "mobile": stacked form styled like the design.
export default function ContactForm({ lang, variant }: { lang: Lang; variant: "desktop" | "mobile" }) {
  const l = L[lang];
  const [alert, setAlert] = useState<FormAlertState | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const sending = alert?.kind === "sending";

  function check(data: Record<string, string>): Errors {
    const e: Errors = {};
    const email = data.email?.trim();
    if (!data.name?.trim()) e.name = l.errors.name;
    if (!email) e.email = l.errors.email;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = l.errors.format;
    return e;
  }
  const read = (form: HTMLFormElement) => Object.fromEntries(new FormData(form).entries()) as Record<string, string>;

  // a marked field lets go as soon as it is right
  function onInput(e: FormEvent<HTMLFormElement>) {
    if (!errors.name && !errors.email) return;
    const now = check(read(e.currentTarget));
    setErrors({ name: errors.name && now.name, email: errors.email && now.email });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const data = read(form);
    const wrong = check(data);
    setErrors(wrong);
    const list = [wrong.name, wrong.email].filter(Boolean);
    if (list.length) {
      setAlert({ kind: "check", title: l.alerts.check, text: `${list.join(lang === "ar" ? "، " : ". ")}.` });
      form.querySelector<HTMLInputElement>(`[name="${wrong.name ? "name" : "email"}"]`)?.focus();
      return;
    }
    setAlert({ kind: "sending", title: l.alerts.sending[0], text: l.alerts.sending[1] });
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, lang }) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      setAlert({ kind: "sent", title: l.alerts.sent[0], text: l.alerts.sent[1] });
    } catch {
      setAlert({ kind: "failed", title: l.alerts.failed[0], text: l.alerts.failed[1], email: FALLBACK });
    }
  }

  const field = (name: string, label: string, type = "text", auto?: string) => {
    const error = name === "name" || name === "email" ? errors[name] : undefined;
    const errorId = `cf-${variant}-${name}-error`;
    return (
    <label className={`cf-field cf-${name}`}>
      <span className="cf-label">{label}</span>
      {name === "message" ? (
        <textarea name={name} rows={variant === "mobile" ? 3 : 1} aria-label={label} maxLength={5000} />
      ) : (
        <input name={name} type={type} autoComplete={auto} aria-label={label} maxLength={name === "phone" ? 60 : 200} required={name === "name" || name === "email"}
          aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} />
      )}
      {error && <p id={errorId} className="cf-error">{error}</p>}
    </label>
    );
  };

  return (
    <form className={`cf cf--${variant}`} onSubmit={onSubmit} onInput={onInput} noValidate>
      {field("name", l.name, "text", "name")}
      {field("phone", l.phone, "tel", "tel")}
      {field("email", l.email, "email", "email")}
      {field("company", l.company, "text", "organization")}
      {field("interest", l.interest)}
      {field("message", l.message)}
      <input className="cf-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="cf-send" type="submit" disabled={sending} aria-label={l.send}>
        <span>{sending ? l.alerts.sending[0] : l.send}</span>
      </button>
      <FormAlert alert={alert} onClose={() => setAlert(null)} closeLabel={l.alerts.close} />
    </form>
  );
}
