export class DataSourceError extends Error {
  readonly code: "CONFIG" | "UNAVAILABLE";

  constructor(code: "CONFIG" | "UNAVAILABLE", message: string) {
    super(message);
    this.name = "DataSourceError";
    this.code = code;
  }
}

/** Safe, user-facing error text. Never includes connection strings or driver details. */
export function publicDataErrorMessage(error: unknown): string {
  if (error instanceof DataSourceError) return error.message;
  return "The programme data source could not be reached. No demo data has been substituted. Try again in a moment.";
}

export function publicDataErrorStatus(error: unknown): number {
  return error instanceof DataSourceError ? 503 : 500;
}
