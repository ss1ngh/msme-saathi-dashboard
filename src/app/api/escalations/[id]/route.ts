import { dataErrorResponse, jsonNoStore, validationErrorResponse } from "@/lib/api/http";
import { idParamSchema } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";

export const dynamic = "force-dynamic";

async function loadCaseId(context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsed = idParamSchema.safeParse(id);
  return parsed;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const parsedId = await loadCaseId(context);
  if (!parsedId.success) {
    return validationErrorResponse({ id: parsedId.error.issues.map((issue) => issue.message) });
  }
  let action = "";
  try {
    const body = (await request.json()) as { action?: unknown };
    action = typeof body.action === "string" ? body.action : "";
  } catch {
    action = "";
  }
  if (action !== "resolve") {
    return validationErrorResponse({ action: ["Use action=resolve"] });
  }
  try {
    const repository = await getRepository();
    if (!repository.resolveEscalation) {
      return jsonNoStore(
        { error: { code: "NOT_SUPPORTED", message: "Escalation actions are only available in API mode." } },
        400,
      );
    }
    const ok = await repository.resolveEscalation(parsedId.data);
    if (!ok) {
      return jsonNoStore(
        { error: { code: "NOT_FOUND", message: "Escalation not found." } },
        404,
      );
    }
    return jsonNoStore({ ok: true });
  } catch (error) {
    return dataErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const parsedId = await loadCaseId(context);
  if (!parsedId.success) {
    return validationErrorResponse({ id: parsedId.error.issues.map((issue) => issue.message) });
  }
  try {
    const repository = await getRepository();
    if (!repository.deleteEscalation) {
      return jsonNoStore(
        { error: { code: "NOT_SUPPORTED", message: "Escalation actions are only available in API mode." } },
        400,
      );
    }
    const ok = await repository.deleteEscalation(parsedId.data);
    if (!ok) {
      return jsonNoStore(
        { error: { code: "NOT_FOUND", message: "Escalation not found." } },
        404,
      );
    }
    return jsonNoStore({ ok: true });
  } catch (error) {
    return dataErrorResponse(error);
  }
}
