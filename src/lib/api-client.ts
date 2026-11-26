import type { ApiErrorResponse, ApiSuccessResponse } from "@/types";

const BASE = "/api";

export class ClientApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly errors?: Array<{ field?: string; message: string }>;

  constructor(status: number, payload: Partial<ApiErrorResponse>) {
    super(payload.message || `API request failed (${status})`);
    this.status = status;
    this.code = payload.code || "API_ERROR";
    this.errors = payload.errors;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiSuccessResponse<T>> {
  const url = `${BASE}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const body = (await res.json().catch(() => ({}))) as
    | ApiSuccessResponse<T>
    | Partial<ApiErrorResponse>;

  if (!res.ok || !("success" in body) || body.success === false) {
    throw new ClientApiError(res.status, body as Partial<ApiErrorResponse>);
  }
  return body as ApiSuccessResponse<T>;
}
