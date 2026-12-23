"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ActionButton } from "@/components/ui/action";
import type { FilterOption } from "@/components/ui/filter-select";
import { ErrorState } from "@/components/ui/error-state";
import { RefreshButton } from "@/components/ui/refresh-button";
import {
  AUTO_REFRESH_INTERVAL_MS,
  errorMessage,
  fetchJson,
} from "@/lib/api/client";
import { overviewQueryString } from "@/lib/api/schemas";
import { formatDateTime } from "@/lib/format";
import { DATE_RANGE_OPTIONS } from "@/lib/programme";
import { MetricCard } from "@/features/dashboard/metric-card";
import { OverviewFilterMenu } from "@/features/dashboard/overview-filter-menu";
import { OverviewSkeleton } from "@/features/dashboard/overview-skeleton";
import { PartnerPerformanceChart } from "@/features/dashboard/partner-performance-chart";
import { ProgressSection } from "@/features/dashboard/progress-section";
import { RecentActivityTable } from "@/features/dashboard/recent-activity-table";
import type { DateRangeKey } from "@/types/common";
import type { MetricKey, OverviewData, OverviewFilters } from "@/types/dashboard";

const CLICKABLE_METRICS = new Set<MetricKey>([
  "consentingMsmes",
  "profilesCompleted",
  "referrals",
  "escalationsHandled",
]);

const RANGE_OPTIONS: FilterOption[] = DATE_RANGE_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}));

function overviewApiUrl(filters: OverviewFilters): string {
  const params = new URLSearchParams({ range: filters.range });
  if (filters.partnerId) params.set("partner", filters.partnerId);
  return `/api/overview?${params.toString()}`;
}

