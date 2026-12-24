import { dataErrorResponse, jsonNoStore, validationErrorResponse } from "@/lib/api/http";
import { idParamSchema } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsedId = idParamSchema.safeParse(id);
  if (!parsedId.success) {
    return validationErrorResponse({ id: parsedId.error.issues.map((issue) => issue.message) });
  }
  try {
    const repository = await getRepository();
    const detail = await repository.getConversationDetail(parsedId.data, { markOpened: false });
    if (!detail) {
      return jsonNoStore({ error: { code: "NOT_FOUND", message: "Conversation not found." } }, 404);
    }
    return jsonNoStore(detail);
  } catch (error) {
    return dataErrorResponse(error);
  }
}
