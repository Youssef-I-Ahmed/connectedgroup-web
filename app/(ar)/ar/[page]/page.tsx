import { notFound } from "next/navigation";
import FigmaPage from "@/components/FigmaPage";
import { SLUGS, TITLES, type Slug } from "@/lib/pages";

export const dynamicParams = false;
export function generateStaticParams() {
  return SLUGS.filter((s) => s !== "home").map((page) => ({ page }));
}
export async function generateMetadata({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  return { title: TITLES[page as Slug]?.ar };
}
export default async function Page({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (!SLUGS.includes(page as Slug) || page === "home") notFound();
  return <FigmaPage slug={page as Slug} lang="ar" />;
}
