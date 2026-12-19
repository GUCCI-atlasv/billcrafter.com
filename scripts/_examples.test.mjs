import assert from "node:assert/strict";
import test from "node:test";
import { computeTotals, paymentStamp, paymentState, SCENARIOS } from "../lib/invoice.js";
import { exampleDraft, scenarioDraft } from "../lib/documentDraft.js";
import { BILL_EXAMPLES, RECEIPT_EXAMPLES } from "../lib/verticalExamples.js";
import { TEMPLATES, getTemplate } from "../lib/templates.js";
import { getVertical } from "../lib/seo.js";

const amounts = (doc) => {
  const { taxAmt, total, due } = computeTotals(doc.items, doc.adj);
  return [total, doc.adj.paid, due, taxAmt];
};

test("the eight USD cards load their own dates, methods, taxes and payments", () => {
  const expected = {
    bill_retail: [242.97, 0, 242.97, 18.52],
    bill_repair: [264.23, 0, 264.23, 6.23],
    bill_catering: [2325, 697.5, 1627.5, 0],
    receipt_cash: [285, 285, 0, 0],
    receipt_deposit: [2400, 1200, 1200, 0],
    receipt_service: [180, 180, 0, 0],
    receipt_retail: [25.2, 25.2, 0, 1.2],
    receipt_donation: [50, 50, 0, 0],
  };
  const cards = [...BILL_EXAMPLES, ...RECEIPT_EXAMPLES];
  assert.deepEqual(cards.map(card => card.id), Object.keys(expected));
  for (const card of cards) {
    const draft = exampleDraft(card);
    assert.equal(draft.currency, "USD");
    assert.equal(draft.taxMode, "net");
    assert.match(draft.f.issueDate, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(draft.f.dueDate, /^\d{4}-\d{2}-\d{2}$/);
    if (draft.type === "receipt") assert.ok(draft.f.payMethod);
    assert.deepEqual(amounts(draft), expected[card.id]);
    assert.deepEqual(computeTotals(draft.items, draft.adj), card.totals);
    assert.equal(draft.stamp === "paid", card.totals.due === 0);
    assert.equal(draft.adj.depositVal, 0);
    assert.doesNotMatch(draft.f.notes + draft.f.payNote, /paid in full|\$\d|deductible|signed proof/i);
  }
});

test("a repaired draft cannot mutate the card or inherit the old identity", () => {
  const card = BILL_EXAMPLES[1];
  const snapshot = { ...card.snapshot, id: "old", shareUrl: "old", sig: {}, photos: [{}] };
  const draft = exampleDraft({ snapshot }, snapshot.f.invNo);
  draft.items[1].qty = 2;
  assert.deepEqual(amounts(draft), [304.23, 0, 304.23, 6.23]);
  assert.equal(card.snapshot.items[1].qty, 1.5);
  assert.notEqual(draft.f.invNo, snapshot.f.invNo);
  for (const key of ["id", "shareUrl", "sig", "photos"]) assert.equal(draft[key], undefined);
  assert.throws(() => exampleDraft({ snapshot: { ...snapshot, items: [null] } }), /Invalid example/);
});

test("Modern and Completed service share the same lines and payment state", () => {
  assert.equal(TEMPLATES.length, 45);
  const t = getTemplate("receipt-modern");
  const d = scenarioDraft(t.scenario, t.docType, t.style, t.accent, "USD");
  assert.equal(d.tpl, "modern");
  assert.equal(d.f.payMethod, "Bank transfer");
  assert.deepEqual(d.items, RECEIPT_EXAMPLES[2].snapshot.items);
  assert.deepEqual(amounts(d), [180, 180, 0, 0]);
  assert.equal(d.f.notes, "");
  for (const paid of [0, 90, 180, 190]) {
    const adj = { ...d.adj, paid };
    const totals = computeTotals(d.items, adj);
    const state = paymentState(totals, adj, "USD");
    assert.equal(paymentStamp(d.stamp, state), paid === 180 ? "paid" : "");
    assert.equal(state.overpaid, paid === 190);
    assert.equal(state.partial, paid === 90);
    assert.equal(totals.due, 180 - paid);
  }
  const empty = scenarioDraft("blank", "receipt", "modern", undefined, "USD");
  assert.equal(paymentState(computeTotals(empty.items, empty.adj), empty.adj, "USD").settled, false);
});

test("both photography pages distinguish a request from a fixed payment", () => {
  const guide = getVertical("photography-invoice-template");
  const layout = getTemplate("photography-elegant");
  for (const entry of [guide, layout]) {
    assert.equal(entry.scenario, "photography");
    const d = scenarioDraft(entry.scenario, "invoice", entry.style, entry.accent, "USD");
    assert.deepEqual(amounts(d), [1830, 915, 915, 0]);
    d.adj.paid = 0;
    assert.deepEqual(amounts(d), [1830, 0, 1830, 0]);
    assert.equal(computeTotals(d.items, d.adj).depositAmt, 915);
    d.adj.paid = 915;
    d.items[1].qty = 30;
    assert.deepEqual(amounts(d), [1710, 915, 795, 0]);
    assert.equal(SCENARIOS.photography.items[1].qty, 40);
  }
});

test("switching a general work preset to a receipt omits payment requests", () => {
  for (const scenario of ["freelance", "consulting", "cleaning", "contractor"]) {
    const d = scenarioDraft(scenario, "receipt", "modern", undefined, "USD");
    assert.equal(d.f.notes, "");
    assert.equal(d.f.payNote, "");
  }
  const handyman = scenarioDraft("handymanreceipt", "receipt", "modern", undefined, "USD");
  assert.match(handyman.f.notes, /90 days/);
  assert.doesNotMatch(handyman.f.notes, /paid in full|balance|\$0/iu);
});
