// Client for the backend's AP IGRS "Prohibited Properties" (Sec. 22-A) lookup.
import { API_URL } from "./ecSearch";

export type PpOption = { code: string; name: string };

export type PpPropertyType = "rural" | "urban";

export type PpSearchRequest =
  | { type: "rural"; village_code: string; survey_no: string; sub_survey_no?: string }
  | { type: "urban"; village_code: string; door_no: string };

export type PpRecord = {
  property_no: string;
  extent: number | null;
  unit: "Acres" | "Sq.Yards";
  village_code: string;
  village_name: string;
  notification_no: string | null;
  notification_date: string | null;
  other_reference: string | null;
  holder_name: string | null;
};

export type PpSearchResult = {
  type: PpPropertyType;
  village_code: string;
  query: string;
  prohibited: boolean;
  total: number;
  records: PpRecord[];
  source_url: string;
  checked_at: string;
};

type ApiEnvelope<T> = { message: string; status: number; data?: T };

export class PpApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.name = "PpApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/igrs/pp${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new PpApiError("Could not reach the server. Is the backend running?", 0);
  }

  const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!response.ok || !body) {
    const fieldErrors =
      response.status === 422 && body?.data && typeof body.data === "object"
        ? (body.data as Record<string, string[]>)
        : undefined;
    throw new PpApiError(body?.message ?? `Request failed (HTTP ${response.status}).`, response.status, fieldErrors);
  }
  return body.data as T;
}

export const getPpDistricts = () => request<PpOption[]>("/districts");

export const getPpMandals = (district: string) =>
  request<PpOption[]>(`/mandals?district=${encodeURIComponent(district)}`);

export const getPpVillages = (district: string, mandal: string) =>
  request<PpOption[]>(
    `/villages?district=${encodeURIComponent(district)}&mandal=${encodeURIComponent(mandal)}`
  );

export const searchProhibitedProperty = (body: PpSearchRequest) =>
  request<PpSearchResult>("/search", { method: "POST", body: JSON.stringify(body) });
