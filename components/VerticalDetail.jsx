// Renders the per-vertical content from lib/seo.js: an in-page table of
// contents, an annotated "anatomy" diagram, a "what to include" checklist,
// three substantive sections, vertical-specific FAQs and cross-links.
import AdSlot from "@/components/AdSlot";
import { AD_SLOTS } from "@/lib/ads";
import Link from "next/link";
import { VERTICALS } from "@/lib/seo";
import { SCENARIOS, money, roundMoney } from "@/lib/invoice";
import { Byline, Sources } from "./ContentMeta";
import JsonLd, { howToSchema } from "./JsonLd";
import { TemplateCaption } from "./TemplatePreview";
import TemplateExampleButton from "./TemplateExampleButton";
import VerticalExamples from "./VerticalExamples";

function Check() {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ width: 15, height: 15, flex: "none", marginTop: 3, color: "var(--brand)" }}><polyline points="20 6 9 17 4 12" /></svg>);
}

const BILL = { slug: "bill-generator", href: "/bill-generator", mark: "B", name: "Bill generator", desc: "List charges and the amount due" };
const RECEIPT_TOOLS = [
  { slug: "templates/c/receipts", href: "/templates/c/receipts", mark: "T", name: "Receipt templates", desc: "Choose a receipt layout" },
  { slug: "rent-receipt-maker", href: "/rent-receipt-maker", mark: "R", name: "Rent receipt", desc: "Record rent for a specific unit and period" },
  { slug: "handyman-receipt-template", href: "/handyman-receipt-template", mark: "H", name: "Handyman receipt", desc: "Break out labor and materials" },
  BILL,
];

const CORE_WORKFLOW = [
  { slug: "", href: "/", mark: "I", name: "Invoice generator", desc: "Send a client an invoice" },
  BILL,
  { slug: "quote-generator", href: "/quote-generator", mark: "Q", name: "Quote generator", desc: "Fixed-price business quotes" },
  { slug: "estimate-generator", href: "/estimate-generator", mark: "E", name: "Estimate generator", desc: "Labor & materials job estimates" },
  { slug: "receipt-maker", href: "/receipt-maker", mark: "R", name: "Receipt maker", desc: "Record a full or partial payment" },
  { slug: "invoice-ocr-scanner", href: "/invoice-ocr-scanner", mark: "AI", name: "Invoice & receipt OCR", desc: "Scan PDF/photo bills to Excel & CSV" },
];

const CORE_FALLBACK_BY_SLUG = {
  "estimate-generator": { slug: "contractor-estimate-generator", href: "/contractor-estimate-generator", mark: "Ce", name: "Contractor estimate", desc: "Construction & handyman estimates" },
  "quote-generator": { slug: "freelance-design-quote-generator", href: "/freelance-design-quote-generator", mark: "Dq", name: "Design & photo quote", desc: "Creative scope & licensing quotes" },
};

