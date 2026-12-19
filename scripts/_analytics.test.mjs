import assert from "node:assert/strict";
import test from "node:test";
import { getLandingSlug, trackEvent } from "../lib/analytics.js";
import { eventParams, publicSlug } from "../lib/analyticsSchema.js";
import { signupSource, signupQuery } from "../lib/server/signupSource.js";
import { VERTICALS } from "../lib/seo.js";
import { GUIDES } from "../lib/guides.js";
import { TEMPLATES } from "../lib/templates.js";
import { BILL_EXAMPLES, RECEIPT_EXAMPLES } from "../lib/verticalExamples.js";

test("known public pages and sample IDs are included, private URLs are not", () => {
  for (const { slug } of VERTICALS) assert.equal(publicSlug("/" + slug), "/" + slug);
  for (const { slug } of GUIDES) assert.equal(publicSlug("/guides/" + slug), "/guides/" + slug);
  for (const path of ["/zh-Hans", "/templates/c/receipts", "/zh-Hans/invoice-ocr-scanner"]) {
    assert.equal(publicSlug(path), path);
  }
  for (const path of ["/i/secret", "/render/secret", "/admin", "/other-user", "/?email=private"]) {
    assert.equal(publicSlug(path), null);
  }
  const ids = [
    ...BILL_EXAMPLES.map(e => e.id), ...RECEIPT_EXAMPLES.map(e => e.id),
    ...TEMPLATES.map(t => t.exampleId).filter(Boolean), "photography_invoice",
  ];
  for (const id of ids) assert.equal(eventParams({ example_id: id }, "/", "/").example_id, id);
});

test("catalog landing and action page are distinct and the export retains historical names", async (t) => {
  const ga = [], api = [], storage = new Map();
  const oldFetch = globalThis.fetch;
  globalThis.window = { location: { pathname: "/templates" }, gtag: (...args) => ga.push(args) };
  globalThis.sessionStorage = { getItem: key => storage.get(key), setItem: (k, v) => storage.set(k, v) };
  globalThis.fetch = async (_url, init) => api.push(JSON.parse(init.body));
  t.after(() => { globalThis.fetch = oldFetch; delete globalThis.window; delete globalThis.sessionStorage; });

  assert.equal(getLandingSlug(), "/templates");
  window.location.pathname = "/templates/receipt-modern";
  const params = {
    source: "example", example_id: "receipt_modern", doc_type: "receipt", template_id: "modern",
  };
  trackEvent("editor_start", params);
  trackEvent("generate_pdf", { ...params, edited_before_export: false }, { event: "export" });
  trackEvent("first_doc_edit", params);
  trackEvent("generate_pdf", { ...params, edited_before_export: true }, { event: "export" });
  trackEvent("email_doc", params, { event: "export" });
  trackEvent("print_doc", params);
  assert.deepEqual(ga.map(e => e[1]), [
    "editor_start", "generate_pdf", "first_doc_edit", "generate_pdf", "email_doc", "print_doc",
  ]);
  assert.deepEqual(api.map(e => e.event), [
    "editor_start", "export", "first_doc_edit", "export", "export", "print_doc",
  ]);
  assert.equal(api[1].format, "pdf");
  assert.equal(api[1].template, "modern");
  assert.equal(api[1].docType, "receipt");
  assert.equal(api[1].edited_before_export, false);
  assert.equal(api[3].edited_before_export, true);
  assert.equal(api[4].format, "email");
  assert.equal(ga[3][2].edited_before_export, true);
  for (const row of [...api, ...ga.map(e => e[2])]) {
    assert.equal(row.page_slug, "/templates/receipt-modern");
    assert.equal(row.landing_slug, "/templates");
  }
  window.location.pathname = "/render/private";
  trackEvent("visit");
  trackEvent("generate_pdf");
  assert.equal(api.length, 6);
  assert.equal(ga.length, 6);
});

test("untrusted payloads cannot override attribution or supply arbitrary text", () => {
  assert.deepEqual(eventParams({
    source: "sample", sample_id: "hardware", math_verified: false, first_batch_export: true,
    reason: "untrusted text", page_slug: "/wrong", landing_slug: "/wrong", extra: "private",
    example_id: "REC-123", edited_before_export: "true", doc_type: "raw OCR text",
    file_name: "file.pdf", email: "private@example.com", amount: 29.45,
  }, "/invoice-ocr-scanner", "/i/private"), {
    page_slug: "/invoice-ocr-scanner", landing_slug: "/invoice-ocr-scanner",
    source: "sample", sample_id: "hardware", first_batch_export: true, math_verified: false,
  });
});

test("sign-up entry labels omit referrer details and unknown values", () => {
  const source = referer => signupSource(new Request("https://billcrafter.com/api/auth/magic", { headers: { referer } }));
  assert.equal(source("https://billcrafter.com/signup?email=secret"), "signup_page");
  assert.equal(source("https://billcrafter.com/login"), "login_page");
  assert.equal(source("https://billcrafter.com/bill-generator"), "editor");
  assert.equal(source("https://billcrafter.com/zh-Hans/invoice-ocr-scanner"), "ocr_quota");
  assert.equal(source("https://example.org/login"), null);
  assert.equal(signupQuery("magic_link", "not-a-source"), "?signup=magic_link&entry=magic_link");
  assert.equal(signupQuery("google", "signup_page"), "?signup=google&entry=signup_page");
});
