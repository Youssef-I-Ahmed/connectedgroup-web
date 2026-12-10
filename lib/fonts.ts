import { Inter, Alexandria, Roboto, Inria_Sans, Poppins } from "next/font/google";

export const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"], variable: "--f-inter", display: "swap" });
export const alexandria = Alexandria({ subsets: ["latin", "arabic"], weight: ["400", "500", "600", "700", "800"], variable: "--f-alexandria", display: "swap" });
export const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-roboto", display: "swap" });
export const inria = Inria_Sans({ subsets: ["latin"], weight: ["700"], variable: "--f-inria", display: "swap" });
export const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-poppins", display: "swap" });

export const fontVars = [inter, alexandria, roboto, inria, poppins].map((f) => f.variable).join(" ");
