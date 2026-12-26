"use client";

import Link from "next/link";
import { computeTotals, money, roundMoney, SCENARIOS } from "@/lib/invoice";
import { BILL_EXAMPLES, RECEIPT_EXAMPLES } from "@/lib/verticalExamples";
import { fmtDate } from "@/lib/site";

const ESTIMATE_EXAMPLES = [
  {
    id: "estimate_bathroom",
    title: "Bathroom Remodel Estimate (Contractor)",
    tag: "Labor + Taxed Materials",
    total: "$4,462.20",
    note: "Excludes permit fees & hidden sub-floor rot repair · Valid 30 days",
    lines: [
      ["Demolition & haul-away (12 hrs @ $65)", "$780.00"],
      ["Tile & vanity installation labor (24 hrs @ $75)", "$1,800.00"],
      ["Porcelain tile, mortar & vanity allowance (taxed 8.25%)", "$1,740.00"],
    ],
    snapshot: {
      type: "estimate",
      tpl: "band",
      currency: "USD",
      items: [
        { section: "Labor" },
        { desc: "Bathroom demolition & debris haul-away", detail: "Remove existing vanity, floor tile & baseboard", qty: 12, rate: 65, tax: false },
        { desc: "Floor tile & 36\" vanity installation", detail: "Waterproof membrane, set porcelain tile, plumb faucet", qty: 24, rate: 75, tax: false },
        { section: "Materials & Allowances" },
        { desc: "Porcelain hex floor tile & thinset mortar", detail: "65 sq ft incl. 10% waste factor", qty: 1, rate: 640, tax: true },
        { desc: "36\" oak vanity, quartz top & faucet allowance", detail: "Client selection allowance", qty: 1, rate: 1100, tax: true },
      ],
      adj: { taxRate: 8.25, discVal: 0, discType: "pct", shipping: 0, paid: 0, depositVal: 30, depositType: "pct" },
      f: {
        fromName: "Summit Craft Remodeling LLC",
        fromDetails: "410 Blake St, Denver, CO 80205 · Lic #CO-99412",
        toName: "Jordan & Maya Alvarez",
        toDetails: "billing@alvarez-home.example",
        jobAddr: "1420 S Emerson St, Denver, CO 80210",
        invNo: "EST-2026-041",
        notes: "Good-faith estimate valid for 30 days. Excludes municipal permit fees and any structural sub-floor or behind-wall plumbing remediation discovered after demolition.",
      },
    },
  },
  {
    id: "estimate_cleaning",
    title: "Commercial Deep Clean Estimate",
    tag: "Sq Ft + Add-Ons",
    total: "$985.00",
    note: "Weekend after-hours access · Supplies included",
    lines: [
      ["Post-renovation office deep clean (3,200 sq ft @ $0.22)", "$704.00"],
      ["Interior partition glass & window detailing (22 panes)", "$176.00"],
      ["HEPA eco-consumables & floor machine pad kit", "$105.00"],
    ],
    snapshot: {
      type: "estimate",
      tpl: "ruled",
      currency: "USD",
      items: [
        { desc: "Commercial office deep clean", detail: "3,200 sq ft · carpets, restrooms, breakroom, high dusting", qty: 3200, rate: 0.22, tax: false },
        { desc: "Interior glass partitions & entry windows", detail: "Both sides, streak-free squeegee", qty: 22, rate: 8, tax: false },
        { desc: "Commercial HEPA & green cleaning supplies", detail: "Flat consumables kit", qty: 1, rate: 105, tax: false },
      ],
      adj: { taxRate: 0, discVal: 0, discType: "pct", shipping: 0, paid: 0, depositVal: 0, depositType: "pct" },
      f: {
        fromName: "Sparkle Commercial Care",
        fromDetails: "88 Maple Ave, Columbus, OH 43004",
        toName: "Cedar Park Dental Group",
        toDetails: "Suite 210, 400 Cedar Park Dr",
        invNo: "EST-2026-108",
        notes: "Estimate assumes unobstructed Saturday access 8:00 AM – 4:00 PM with building water and power active. Valid for 21 days.",
      },
    },
  },
];

function loadIntoEditor({ snapshot, id: exampleId }) {
  window.dispatchEvent(new CustomEvent("bc:load-example", { detail: { snapshot, exampleId } }));
}

function Itemization({ example: { id, snapshot, totals } }) {
  const { items, adj, f, currency } = snapshot;
  const format = (amount) => money(amount, currency);
  return (
    <>
      {f.svcFrom && (
        <p className="muted" style={{ fontSize: 13 }}>
          Service on <time dateTime={f.svcFrom}>{fmtDate(f.svcFrom)}</time> · {f.svcScope}
        </p>
      )}
      <div className="vex-lines">
        {items.map((item) => (
          <div className="vex-line" key={item.desc}>
            <span>
              {item.desc}
              {item.qty !== 1 && <> · {item.qty} × {format(item.rate)}</>}
            </span>
            <strong>{format(roundMoney(item.qty * item.rate))}</strong>
          </div>
        ))}
      </div>
      {adj.taxRate > 0 && (
        <>
          <div className="vex-line"><span>Subtotal</span><span>{format(totals.subtotal)}</span></div>
          <div className="vex-line">
            <span>Tax ({adj.taxRate}%{id === "bill_repair" ? " on SSD only" : ""})</span>
            <span>{format(totals.taxAmt)}</span>
          </div>
        </>
      )}
      <div className="vex-line"><span>Total</span><span>{format(totals.total)}</span></div>
    </>
  );
}

