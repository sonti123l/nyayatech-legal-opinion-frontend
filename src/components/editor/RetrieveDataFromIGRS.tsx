import { SRO_RAW } from "@/@types/constants/sro_list";
import { EcSearchApiError, cancelEcSession, resendEcOtp, streamEcOtp, streamEcSearch } from "@/lib/api/ecSearch";
import type { EcCertificate, EcSession } from "@/lib/api/ecSearch";
import React, { useEffect, useMemo, useRef, useState } from "react";
import EcCertificateViewer from "./EcCertificateViewer";
import EcOtpCard from "./EcOtpCard";

/* ----------------------------- SRO master list ----------------------------- */
// Format: "NAME(code)". Kept as data so the JSX stays small and the list can be
// moved to its own file or fetched from an API later.

type SRO = { value: string; name: string; code: string };

const SRO_LIST: SRO[] = SRO_RAW.map((value) => {
  const m = value.match(/^(.*)\((\d+)\)$/);
  return { value, name: (m?.[1] ?? value).trim(), code: m?.[2] ?? "" };
}).sort((a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code));

/* ------------------------------- Form types -------------------------------- */
type DocumentType = "" | "DocNo" | "None";

export type IGRSQuery = {
  documentType: DocumentType;
  documentNo: string;
  registrationYear: string;
  registeredSRO: string;
  recipientName: string;
  mobileNumber: string;
};

// idle → running (search) → awaiting_otp → verifying → done; error from any step.
type Phase = "idle" | "running" | "awaiting_otp" | "verifying" | "done" | "error";

const MOBILE_RE = /^[6-9]\d{9}$/;

type Errors = Partial<Record<keyof IGRSQuery, string>>;

const CURRENT_YEAR = new Date().getFullYear();

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 " +
  "placeholder:text-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none " +
  "focus:ring-2 focus:ring-indigo-500/30 disabled:bg-slate-100";

/**
 * Searchable SRO picker. A native <select> with ~300 options opens a browser popup
 * that fills the whole window; this keeps the list in a fixed-height scrollable box.
 */
