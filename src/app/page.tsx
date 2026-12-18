import type { Metadata } from "next";
import Link from "next/link";
import { OverviewView } from "@/features/dashboard/overview-view";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { parseOverviewParams } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";
import { publicDataErrorMessage } from "@/lib/db/errors";
import type { OverviewData, OverviewFilters } from "@/types/dashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Programme Overview",
};

const DEFAULT_FILTERS: OverviewFilters = { range: "all", partnerId: null };

export default async function OverviewPage({ searchParams }: PageProps<"/">) {
  const resolved = await searchParams;
  const params = new URLSearchParams();
  Object.entries(resolved).forEach(([key, value]) => {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string") params.set(key, first);
  });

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
          action={
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-lg bg-brand-blue px-3.5 text-[12.5px] font-medium text-white transition-colors outline-none hover:bg-navy-700 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
            >
              Reload page
            </Link>
          }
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
