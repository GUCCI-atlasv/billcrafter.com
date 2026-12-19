// Analytics is a closed vocabulary. In particular, URL segments, fixture IDs and
// OCR errors must never act as a channel for sending user-entered text.
// Keep the route names here rather than bundling the full SEO articles and
// translation dictionaries into the site-wide analytics script.
import { TEMPLATES, TEMPLATE_CATEGORIES } from "./templates.js";

const LOCALES = [
  "en-GB", "en-SG", "en-AU", "en-CA", "en-AE", "en-IN", "en-IL", "en-PK", "en-BD",
  "es", "es-MX", "es-PE", "es-DO", "pt", "pt-PT", "fr", "de", "it", "zh-Hans",
  "zh-Hant", "zh-Hant-TW", "ru", "bn", "ko", "ja", "nl", "sv", "id", "vn",
];
const PAGES = new Set([
  "/", "/templates", "/signup", "/login", "/invoicemanager", "/dashboard",
  "/about", "/changelog", "/contact", "/terms", "/privacy", "/guides",
  "/guides/best-free-invoice-ocr-software", "/guides/how-to-scan-receipts-to-excel",
  "/guides/billing-and-ocr-help-guide",
  "/invoice-ocr-scanner", "/invoice-to-excel-converter", "/receipt-to-csv-converter",
  "/freelance-invoice-generator", "/contractor-invoice-generator", "/consulting-invoice-generator",
  "/small-business-invoice-generator", "/photography-invoice-template", "/cleaning-invoice-template",
  "/estimate-generator", "/quote-generator", "/receipt-maker", "/proforma-invoice-generator",
  "/bill-generator", "/deposit-invoice", "/progress-billing-invoice", "/recurring-invoice",
  "/lawn-care-invoice-template", "/pressure-washing-invoice-template", "/handyman-invoice-template",
  "/hourly-invoice", "/timesheet-invoice", "/attorney-invoice-template", "/tutoring-invoice-template",
  "/contractor-estimate-generator", "/rent-receipt-maker", "/handyman-receipt-template",
  "/freelance-design-quote-generator",
  ...TEMPLATES.map(({ slug }) => "/templates/" + slug),
  ...TEMPLATE_CATEGORIES.map(({ slug }) => "/templates/c/" + slug),
  ...LOCALES.flatMap((code) => ["", "/about", "/invoice-ocr-scanner", "/receipt-to-csv-converter"].map((suffix) => "/" + code + suffix)),
]);

export function publicSlug(path) {
  return PAGES.has(path) ? path : null;
}

export const EVENTS = new Set([
  "visit", "editor_start", "first_doc_edit", "generate_pdf", "print_doc", "email_doc",
  "sign_up", "ocr_scan_start", "ocr_scan_success", "ocr_scan_failed", "ocr_quota_gate",
  "ocr_sample_try", "export_csv", "export_xlsx", "ocr_to_editor",
]);

const ENUMS = {
  source: ["blank", "template", "example", "saved", "duplicate", "ocr", "sample", "file", "mixed"],
  doc_type: ["invoice", "receipt", "estimate", "quote"],
  template_id: ["modern", "minimal", "classic", "band", "ruled", "compact", "elegant", "mono"],
  example_id: [
    "bill_retail", "bill_repair", "bill_catering", "receipt_cash", "receipt_deposit",
    "receipt_service", "receipt_retail", "receipt_donation", "receipt_modern",
    "photography_elegant", "photography_invoice", "estimate_bathroom", "estimate_cleaning",
  ],
  method: ["password", "google", "magic_link"],
  trigger_source: ["editor", "ocr_quota", "signup_page", "login_page", "google_button", "magic_link"],
  file_type: ["image", "paste", "pdf"],
  sample_id: ["coffee", "hardware", "consulting", "discrepancy"],
  preset: ["itemized", "ledger", "accounting"],
  handoff_mode: ["recreate", "bill_expenses"],
  reason: [
    "invalid_json", "unsupported_mime", "empty_file", "file_too_large", "rate_limited",
    "gcp_auth_error", "ocr_unconfigured", "timeout", "upstream_failed", "empty_extraction",
    "parse_error", "not_billing_document", "too_large", "client_error",
  ],
};
const FLAGS = ["edited_before_export", "signed_in", "from_ocr", "first_batch_export", "math_verified"];

export function eventParams(input, pageSlug, landingSlug) {
  const clean = { page_slug: pageSlug, landing_slug: publicSlug(landingSlug) || pageSlug };
  for (const [key, allowed] of Object.entries(ENUMS)) {
    if (allowed.includes(input[key])) clean[key] = input[key];
  }
  for (const key of FLAGS) {
    if (typeof input[key] === "boolean") clean[key] = input[key];
  }
  return clean;
}
