import { money, paymentState } from "@/lib/invoice";
import { t, intlTag } from "@/lib/i18n";

// The interactive document, shared view and vector PDF use the same payment rows.
export function PaymentRows({ type, locale, currency, totals, adj, scenario, method }) {
  const receipt = type === "receipt";
  const invoice = type === "invoice";
  const english = locale === "en";
  const L = (key) => t(locale, key);
  const fmt = (value) => money(value, currency, intlTag(locale));
  const { paid, settled, partial, overpaid } = paymentState(totals, adj, currency);
  const booking = scenario === "photography" || scenario === "bookingDeposit";
  const request = !receipt && totals.depositAmt > 0 && !(invoice && paid > 0);
  const showBalance = receipt || invoice;
  const depositReceived = booking && partial && english;
  const fullService = english && receipt && settled && scenario === "completedService";
  const methodText = method?.trim();
  return (
    <>
      {request && (
        <tr className="due dep">
          <td>{english && booking ? "Booking deposit requested" : L("doc.depositDue")}{adj.depositType === "pct" ? ` (${adj.depositVal}%)` : ""}</td>
          <td className="num">{fmt(totals.depositAmt)}</td>
        </tr>
      )}
      {showBalance && (
        <>
          {(receipt || paid !== 0 || request) && (
            <tr>
              <td>{depositReceived ? "Deposit received" : english && receipt ? "Amount received" : L("doc.amountPaid")}</td>
              <td className="num">{fmt(paid)}</td>
            </tr>
          )}
          {english && receipt && partial && <tr><td className="payment-note" colSpan={2}>Payment received in part. The remaining balance is shown below.</td></tr>}
          <tr className="due">
            <td>{receipt && settled ? L("doc.paidInFull") : L("doc.balanceDue")}</td>
            <td className="num">{fmt(totals.due)}</td>
          </tr>
          {fullService && <tr><td colSpan={2} className="payment-note">
            Payment received in full{methodText ? " by " + (methodText === "Bank transfer" ? "bank transfer" : methodText) : ""}. Amount received {fmt(paid)}. Balance {fmt(totals.due)}.
          </td></tr>}
          {overpaid && <tr><td colSpan={2} role="alert" className="payment-note payment-warning">
            {locale === "zh-Hans" ? "实收金额超过合计，请核对收款金额和明细。" : "Amount received exceeds the total. Check the payment and line items."}
          </td></tr>}
        </>
      )}
    </>
  );
}
