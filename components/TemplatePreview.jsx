// A true-to-life miniature of a template. It renders the SAME markup and the SAME
// .sheet.{style} CSS the real editor uses, scaled down — so what you see in the
// gallery is exactly what you get when you open it. No screenshot assets needed.
import Link from "next/link";
import { SCENARIOS, TYPES, computeTotals, money } from "@/lib/invoice";
import { scenarioDraft } from "@/lib/documentDraft";

const CLIENTS = {
  freelance: "Northwind Co.",
  contractor: "The Delgado Residence",
  consulting: "Acme Holdings",
  videography: "Lumen Media",
  design: "Fable Studio",
  cleaning: "Cedar Park Offices",
  smallbusiness: "Riverbend Cafe",
  plumbing: "M. Okafor",
  hvac: "Bright Valley HOA",
  retail: "Walk-in customer",
  rent: "Unit 4B — J. Park",
  tutoring: "The Nguyen Family",
  catering: "Vertex Corp Events",
};

function sampleAmounts(t) {
  const { items, adj } = scenarioDraft(t.scenario, t.docType, t.style, t.accent, "USD");
  return { ...computeTotals(items, adj), paid: adj.paid };
}

// Keep the amounts in the readable card text, even where the miniature is cropped.
export function TemplateCaption({ t }) {
  if (!t.exampleId) return t.blurb;
  const { paid, due, total } = sampleAmounts(t);
  const s = SCENARIOS[t.scenario];
  return (
    <>
      {t.docType === "receipt"
        ? `Payment received${due === 0 ? " in full" : ""} by ${s.payMethod.toLowerCase()}.`
        : `Total ${money(total)}. Deposit received ${money(paid)}.`}{" "}
      {t.docType === "receipt" && `Amount received ${money(paid)}. `}
      Balance {money(due)}.
    </>
  );
}

export function TemplateCard({ t, onNavigate }) {
  return (
    <Link id={`template-${t.slug}`} className="tpl-lib-card focus-visible:outline focus-visible:outline-offset-2" href={`/templates/${t.slug}`} onNavigate={onNavigate}>
      <div className="tpl-preview-wrap">
        <TemplatePreview t={t} />
        <span className="tpl-badge" style={{ background: t.accent }}>{TYPES[t.docType].word}</span>
        <span className="tpl-cta">Use this template</span>
      </div>
      <div className="tpl-lib-meta">
        <div className="nm">{t.name}</div>
        <div className="ds"><TemplateCaption t={t} /></div>
      </div>
    </Link>
  );
}

export default function TemplatePreview({ t }) {
  const s = SCENARIOS[t.scenario];
  const ty = TYPES[t.docType];
  const items = s.items.filter((i) => i.section === undefined);
  const { subtotal, taxAmt, total, paid, due } = sampleAmounts(t);
  const client = s.toName || CLIENTS[t.scenario] || "Northwind Co.";

  return (
    <div className="tpl-preview" aria-hidden="true">
      <div className="tpl-scaler">
        <div className={"sheet " + t.style} style={{ ["--accent"]: t.accent }}>
          <div className="inv-head">
            <div className="brandblock">
              <div className="tpl-logo-ph" />
              <div className="se biz">{s.name || "Your business"}</div>
              <div style={{ fontSize: 11.5, color: "#6E747A", whiteSpace: "pre-line", marginTop: 2 }}>
                {(s.details || "").split("\n")[0]}
              </div>
            </div>
            <div className="inv-meta">
              <div className="inv-word">{ty.word}</div>
              <div className="metarow"><span>No.</span> {ty.prefix}-0001</div>
              <div className="metarow"><span>Issued</span> {s.issueDate || "Jul 8, 2026"}</div>
              <div className="metarow"><span>{ty.d2}</span> {s.dueDate || (ty.method ? "Jul 8, 2026" : "Jul 22, 2026")}</div>
              {ty.method && s.payMethod && <div className="metarow"><span>Method</span> {s.payMethod}</div>}
            </div>
          </div>

          <div className="billto">
            <div className="tag">{ty.party}</div>
            <div className="se cli">{client}</div>
            <div style={{ fontSize: 11.5, color: "#6E747A" }}>{s.toDetails || "accounts@example.com"}</div>
          </div>

          <table className="inv">
            <thead>
              <tr>
                <th className="col-desc">Description</th>
                <th className="num col-qty">Qty</th>
                <th className="num col-rate">Rate</th>
                <th className="num col-amt">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i, n) => (
                <tr key={n}>
                  <td>
                    <div>{i.desc}</div>
                    {i.detail ? <div className="it-detail">{i.detail}</div> : null}
                  </td>
                  <td className="num" style={{ textAlign: "right" }}>{i.qty}</td>
                  <td className="num" style={{ textAlign: "right" }}>{money(i.rate)}</td>
                  <td className="amount-cell">{money((i.qty || 0) * (i.rate || 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="totals">
            <table>
              <tbody>
                <tr><td>Subtotal</td><td className="num">{money(subtotal)}</td></tr>
                {s.tax ? <tr><td>Tax ({s.tax}%)</td><td className="num">{money(taxAmt)}</td></tr> : null}
                <tr className="grand"><td>{ty.total}</td><td className="num">{money(total)}</td></tr>
                {paid > 0 && <>
                  <tr><td>Amount received</td><td className="num">{money(paid)}</td></tr>
                  <tr><td>Balance</td><td className="num">{money(due)}</td></tr>
                </>}
              </tbody>
            </table>
          </div>

          {s.notes && <div className="inv-foot">
            <span className="tag">Notes</span>
            <div style={{ fontSize: 11.5, color: "#5b6066" }}>{s.notes}</div>
          </div>}
        </div>
      </div>
    </div>
  );
}
