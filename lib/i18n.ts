import ar from "../i18n/ar.json";
import type { Lang } from "./pages";
const dict = ar as Record<string, string>;
export const tr = (lang: Lang) => (en: string) => (lang === "ar" ? dict[en.trim()] ?? en : en);
export const href = (lang: Lang, path: string) => (lang === "ar" ? `/ar${path === "/" ? "" : path}` : path);
