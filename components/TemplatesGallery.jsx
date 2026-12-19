"use client";

import { useLayoutEffect, useState, useMemo } from "react";
import { TEMPLATES, TEMPLATE_GROUPS } from "@/lib/templates";
import { TemplateCard } from "./TemplatePreview";

const DOC_TABS = [
  ["All", "All documents"],
  ["invoice", "Invoice templates"],
  ["estimate", "Estimates"],
  ["quote", "Quotes"],
  ["receipt", "Receipts"],
];

const GALLERY_KEY = "bc_template_gallery";

function remember(doc, group, slug) {
  try {
    const state = slug ? { doc, group, slug, y: window.scrollY } : { doc, group };
    sessionStorage.setItem(GALLERY_KEY, JSON.stringify(state));
  } catch {} // Filters still work when the browser disables storage.
}

export default function TemplatesGallery() {
  const [doc, setDoc] = useState("All");
  const [group, setGroup] = useState("All");

  // Both browser Back and the detail page's All templates link can remount the
  // grid. Restore its filters before returning focus to the selected card.
  useLayoutEffect(() => {
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem(GALLERY_KEY)); } catch { return; }
    if (!saved || !DOC_TABS.some(([k]) => k === saved.doc) || !TEMPLATE_GROUPS.includes(saved.group)) return;
    setDoc(saved.doc);
    setGroup(saved.group);
    if (!saved.slug || !Number.isFinite(saved.y)) return;
    const frame = requestAnimationFrame(() => {
      remember(saved.doc, saved.group);
      const card = document.getElementById(`template-${saved.slug}`);
      if (!card) return;
      card.focus({ preventScroll: true });
      window.scrollTo(0, saved.y);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function selectDocument(key) {
    const nextGroup = key === "All" || TEMPLATES.some((t) => t.docType === key && t.group === group)
      ? group : "All";
    setDoc(key);
    setGroup(nextGroup);
    remember(key, nextGroup);
  }

  const rows = useMemo(
    () =>
      TEMPLATES.filter(
        (t) => (doc === "All" || t.docType === doc) && (group === "All" || t.group === group)
      ),
    [doc, group]
  );

  return (
    <>
      <div className="tpl-filters">
        <div className="tpl-tabs doc" role="group" aria-label="Document type">
          {DOC_TABS.map(([k, label]) => (
            <button key={k} className={"tpl-tab" + (doc === k ? " active" : "")} aria-pressed={doc === k} onClick={() => selectDocument(k)}>
              {label}
            </button>
          ))}
        </div>
        <div className="tpl-tabs" role="group" aria-label="Template category">
          {TEMPLATE_GROUPS.map((g) => (
            <button key={g} className={"chip" + (group === g ? " active" : "")} aria-pressed={group === g} onClick={() => { setGroup(g); remember(doc, g); }}>
              {g}
            </button>
          ))}
        </div>
        <div className="tpl-count" role="status">
          {rows.length} template{rows.length === 1 ? "" : "s"} · free to edit · PDF download
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="empty-box">
          <h3>No templates match</h3>
          <div>Try a different document type or industry.</div>
        </div>
      ) : (
        <div className="tpl-lib">
          {rows.map((t) => (
            <TemplateCard key={t.slug} t={t} onNavigate={() => remember(doc, group, t.slug)} />
          ))}
        </div>
      )}
    </>
  );
}