function ExampleCard({ example }) {
  const { id, title, snapshot, totals } = example;
  const { type, adj, f, currency } = snapshot;
  const receipt = type === "receipt";
  const format = (amount) => money(amount, currency);
  return (
    <article className="vex-card" aria-labelledby={id}>
      <div>
        <h3 id={id} style={{ fontSize: 16.5 }}>{title}</h3>
        {receipt ? (
          <>
            <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
              {f.payMethod} · Received <time dateTime={f.dueDate}>{fmtDate(f.dueDate)}</time>
            </p>
            <details style={{ marginBottom: 10 }}>
              <summary style={{ cursor: "pointer", padding: "12px 0", color: "var(--brand-ink)", fontWeight: 600 }}
                aria-describedby={id}>
                View itemized receipt
              </summary>
              <Itemization example={example} />
            </details>
          </>
        ) : <Itemization example={example} />}
        {adj.paid > 0 && (
          <div className="vex-line"><span>Amount received</span><span>{format(adj.paid)}</span></div>
        )}
        <div className="vex-total"><span>Balance due</span><span>{format(totals.due)}</span></div>
      </div>
      <button type="button" className="btn btn-line" aria-describedby={id}
        onClick={() => loadIntoEditor(example)}>
        {receipt ? "Use this receipt" : "Use this bill"}
      </button>
    </article>
  );
}

function ExampleList({ receipt = false }) {
  const examples = receipt ? RECEIPT_EXAMPLES : BILL_EXAMPLES;
  return (
    <section className="band alt" id="examples" style={{ scrollMarginTop: 120 }}>
      <div className="wrap">
        <div className="eyebrow">{receipt ? "Receipt examples" : "Bill examples"} · USD</div>
        <h2>{receipt ? "Choose a receipt for the payment you received." : "Start with a sale, a repair or an event."}</h2>
        <p className="lead" style={{ maxWidth: 700 }}>
          {receipt
            ? "Check the payment method, date and balance. Choose an example to edit the details for your customer."
            : "Compare the charges below, then load a bill to change quantities, prices and payments."}
          {" "}Tax rates are for illustration only.
        </p>
        <div className="vex-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }}>
          {examples.map((example) => <ExampleCard key={example.id} example={example} />)}
        </div>
      </div>
    </section>
  );
}

