import type { EcSearchProgress, EcSearchStep } from "@/lib/api/ecSearch";

const STEPS: { key: EcSearchStep[]; label: string; waitingLabel?: string }[] = [
  { key: ["opening"], label: "Open the EC portal" },
  { key: ["document_form"], label: "Search the document" },
  { key: ["schedules"], label: "Select the property schedule" },
  { key: ["applicant_form"], label: "Submit applicant name and captcha" },
  { key: ["records", "done"], label: "Fetch the records" },
  { key: ["otp_sending"], label: "Send OTP to your mobile" },
  { key: ["otp_sent", "otp_verifying"], label: "Verify the OTP", waitingLabel: "Waiting for you to enter the OTP" },
  { key: ["statement", "pdf", "ec_done"], label: "Download the printed EC" },
];

export type EcPanelPhase = "running" | "awaiting_otp" | "done" | "error";

function stepIndex(step: EcSearchStep | undefined): number {
  if (!step || step === "retrying") return 0;
  return STEPS.findIndex((s) => s.key.includes(step));
}

export default function EcSearchProgressPanel({
  events,
  phase,
  errorMessage,
}: {
  events: EcSearchProgress[];
  phase: EcPanelPhase;
  errorMessage?: string;
}) {
  const latest = events[events.length - 1];
  const finished = phase === "done" && (latest?.step === "ec_done" || latest?.step === "done");
  const current = finished ? STEPS.length : stepIndex(latest?.step);
  const screenshot = [...events].reverse().find((e) => e.screenshot)?.screenshot;
  const retrying = latest?.step === "retrying" || (latest?.attempt ?? 1) > 1;

  const badge =
    phase === "running"
      ? { text: "Live", cls: "bg-red-50 text-red-700", dot: true }
      : phase === "awaiting_otp"
        ? { text: "Waiting for OTP", cls: "bg-amber-50 text-amber-800", dot: true }
        : phase === "done"
          ? { text: "Completed", cls: "bg-emerald-50 text-emerald-700", dot: false }
          : { text: "Failed", cls: "bg-red-50 text-red-700", dot: false };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">EC portal: live progress</h2>
        <span className={"inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium " + badge.cls}>
          {badge.dot && (
            <span className={"h-2 w-2 animate-pulse rounded-full " + (phase === "running" ? "bg-red-500" : "bg-amber-500")} />
          )}
          {badge.text}
        </span>
      </div>

      <ol className="mb-4 space-y-2">
        {STEPS.map((s, i) => {
          const state =
            i < current
              ? "done"
              : i === current
                ? phase === "error"
                  ? "error"
                  : phase === "awaiting_otp"
                    ? "waiting"
                    : phase === "running"
                      ? "active"
                      : "pending"
                : "pending";
          return (
            <li key={s.label} className="flex items-center gap-3 text-sm">
              <span
                className={
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold " +
                  (state === "done"
                    ? "bg-emerald-500 text-white"
                    : state === "active"
                      ? "border-2 border-indigo-500 text-indigo-600"
                      : state === "waiting"
                        ? "border-2 border-amber-500 text-amber-600"
                        : state === "error"
                          ? "bg-red-500 text-white"
                          : "border border-slate-300 text-slate-400")
                }
              >
                {state === "done" ? (
                  "✓"
                ) : state === "error" ? (
                  "!"
                ) : state === "active" ? (
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                ) : state === "waiting" ? (
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                ) : (
                  i + 1
                )}
              </span>
              <span className={state === "pending" ? "text-slate-400" : state === "waiting" ? "font-medium text-amber-800" : "text-slate-800"}>
                {state === "waiting" && s.waitingLabel ? s.waitingLabel : s.label}
              </span>
            </li>
          );
        })}
      </ol>

      <p
        className={
          "mb-3 rounded-lg px-3 py-2 text-sm " +
          (phase === "error"
            ? "bg-red-50 text-red-700"
            : phase === "awaiting_otp"
              ? "bg-amber-50 text-amber-800"
              : "bg-slate-50 text-slate-700")
        }
        role="status"
      >
        {phase === "error" ? errorMessage : latest?.message ?? "Starting the browser…"}
        {retrying && phase === "running" && <span className="ml-1 text-amber-700">(attempt {latest?.attempt})</span>}
      </p>

      <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
        {screenshot ? (
          <img src={screenshot} alt="Current view of the EC portal" className="block w-full" />
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center text-sm text-slate-500">
            <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
            Loading the EC portal…
          </div>
        )}
        {phase === "running" && screenshot && (
          <div className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-indigo-100">
            <div className="h-full w-1/3 animate-[ecbar_1.2s_ease-in-out_infinite] bg-indigo-500" />
          </div>
        )}
      </div>
      <style>{`@keyframes ecbar{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
    </div>
  );
}
