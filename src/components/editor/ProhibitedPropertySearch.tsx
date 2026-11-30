import {
  PpApiError,
  getPpDistricts,
  getPpMandals,
  getPpVillages,
  searchProhibitedProperty,
} from "@/lib/api/prohibitedProperty";
import type { PpOption, PpPropertyType, PpSearchResult } from "@/lib/api/prohibitedProperty";
import React, { useEffect, useMemo, useState } from "react";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 " +
  "placeholder:text-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none " +
  "focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";

type Errors = Partial<Record<"district" | "mandal" | "village" | "number", string>>;

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

/** Loads one level of the District → Mandal → Village cascade. */
function useOptions(load: (() => Promise<PpOption[]>) | null, deps: unknown[]) {
  const [options, setOptions] = useState<PpOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOptions([]);
    setError(null);
    if (!load) return;

    let cancelled = false;
    setLoading(true);
    load()
      .then((o) => !cancelled && setOptions(o))
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : "Failed to load"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { options, loading, error };
}

function formatExtent(extent: number | null) {
  if (extent == null) return "—";
  return extent.toLocaleString("en-IN", { maximumFractionDigits: 3 });
}

export default function ProhibitedPropertySearch() {
  const [type, setType] = useState<PpPropertyType>("rural");
  const [district, setDistrict] = useState("");
  const [mandal, setMandal] = useState("");
  const [village, setVillage] = useState("");
  const [number, setNumber] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<PpSearchResult | null>(null);

  const districts = useOptions(getPpDistricts, []);
  const mandals = useOptions(district ? () => getPpMandals(district) : null, [district]);
  const villages = useOptions(
    district && mandal ? () => getPpVillages(district, mandal) : null,
    [district, mandal]
  );

  const names = useMemo(
    () => ({
      district: districts.options.find((o) => o.code === district)?.name,
      mandal: mandals.options.find((o) => o.code === mandal)?.name,
      village: villages.options.find((o) => o.code === village)?.name,
    }),
    [districts.options, mandals.options, villages.options, district, mandal, village]
  );

  const numberLabel = type === "rural" ? "Survey No" : "Door No";

  const validate = (): Errors => {
    const e: Errors = {};
    if (!district) e.district = "Select a district";
    if (!mandal) e.mandal = "Select a mandal";
    if (!village) e.village = "Select a village";
    if (!number.trim()) e.number = `Enter a ${numberLabel.toLowerCase()}, or * for all`;
    return e;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    setApiError(null);
    setResult(null);
    try {
      const data = await searchProhibitedProperty(
        type === "rural"
          ? { type, village_code: village, survey_no: number.trim() }
          : { type, village_code: village, door_no: number.trim() }
      );
      setResult(data);
    } catch (err) {
      setApiError(err instanceof PpApiError || err instanceof Error ? err.message : "Search failed.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setApiError(null);
  };

  return (
    <div className="w-full max-w-6xl">

      <div className="grid items-start gap-6 lg:grid-cols-[24rem_minmax(0,1fr)]">
        {/* ------------------------------- Form ------------------------------- */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <fieldset>
              <legend className="mb-1.5 block text-sm font-medium text-slate-700">Property type</legend>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                {(
                  [
                    ["rural", "Rural (Agricultural)"],
                    ["urban", "Urban (Non-Agri)"],
                  ] as const
                ).map(([value, label]) => (
                  <label
                    key={value}
                    className={[
                      "cursor-pointer rounded-lg px-3 py-2 text-center text-sm font-medium transition",
                      "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-400",
                      type === value
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900",
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      name="ppType"
                      value={value}
                      checked={type === value}
                      onChange={() => {
                        setType(value);
                        setNumber("");
                        reset();
                      }}
                      className="sr-only"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <Field label="District" htmlFor="ppDistrict" error={errors.district ?? districts.error ?? undefined}>
              <select
                id="ppDistrict"
                value={district}
                disabled={districts.loading}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setMandal("");
                  setVillage("");
                  reset();
                }}
                className={inputClass}
              >
                <option value="">{districts.loading ? "Loading districts…" : "Select district"}</option>
                {districts.options.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Mandal" htmlFor="ppMandal" error={errors.mandal ?? mandals.error ?? undefined}>
              <select
                id="ppMandal"
                value={mandal}
                disabled={!district || mandals.loading}
                onChange={(e) => {
                  setMandal(e.target.value);
                  setVillage("");
                  reset();
                }}
                className={inputClass}
              >
                <option value="">
                  {mandals.loading ? "Loading mandals…" : district ? "Select mandal" : "Select a district first"}
                </option>
                {mandals.options.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Village" htmlFor="ppVillage" error={errors.village ?? villages.error ?? undefined}>
              <select
                id="ppVillage"
                value={village}
                disabled={!mandal || villages.loading}
                onChange={(e) => {
                  setVillage(e.target.value);
                  reset();
                }}
                className={inputClass}
              >
                <option value="">
                  {villages.loading ? "Loading villages…" : mandal ? "Select village" : "Select a mandal first"}
                </option>
                {villages.options.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.name} ({o.code})
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label={numberLabel}
              htmlFor="ppNumber"
              error={errors.number}
              hint={
                type === "rural"
                  ? "e.g. 10 or 10/2. Enter * to list every prohibited survey number in the village."
                  : "e.g. 0-8-40. Enter * to list every prohibited door number in the village."
              }
            >
              <input
                id="ppNumber"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder={type === "rural" ? "Survey number" : "Door number"}
                className={inputClass}
                autoComplete="off"
              />
            </Field>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {loading ? "Checking IGRS…" : "Check prohibited list"}
            </button>
          </form>
        </div>

        {/* ------------------------------ Result ------------------------------ */}
        <div className="min-w-0">
          {apiError && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              <p className="font-semibold">Search failed</p>
              <p className="mt-1">{apiError}</p>
            </div>
          )}

          {!apiError && !result && (
            <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
              <p className="text-sm font-medium text-slate-700">No search yet</p>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Choose the district, mandal and village, enter the {numberLabel.toLowerCase()}, and the
                result from IGRS will appear here.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div
                className={[
                  "rounded-2xl border p-5",
                  result.prohibited ? "border-red-200 bg-red-50" : "border-emerald-200 bg-emerald-50",
                ].join(" ")}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span
                      className={[
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                        result.prohibited ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "h-1.5 w-1.5 rounded-full",
                          result.prohibited ? "bg-red-500" : "bg-emerald-500",
                        ].join(" ")}
                      />
                      {result.prohibited ? "Listed as prohibited" : "Not on the prohibited list"}
                    </span>
                    <p className="mt-2 text-sm text-slate-700">
                      {result.query === "*" ? (
                        <>
                          <strong>{result.total}</strong> prohibited{" "}
                          {result.type === "rural" ? "survey" : "door"} entr{result.total === 1 ? "y" : "ies"} in{" "}
                          <strong>{names.village}</strong>.
                        </>
                      ) : result.prohibited ? (
                        <>
                          {result.type === "rural" ? "Survey No" : "Door No"} <strong>{result.query}</strong>{" "}
                          has {result.total} matching entr{result.total === 1 ? "y" : "ies"}.
                        </>
                      ) : (
                        <>
                          No entry found for {result.type === "rural" ? "Survey No" : "Door No"}{" "}
                          <strong>{result.query}</strong>.
                        </>
                      )}
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p>
                      {names.district} · {names.mandal} · {names.village}
                    </p>
                    <p className="mt-0.5">Checked {new Date(result.checked_at).toLocaleString("en-IN")}</p>
                    <a
                      href={result.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-0.5 inline-block text-indigo-600 hover:underline"
                    >
                      Source: IGRS AP
                    </a>
                  </div>
                </div>
              </div>

              {result.records.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[72rem] text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                        <tr>
                          <th className="px-4 py-3">#</th>
                          <th className="px-4 py-3">{result.type === "rural" ? "Survey No" : "Door No"}</th>
                          <th className="px-4 py-3 text-right">Extent</th>
                          <th className="min-w-48 px-4 py-3">Notification No</th>
                          <th className="px-4 py-3">Date</th>
                          <th className="min-w-72 px-4 py-3">Other Reference</th>
                          <th className="min-w-56 px-4 py-3">Holder Name</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.records.map((r, i) => (
                          <tr key={i} className="align-top transition-colors hover:bg-slate-50/70">
                            <td className="px-4 py-3 text-slate-400 tabular-nums">{i + 1}</td>
                            <td className="px-4 py-3 font-medium whitespace-nowrap text-slate-900">
                              {r.property_no || "—"}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap text-slate-700 tabular-nums">
                              {formatExtent(r.extent)}
                              {r.extent != null && <span className="ml-1 text-xs text-slate-400">{r.unit}</span>}
                            </td>
                            <td className="px-4 py-3 break-words text-slate-700">{r.notification_no ?? "—"}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-slate-700 tabular-nums">
                              {r.notification_date ?? "—"}
                            </td>
                            <td className="px-4 py-3 text-slate-700">{r.other_reference ?? "—"}</td>
                            <td className="px-4 py-3 text-slate-700">{r.holder_name ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