export default function VerticalExamples({ slug }) {
  if (slug === "estimate-generator") {
    return (
      <section className="band alt" id="examples">
        <div className="wrap">
          <div className="eyebrow">Ready-to-use estimate examples</div>
          <h2>Start from a real trade or service estimate in one click.</h2>
          <p className="lead" style={{ maxWidth: 700 }}>
            Pick a pre-built industry example below to load its itemized lines, exclusions note, and deposit
            settings straight into the editor above — then customize any figure and download your PDF.
          </p>
          <div className="vex-grid">
            {ESTIMATE_EXAMPLES.map((ex) => (
              <div className="vex-card" key={ex.title}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                    <h3 style={{ fontSize: 16.5 }}>{ex.title}</h3>
                    <span className="badge">{ex.tag}</span>
                  </div>
                  <div className="vex-lines">
                    {ex.lines.map(([l, r]) => (
                      <div className="vex-line" key={l}>
                        <span>{l}</span>
                        <strong>{r}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="vex-total">
                    <span>Estimated total</span>
                    <span>{ex.total}</span>
                  </div>
                  <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>{ex.note}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-line btn-sm"
                  onClick={() => loadIntoEditor(ex)}
                >
                  Use this example in editor ↑
                </button>
              </div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 13.5, marginTop: 18 }}>
            Ready to offer a fixed price? Use the{" "}
            <Link href="/quote-generator" style={{ color: "var(--brand-ink)", textDecoration: "underline" }}>
              free quotation generator
            </Link>{" "}
            or start a new job with the{" "}
            <Link href="/contractor-estimate-generator" style={{ color: "var(--brand-ink)", textDecoration: "underline" }}>
              contractor estimate template
            </Link>
            .
          </p>
        </div>
      </section>
    );
  }

  if (slug === "quote-generator") {
    const { items, tax, deposit, validDays } = SCENARIOS.quote;
    const { total, depositAmt } = computeTotals(items, {
      taxRate: tax, depositVal: deposit.val, depositType: deposit.type,
    });
    return (
      <section className="band alt" id="comparison" style={{ scrollMarginTop: 120 }}>
        <div className="wrap">
          <div className="eyebrow">Sample quotation · USD</div>
          <h2>How to quote a website redesign</h2>
          <div className="vex-grid">
            <div className="vex-card">
              <h3>Fixed price for six pages and two rounds of revisions</h3>
              <div className="vex-lines">
                {items.map((item) => (
                  <div className="vex-line" key={item.desc}>
                    <span>{item.desc}</span>
                    <strong>{money(roundMoney(item.rate * item.qty))}</strong>
                  </div>
                ))}
              </div>
              <div className="vex-total"><span>Quoted total</span><span>{money(total)}</span></div>
            </div>
            <div className="vex-card">
              <h3>Payment schedule</h3>
              <p>
                The client has {validDays} days to accept. A {deposit.val}% deposit of {money(depositAmt)} reserves
                the start date. The remaining {money(roundMoney(total - depositAmt))} is due at handover.
              </p>
              <p className="muted">
                If you change the price, update both milestone amounts so they add up to the new total.
              </p>
              <a className="btn btn-line" href="#editor">Edit your quotation</a>
            </div>
          </div>
          <h3 id="quote-comparison" style={{ marginTop: 32 }}>When should you send a quote, estimate or invoice?</h3>
          <div className="guide-table-wrap" role="region" tabIndex={0} aria-labelledby="quote-comparison">
            <table className="guide-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Price Quote (This Tool)</th>
                  <th>Job Estimate</th>
                  <th>Invoice</th>
                </tr>
              </thead>
              <tbody>
                <tr className="is-pick">
                  <td><strong>When it is sent</strong></td>
                  <td>Before work starts (defined scope)</td>
                  <td>Before work starts (variable conditions)</td>
                  <td>After approval, milestone, or delivery</td>
                </tr>
                <tr>
                  <td><strong>Can the price change?</strong></td>
                  <td>Fixed for the exact scope until expiration</td>
                  <td>May change as you confirm quantities and scope</td>
                  <td>Final amount owed for delivered work</td>
                </tr>
                <tr>
                  <td><strong>Key date field</strong></td>
                  <td>Valid Until (typically 14–30 days)</td>
                  <td>Valid Until (typically 14–30 days)</td>
                  <td>Payment Due Date (e.g. Net 14 / Net 30)</td>
                </tr>
                <tr>
                  <td><strong>What the client does next</strong></td>
                  <td>Confirms the scope and accepts the price</td>
                  <td>Reviews the likely cost and outstanding choices</td>
                  <td>Pays the balance by the due date</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ fontSize: 13.5 }}>
            Pricing an open-wall remodel with unknowns? Use the{" "}
            <Link href="/estimate-generator" style={{ color: "var(--brand-ink)", textDecoration: "underline" }}>
              estimate generator
            </Link>
            . Ready to request payment right away? Go straight to the{" "}
            <Link href="/" style={{ color: "var(--brand-ink)", textDecoration: "underline" }}>
              free invoice generator
            </Link>
            .
          </p>
        </div>
      </section>
    );
  }

  if (slug === "bill-generator") {
    return (
      <>
        <ExampleList />
        <section className="band" id="comparison" style={{ scrollMarginTop: 120 }}>
          <div className="wrap">
            <div className="eyebrow">Bill vs. Invoice vs. Receipt</div>
            <h2 id="comparison-heading">Which document does your customer need?</h2>
            <p className="lead" style={{ maxWidth: 720 }}>
              Need to request payment? Create an itemized bill. Already received money?{" "}
              <Link href="/receipt-maker" style={{ color: "var(--brand-ink)", textDecoration: "underline" }}>
                Make a receipt
              </Link>{" "}for the amount you received.
            </p>
            <div className="guide-table-wrap" role="region" tabIndex={0} aria-labelledby="comparison-heading">
              <table className="guide-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Bill (This Tool)</th>
                    <th>Invoice</th>
                    <th>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="is-pick">
                    <td><strong>When it is given</strong></td>
                    <td>At the counter or right after the job, usually face to face</td>
                    <td>After delivery, usually by email, business to business</td>
                    <td>After a full or partial payment</td>
                  </tr>
                  <tr>
                    <td><strong>What it asks for</strong></td>
                    <td>Payment of the outstanding balance</td>
                    <td>Payment by a due date (e.g. Net 14 / Net 30)</td>
                    <td>Confirmation of the amount received</td>
                  </tr>
                  <tr>
                    <td><strong>Typical users</strong></td>
                    <td>Shops, restaurants, home and repair services, caterers</td>
                    <td>Freelancers, agencies, suppliers, consultants</td>
                    <td>Anyone who has just been paid</td>
                  </tr>
                  <tr>
                    <td><strong>What is on it</strong></td>
                    <td>Items, prices, tax, total, payments, balance, bill number and date</td>
                    <td>The same, plus payment terms and a due date</td>
                    <td>Items and total, plus payment method, date paid and balance</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="muted" style={{ fontSize: 13.5 }}>
              Billing another business on payment terms? Use the{" "}
              <Link href="/" style={{ color: "var(--brand-ink)", textDecoration: "underline" }}>
                free invoice generator
              </Link>
              .
            </p>
          </div>
        </section>
      </>
    );
  }

  if (slug === "receipt-maker") return <ExampleList receipt />;
  return null;
}