function SroCombobox({
  id,
  value,
  onChange,
  query,
  onQueryChange,
  options,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  query: string;
  onQueryChange: (q: string) => void;
  options: SRO[];
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const selected = SRO_LIST.find((s) => s.value === value);

  // Close when clicking anywhere outside the picker.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Keep the keyboard-highlighted option visible inside the box.
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (s: SRO) => {
    onChange(s.value);
    onQueryChange("");
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      const s = options[active];
      if (s) choose(s);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const listId = `${id}-listbox`;

  return (
    <div ref={rootRef} className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder={selected ? `${selected.name} (${selected.code})` : "Type SRO name or code…"}
        value={open ? query : selected ? `${selected.name} (${selected.code})` : query}
        onFocus={() => {
          setOpen(true);
          setActive(0);
        }}
        onChange={(e) => {
          onQueryChange(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        className={inputClass + " pr-9"}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label="Toggle SRO list"
        onClick={() => setOpen((o) => !o)}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto overscroll-contain rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg"
        >
          {options.length === 0 ? (
            <li className="px-3 py-2 text-slate-500">No SRO matches &ldquo;{query}&rdquo;</li>
          ) : (
            options.map((s, i) => (
              <li
                key={s.value}
                data-index={i}
                role="option"
                aria-selected={s.value === value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(s)}
                onMouseEnter={() => setActive(i)}
                className={
                  "flex cursor-pointer justify-between px-3 py-2 " +
                  (i === active ? "bg-indigo-50 text-indigo-900 " : "text-slate-800 ") +
                  (s.value === value ? "font-medium" : "")
                }
              >
                <span>{s.name}</span>
                <span className="text-slate-400">{s.code}</span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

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

/* -------------------------------- Component -------------------------------- */
export default function RetrieveDataFromIGRS({
  onSearch,
}: {
  onSearch?: (query: IGRSQuery) => Promise<void> | void;
}) {
  const [documentType, setDocumentType] = useState<DocumentType>("");
  const [documentNo, setDocumentNo] = useState("");
  const [registrationYear, setRegistrationYear] = useState("");
  const [registeredSRO, setRegisteredSRO] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [sroFilter, setSroFilter] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "error"; msg: string } | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [session, setSession] = useState<EcSession | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [certificate, setCertificate] = useState<EcCertificate | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sessionRef = useRef<EcSession | null>(null);
  sessionRef.current = session;

  const busy = loading || phase === "verifying";

  // Leaving the page mid-flow: stop streaming and release the parked browser session.
  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (sessionRef.current) void cancelEcSession(sessionRef.current.session_id);
    },
    []
  );

  const releaseSession = () => {
    if (sessionRef.current) void cancelEcSession(sessionRef.current.session_id);
    setSession(null);
    setOtpError(null);
  };

  const filteredSROs = useMemo(() => {
    const q = sroFilter.trim().toLowerCase();
    if (!q) return SRO_LIST;
    return SRO_LIST.filter((s) => s.value.toLowerCase().includes(q));
  }, [sroFilter]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!documentType) e.documentType = "Please select a document type.";
    else if (documentType === "None") e.documentType = "Search without a document number is not supported yet.";
    if (documentType === "DocNo") {
      if (!documentNo.trim()) e.documentNo = "Document number is required.";
      else if (!/^\d+$/.test(documentNo.trim())) e.documentNo = "Use digits only.";
    }
    if (recipientName.trim().length < 3) e.recipientName = "Enter at least 3 characters.";
    const yr = Number(registrationYear);
    if (!registrationYear) e.registrationYear = "Registration year is required.";
    else if (!/^\d{4}$/.test(registrationYear) || yr < 1900 || yr > CURRENT_YEAR)
      e.registrationYear = `Enter a valid year (1900–${CURRENT_YEAR}).`;
    if (!registeredSRO) e.registeredSRO = "Please select an SRO.";
    if (!MOBILE_RE.test(mobileNumber)) e.mobileNumber = "Enter a valid 10-digit mobile number.";
    return e;
  };

  const handleSubmit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    setStatus(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    const query: IGRSQuery = {
      documentType,
      documentNo: documentType === "DocNo" ? documentNo.trim() : "",
      registrationYear,
      registeredSRO,
      recipientName: recipientName.trim(),
      mobileNumber,
    };

    abortRef.current?.abort();
    releaseSession();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setCertificate(null);
    setPhase("running");

    try {
      if (onSearch) {
        await onSearch(query);
        setPhase("done");
        setStatus({ type: "ok", msg: "Request submitted successfully." });
        return;
      }

      const sroCode = SRO_LIST.find((s) => s.value === registeredSRO)?.code ?? "";
      const data = await streamEcSearch(
        {
          name: query.recipientName,
          document_type: "DocNo",
          document_number: query.documentNo,
          document_year: query.registrationYear,
          sro_no: sroCode,
          mobile_number: query.mobileNumber,
        },
        () => {},
        controller.signal
      );

      if (data.ec_session) {
        setSession(data.ec_session);
        setPhase("awaiting_otp");
        setStatus(null);
      } else {
        setPhase("error");
        setStatus({ type: "error", msg: "The EC portal did not send an OTP. Please try again." });
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setPhase("error");
      setStatus({
        type: "error",
        msg: err instanceof Error ? err.message : "Something went wrong. Please try again.",
      });
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  };

  const handleOtpSubmit = async (otp: string) => {
    if (!session) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setOtpError(null);
    setPhase("verifying");

    try {
      const cert = await streamEcOtp(
        session.session_id,
        otp,
        () => {},
        controller.signal
      );
      setCertificate(cert);
      setSession(null);
      setPhase("done");
      setStatus(null);
    } catch (err) {
      if (controller.signal.aborted) return;
      const message = err instanceof Error ? err.message : "Could not verify the OTP.";
      const details = err instanceof EcSearchApiError ? (err.details as { session_alive?: boolean } | undefined) : undefined;
      if (details?.session_alive) {
        // Wrong/expired OTP or a portal hiccup: the portal page is still open, so retry or resend.
        setOtpError(message);
        setPhase("awaiting_otp");
        return;
      }
      setSession(null);
      setPhase("error");
      setStatus({ type: "error", msg: message });
    }
  };

  const handleResend = async () => {
    if (!session) return;
    setOtpError(null);
    try {
      const info = await resendEcOtp(session.session_id);
      setSession({ ...session, ...info });
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : "Could not resend the OTP.");
      if (err instanceof EcSearchApiError && err.status === 410) setSession(null);
    }
  };

  const handleCancelOtp = () => {
    releaseSession();
    setPhase("idle");
    setStatus({ type: "error", msg: "OTP step cancelled. Click Retrieve Data to start again." });
  };

  const handleReset = () => {
    abortRef.current?.abort();
    releaseSession();
    setLoading(false);
    setPhase("idle");
    setCertificate(null);
    setMobileNumber("");
    setDocumentType("");
    setDocumentNo("");
    setRegistrationYear("");
    setRegisteredSRO("");
    setRecipientName("");
    setSroFilter("");
    setErrors({});
    setStatus(null);
  };

  return (
    <div>
      <div className={"w-full " + (certificate ? "max-w-5xl" : "max-w-lg")}>
        <div className="max-w-lg space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">

            <Field
              label="Mobile Number"
              htmlFor="mobileNumber"
              error={errors.mobileNumber}
              hint="The EC portal sends an OTP to this number to release the certificate."
            >
              <input
                id="mobileNumber"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className={inputClass}
              />
            </Field>

            <Field label="Document Type" htmlFor="documentType" error={errors.documentType}>
              <select
                id="documentType"
                value={documentType}
                onChange={(e) => {
                  const v = e.target.value as DocumentType;
                  setDocumentType(v);
                  if (v !== "DocNo") setDocumentNo("");
                }}
                className={inputClass}
              >
                <option value="">Select Document Type</option>
                <option value="DocNo">Document No.</option>
                <option value="None">None</option>
              </select>
            </Field>

            <Field
              label="Document No."
              htmlFor="documentNo"
              error={errors.documentNo}
              hint={documentType === "DocNo" ? undefined : "Select “Document No.” above to enter a number."}
            >
              <input
                id="documentNo"
                type="text"
                inputMode="numeric"
                placeholder="Enter Document No"
                value={documentNo}
                disabled={documentType !== "DocNo"}
                onChange={(e) => setDocumentNo(e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Recipient Name" htmlFor="recipientName" error={errors.recipientName}>
              <input
                id="recipientName"
                type="text"
                placeholder="Enter recipient name"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field
              label="Registration Year"
              htmlFor="registrationYear"
              error={errors.registrationYear}
            >
              <input
                id="registrationYear"
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="e.g. 2021"
                value={registrationYear}
                onChange={(e) => setRegistrationYear(e.target.value.replace(/\D/g, ""))}
                className={inputClass}
              />
            </Field>

            <Field
              label="Registered SRO"
              htmlFor="registeredSRO"
              error={errors.registeredSRO}
              hint={`${filteredSROs.length} of ${SRO_LIST.length} offices shown`}
            >
              <SroCombobox
                id="registeredSRO"
                value={registeredSRO}
                onChange={setRegisteredSRO}
                query={sroFilter}
                onQueryChange={setSroFilter}
                options={filteredSROs}
              />
            </Field>

            {status && (
              <div
                role="status"
                className={
                  "rounded-lg border px-3 py-2 text-sm " +
                  (status.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-700")
                }
              >
                {status.msg}
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={handleReset}
                disabled={busy}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-[2] rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    />
                    Retrieving EC…
                  </span>
                ) : (
                  "Retrieve Data"
                )}
              </button>
            </div>
            {loading && (
              <p className="text-center text-xs text-slate-500" aria-live="polite">
                Fetching from the AP EC portal. This usually takes under a minute.
              </p>
            )}
          </form>
        </div>

        {session && (phase === "awaiting_otp" || phase === "verifying") && (
          <EcOtpCard
            otpInfo={session}
            verifying={phase === "verifying"}
            error={otpError}
            onSubmit={handleOtpSubmit}
            onResend={handleResend}
            onCancel={handleCancelOtp}
          />
        )}
        </div>

        {certificate && (
          <div className="mt-6">
            <EcCertificateViewer certificate={certificate} />
          </div>
        )}
      </div>
    </div>
  );
}