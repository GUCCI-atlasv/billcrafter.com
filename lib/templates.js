// Template library. Each entry is a DISTINCT template: a visual style + accent +
// document type + industry pre-fill. Opening one loads the editor already configured,
// so every template genuinely looks and reads differently.
// Fields: slug, name, group, docType, style, accent, scenario, blurb

const A = {
  ink: "#16181C", indigo: "#4F46E5", blue: "#2563EB", sky: "#0EA5E9", teal: "#0D9488",
  green: "#0E9F6E", violet: "#7C3AED", pink: "#DB2777", orange: "#EA580C", red: "#DC2626",
  amber: "#D97706", slate: "#334155",
};

export const TEMPLATE_GROUPS = [
  "All", "Freelance & creative", "Trades & construction", "Home & auto",
  "Health & beauty", "Professional services", "Events & food",
  "Retail & business", "Estimates & quotes", "Receipts",
];

export const TEMPLATES = [
  // Freelance & creative
  { slug: "freelance-modern", name: "Freelance — Modern", group: "Freelance & creative", docType: "invoice", style: "modern", accent: A.indigo, scenario: "freelance", blurb: "Clean, professional invoice for freelancers." },
  { slug: "freelance-minimal", name: "Freelance — Minimal", group: "Freelance & creative", docType: "invoice", style: "minimal", accent: A.slate, scenario: "freelance", blurb: "Understated, no-fuss layout." },
  { slug: "freelance-mono", name: "Developer — Mono", group: "Freelance & creative", docType: "invoice", style: "mono", accent: A.teal, scenario: "design", blurb: "Monospace, developer-friendly." },
  { slug: "freelance-elegant", name: "Writer — Elegant", group: "Freelance & creative", docType: "invoice", style: "elegant", accent: A.ink, scenario: "writing", blurb: "Centered serif for articles, word counts and content batches." },
  { slug: "photography-elegant", name: "Photography — Elegant", group: "Freelance & creative", docType: "invoice", style: "elegant", accent: A.pink, scenario: "photography", blurb: "Preview a three-line invoice with a separate print license.", exampleId: "photography_elegant", cta: "Use Elegant layout" },
  { slug: "photography-band", name: "Videography — Band", group: "Freelance & creative", docType: "invoice", style: "band", accent: A.violet, scenario: "videography", blurb: "Statement header for studios." },
  { slug: "design-mono", name: "Design studio — Mono", group: "Freelance & creative", docType: "invoice", style: "mono", accent: A.teal, scenario: "design", blurb: "Minimal monospace for designers." },
  { slug: "marketing-modern", name: "Marketing agency — Modern", group: "Freelance & creative", docType: "invoice", style: "modern", accent: A.violet, scenario: "marketing", blurb: "Retainers, ads and content billing." },
  { slug: "dj-band", name: "DJ & events — Band", group: "Freelance & creative", docType: "invoice", style: "band", accent: A.pink, scenario: "dj", blurb: "Performances, lighting and sound." },

  // Trades & construction
  { slug: "contractor-band", name: "Contractor — Band", group: "Trades & construction", docType: "invoice", style: "band", accent: A.orange, scenario: "contractor", blurb: "Bold header band, labor + materials." },
  { slug: "contractor-ruled", name: "Contractor — Ruled", group: "Trades & construction", docType: "invoice", style: "ruled", accent: A.ink, scenario: "contractor", blurb: "Strong rules, easy to read on site." },
  { slug: "contractor-compact", name: "Contractor — Compact", group: "Trades & construction", docType: "invoice", style: "compact", accent: A.slate, scenario: "contractor", blurb: "Dense layout for many line items." },
  { slug: "electrician-band", name: "Electrician — Band", group: "Trades & construction", docType: "invoice", style: "band", accent: A.amber, scenario: "electrician", blurb: "Service call, labor and materials." },
  { slug: "plumbing-band", name: "Plumbing — Band", group: "Trades & construction", docType: "invoice", style: "band", accent: A.blue, scenario: "plumbing", blurb: "Trade invoice with tax on materials." },

  // Home & auto
  { slug: "cleaning-ruled", name: "Cleaning — Ruled", group: "Home & auto", docType: "invoice", style: "ruled", accent: A.green, scenario: "cleaning", blurb: "Recurring cleaning jobs." },
  { slug: "cleaning-compact", name: "Cleaning — Compact", group: "Home & auto", docType: "invoice", style: "compact", accent: A.teal, scenario: "cleaning", blurb: "Quick service billing." },
  { slug: "hvac-modern", name: "HVAC — Modern", group: "Home & auto", docType: "invoice", style: "modern", accent: A.sky, scenario: "hvac", blurb: "Service call + parts." },
  { slug: "landscaping-modern", name: "Landscaping — Modern", group: "Home & auto", docType: "invoice", style: "modern", accent: A.green, scenario: "landscaping", blurb: "Lawn care and seasonal work." },
  { slug: "handyman-ruled", name: "Handyman — Ruled", group: "Home & auto", docType: "invoice", style: "ruled", accent: A.slate, scenario: "handyman", blurb: "Labor + materials, simple and clear.", updated: "2026-12-26" },
  { slug: "autorepair-compact", name: "Auto repair — Compact", group: "Home & auto", docType: "invoice", style: "compact", accent: A.slate, scenario: "autorepair", blurb: "Diagnostics, labor and parts." },
  { slug: "pestcontrol-modern", name: "Pest control — Modern", group: "Home & auto", docType: "invoice", style: "modern", accent: A.green, scenario: "pestcontrol", blurb: "One-off and recurring treatments." },
  { slug: "moving-ruled", name: "Moving company — Ruled", group: "Home & auto", docType: "invoice", style: "ruled", accent: A.blue, scenario: "moving", blurb: "Crew hours, truck and materials." },

  // Health & beauty
  { slug: "salon-elegant", name: "Hair salon — Elegant", group: "Health & beauty", docType: "invoice", style: "elegant", accent: A.pink, scenario: "salon", blurb: "Cuts, color and treatments." },
  { slug: "massage-minimal", name: "Massage therapy — Minimal", group: "Health & beauty", docType: "invoice", style: "minimal", accent: A.teal, scenario: "massage", blurb: "Sessions and add-ons." },
  { slug: "trainer-modern", name: "Personal trainer — Modern", group: "Health & beauty", docType: "invoice", style: "modern", accent: A.orange, scenario: "personaltrainer", blurb: "Session packages and programs." },

  // Professional services
  { slug: "consulting-modern", name: "Consulting — Modern", group: "Professional services", docType: "invoice", style: "modern", accent: A.blue, scenario: "consulting", blurb: "Hourly & retainer billing." },
  { slug: "consulting-elegant", name: "Consulting — Elegant", group: "Professional services", docType: "invoice", style: "elegant", accent: A.ink, scenario: "consulting", blurb: "Refined serif for advisory work." },
  { slug: "consulting-classic", name: "Consulting — Classic", group: "Professional services", docType: "invoice", style: "classic", accent: A.slate, scenario: "consulting", blurb: "Traditional, formal presentation." },
  { slug: "accounting-classic", name: "Accounting — Classic", group: "Professional services", docType: "invoice", style: "classic", accent: A.slate, scenario: "accounting", blurb: "Bookkeeping and payroll retainers." },
  { slug: "legal-classic", name: "Legal — Classic", group: "Professional services", docType: "invoice", style: "classic", accent: A.ink, scenario: "legal", blurb: "Attorney time, paralegal and fees." },
  { slug: "realestate-modern", name: "Real estate — Modern", group: "Professional services", docType: "invoice", style: "modern", accent: A.blue, scenario: "realestate", blurb: "Photography, staging and marketing." },
  { slug: "it-mono", name: "IT services — Mono", group: "Professional services", docType: "invoice", style: "mono", accent: A.teal, scenario: "itservices", blurb: "Managed IT, setup and licenses." },

  // Events & food
  { slug: "catering-band", name: "Catering — Band", group: "Events & food", docType: "invoice", style: "band", accent: A.amber, scenario: "catering", blurb: "Per-guest events billing." },
  { slug: "florist-elegant", name: "Florist — Elegant", group: "Events & food", docType: "invoice", style: "elegant", accent: A.pink, scenario: "florist", blurb: "Arrangements, delivery and setup." },
  { slug: "events-band", name: "Event planner — Band", group: "Events & food", docType: "invoice", style: "band", accent: A.violet, scenario: "eventplanning", blurb: "Planning, coordination and vendors." },

  // Retail & business
  { slug: "smallbiz-modern", name: "Small business — Modern", group: "Retail & business", docType: "invoice", style: "modern", accent: A.indigo, scenario: "smallbusiness", blurb: "General-purpose business invoice." },
  { slug: "smallbiz-minimal", name: "Tutoring — Minimal", group: "Retail & business", docType: "invoice", style: "minimal", accent: A.green, scenario: "tutoring", blurb: "Simple, per-session billing." },
  { slug: "retail-compact", name: "Retail — Compact", group: "Retail & business", docType: "invoice", style: "compact", accent: A.red, scenario: "retail", blurb: "Itemized sales with tax." },

  // Estimates & quotes
  { slug: "estimate-modern", name: "Estimate — Modern", group: "Estimates & quotes", docType: "estimate", style: "modern", accent: A.orange, scenario: "contractor", blurb: "Send before the work starts." },
  { slug: "estimate-elegant", name: "Estimate — Elegant", group: "Estimates & quotes", docType: "estimate", style: "elegant", accent: A.ink, scenario: "consulting", blurb: "Polished proposal-style estimate." },
  { slug: "quote-modern", name: "Quote — Modern", group: "Estimates & quotes", docType: "quote", style: "modern", accent: A.blue, scenario: "design", blurb: "Formal price quote." },
  { slug: "quote-minimal", name: "Quote — Minimal", group: "Estimates & quotes", docType: "quote", style: "minimal", accent: A.slate, scenario: "freelance", blurb: "Fast, clean quote." },

  // Receipts
  { slug: "receipt-modern", name: "Receipt — Modern", group: "Receipts", docType: "receipt", style: "modern", accent: A.green, scenario: "completedService", blurb: "Record a cleaning service paid by bank transfer.", exampleId: "receipt_modern", cta: "Use this receipt", updated: "2026-12-26" },
  { slug: "receipt-compact", name: "Retail receipt — Compact", group: "Receipts", docType: "receipt", style: "compact", accent: A.red, scenario: "retail", blurb: "Simple cash/card receipt.", updated: "2026-12-26" },
  { slug: "rent-receipt", name: "Rent receipt — Ruled", group: "Receipts", docType: "receipt", style: "ruled", accent: A.teal, scenario: "rent", blurb: "Monthly rent payment receipt." },
];

