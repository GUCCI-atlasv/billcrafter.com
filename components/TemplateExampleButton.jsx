"use client";

export default function TemplateExampleButton({ t }) {
  function load() {
    const { scenario, docType: type, style, accent, exampleId } = t;
    window.dispatchEvent(new CustomEvent("bc:load-example", {
      detail: { scenario, type, style, accent, exampleId },
    }));
  }
  return <button type="button" className="btn btn-solid" onClick={load}>{t.cta}</button>;
}