export function OverviewView({
  initialData,
  initialFilters,
  initialCardData,
}: {
  initialData: OverviewData;
  initialFilters: OverviewFilters;
  initialCardData: OverviewData | null;
}) {
  const pathname = usePathname();
  const [filters, setFilters] = useState<OverviewFilters>(initialFilters);
  // Kept here so the menu survives the brief skeleton while filtered data loads.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [progressRange, setProgressRange] = useState<DateRangeKey>("1y");
  const [partnerRange, setPartnerRange] = useState<DateRangeKey>("1y");

  const apiUrl = overviewApiUrl(filters);
  const isInitialFilterState =
    filters.range === initialFilters.range && filters.partnerId === initialFilters.partnerId;

  const query = useQuery<OverviewData>({
    queryKey: ["overview", filters.range, filters.partnerId],
    queryFn: () => fetchJson<OverviewData>(apiUrl),
    initialData: isInitialFilterState ? initialData : undefined,
    initialDataUpdatedAt: isInitialFilterState
      ? Date.parse(initialData.generatedAt)
      : undefined,
    refetchInterval: AUTO_REFRESH_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });

  const cardApiUrl = (range: DateRangeKey) =>
    overviewApiUrl({ range, partnerId: filters.partnerId });
  const cardInitialData = (range: DateRangeKey) =>
    initialCardData &&
    initialCardData.filters.range === range &&
    initialCardData.filters.partnerId === filters.partnerId
      ? initialCardData
      : undefined;
  const progressInitial = cardInitialData(progressRange);
  const partnerInitial = cardInitialData(partnerRange);

  const progressQuery = useQuery<OverviewData>({
    queryKey: ["card-overview", progressRange, filters.partnerId],
    queryFn: () => fetchJson<OverviewData>(cardApiUrl(progressRange)),
    initialData: progressInitial,
    initialDataUpdatedAt: progressInitial ? Date.parse(progressInitial.generatedAt) : undefined,
    placeholderData: keepPreviousData,
    refetchInterval: AUTO_REFRESH_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
  const partnerQuery = useQuery<OverviewData>({
    queryKey: ["card-overview", partnerRange, filters.partnerId],
    queryFn: () => fetchJson<OverviewData>(cardApiUrl(partnerRange)),
    initialData: partnerInitial,
    initialDataUpdatedAt: partnerInitial ? Date.parse(partnerInitial.generatedAt) : undefined,
    placeholderData: keepPreviousData,
    refetchInterval: AUTO_REFRESH_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });

  const data = query.data;
  const partners = data?.partners ?? initialData.partners;

  const partnerOptions: FilterOption[] = [
    { value: "all", label: "All partners & channels" },
    ...partners.map((partner) => ({
      value: partner.id,
      label: `${partner.name} · ${partner.channel}`,
    })),
  ];

  function applyFilters(next: OverviewFilters) {
    setFilters(next);
    const queryString = overviewQueryString(next);
    window.history.replaceState(null, "", queryString ? `${pathname}?${queryString}` : pathname);
  }

  const lastUpdated = data ? `${formatDateTime(data.generatedAt)} IST` : "Loading…";
  const dataSource = data?.dataSource ?? initialData.dataSource;
  const isRefreshing = query.isFetching && !query.isPending;
  const detailQuery = overviewQueryString(filters);

  return (
    <div className="space-y-5">
      <div>
        <div className="flex flex-col gap-3 lg:min-h-[76px] lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <h1 className="min-w-0 text-balance text-[27px] leading-[1.2] font-bold tracking-[-0.03em] text-ink sm:text-[30px]">
            Programme Overview
          </h1>

          <div
            role="group"
            aria-label="Dashboard filters and refresh"
            className="flex shrink-0 flex-wrap items-center gap-2.5"
          >
            <OverviewFilterMenu
              filters={filters}
              rangeOptions={RANGE_OPTIONS}
              partnerOptions={partnerOptions}
              onChange={applyFilters}
              open={filtersOpen}
              onOpenChange={setFiltersOpen}
            />
            <RefreshButton
              isRefreshing={isRefreshing}
              onClick={() => void query.refetch()}
              className="h-9 rounded-xl"
            />
          </div>
        </div>

        <div className="mt-1.5 flex flex-col gap-1.5 lg:mt-3 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
          <p className="max-w-2xl text-[13px] leading-relaxed text-subtle">
            Monitor MSME onboarding, engagement, outcomes and programme performance.
          </p>
          <p className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 self-end text-[12.5px] leading-snug text-subtle lg:self-auto lg:pt-0.5">
            {dataSource === "live" ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="size-1.5 shrink-0 rounded-full bg-success"
                  />
                  <span className="font-medium text-[#0F7A50]">Live database</span>
                </span>
                <span aria-hidden>·</span>
              </>
            ) : null}
            <span>
              Last updated{" "}
              <span className="tabular font-medium text-ink">{lastUpdated}</span>
            </span>
          </p>
        </div>
      </div>

      {query.isError && data ? (
        <ErrorState
          title="Refresh failed — showing the last loaded snapshot"
          description={`${errorMessage(query.error)} Last successful update: ${formatDateTime(data.generatedAt)} IST.`}
          action={
            <ActionButton variant="outline" onClick={() => void query.refetch()}>
              Try again
            </ActionButton>
          }
        />
      ) : null}

      {query.isPending ? (
        <OverviewSkeleton />
      ) : query.isError && !data ? (
        <ErrorState
          title="Programme data unavailable"
          description={errorMessage(query.error)}
          action={
            <ActionButton onClick={() => void query.refetch()}>Retry</ActionButton>
          }
        />
      ) : data ? (
        <div
          key={`${data.filters.range}-${data.filters.partnerId ?? "all"}`}
          className="view-reveal space-y-5"
        >
          <section aria-labelledby="scorecard-heading">
            <h2 id="scorecard-heading" className="sr-only">
              Programme scorecard
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {data.metrics.map((metric) => (
                <MetricCard
                  key={metric.key}
                  metric={metric}
                  href={
                    CLICKABLE_METRICS.has(metric.key)
                      ? `/overview/${metric.key}${detailQuery ? `?${detailQuery}` : ""}`
                      : undefined
                  }
                />
              ))}
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-12">
            <ProgressSection
              items={progressQuery.data?.progress ?? []}
              range={progressRange}
              onRangeChange={setProgressRange}
              isLoading={progressQuery.isFetching}
            />
            <PartnerPerformanceChart
              data={partnerQuery.data?.partnerPerformance ?? []}
              range={partnerRange}
              onRangeChange={setPartnerRange}
              isLoading={partnerQuery.isFetching}
            />
          </div>

          <RecentActivityTable activities={data.recentActivity} />
        </div>
      ) : null}
    </div>
  );
}
