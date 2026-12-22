export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const AUTO_REFRESH_INTERVAL_MS = (() => {
  const parsed = Number(process.env.NEXT_PUBLIC_REFRESH_INTERVAL_MS);
  return Number.isFinite(parsed) && parsed >= 5_000 ? Math.round(parsed) : 10_000;
})();

export async function fetchJson<T>(input: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(input, {
      ...init,
      cache: "no-store",
      headers: { Accept: "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError("The server could not be reached. Check your connection and try again.", 0);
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
      "error" in payload &&
      typeof (payload as { error?: { message?: unknown } }).error?.message === "string"
        ? (payload as { error: { message: string } }).error.message
        : "The request could not be completed. Try again.";
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Try again.";
}
