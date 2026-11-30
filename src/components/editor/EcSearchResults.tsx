import { useMemo, useState } from "react";
import type { EcSearchResult } from "@/lib/api/ecSearch";

function text(value: unknown): string {
  if (value === null || value === undefined) return "—";
  const s = String(value).trim().replace(/^,+|,+$/g, "").trim();
  return s || "—";
}

function Info({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-900">{text(value)}</dd>
    </div>
  );
}

export default function EcSearchResults({ result }: { result: EcSearchResult }) {
  const [filter, setFilter] = useState("");
  const p = result.property;

  const documents = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return result.documents;
    return result.documents.filter(
      (d) =>
        d.document_id.toLowerCase().includes(q) ||
        d.linked_documents.some((l) => l.toLowerCase().includes(q))
    );
  }, [filter, result.documents]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Application No", result.request_number],
          ["SRO", `${result.sro_name} (${result.sro_code})`],
          ["Schedule", `${result.selected_schedule} of ${result.schedules.length}`],
          ["Records", `${result.total_records} (${result.documents.length} documents)`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Property details</h2>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Info label="Applicant" value={p.name} />
          <Info label="Village" value={p.vill1} />
          <Info label="Colony / Locality" value={p.locname} />
          <Info label="Survey No" value={p.servenum} />
          <Info label="Extent" value={p.extentunits} />
          <Info label="Built-up" value={p.builtunits} />
          <Info label="Period of search" value={`${text(p.docfr)} to ${text(p.docto)}`} />
        </dl>
        <h3 className="mb-2 mt-6 text-sm font-semibold text-slate-800">Boundaries</h3>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Info label="North" value={p.north} />
          <Info label="South" value={p.south} />
          <Info label="East" value={p.east} />
          <Info label="West" value={p.west} />
        </dl>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">
            Documents <span className="font-normal text-slate-500">({documents.length} of {result.documents.length})</span>
          </h2>
          <input
            type="search"
            placeholder="Filter by document ID…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>
        <div className="max-h-[32rem] overflow-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">#</th>
                <th className="px-4 py-2 font-medium">Document ID</th>
                <th className="px-4 py-2 font-medium">Linked documents</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {documents.map((d, i) => (
                <tr key={d.document_id} className="align-top">
                  <td className="px-4 py-2 text-slate-400">{i + 1}</td>
                  <td className="whitespace-nowrap px-4 py-2 font-mono text-slate-900">{d.document_id}</td>
                  <td className="px-4 py-2">
                    {d.linked_documents.length === 0 ? (
                      <span className="text-slate-400">—</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {d.linked_documents.map((l, j) => (
                          <span key={`${l}-${j}`} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                            {l}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
