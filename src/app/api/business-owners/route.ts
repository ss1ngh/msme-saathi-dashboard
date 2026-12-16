import { dataErrorResponse, jsonNoStore, validationErrorResponse } from "@/lib/api/http";
import { parseBusinessOwnerParams } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = parseBusinessOwnerParams(url.searchParams);
  if (!parsed.success) return validationErrorResponse(parsed.errors);

  try {
    const repository = await getRepository();
    const data = await repository.searchBusinessOwners(parsed.data);
    return jsonNoStore(data);
  } catch (error) {
    return dataErrorResponse(error);
  }
}
