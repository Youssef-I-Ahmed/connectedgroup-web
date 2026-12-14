import ar from "../i18n/ar.json";
import { EN_COPY } from "./copy";
import type { Lang } from "./pages";
const dict = ar as Record<string, string>;
export const tr = (lang: Lang) => (en: string) => (lang === "ar" ? dict[en.trim()] ?? en : EN_COPY[en.trim()] ?? en);
export const href = (lang: Lang, path: string) => (lang === "ar" ? `/ar${path === "/" ? "" : path}` : path);
