import type { Metadata } from "next";
import { OverviewView } from "@/features/dashboard/overview-view";
import { ErrorState } from "@/components/ui/error-state";
import { LinkButton } from "@/components/ui/action";
import { PageHeader } from "@/components/ui/page-header";
import { parseOverviewParams, toSearchParams } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";
import { publicDataErrorMessage } from "@/lib/db/errors";
import type { OverviewData, OverviewFilters } from "@/types/dashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Programme Overview",
};

const DEFAULT_FILTERS: OverviewFilters = { range: "all", partnerId: null };

export default async function OverviewPage({ searchParams }: PageProps<"/">) {
  const params = toSearchParams(await searchParams);
  const parsed = parseOverviewParams(params);
  const filters = parsed.success ? parsed.data : DEFAULT_FILTERS;

  let data: OverviewData | null = null;
  let initialCardData: OverviewData | null = null;
  let loadError: string | null = null;
  try {
    const repository = await getRepository();
    data = await repository.getOverview(filters);
    try {
      // Cards have their own range controls, so seed the default 1-year view.
      initialCardData = await repository.getOverview({
        range: "1y",
        partnerId: filters.partnerId,
      });
    } catch {
      initialCardData = null;
    }
  } catch (error) {
    loadError = publicDataErrorMessage(error);
  }

  if (loadError || !data) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="Programme Overview"
          description="Monitor MSME onboarding, engagement, outcomes and programme performance."
        />
        <ErrorState
          title="Programme data unavailable"
          description={loadError ?? "The data source did not return a response."}
          action={<LinkButton href="/">Reload page</LinkButton>}
        />
      </div>
    );
  }

  return (
    <OverviewView
      initialData={data}
      initialFilters={filters}
      initialCardData={initialCardData}
    />
  );
}
