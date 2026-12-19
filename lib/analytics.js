// GA4 and the first-party dashboard share a bounded set of event dimensions.
// Do not include document contents, full URLs, filenames or record IDs.
import { EVENTS, eventParams, publicSlug } from "./analyticsSchema.js";

const LANDING_STORAGE_KEY = "bc_landing_slug";

export function getLandingSlug() {
  if (typeof window === "undefined") return "/";
  const path = publicSlug(window.location.pathname);
  if (!path) return null;
  try {
    const saved = publicSlug(sessionStorage.getItem(LANDING_STORAGE_KEY));
    if (saved) return saved;
    sessionStorage.setItem(LANDING_STORAGE_KEY, path);
  } catch { /* Storage may be unavailable in private windows. */ }
  return path;
}

export function trackEvent(event, params = {}, beaconOverride = null) {
  if (typeof window === "undefined" || !EVENTS.has(event)) return;
  const path = publicSlug(window.location.pathname);
  if (!path) return;
  const clean = eventParams(params, path, getLandingSlug());

  // "visit" has always been a first-party-only beacon. Preserve GA4's own
  // page views and the dashboard's historical export event and column names.
  if (event !== "visit" && typeof window.gtag === "function") {
    try { window.gtag("event", event, clean); } catch {}
  }
  const isExport = beaconOverride?.event === "export" && (event === "generate_pdf" || event === "email_doc");
  const beacon = isExport
    ? { event: "export", format: event === "generate_pdf" ? "pdf" : "email", template: clean.template_id, docType: clean.doc_type }
    : { event };
  try {
    fetch("/api/track", {
      method: "POST",
      headers: { "content-type": "application/json" },
      keepalive: true,
      referrerPolicy: "no-referrer",
      body: JSON.stringify({ ...beacon, path, ...clean }),
    }).catch(() => {});
  } catch { /* Analytics must never disrupt the user's work. */ }
}
