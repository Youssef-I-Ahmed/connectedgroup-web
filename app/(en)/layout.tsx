import type { ReactNode } from "react";
import RootLayout from "@/lib/RootLayout";
export default function Layout({ children }: { children: ReactNode }) {
  return <RootLayout lang="en">{children}</RootLayout>;
}
