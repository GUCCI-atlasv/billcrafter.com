// Automated verification suite for OCR schema, math check, CSV/XLSX builders,
// InvoiceEditor snapshot bridge, and SSG `<html lang>` output.
//
// Run: node scripts/_ocr.test.mjs

import assert from "node:assert/strict";
import fs from "node:fs";
import { OCR_SAMPLES, OCR_DISCREPANCY_DEMO, loadSampleDocument } from "../lib/ocrSamples.js";
import { normalizeOcrResult, verifyOcrMath, ocrToEditorSnapshot } from "../lib/ocrSchema.js";
import { buildOcrCsv, buildOcrXlsxBytes } from "../lib/ocrClient.js";
import { computeTotals } from "../lib/invoice.js";
import { parseServiceAccount } from "../lib/server/gcpAuth.js";

// 1. Verify all 3 benchmark samples pass Math Sanity Check
const docs = OCR_SAMPLES.map((s) => loadSampleDocument(s.id).document);
for (const d of docs) {
  const math = verifyOcrMath(d);
  assert.equal(math.verified, true, `Sample ${d.fileName} failed math check: diff=${math.diff}`);
}

// 2. Verify discrepancy detection when a figure is altered + built-in discrepancy demo
const broken = { ...docs[0], total: 99.99 };
const brokenMath = verifyOcrMath(broken);
assert.equal(brokenMath.verified, false);
assert.equal(brokenMath.diff, 49.65);

const discDoc = loadSampleDocument(OCR_DISCREPANCY_DEMO.id).document;
const discMath = verifyOcrMath(discDoc);
assert.equal(discMath.verified, false);
assert.equal(discMath.diff, 0.5);

// Tutorial arithmetic. Unknown tax stays blank through editing and export.
const fixture = {
  currency: "USD", docType: "receipt", issueDate: "2026-12-19",
  lineItems: [
    { desc: "Box", qty: 2, rate: 30, amount: 60 },
    { desc: "Lamp", qty: 1, rate: 40, amount: 40 },
  ],
  taxAmount: 8, total: 108,
};
const good = normalizeOcrResult(fixture);
assert.equal(verifyOcrMath(good).verified, true);
const misread = normalizeOcrResult({ ...fixture, lineItems: [fixture.lineItems[0], { ...fixture.lineItems[1], rate: 46, amount: 46 }] });
assert.equal(verifyOcrMath(misread).computedTotal, 114);
assert.equal(verifyOcrMath(misread).diff, -6);
assert.equal(misread.lineItems[1].amount, 46);
assert.equal(misread.total, 108);
const rowError = verifyOcrMath({ ...good, lineItems: [good.lineItems[0], { ...good.lineItems[1], rate: 46 }] });
assert.equal(rowError.verified, false);
assert.deepEqual(rowError.lineDiffs, [{ number: 2, calculated: 46, amount: 40, diff: -6 }]);
for (const patch of [
  { taxAmount: null, total: 100 }, { taxAmount: undefined, total: 100 },
  { total: null }, { lineItems: [] }, { taxIncluded: true },
  { discountAmount: 2, total: 106 }, { shippingAmount: 4, total: 112 },
]) {
  const result = verifyOcrMath(normalizeOcrResult({ ...fixture, ...patch }));
  assert.equal(result.verified, false);
  assert.ok(result.review.length);
  assert.equal(result.computedTotal, null);
}
assert.equal(verifyOcrMath({ ...good, taxAmount: 0, total: 100 }).verified, true);
assert.equal(verifyOcrMath({ ...good, total: 108.01 }).verified, false);
assert.equal(verifyOcrMath({ ...good, subtotal: 98 }).subtotalDiff, -2);

