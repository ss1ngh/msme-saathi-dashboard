import { dataErrorResponse, jsonNoStore, validationErrorResponse } from "@/lib/api/http";
import { idParamSchema } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsedId = idParamSchema.safeParse(id);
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
  if (action !== "close_chat") {
    return validationErrorResponse({ action: ["Use action=close_chat"] });
  }
  try {
    const repository = await getRepository();
    if (!repository.closeCaseChat) {
      return jsonNoStore(
        { error: { code: "NOT_SUPPORTED", message: "Closing counsellor chats is only available in API mode." } },
        400,
      );
    }
    const ok = await repository.closeCaseChat(parsedId.data);
    if (!ok) {
      return jsonNoStore({ error: { code: "NOT_FOUND", message: "Case not found." } }, 404);
    }
    return jsonNoStore({ ok: true, status: "closed" });
  } catch (error) {
    return dataErrorResponse(error);
  }
}
