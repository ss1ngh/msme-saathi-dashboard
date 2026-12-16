import { publicDataErrorMessage, publicDataErrorStatus } from "@/lib/db/errors";

const NO_STORE_HEADERS = { "Cache-Control": "no-store, max-age=0" };

export function jsonNoStore(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

export function validationErrorResponse(errors: Record<string, string[]>): Response {
  return jsonNoStore(
    {
      error: {
        code: "INVALID_QUERY",
        message: "Some query parameters are invalid.",
        fields: errors,
      },
    },
    400,
  );
}

export function dataErrorResponse(error: unknown): Response {
  return jsonNoStore(
    {
      error: {
        code: "DATA_UNAVAILABLE",
        message: publicDataErrorMessage(error),
      },
    },
    publicDataErrorStatus(error),
  );
}
