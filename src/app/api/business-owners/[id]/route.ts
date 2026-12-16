import { dataErrorResponse, jsonNoStore, validationErrorResponse } from "@/lib/api/http";
import { idParamSchema } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const parsedId = idParamSchema.safeParse(id);
  if (!parsedId.success) {
    return validationErrorResponse({ id: parsedId.error.issues.map((issue) => issue.message) });
  }

  try {
    const repository = await getRepository();
    const result = await repository.getOwnerWithConversations(parsedId.data);
    if (!result) {
      return jsonNoStore(
        { error: { code: "NOT_FOUND", message: "Business owner not found." } },
        404,
      );
    }
    return jsonNoStore({
      dataSource: repository.dataSource,
      generatedAt: new Date().toISOString(),
      ...result,
    });
  } catch (error) {
    return dataErrorResponse(error);
  }
}
