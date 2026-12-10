import { getPage, type Lang, type Slug } from "@/lib/pages";
import SiteShell from "./SiteShell";
import MobileView from "./mobile/MobileView";
import ContactForm from "./ContactForm";

export default function FigmaPage({ slug, lang }: { slug: Slug; lang: Lang }) {
  const p = getPage(slug, lang);
  return (
    <SiteShell lang={lang} slug={slug}>
      <div className="view-desktop cg-wrap">
        <main
          className={`cg-page cg-${slug}`}
          style={{ ["--h" as string]: p.height, ["--w" as string]: p.width }}
          dangerouslySetInnerHTML={{ __html: p.html }}
        />
        {slug === "connect" && <ContactForm lang={lang} variant="desktop" />}
      </div>
      <MobileView slug={slug} lang={lang} />
    </SiteShell>
  );
}
