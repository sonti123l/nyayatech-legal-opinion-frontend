import { useEffect, useMemo, useRef } from "react";
import { ecPdfUrl } from "@/lib/api/ecSearch";
import type { EcCertificate } from "@/lib/api/ecSearch";

/** Turns the inline base64 PDF into a local blob: URL (falls back to the backend link). */
function usePdfUrl(certificate: EcCertificate): string {
  const blobUrl = useMemo(() => {
    if (!certificate.pdf_base64) return null;
    const bytes = Uint8Array.from(atob(certificate.pdf_base64), (c) => c.charCodeAt(0));
    return URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  }, [certificate.pdf_base64]);

  useEffect(() => () => {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  }, [blobUrl]);

  return blobUrl ?? ecPdfUrl(certificate);          
}
  
export default function EcCertificateViewer({ certificate }: { certificate: EcCertificate }) {
  const viewUrl = usePdfUrl(certificate);
  const isLocal = viewUrl.startsWith("blob:");
  const frameRef = useRef<HTMLIFrameElement>(null);

  // Print the PDF shown in the frame. A blob: URL is same-origin, so the browser's
  // print dialog opens for it directly; otherwise open it in a tab to print from there.
  const handlePrint = () => {
    try {
      const win = frameRef.current?.contentWindow;
      if (!win) throw new Error("PDF frame not ready");
      win.focus();
      win.print();
    } catch {
      window.open(viewUrl, "_blank", "noopener");
    }
  };

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Encumbrance Certificate</h2>
          <p className="text-sm text-slate-500">
            Application {certificate.request_number} · {(certificate.size_bytes / 1024).toFixed(0)} KB PDF
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Print
          </button>
          <a
            href={viewUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Open in new tab
          </a>
          <a
            href={isLocal ? viewUrl : ecPdfUrl(certificate, true)}
            download={certificate.file_name}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Download PDF
          </a>
        </div>
      </div>
      <iframe
        ref={frameRef}
        src={viewUrl}
        title="Encumbrance Certificate PDF"
        className="h-[80vh] w-full rounded-lg border border-slate-200 bg-slate-50"
      />
    </section>
  );
}
