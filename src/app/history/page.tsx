import type { Metadata } from "next";
import { ErrorState } from "@/components/ui/error-state";
import { LinkButton } from "@/components/ui/action";
import { PageHeader } from "@/components/ui/page-header";
import { HistoryExplorer } from "@/features/history/history-explorer";
import { HISTORY_PAGE_SIZE } from "@/features/history/history-utils";
import {
  idParamSchema,
  parseBusinessOwnerParams,
  toSearchParams,
} from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";
import { publicDataErrorMessage } from "@/lib/db/errors";
import type { BusinessOwnerSearchResult } from "@/types/business-owner";
import type { BusinessOwnerQuery } from "@/types/dashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Interaction History",
};

const DEFAULT_QUERY: BusinessOwnerQuery = {
  page: 1,
  pageSize: HISTORY_PAGE_SIZE,
  sortBy: "lastInteractionAt",
  sortDir: "desc",
};

export default async function HistoryPage({ searchParams }: PageProps<"/history">) {
  const params = toSearchParams(await searchParams);
  const parsed = parseBusinessOwnerParams(params);
  const requestedQuery = parsed.success ? parsed.data : DEFAULT_QUERY;
  const ownerParam = idParamSchema.safeParse(params.get("owner") ?? "");
  const initialOwnerId = ownerParam.success ? ownerParam.data : null;

  let data: BusinessOwnerSearchResult | null = null;
  let loadError: string | null = null;
  try {
    const repository = await getRepository();
    data = await repository.searchBusinessOwners(requestedQuery);
  } catch (error) {
    loadError = publicDataErrorMessage(error);
  }

  const initialQuery: BusinessOwnerQuery = data
    ? { ...requestedQuery, page: data.page }
    : requestedQuery;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Interaction History"
        description="Search and review historical conversations between MSME owners and MSME Saathi."
      />
      {loadError || !data ? (
        <ErrorState
          title="Interaction history unavailable"
          description={loadError ?? "The data source did not return a response."}
          action={<LinkButton href="/history">Reload page</LinkButton>}
        />
      ) : (
        <HistoryExplorer
          initialData={data}
          initialQuery={initialQuery}
          initialOwnerId={initialOwnerId}
        />
      )}
    </div>
  );
}
