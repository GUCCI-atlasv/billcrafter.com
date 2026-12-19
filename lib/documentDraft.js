import { ACCENTS, CURRENCIES, SCENARIOS, TYPES, computeTotals, currencyDecimals, nextInvNo } from "./invoice.js";

export const STYLES = ["modern", "minimal", "classic", "band", "ruled", "compact", "elegant", "mono"];
export const EMPTY_ADJUSTMENTS = { taxRate: 0, discVal: 0, discType: "pct", shipping: 0, paid: 0, depositVal: 0, depositType: "pct" };
export const EMPTY_FIELDS = {
  fromName: "", fromDetails: "", toName: "", toDetails: "", jobAddr: "",
  svcFrom: "", svcTo: "", svcFreq: "", svcScope: "", timesheet: false,
  invNo: "", issueDate: "", dueDate: "", poNo: "", payMethod: "", payNote: "", notes: "",
  cryptoNet: "", cryptoAddr: "", cryptoTag: "", cryptoWarnOff: false,
};

export function todayISO(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export function defaultDueDays(type, scenario) {
  if (type === "receipt") return 0;
  return scenario?.validDays ?? (type === "estimate" || type === "quote" ? 30 : 14);
}

export function scenarioDraft(key, type, tpl, accent, currency, stamp) {
  const s = SCENARIOS[key];
  if (!s?.items || !Object.hasOwn(TYPES, type)) return null;
  const receipt = type === "receipt";
  const total = computeTotals(s.items, { taxRate: s.tax, decimals: currencyDecimals(currency) }).total;
  const paid = s.paid ?? (s.paidFull || receipt ? total : 0);
  // A general invoice preset may contain payment requests that do not
  // belong on a receipt. Keep notes only on dedicated receipt presets.
  let notes = receipt && !s.payMethod ? "" : s.notes || "";
  if (type === "estimate" && key === "contractor") {
    notes = "Estimate valid for 30 days. Good-faith projection of labor and materials. Excludes permits or hidden structural repairs unless itemized. Converts to invoice on approval.";
  }
  if (key === "blank") {
    notes = type === "estimate" ? "Estimate valid for 30 days from issue date. Thank you!"
      : type === "quote" ? "Quote valid for 30 days from issue date. Thank you!" : "";
  }
  return {
    type, tpl, accent, currency, activeScenario: key, taxMode: "net",
    stamp: stamp ?? s.stamp ?? (receipt ? "paid" : ""),
    items: s.items.map((item) => ({ ...item })),
    schedule: (s.schedule || []).map((row) => ({ ...row })),
    adj: { ...EMPTY_ADJUSTMENTS, taxRate: s.tax || 0, paid, depositVal: s.deposit?.val || 0, depositType: s.deposit?.type || "pct" },
    f: {
      ...EMPTY_FIELDS, fromName: s.name, fromDetails: s.details, toName: s.toName || "", toDetails: s.toDetails || "",
      jobAddr: s.jobAddr || "", svcFrom: s.svc?.from || "", svcTo: s.svc?.to || "", svcFreq: s.svc?.freq || "",
      svcScope: s.svc?.scope || "", timesheet: !!s.timesheet, notes, payNote: receipt ? "" : s.pay || "",
      payMethod: receipt ? s.payMethod || "" : "", invNo: TYPES[type].prefix + "-0001",
      issueDate: s.issueDate || todayISO(), dueDate: s.dueDate || todayISO(defaultDueDays(type, s)),
    },
  };
}

// Build a complete replacement before touching the current document. In particular,
// never merge a card into the previous client's fields, signature or share link.
export function exampleDraft(detail, previousNumber) {
  const snap = detail?.snapshot ?? scenarioDraft(detail?.scenario, detail?.type, detail?.style, detail?.accent, "USD");
  if (!snap || !Object.hasOwn(TYPES, snap.type) || !STYLES.includes(snap.tpl) ||
      !Object.hasOwn(CURRENCIES, snap.currency) || !snap.f || !snap.adj ||
      !Array.isArray(snap.items) || !snap.items.length ||
      !snap.items.every((row) => row && (typeof row.section === "string" ||
        (typeof row.desc === "string" && Number.isFinite(row.qty) && Number.isFinite(row.rate)))) ||
      ![snap.adj.taxRate, snap.adj.paid].every(Number.isFinite)) {
    throw new Error("Invalid example");
  }
  const invNo = snap.f.invNo || TYPES[snap.type].prefix + "-0001";
  return {
    type: snap.type, tpl: snap.tpl, accent: snap.accent || ACCENTS[0], currency: snap.currency,
    activeScenario: snap.activeScenario || "example", taxMode: "net", stamp: snap.stamp || "",
    items: snap.items.map((item) => ({ detail: "", ...item })), schedule: snap.schedule || [],
    adj: { ...EMPTY_ADJUSTMENTS, ...snap.adj },
    f: {
      ...EMPTY_FIELDS, issueDate: todayISO(), dueDate: todayISO(defaultDueDays(snap.type)),
      ...snap.f, invNo: invNo === previousNumber ? nextInvNo(invNo) : invNo,
    },
  };
}
