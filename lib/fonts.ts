import { Inter, Alexandria, Roboto, Inria_Sans, Poppins, Montserrat, Archivo } from "next/font/google";

export const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"], variable: "--f-inter", display: "swap" });
export const alexandria = Alexandria({ subsets: ["latin", "arabic"], weight: ["400", "500", "600", "700", "800"], variable: "--f-alexandria", display: "swap" });
export const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-roboto", display: "swap" });
export const inria = Inria_Sans({ subsets: ["latin"], weight: ["700"], variable: "--f-inria", display: "swap" });
export const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-poppins", display: "swap" });
// T heading faces (flag typeFace). Not preloaded: only fetched when a heading uses them.
export const montserrat = Montserrat({ subsets: ["latin"], weight: ["700", "800"], variable: "--f-montserrat", display: "swap", preload: false });
export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-archivo", display: "swap", preload: false });

export const fontVars = [inter, alexandria, roboto, inria, poppins, montserrat, archivo].map((f) => f.variable).join(" ");
