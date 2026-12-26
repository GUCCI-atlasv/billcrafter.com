import { notFound } from "next/navigation";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import InvoiceEditor from "@/components/InvoiceEditor";
import JsonLd, { articleSchema, faqSchema } from "@/components/JsonLd";
import TemplateDetail from "@/components/TemplateDetail";
import TemplateExampleButton from "@/components/TemplateExampleButton";
import { TEMPLATES, TEMPLATE_GUIDES, getTemplate, templateImage } from "@/lib/templates";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }));
}
export const dynamicParams = true;

const DOC_WORD = { invoice: "Invoice", estimate: "Estimate", quote: "Quote", receipt: "Receipt" };

function templateMetaTitle(t) {
  const [subjectRaw, styleName] = String(t.name || "").split(" — ");
  const subject = subjectRaw || t.name;
  const docWord = DOC_WORD[t.docType] || "Invoice";
  const hasDocWord = subject.toLowerCase().includes(docWord.toLowerCase());
  const core = hasDocWord ? `Free ${subject} Template` : `Free ${subject} ${docWord} Template`;
  const stylePart = styleName ? ` (${styleName} PDF)` : " (Editable PDF)";
  return `${core}${stylePart} — BillCrafter`;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const t = getTemplate(slug);
  if (!t) return {};
  const guide = TEMPLATE_GUIDES[t.slug];
  const metaTitle = guide ? `${guide.title} — BillCrafter` : templateMetaTitle(t);
  const socialDescription = guide?.description || t.blurb;
  return {
    title: { absolute: metaTitle },
    description: guide?.description || `${t.blurb} A free, editable ${(t.docType || "invoice")} template in the ${t.style} layout, pre-filled for ${t.group.toLowerCase()} work. Edit in your browser and download a PDF — no signup.`,
    alternates: { canonical: `/templates/${t.slug}` },
    openGraph: {
      title: metaTitle, description: socialDescription, type: "article",
      ...(guide && { url: `/templates/${t.slug}`, modifiedTime: t.updated }),
      images: [{ url: templateImage(t), width: 1200, height: 630, alt: metaTitle }],
    },
    twitter: {
      card: "summary_large_image", title: metaTitle, description: socialDescription,
      images: [templateImage(t)],
    },
  };
}

export default async function TemplatePage({ params }) {
  const { slug } = await params;
  const t = getTemplate(slug);
  if (!t) notFound();
  const guide = TEMPLATE_GUIDES[t.slug];
  const heading = guide?.h1 || (t.slug === "photography-elegant" ? "Photography invoice – Elegant" : `${t.name} template`);
  return (
    <>
      {guide && (
        <>
          <JsonLd data={articleSchema({ headline: heading, description: guide.description, dateModified: t.updated, url: `https://billcrafter.com/templates/${t.slug}` })} />
          <JsonLd data={faqSchema(guide.faq)} />
        </>
      )}
      <SiteNav />
      <main>
        <section className="hero">
          <div className="wrap">
            <div className="hero-head">
              <div style={{ marginBottom: 8 }}><Link className="link-text" href="/templates">← All templates</Link></div>
              <h1>{heading}</h1>
              <p className="sub">{guide?.description || t.blurb}{!guide && !t.exampleId && " Edit it below and download your first PDF without an account."}</p>
              {t.exampleId && (
                <div className="hero-cta">
                  <TemplateExampleButton t={t} />
                  {t.scenario === "photography" && <Link href="/photography-invoice-template" className="link-text underline">How to invoice a photo shoot</Link>}
                </div>
              )}
            </div>
            <div id="editor" className="editor-anchor">
              <InvoiceEditor initialType={t.docType} initialScenario={t.scenario} initialStyle={t.style} initialAccent={t.accent} />
            </div>
          </div>
        </section>
        <TemplateDetail t={t} guide={guide} />
      </main>
      <SiteFooter />
    </>
  );
}
