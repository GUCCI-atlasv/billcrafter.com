// Only a fixed entry label follows a user through OAuth or a magic link.
// Never propagate a referring URL, billing fields or an email address.
import { publicSlug } from "../analyticsSchema.js";

export function signupSource(request) {
  try {
    const ref = new URL(request.headers.get("referer"));
    if (ref.origin !== new URL(request.url).origin) return null;
    const path = publicSlug(ref.pathname);
    if (path === "/signup") return "signup_page";
    if (path === "/login") return "login_page";
    if (path && /(?:ocr-scanner|to-(?:csv|excel)-converter|^\/guides\/)/.test(path)) return "ocr_quota";
    return path ? "editor" : null;
  } catch { return null; }
}

export function signupQuery(method, entry) {
  const source = ["login_page", "signup_page", "editor", "ocr_quota"].includes(entry)
    ? entry : method === "google" ? "google_button" : "magic_link";
  return "?signup=" + method + "&entry=" + source;
}
