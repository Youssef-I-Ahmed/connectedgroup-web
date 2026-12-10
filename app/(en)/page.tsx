import FigmaPage from "@/components/FigmaPage";
import { TITLES } from "@/lib/pages";
export const metadata = { title: TITLES.home.en };
export default function Page() {
  return <FigmaPage slug="home" lang="en" />;
}