const missingTax = normalizeOcrResult({ ...fixture, taxAmount: null, total: 100 });
assert.equal(missingTax.taxAmount, null);
const blankTaxLedger = buildOcrCsv(missingTax, "ledger").split("\r\n")[1].split(",");
assert.equal(blankTaxLedger[10], "");
assert.equal(blankTaxLedger[14], "Review");
const yen = { ...good, currency: "JPY" };
assert.match(buildOcrCsv(good, "itemized"), /,2,30.00,Yes,60.00,100.00,8.00,0.00,108.00,/);
assert.match(buildOcrCsv(yen, "itemized"), /,2,30,Yes,60,100,8,0,108,/);
// The OpenXML builder stores sheet XML without compression.
const workbook = docs => new TextDecoder().decode(buildOcrXlsxBytes(docs));
const usdBook = workbook(good);
assert.match(usdBook, /name="Summary".*name="Line Items"/);
assert.match(usdBook, /<c r="J2" s="2"><v>108<\/v>/);
assert.match(usdBook, /<c r="J3" s="2"><v>40<\/v>/);
assert.match(usdBook, /<f>SUM\(J2:J3\)<\/f><v>100<\/v>/);
assert.match(workbook(yen), /<c r="J2" s="5"><v>108<\/v>/);
assert.doesNotMatch(workbook([good, yen]), /<f>SUM/);
assert.match(workbook(missingTax), /Needs review/);
assert.doesNotMatch(workbook(missingTax), /<f>SUM\(H2:/);
for (const key of ["qty", "rate", "amount"]) {
  const line = { desc: "Check this line", qty: 1, rate: 10, amount: 10 };
  const zero = normalizeOcrResult({ ...fixture, lineItems: [{ ...line, [key]: 0 }] });
  assert.equal(zero.lineItems[0][key], 0);
  assert.equal(verifyOcrMath(zero).lineDiffs.length, 1);
  const missing = normalizeOcrResult({ ...fixture, lineItems: [{ ...line, [key]: null }], total: 18 });
  assert.equal(missing.lineItems[0][key], null);
  assert.equal(verifyOcrMath(missing).verified, false);
  assert.equal(verifyOcrMath(missing).computedTotal, null);
}
const unknownReceipt = ocrToEditorSnapshot(good);
assert.equal(unknownReceipt.adj.paid, 0);
assert.equal(unknownReceipt.stamp, "");
const partialReceipt = ocrToEditorSnapshot({ ...good, amountPaid: 40 });
assert.equal(partialReceipt.adj.paid, 40);
assert.equal(partialReceipt.stamp, "");

// 3. Verify CSV presets (UTF-8 BOM + expected row counts)
for (const preset of ["itemized", "ledger", "accounting"]) {
  const csv = buildOcrCsv(docs, preset);
  assert.ok(csv.startsWith("\uFEFF"), `CSV (${preset}) must start with UTF-8 BOM`);
  const lines = csv.slice(1).split("\r\n");
  if (preset === "ledger") {
    assert.equal(lines.length, docs.length + 1, "Ledger CSV should have header + 1 row per document");
  } else {
    assert.ok(lines.length >= 13, `Itemized/Accounting CSV should expand all line items`);
  }
}

// 4. Verify native OpenXML .xlsx binary structure
const xlsxBytes = buildOcrXlsxBytes(docs);
assert.ok(xlsxBytes instanceof Uint8Array && xlsxBytes.length > 2000);
// PK\x03\x04 ZIP magic header
assert.equal(xlsxBytes[0], 0x50);
assert.equal(xlsxBytes[1], 0x4b);
assert.equal(xlsxBytes[2], 0x03);
assert.equal(xlsxBytes[3], 0x04);
fs.writeFileSync("/tmp/bc-test-export.xlsx", xlsxBytes);

// 5. Verify InvoiceEditor bridge ("recreate" + "bill_expenses")
const singleSnap = ocrToEditorSnapshot(docs[1], { mode: "recreate" });
const singleTotals = computeTotals(singleSnap.items, { ...singleSnap.adj, taxMode: "net" });
assert.equal(singleTotals.total, 858.8);

const reimbSnap = ocrToEditorSnapshot(docs, { mode: "bill_expenses", attachPhotos: false });
const reimbTotals = computeTotals(reimbSnap.items, { ...reimbSnap.adj, taxMode: "net" });
assert.equal(reimbTotals.total, +(50.34 + 858.8 + 6364.5).toFixed(2));

// 6. Verify GCP Service Account parser (JSON & Base64)
const mockSa = JSON.stringify({
  project_id: "billcrafter-test",
  client_email: "ocr@billcrafter-test.iam.gserviceaccount.com",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n",
});
assert.equal(parseServiceAccount(mockSa).project_id, "billcrafter-test");
assert.equal(parseServiceAccount(Buffer.from(mockSa).toString("base64")).project_id, "billcrafter-test");

console.log("✓ All OCR unit assertions passed (Math check, 3 CSV presets, .xlsx binary, Editor bridge, GCP auth).");
