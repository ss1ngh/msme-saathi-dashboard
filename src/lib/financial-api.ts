import { ApiError } from "@/lib/api/client";
import { DataSourceError } from "@/lib/db/errors";
import type {
  AdvisoryResponse,
  RiskDetailResponse,
  RisksResponse,
} from "@/types/financial";

function apiConfig(): { baseUrl: string; apiKey: string } {
  const baseUrl = process.env.API_BASE_URL?.trim().replace(/\/+$/, "");
  const apiKey = process.env.DASHBOARD_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    throw new DataSourceError(
      "CONFIG",
      "Financial Advisory needs API_BASE_URL and DASHBOARD_API_KEY configured on the server.",
    );
  }
  return { baseUrl, apiKey };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const { baseUrl, apiKey } = apiConfig();
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "x-api-key": apiKey,
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new DataSourceError(
      "UNAVAILABLE",
      "The MSME Saathi API could not be reached. Try again in a moment.",
    );
  }
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof (payload as { message?: unknown }).message === "string"
        ? (payload as { message: string }).message
        : response.status === 401
          ? "The mobile API rejected the dashboard credentials. Check DASHBOARD_API_KEY on both servers."
          : "Financial Advisory data could not be loaded.";
    throw new ApiError(message, response.status);
  }
  return payload as T;
}

export function getFinancialRisks(params: {
  q?: string;
  band?: string;
  sector?: string;
  page?: number;
  pageSize?: number;
}): Promise<RisksResponse> {
  const search = new URLSearchParams();
  if (params.q?.trim()) search.set("q", params.q.trim());
  if (params.band) search.set("band", params.band);
  if (params.sector) search.set("sector", params.sector);
  search.set("page", String(params.page ?? 1));
  search.set("page_size", String(params.pageSize ?? 20));
  return request<RisksResponse>(`/v1/financial/risks?${search.toString()}`);
}

export function getFinancialRiskDetail(
  sessionId: string,
  open = false,
): Promise<RiskDetailResponse> {
  const suffix = open ? "?open=1" : "";
  return request<RiskDetailResponse>(
    `/v1/financial/risks/${encodeURIComponent(sessionId)}${suffix}`,
  );
}

export function getFinancialAdvisory(): Promise<AdvisoryResponse> {
  return request<AdvisoryResponse>("/v1/financial/advisory");
}

export function reviewFinancialPeriod(
  periodId: string,
  payload: Record<string, unknown>,
): Promise<{ ok: boolean; session_id: string }> {
  return request(`/v1/financial/periods/${encodeURIComponent(periodId)}/review`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
