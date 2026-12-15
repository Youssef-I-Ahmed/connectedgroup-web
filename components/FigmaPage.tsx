import { getPage, type Lang, type Slug } from "@/lib/pages";
import SiteShell from "./SiteShell";
import MobileView from "./mobile/MobileView";
import ContactForm from "./ContactForm";
import SubsidiariesDeck from "./SubsidiariesDeck";
import CgFooter from "./CgFooter";
import { motionConfig } from "@/lib/motion-config";

export default function FigmaPage({ slug, lang }: { slug: Slug; lang: Lang }) {
  const p = getPage(slug, lang);
  return (
    <SiteShell lang={lang} slug={slug}>
      <div className={`view-desktop cg-wrap${motionConfig.spacing ? " mx-sp" : ""}`}>
        <main
          className={`cg-page cg-${slug}`}
          style={{ ["--h" as string]: p.height, ["--w" as string]: p.width }}
          dangerouslySetInnerHTML={{ __html: p.html }}
        />
        {slug === "connect" && <ContactForm lang={lang} variant="desktop" />}
        {slug === "subsidiaries" && motionConfig.subsDeck && <SubsidiariesDeck lang={lang} />}
        {motionConfig.footerStyle === "ao" && <CgFooter lang={lang} view="d" />}
      </div>
      <MobileView slug={slug} lang={lang} />
    </SiteShell>
  );
}
