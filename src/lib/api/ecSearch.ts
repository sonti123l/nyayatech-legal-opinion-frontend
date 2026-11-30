// Client for the backend's AP e-Encumbrance (IGRS) search.

export const API_URL = (import.meta.env.VITE_APP_BASE_URL as string | undefined) ?? "http://localhost:3001";

export type EcSearchStep =
  | "opening"
  | "document_form"
  | "schedules"
  | "applicant_form"
  | "records"
  | "done"
  | "otp_sending"
  | "otp_sent"
  | "otp_verifying"
  | "statement"
  | "pdf"
  | "ec_done"
  | "retrying";

export type EcSearchProgress = {
  step: EcSearchStep;
  message: string;
  attempt: number;
  /** JPEG data URL of the EC portal at this step. */
  screenshot?: string;
};

export type EcSearchRequest = {
  name: string;
  document_type: "DocNo" | "None";
  document_number: string;
  document_year: string;
  sro_no: string;
  mobile_number?: string;
  schedule_no?: string;
  period_from?: string;
  period_to?: string;
};

export type EcDocument = { document_id: string; linked_documents: string[] };

export type EcOtpInfo = {
  mobile_masked: string;
  otp_sent_at: string;
  otp_valid_seconds: number;
  resend_after_seconds: number;
};

export type EcSession = EcOtpInfo & { session_id: string };

export type EcSearchResult = {
  request_number: string;
  sro_code: string;
  sro_name: string;
  selected_schedule: string;
  schedules: Array<Record<string, unknown> & { scheduleno: string }>;
  property: Record<string, unknown>;
  total_records: number;
  documents: EcDocument[];
  /** Present when a mobile number was given and the OTP was sent. */
  ec_session?: EcSession;
};

export type EcCertificate = {
  request_number: string;
  pdf_id: string;
  pdf_url: string;
  file_name: string;
  size_bytes: number;
  /** The PDF itself, so viewing/downloading doesn't depend on the backend keeping it. */
  pdf_base64?: string;
};

type ApiEnvelope = { message: string; status: number; data?: unknown };

export class EcSearchApiError extends Error {
  constructor(message: string, public status: number, public details?: unknown) {
    super(message);
  }
}

/** POSTs `body` to an SSE endpoint, reports progress events, resolves with the final result. */
async function streamTask<T>(
  path: string,
  body: unknown,
  onProgress: (progress: EcSearchProgress) => void,
  signal?: AbortSignal
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new EcSearchApiError(`Cannot reach the backend at ${API_URL}. Is it running?`, 0);
  }

  if (!response.ok || !response.body) {
    const envelope = (await response.json().catch(() => null)) as ApiEnvelope | null;
    throw new EcSearchApiError(envelope?.message ?? `Request failed (${response.status})`, response.status);
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let result: ApiEnvelope | null = null;

  for (; ;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;

    // SSE messages are separated by a blank line.
    let boundary: number;
    while ((boundary = buffer.indexOf("\n\n")) !== -1) {
      const raw = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);

      let event = "message";
      const dataLines: string[] = [];
      for (const line of raw.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
      }
      if (dataLines.length === 0) continue;

      const payload = JSON.parse(dataLines.join("\n"));
      if (event === "progress") onProgress(payload as EcSearchProgress);
      else if (event === "result") result = payload as ApiEnvelope;
    }
  }

  if (!result) throw new EcSearchApiError("The request ended without a result.", 0);
  if (result.status !== 200) throw new EcSearchApiError(result.message, result.status, result.data);
  return result.data as T;
}

async function postJson<T>(path: string, method: "POST" | "DELETE" = "POST"): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { method });
  } catch {
    throw new EcSearchApiError(`Cannot reach the backend at ${API_URL}. Is it running?`, 0);
  }
  const envelope = (await response.json().catch(() => null)) as ApiEnvelope | null;
  if (!response.ok || !envelope || envelope.status !== 200) {
    throw new EcSearchApiError(envelope?.message ?? `Request failed (${response.status})`, response.status, envelope?.data);
  }
  return envelope.data as T;
}

/** Phase 1: search the EC portal; with a mobile number it ends with an OTP sent. */
export function streamEcSearch(
  request: EcSearchRequest,
  onProgress: (progress: EcSearchProgress) => void,
  signal?: AbortSignal
) {
  return streamTask<EcSearchResult>("/igrs/scrap/stream", request, onProgress, signal);
}

/** Phase 2: submit the OTP; resolves with the generated EC PDF. */
export function streamEcOtp(
  sessionId: string,
  otp: string,
  onProgress: (progress: EcSearchProgress) => void,
  signal?: AbortSignal
) {
  return streamTask<EcCertificate>(`/igrs/ec/${encodeURIComponent(sessionId)}/otp/stream`, { otp }, onProgress, signal);
}

export function resendEcOtp(sessionId: string) {
  return postJson<EcOtpInfo>(`/igrs/ec/${encodeURIComponent(sessionId)}/resend-otp`);
}

export function cancelEcSession(sessionId: string) {
  return postJson<unknown>(`/igrs/ec/${encodeURIComponent(sessionId)}`, "DELETE").catch(() => undefined);
}

export function ecPdfUrl(certificate: EcCertificate, download = false) {
  return `${API_URL}${certificate.pdf_url}${download ? "?download=1" : ""}`;
}