function RelatedTools({ cards, receipt }) {
  return (
    <section className="band alt" id="more">
      <div className="wrap">
        <div className="eyebrow">Related tools</div>
        <h2>{receipt ? "More ways to record a payment" : "Choose another document or scan a bill"}</h2>
        <div className="tpl-grid" style={{ marginTop: 24 }}>
          {cards.map((c) => (
            <Link key={c.href} className="tpl-card" href={c.href} aria-label={c.name}>
              <div className="mono" aria-hidden="true">{c.mark}</div>
              <div className="nm">{c.name}</div>
              <div className="ds">{c.desc}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function DocumentSteps({ howTo, slug }) {
  return (
    <section className="band" id="how" style={{ scrollMarginTop: 120 }}>
      <JsonLd data={howToSchema({ ...howTo, url: `https://billcrafter.com/${slug}#how` })} />
      <div className="wrap">
        <h2>{howTo.name}</h2>
        <ol className="tpl-grid" style={{ gap: 24 }}>
          {howTo.steps.map(([name, body], index) => (
            <li className="step" key={name}>
              <div className="n" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>
              <h3>{name}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        {slug === "receipt-maker" && (
          <p className="muted" style={{ fontSize: 14, marginTop: 28 }}>
            Already have a paper receipt?{" "}
            <Link href="/receipt-to-csv-converter" style={{ color: "var(--brand-ink)", textDecoration: "underline" }}>
              Scan it to a spreadsheet
            </Link>.
          </p>
        )}
      </div>
    </section>
  );
}

function PhotographyExample({ v }) {
  const template = {
    scenario: v.scenario, docType: v.type, style: v.style,
    exampleId: "photography_invoice", cta: "Load photography example",
  };
  const { items } = SCENARIOS[v.scenario];
  return (
    <section className="band" id="examples" style={{ scrollMarginTop: 120 }}>
      <div className="wrap">
        <div className="eyebrow">Photography example · USD</div>
        <h2>How much is due after a booking deposit?</h2>
        <div className="vex-grid">
          <div className="vex-card">
            <h3>Half-day shoot with print rights</h3>
            <div className="vex-lines">
              {items.map((item) => (
                <div className="vex-line" key={item.desc}>
                  <span>{item.desc} · {item.qty} × {money(item.rate)}</span>
                  <strong>{money(roundMoney(item.qty * item.rate))}</strong>
                </div>
              ))}
            </div>
            <p><TemplateCaption t={template} /></p>
            <TemplateExampleButton t={template} />
          </div>
          <div>
            <h3>Keep the payment fixed if the order changes</h3>
            <p className="lead">
              Here the client has already paid half. Change the retouching quantity to 30 images.
              That brings the editing fee to $360 and the invoice total to $1,710. The $915 deposit stays the same,
              leaving $795 to pay.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function VerticalDetail({ v }) {
  if (!v) return null;
  const isBill = v.slug === "bill-generator";
  const isReceiptMaker = v.slug === "receipt-maker";
  const isPhotography = v.slug === "photography-invoice-template";
  const isHandymanInvoice = v.slug === "handyman-invoice-template";
  const isHandymanReceipt = v.slug === "handyman-receipt-template";
  const workflowCards = (isReceiptMaker ? RECEIPT_TOOLS : CORE_WORKFLOW)
    .map((item) => item.slug === v.slug ? CORE_FALLBACK_BY_SLUG[v.slug] : item)
    .filter(Boolean);
  const workflowSlugs = new Set(workflowCards.map((c) => c.slug).filter(Boolean));

  // Explicit `related` pages first (same trade, other document type), then
  // same-intent pages (e.g. /receipt-maker <-> /rent-receipt-maker), then a
  // deterministic rotation across VERTICALS so no guide is ever orphaned.
  const idx = VERTICALS.findIndex((x) => x.slug === v.slug);
  const pinned = (v.related || [])
    .map((s) => VERTICALS.find((x) => x.slug === s))
    .filter((x) => x && x.slug !== v.slug && !workflowSlugs.has(x.slug));
  const sameType = VERTICALS.filter(
    (x) => x.slug !== v.slug && !workflowSlugs.has(x.slug) && x.type === v.type && !pinned.includes(x)
  );
  const rotated = [];
  for (let step = 1; step < VERTICALS.length && pinned.length + sameType.length + rotated.length < 8; step++) {
    const cand = VERTICALS[(idx + step) % VERTICALS.length];
    if (cand.slug === v.slug || workflowSlugs.has(cand.slug)) continue;
    if (pinned.includes(cand) || sameType.some((s) => s.slug === cand.slug)) continue;
    rotated.push(cand);
  }
  const others = [...pinned, ...sameType, ...rotated].slice(0, 8);
  const noun = isBill ? "bill" : v.type;
  const Noun = noun[0].toUpperCase() + noun.slice(1);

  // In-page table of contents — helps readers jump and gives Google the anchors
  // it can surface as sitelinks in the search result.
  const toc = [
    (isBill || isReceiptMaker || isPhotography) && ["examples", isPhotography ? "Sample invoice" : "Examples"],
    v.slug === "quote-generator" && ["comparison", "Sample quote & comparison"],
    isBill && ["comparison", "Compare documents"],
    isBill && ["more", "Related tools"],
    v.howTo && ["how", v.howTo.name],
    !v.cta && ["anatomy", `Anatomy of a${/^[aeiou]/i.test(noun) ? "n" : ""} ${noun}`],
    v.include?.length ? ["checklist", `What to put on it`] : null,
    v.sections?.length ? ["guide", `${Noun} guide`] : null,
    v.faq?.length ? ["faq", `FAQ`] : null,
    !isBill && ["more", "Related tools"],
  ].filter(Boolean);

  return (
    <>
      <nav className="toc-band" aria-label="On this page">
        <div className="wrap">
          <span className="toc-label">On this page</span>
          <ul className="toc-links">
            {toc.map(([id, label]) => (
              <li key={id}><a href={`#${id}`}>{label}</a></li>
            ))}
          </ul>
        </div>
      </nav>

      <VerticalExamples slug={v.slug} />
      {isPhotography && <PhotographyExample v={v} />}
      {isBill && <RelatedTools cards={workflowCards} />}
      {v.howTo && <DocumentSteps howTo={v.howTo} slug={v.slug} />}

      {/* The generic diagram shows website design lines and a full payment.
          Focused guides use the actual examples and checklist instead. */}
      {!v.cta && <section className="band" id="anatomy">
        <div className="wrap">
          <div className="eyebrow">Anatomy</div>
          <h2>The parts of a{/^[aeiou]/i.test(noun) ? "n" : ""} {noun}, labelled.</h2>
          <p className="lead" style={{ maxWidth: 720 }}>
            A complete {noun} has nine parts. The editor above has a field for every one — here&apos;s where each
            sits on the finished document.
          </p>
          <Byline updated={v.updated} />
          <img
            className="anatomy-img"
            src={`/anatomy/${v.type}.png`}
            alt={`Labelled diagram of a ${noun}, numbering its nine parts: header, business details, client details, ${noun} number, dates, line items, tax and subtotal, total, and payment terms`}
            width="1040" height="720" loading="lazy" decoding="async"
          />
        </div>
      </section>}

      <AdSlot slot={AD_SLOTS.inContent} />

      {v.include?.length > 0 && (
        <section className="band alt" id="checklist">
          <div className="wrap">
            <div className="eyebrow">Checklist</div>
            <h2>What to put on this {noun}.</h2>
            <p className="lead">
              {v.cta ? v.intro : "Check these details in the editor before you send your document."}
            </p>
            {v.cta && <Byline updated={v.updated} />}
            <ul className="price-feats" style={{ marginTop: 24, maxWidth: 640, gap: 11 }}>
              {v.include.map((i) => (
                <li key={i} style={{ fontSize: 14.5 }}><Check />{i}</li>
              ))}
            </ul>
            {(isHandymanInvoice || isHandymanReceipt) && (
              <p className="muted" style={{ fontSize: 14, marginTop: 28, maxWidth: 640 }}>
                {isHandymanInvoice ? "Printing a bill for several repairs? The " : "Still waiting for payment? Use the "}
                <Link href="/templates/handyman-ruled" style={{ color: "var(--brand-ink)", textDecoration: "underline" }}>
                  ruled handyman invoice template
                </Link>
                {isHandymanInvoice ? " separates each charge with a line." : " to request payment for the work."}
              </p>
            )}
          </div>
        </section>
      )}

      {v.sections?.length > 0 && (
        <div id="guide">
          {v.sections.map((s, i) => (
            <section className={"band" + (i % 2 ? " alt" : "")} key={s.h}>
              <div className="wrap">
                <h2 style={{ maxWidth: 720 }}>{s.h}</h2>
                <p className="lead" style={{ maxWidth: 720, marginTop: 14 }}>{s.p}</p>
              </div>
            </section>
          ))}
        </div>
      )}

      {v.faq?.length > 0 && (
        <section className="band alt" id="faq">
          <div className="wrap">
            <div className="eyebrow">FAQ</div>
            <h2>{v.h1.replace("Free ", "").replace(/^\w/, (c) => c.toUpperCase())} — common questions.</h2>
            <div style={{ marginTop: 24, maxWidth: 760 }}>
              {v.faq.map(([q, a], i) => (
                <details className="faq" key={q} open={i === 0}>
                  <summary><h3>{q}</h3></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
            <p className="muted" style={{ fontSize: 13, marginTop: 20, maxWidth: 760 }}>
              BillCrafter is a document tool, not an accounting or legal service. Tax and contract rules vary by
              country and state — check anything material with a qualified professional.
            </p>
          </div>
        </section>
      )}

      {v.type !== "receipt" && <Sources />}

      <AdSlot slot={AD_SLOTS.bottom} />

      {!isBill && <RelatedTools cards={workflowCards} receipt={isReceiptMaker} />}

      {!isReceiptMaker && v.slug !== "rent-receipt-maker" && (
        <section className="band">
          <div className="wrap">
            <div className="eyebrow">Related generators &amp; templates</div>
            <h3 style={{ fontSize: 21, marginTop: 4 }}>More trade &amp; scenario templates you can edit free.</h3>
            <div className="tpl-grid" style={{ marginTop: 20 }}>
              {others.map((o) => (
                <Link key={o.slug} className="tpl-card" href={`/${o.slug}`}>
                  <div className="mono">{o.type[0].toUpperCase()}</div>
                  <div className="nm">{o.h1.replace("Free ", "").replace(" generator", "").replace(" template", "").replace(" maker", "")}</div>
                  <div className="ds">{o.type === "invoice" ? "Invoice" : o.type[0].toUpperCase() + o.type.slice(1)}</div>
                </Link>
              ))}
            </div>
            <p className="muted" style={{ fontSize: 13.5, marginTop: 20 }}>
              Or <Link href="/templates" style={{ color: "var(--brand-ink)", textDecoration: "underline" }}>browse all 45 templates</Link>.
            </p>
          </div>
        </section>
      )}
    </>
  );
}
