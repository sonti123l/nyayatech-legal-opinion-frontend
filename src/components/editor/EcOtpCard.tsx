import { useEffect, useState } from "react";
import type { EcOtpInfo } from "@/lib/api/ecSearch";

function secondsUntil(iso: string, afterSeconds: number, now: number): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() + afterSeconds * 1000 - now) / 1000));
}

function mmss(total: number): string {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export default function EcOtpCard({
  otpInfo,
  verifying,
  error,
  onSubmit,
  onResend,
  onCancel,
}: {
  otpInfo: EcOtpInfo;
  verifying: boolean;
  error?: string | null;
  onSubmit: (otp: string) => void;
  onResend: () => Promise<void>;
  onCancel: () => void;
}) {
  const [otp, setOtp] = useState("");
  const [resending, setResending] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // A new OTP was sent: clear the old entry.
  useEffect(() => setOtp(""), [otpInfo.otp_sent_at]);

  const resendIn = secondsUntil(otpInfo.otp_sent_at, otpInfo.resend_after_seconds, now);
  const expiresIn = secondsUntil(otpInfo.otp_sent_at, otpInfo.otp_valid_seconds, now);
  const valid = /^\d{4,6}$/.test(otp);

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Enter OTP</h2>
      <p className="mt-1 text-sm text-slate-600">
        The EC portal sent an OTP to <span className="font-medium text-slate-900">{otpInfo.mobile_masked}</span>.
      </p>

      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && !verifying) onSubmit(otp);
        }}
      >
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={6}
          placeholder="6-digit OTP"
          value={otp}
          disabled={verifying}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-center font-mono text-lg tracking-[0.5em] text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:bg-slate-100"
        />

        <p className={"text-xs " + (expiresIn > 0 ? "text-slate-500" : "text-red-600")}>
          {expiresIn > 0 ? `OTP expires in ${mmss(expiresIn)}` : "This OTP has probably expired. Resend a new one."}
        </p>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!valid || verifying}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {verifying ? "Verifying and downloading EC…" : "Verify OTP & Download EC"}
        </button>

        <div className="flex gap-3">
          <button
            type="button"
            disabled={resendIn > 0 || resending || verifying}
            onClick={async () => {
              setResending(true);
              try {
                await onResend();
              } finally {
                setResending(false);
              }
            }}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {resending ? "Resending…" : resendIn > 0 ? `Resend OTP in ${resendIn}s` : "Resend OTP"}
          </button>
          <button
            type="button"
            disabled={verifying}
            onClick={onCancel}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
