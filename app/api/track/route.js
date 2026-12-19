// Keep historical D1 "visit" and "export" rows compatible with Admin → Traffic.
// The extended dimensions are optional until db/0019_analytics_details.sql runs.
import { getEnv } from "@/lib/server/auth";
import { EVENTS, eventParams, publicSlug } from "@/lib/analyticsSchema";

export const dynamic = "force-dynamic";

// Cache only the result. Cloudflare's in-flight D1 operations belong to
// the request that started them. Pick up a later migration within 5 minutes.
let hasDetails = false;
let probeExpires = 0;
async function supportsDetails(db) {
  if (Date.now() >= probeExpires) {
    try {
      const { results } = await db.prepare("PRAGMA table_info(analytics_log)").all();
      hasDetails = results.some((row) => row.name === "details");
    } catch { hasDetails = false; }
    probeExpires = Date.now() + 300_000;
  }
  return hasDetails;
}

export async function POST(request) {
  const env = await getEnv();
  const ignored = () => Response.json({ ok: false });
  if (!env?.DB) return ignored();
  const b = await request.json().catch(() => null);
  const path = publicSlug(b?.path);
  if (!path || (!EVENTS.has(b.event) && b.event !== "export")) return ignored();

  // Older clients use camelCase for export fields. Only known values survive
  // the server-side filter. Never fetch the signed-in user's email for a log.
  const details = eventParams({
    ...b, doc_type: b.doc_type ?? b.docType, template_id: b.template_id ?? b.template,
  }, path, b.landing_slug);
  const format = b.event === "export" && ["pdf", "email"].includes(b.format) ? b.format : null;
  const h = request.headers;
  const ip = h.get("cf-connecting-ip") || h.get("x-real-ip") || (h.get("x-forwarded-for") || "").split(",")[0].trim();
  const country = h.get("cf-ipcountry");
  try {
    const extended = await supportsDetails(env.DB);
    const values = [
      crypto.randomUUID(), b.event, b.event === "visit" ? (ip.slice(0, 64) || null) : null,
      /^[A-Z]{2}$/.test(country || "") ? country : null, path, details.template_id || null,
      details.doc_type || null, format, Date.now(),
    ];
    if (extended) values.push(JSON.stringify(details));
    await env.DB.prepare(
      `INSERT INTO analytics_log (id, event, ip, country, path, template, doc_type, format, created_at${extended ? ", details" : ""})
       VALUES (?,?,?,?,?,?,?,?,?${extended ? ",?" : ""})`
    ).bind(...values).run();
    return Response.json({ ok: true });
  } catch { return ignored(); }
}
