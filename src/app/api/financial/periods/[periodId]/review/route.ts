import { ApiError } from "@/lib/api/client";
import { dataErrorResponse, jsonNoStore, validationErrorResponse } from "@/lib/api/http";
import { reviewFinancialPeriod } from "@/lib/financial-api";

export const dynamic = "force-dynamic";

const MONEY_FIELDS = [
  "opening",
  "closing",
  "total_credits",
  "total_debits",
  "own_account_credits",
  "loan_disbursals",
  "reversals_refunds",
  "emi",
] as const;
const COUNT_FIELDS = ["inward_bounces", "presented_debits"] as const;

export async function POST(
  request: Request,
  context: { params: Promise<{ periodId: string }> },
) {
  const { periodId } = await context.params;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(periodId)) {
    return validationErrorResponse({ periodId: ["Invalid period id."] });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    raw = null;
  }
  if (typeof raw !== "object" || raw === null) {
    return validationErrorResponse({ body: ["Expected a JSON object."] });
  }
  const body = raw as Record<string, unknown>;

  const reviewNote = typeof body.review_note === "string" ? body.review_note.trim() : "";
  if (!reviewNote) return validationErrorResponse({ review_note: ["Add a review note."] });
  if (reviewNote.length > 500) {
    return validationErrorResponse({ review_note: ["Review note must be 500 characters or fewer."] });
  }

  const payload: Record<string, unknown> = { review_note: reviewNote };
  if (typeof body.counsellor === "string" && body.counsellor.trim()) {
    payload.counsellor = body.counsellor.trim().slice(0, 80);
  }
  for (const key of MONEY_FIELDS) {
    if (!(key in body)) continue;
    const value = body[key];
    if (value === null || value === "") {
      payload[key] = null;
    } else if (typeof value === "string" && value.length <= 40) {
      payload[key] = value;
    } else {
      return validationErrorResponse({ [key]: ["Enter an exact rupee amount, or leave blank."] });
    }
  }
  for (const key of COUNT_FIELDS) {
    if (!(key in body)) continue;
    const value = body[key];
    if (value === null || value === "") {
      payload[key] = null;
    } else if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      payload[key] = value;
    } else {
      return validationErrorResponse({ [key]: ["Enter a non-negative whole number."] });
    }
  }
  if (typeof body.emi_confirmed === "boolean") payload.emi_confirmed = body.emi_confirmed;

  try {
    const result = await reviewFinancialPeriod(periodId, payload);
    return jsonNoStore(result);
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) {
      return jsonNoStore({ error: { code: "REVIEW_REJECTED", message: error.message } }, error.status);
    }
    return dataErrorResponse(error);
  }
}