export function getTemplate(slug) { return TEMPLATES.find((t) => t.slug === slug) || null; }

// Keep detail-page copy out of the template objects passed to the gallery and editor.
export const TEMPLATE_GUIDES = {
  "receipt-modern": {
    title: "Free Printable Service Receipt Template (PDF)",
    h1: "Printable service receipt template",
    description: "Give your client a PDF receipt for a service visit. Edit the hours, rate and payment details, then print a copy or save it for your records.",
    heading: "How to print a receipt for a service visit",
    sections: [
      ["Describe the visit", "In the Modern layout, the service period and scope sit above the charges. The sample shows a December 10 cleaning visit and a bank transfer on December 11. Replace both dates and describe the work."],
      ["Check the hours and rate", "The sample shows three hours of cleaning at $60 per hour. The green total highlights the $180 charge. For a flat fee, enter 1 as the quantity and the agreed price as the rate."],
      ["Print the receipt", "Update the payment method. In “Paid”, enter the amount you received. Check the balance, then choose Print for a paper copy or Download PDF to save the receipt."],
    ],
    faq: [
      ["Can I include several service visits on one receipt?", "Yes. If a single payment covers several visits, set the service period from the first visit to the last. Add a row for each visit with its date, hours and rate."],
      ["How do I print a second copy for my records?", "Open the downloaded PDF and print another copy. Both copies will have the same receipt number, service dates and payment details."],
    ],
  },
  "receipt-compact": {
    title: "Itemized Retail Receipt Template with Sales Tax",
    h1: "Itemized retail receipt template with sales tax",
    description: "List products, quantities and unit prices on a compact retail receipt. Select taxable items, check the sales tax and download an itemized PDF.",
    heading: "How to itemize a retail sale",
    sections: [
      ["One row per product", "Compact rows leave room for product codes below each name. The sample order includes six sets of mugs at $28 each and ten linen totes at $18 each."],
      ["Separate order charges", "Gift wrapping costs $12 for the whole order. Giving it a separate row with a quantity of 1 brings the subtotal to $360 and keeps the unit prices intact."],
      ["Check the card payment", "The sample applies 8.25% sales tax to all three rows. That adds $29.70 for a total of $389.70. After editing, check the “Paid” field against the amount you actually collected."],
    ],
    faq: [
      ["How do I apply sales tax to only some items?", "Enter your rate under Tax & adjustments. Check Tax on the rows that carry sales tax and clear it on the others. Compare the calculated tax with the sale record."],
      ["How do I list a set of products sold together?", "Use the unit you sold. For a set of four mugs priced at $28, enter the number of sets in Qty and $28 in Rate. Six sets come to $168 before tax."],
    ],
  },
  "handyman-ruled": {
    title: "Ruled Handyman Invoice for Labor & Materials",
    h1: "Ruled invoice layout for handyman jobs",
    description: "Print a handyman invoice with a job address, separate labor and materials sections, and ruled rows that make each charge easy to check.",
    heading: "How to lay out a repair bill",
    sections: [
      ["Identify the job site", "Enter the property where you made the repairs in the job site field. Use Bill to for the customer who will pay, even if they live elsewhere."],
      ["Line up the hours", "Horizontal rules help the customer follow each repair across to its charge. The sample has three hours at $75 per hour, for $225 in labor."],
      ["Break out the hardware", "The sample lists $85 in materials separately. Only that row carries the example tax of 7.5%, adding $6.38 for a total of $316.38. Adjust the rate and Tax boxes for your job."],
    ],
    faq: [
      ["How do I show several repairs from one visit?", "Add a row under Labor for each repair. For example, split three hours into one hour for a door latch and two for shelf installation. At $75 per hour the labor subtotal stays at $225."],
      ["How can I keep long repair descriptions easy to read in print?", "Put a short task name on the first line and the location or part number in the detail field below it. The horizontal rule keeps those details with the right charge."],
    ],
  },
};

// The older static cards show a different transaction or client.
export function templateImage(t) {
  if (!t.exampleId) return `/og/templates/${t.slug}.png`;
  return `/og?title=${encodeURIComponent(t.name)}&eyebrow=${encodeURIComponent(t.group)}`;
}

// Industry categories become their own SEO hub pages at /templates/c/<slug>.
export const catSlug = (group) =>
  group.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const TEMPLATE_CATEGORIES = TEMPLATE_GROUPS.filter((g) => g !== "All").map((g) => ({ group: g, slug: catSlug(g) }));
export const getCategoryBySlug = (slug) => TEMPLATE_CATEGORIES.find((c) => c.slug === slug) || null;
export const templatesInGroup = (group) => TEMPLATES.filter((t) => t.group === group);
