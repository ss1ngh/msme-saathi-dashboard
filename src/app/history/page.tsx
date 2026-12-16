import type { Metadata } from "next";
import Link from "next/link";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { HistoryExplorer } from "@/features/history/history-explorer";
import { HISTORY_PAGE_SIZE } from "@/features/history/history-utils";
import { idParamSchema, parseBusinessOwnerParams } from "@/lib/api/schemas";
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
  const resolved = await searchParams;
  const params = new URLSearchParams();
  Object.entries(resolved).forEach(([key, value]) => {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string") params.set(key, first);
  });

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
    <div className="space-y-6">
      <PageHeader
        title="Interaction History"
        description="Search and review historical conversations between MSME owners and MSME Saathi."
      />
      {loadError || !data ? (
        <ErrorState
          title="Interaction history unavailable"
          description={`${loadError ?? "The data source did not return a response."} No demo data has been substituted.`}
          action={
            <Link
              href="/history"
              className="inline-flex h-9 items-center rounded-lg bg-navy px-3.5 text-[12.5px] font-medium text-white transition-colors outline-none hover:bg-navy-700 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
            >
              Reload page
            </Link>
          }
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
