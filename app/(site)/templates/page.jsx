import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import TemplatesGallery from "@/components/TemplatesGallery";
import { TEMPLATES, TEMPLATE_CATEGORIES, templatesInGroup } from "@/lib/templates";

const TITLE = `Free Invoice Templates — ${TEMPLATES.length} Editable Designs | BillCrafter`;
const DESC = "Browse free invoice templates — plus estimate, quote and receipt templates — across styles and industries. Pick an invoice template and edit it live, no signup to download.";
const OG_IMG = `/og?title=${encodeURIComponent(`${TEMPLATES.length} free invoice, receipt, quote and estimate templates`)}&eyebrow=${encodeURIComponent("Template library")}`;

export const metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: "/templates" },
  openGraph: { title: TITLE, description: DESC, type: "website", images: [{ url: OG_IMG, width: 1200, height: 630, alt: TITLE }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG_IMG] },
};

export default function TemplatesPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero">
          <div className="wrap">
            <div className="hero-head">
              <div className="eyebrow">Template library</div>
              <h1>Free invoice, receipt, quote and estimate templates</h1>
              <p className="sub">Choose a document, preview the line items and edit it online.</p>
              <div className="hero-quota" style={{ marginTop: 16, lineHeight: 1.9 }}>
                <p>Create an invoice for your client. Need a <Link className="underline" href="/bill-generator">bill template</Link>? List each item and show what’s still due.</p>
                <p>Already paid? <Link className="underline" href="/receipt-maker">Make a receipt</Link> or browse <Link className="underline" href="/templates/c/receipts">receipt templates</Link>.</p>
                <p>Send a <Link className="underline" href="/quote-generator">quote</Link> or <Link className="underline" href="/estimate-generator">estimate</Link> before work begins.</p>
                <p>Have a bill to scan? <Link className="underline" href="/invoice-ocr-scanner">Extract its line items</Link>.</p>
              </div>
            </div>
            <TemplatesGallery />
          </div>
        </section>

        <section className="band alt">
          <div className="wrap">
            <div className="eyebrow">Browse by industry</div>
            <h2>Templates by category.</h2>
            <div className="cat-links" style={{ marginTop: 20 }}>
              {TEMPLATE_CATEGORIES.map((c) => (
                <Link key={c.slug} className="cat-link" href={`/templates/c/${c.slug}`}>
                  <span className="cat-link-name">{c.group}</span>
                  <span className="cat-link-count">{templatesInGroup(c.group).length}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
