import { dataErrorResponse, jsonNoStore, validationErrorResponse } from "@/lib/api/http";
import { idParamSchema } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsedId = idParamSchema.safeParse(id);
  if (!parsedId.success) {
    return validationErrorResponse({ id: parsedId.error.issues.map((issue) => issue.message) });
  }
  let text = "";
  try {
    const body = (await request.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.trim() : "";
  } catch {
    text = "";
  }
  if (!text) return validationErrorResponse({ text: ["Enter a reply message."] });
  if (text.length > 2000) return validationErrorResponse({ text: ["Reply must be 2000 characters or fewer."] });

  try {
    const repository = await getRepository();
    if (!repository.sendCaseMessage) {
      return jsonNoStore(
        { error: { code: "NOT_SUPPORTED", message: "Counsellor replies are only available in API mode." } },
        400,
      );
    }
    const message = await repository.sendCaseMessage(parsedId.data, text, "Counsellor");
    if (!message) {
      return jsonNoStore(
        { error: { code: "NOT_FOUND", message: "Case not found or already closed." } },
        404,
      );
    }
    return jsonNoStore({ message });
  } catch (error) {
    return dataErrorResponse(error);
  }
}
