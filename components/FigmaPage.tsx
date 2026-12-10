import { getPage, type Lang, type Slug } from "@/lib/pages";
import SiteShell from "./SiteShell";

export default function FigmaPage({ slug, lang }: { slug: Slug; lang: Lang }) {
  const p = getPage(slug, lang);
  return (
    <SiteShell lang={lang} slug={slug}>
      <main
        className={`cg-page cg-${slug} view-desktop`}
        style={{ ["--h" as string]: p.height, ["--w" as string]: p.width }}
        dangerouslySetInnerHTML={{ __html: p.html }}
      />
    </SiteShell>
  );
}
