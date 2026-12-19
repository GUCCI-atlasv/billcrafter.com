import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import InvoiceEditor from "@/components/InvoiceEditor";
import MarketingSections from "@/components/MarketingSections";
import HeroCta from "@/components/HeroCta";
import { homeAlternates, DEFAULT_LOCALE } from "@/lib/i18n";

// Each declared alternate is an indexable, self-canonical home page. English
// market variants sharing this copy are deliberately omitted until localized.
export const metadata = { alternates: { canonical: "/", ...homeAlternates() } };

export default function Home() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero">
          <div className="wrap">
            <div className="hero-head">
              <div className="eyebrow">Invoices · Estimates · Quotes · Receipts</div>
              <h1>Free Invoice Generator for Freelancers &amp; Small Businesses</h1>
              <p className="sub">Create an invoice for your client. List your work, add any tax and check the balance before you download the PDF.</p>
              <HeroCta locale={DEFAULT_LOCALE} />
              <p className="hero-quota" style={{ marginTop: 14 }}>
                <Link className="underline" href="/bill-generator">Create an itemized bill</Link> to show what’s still due.{" "}
                Already paid? <Link className="underline" href="/receipt-maker">Make a receipt</Link>.
              </p>
            </div>
            <div id="editor" className="editor-anchor">
              <InvoiceEditor initialType="invoice" initialScenario="blank" />
            </div>
          </div>
        </section>
        <MarketingSections />
      </main>
      <SiteFooter />
    </>
  );
}
