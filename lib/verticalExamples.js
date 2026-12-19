// The cards and bc:load-example share the same numbers. Keep example notes
// independent of editable amounts, quantities and payment status.
import { SCENARIOS, computeTotals, paymentState } from "./invoice.js";

function example({ id, title, tpl, invNo, type, activeScenario = "example", ...sample }) {
  const adj = {
    taxRate: sample.tax || 0, paid: sample.paid || 0,
    discVal: 0, discType: "pct", shipping: 0, depositVal: 0, depositType: "pct",
  };
  const totals = computeTotals(sample.items, adj);
  const snapshot = {
    type, tpl, currency: "USD", taxMode: "net", activeScenario,
    stamp: type === "receipt" && paymentState(totals, adj, "USD").settled ? "paid" : "",
    items: sample.items, adj,
    f: {
      invNo, issueDate: sample.issueDate, dueDate: sample.dueDate || sample.issueDate,
      fromName: sample.name, fromDetails: sample.details,
      toName: sample.toName, toDetails: sample.toDetails || "",
      payMethod: sample.payMethod || "", payNote: sample.pay || "", notes: sample.notes || "",
      svcFrom: sample.svc?.from || "", svcTo: sample.svc?.to || "", svcScope: sample.svc?.scope || "",
    },
  };
  return { id, title, snapshot, totals };
}

export const BILL_EXAMPLES = [
  example({
    id: "bill_retail", title: "Retail sale bill", type: "invoice", tpl: "compact", invNo: "BILL-2026-0412",
    name: "Riverbend Hardware & Supply", details: "sales@riverbend.example",
    toName: "Walk-in customer", issueDate: "2026-12-04",
    items: [
      { desc: "Cordless drill kit", detail: "20V drill with batteries and charger", qty: 1, rate: 129, tax: true },
      { desc: "LED shop light", detail: "4 ft, linkable", qty: 2, rate: 34.99, tax: true },
      { desc: "Wood screws", detail: "1 lb box", qty: 3, rate: 8.49, tax: true },
    ],
    tax: 8.25, pay: "Cash or card at the counter",
  }),
  example({
    id: "bill_repair", title: "Computer repair bill", type: "invoice", tpl: "modern", invNo: "BILL-2026-0187",
    name: "Northgate Computer Repair", details: "help@northgate.example",
    toName: "Priya Raman", toDetails: "priya.raman@example.com",
    issueDate: "2026-12-07", dueDate: "2026-12-14",
    items: [
      { desc: "Diagnostic check", detail: "Hardware scan and drive health report", qty: 1, rate: 49, tax: false },
      { desc: "Repair labor and data migration", detail: "Hourly drive installation, transfer and testing", qty: 1.5, rate: 80, tax: false },
      { desc: "1 TB SSD", detail: "Replacement drive", qty: 1, rate: 89, tax: true },
    ],
    tax: 7, pay: "Card or bank transfer",
  }),
  example({
    id: "bill_catering", title: "Catering bill", type: "invoice", tpl: "elegant", invNo: "BILL-2026-0233",
    name: "Coastline Event Catering", details: "events@coastline.example",
    toName: "Lena Ortiz", toDetails: "lena@example.com",
    issueDate: "2026-12-09", dueDate: "2026-12-18",
    items: [
      { desc: "Buffet catering", detail: "Per guest, including dessert", qty: 60, rate: 32, tax: false },
      { desc: "Bartender service", detail: "Hourly service", qty: 5, rate: 45, tax: false },
      { desc: "Equipment rental", detail: "Tables, linens and chafing dishes", qty: 1, rate: 180, tax: false },
    ],
    paid: 697.5, pay: "Bank transfer or card",
  }),
];

export const RECEIPT_EXAMPLES = [
  example({
    id: "receipt_cash", title: "Cash payment", type: "receipt", tpl: "compact", invNo: "REC-2026-089",
    name: "Oakridge Home Repairs", details: "service@oakridge.example",
    toName: "Marcus Vance", toDetails: "marcus@example.com",
    issueDate: "2026-12-03", payMethod: "Cash", paid: 285,
    items: [
      { desc: "Disposal replacement labor", detail: "Remove the old unit, install and leak-test the replacement", qty: 1, rate: 165, tax: false },
      { desc: "Disposal unit and fittings", detail: "Half-horsepower unit and discharge kit", qty: 1, rate: 120, tax: false },
    ],
  }),
  example({
    id: "receipt_deposit", title: "Booking deposit", type: "receipt", tpl: "elegant", invNo: "REC-2026-054",
    name: "Aster Vale Studio", details: "studio@astervale.example",
    toName: "Harper Quinn", toDetails: "harper@example.com",
    issueDate: "2026-12-05", payMethod: "Bank transfer", paid: 1200,
    items: [
      { desc: "Event photography", detail: "Full-day coverage", qty: 1, rate: 2000, tax: false },
      { desc: "Retouching", detail: "High-resolution digital gallery", qty: 1, rate: 400, tax: false },
    ],
    activeScenario: "bookingDeposit",
  }),
  example({
    ...SCENARIOS.completedService,
    id: "receipt_service", title: "Completed service", type: "receipt", tpl: "modern", invNo: "REC-2026-092",
    activeScenario: "completedService",
  }),
  example({
    id: "receipt_retail", title: "Retail purchase", type: "receipt", tpl: "compact", invNo: "REC-2026-104",
    name: "Clove Paper Shop", details: "shop@clovepaper.example",
    toName: "Sam Taylor", toDetails: "sam@example.com",
    issueDate: "2026-12-12", payMethod: "Card", paid: 25.2, tax: 5,
    items: [
      { desc: "Notebook", detail: "A5, lined paper", qty: 2, rate: 12, tax: true },
    ],
  }),
  example({
    id: "receipt_donation", title: "Donation", type: "receipt", tpl: "minimal", invNo: "REC-2026-108",
    name: "Elm Row Community Garden", details: "garden@elmrow.example",
    toName: "Avery Ellis", toDetails: "avery@example.com",
    issueDate: "2026-12-14", payMethod: "Bank transfer", paid: 50,
    items: [
      { desc: "Community garden donation", detail: "Contribution to the seed fund", qty: 1, rate: 50, tax: false },
    ],
  }),
];
