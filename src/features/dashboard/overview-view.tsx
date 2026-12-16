"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { FilterSelect, type FilterOption } from "@/components/ui/filter-select";
import { ErrorState } from "@/components/ui/error-state";
import { RefreshButton } from "@/components/ui/refresh-button";
import {
  AUTO_REFRESH_INTERVAL_MS,
  errorMessage,
  fetchJson,
} from "@/lib/api/client";
import { formatDateTime } from "@/lib/format";
import { DATE_RANGE_OPTIONS } from "@/lib/programme";
import { MetricCard } from "@/features/dashboard/metric-card";
import { OverviewSkeleton } from "@/features/dashboard/overview-skeleton";
import { PartnerPerformanceChart } from "@/features/dashboard/partner-performance-chart";
import { ProgressSection } from "@/features/dashboard/progress-section";
import { RecentActivityTable } from "@/features/dashboard/recent-activity-table";
import type { DateRangeKey } from "@/types/common";
import type { OverviewData, OverviewFilters } from "@/types/dashboard";

const RANGE_OPTIONS: FilterOption[] = DATE_RANGE_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}));

function rangeLabel(range: DateRangeKey): string {
  return DATE_RANGE_OPTIONS.find((option) => option.value === range)?.label ?? "the selected period";
}

function refreshCadenceLabel(): string {
  const seconds = Math.round(AUTO_REFRESH_INTERVAL_MS / 1000);
  if (seconds >= 60 && seconds % 60 === 0) return `${seconds / 60} min`;
  return `${seconds}s`;
}

export function OverviewView({
  initialData,
  initialFilters,
}: {
  initialData: OverviewData;
  initialFilters: OverviewFilters;
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [filters, setFilters] = useState<OverviewFilters>(initialFilters);

  const params = new URLSearchParams({ range: filters.range });
  if (filters.partnerId) params.set("partner", filters.partnerId);
  const apiUrl = `/api/overview?${params.toString()}`;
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
    const nextParams = new URLSearchParams();
    if (next.range !== "all") nextParams.set("range", next.range);
    if (next.partnerId) nextParams.set("partner", next.partnerId);
    const queryString = nextParams.toString();
    window.history.replaceState(null, "", queryString ? `${pathname}?${queryString}` : pathname);
  }

  const lastUpdated = data ? `${formatDateTime(data.generatedAt)} IST` : "Loading…";
  const dataSource = data?.dataSource ?? initialData.dataSource;
  const isRefreshing = query.isFetching && !query.isPending;

  return (
    <div className="space-y-6">
      <section
        aria-label="Dashboard filters and refresh"
        className="card-surface rounded-xl p-3.5 sm:p-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-end">
            <FilterSelect
              id="overview-date-range"
              label="Date range"
              value={filters.range}
              onChange={(value) =>
                applyFilters({ ...filters, range: value as DateRangeKey })
              }
              options={RANGE_OPTIONS}
              className="sm:w-[176px]"
            />
            <FilterSelect
              id="overview-partner"
              label="Partner / channel"
              value={filters.partnerId ?? "all"}
              onChange={(value) =>
                applyFilters({ ...filters, partnerId: value === "all" ? null : value })
              }
              options={partnerOptions}
              className="sm:w-[240px]"
            />
          </div>

          <div className="flex flex-wrap items-end gap-x-4 gap-y-2.5">
            <div className="leading-tight">
              <p className="text-[11.5px] font-medium text-subtle">Last updated</p>
              <p className="tabular mt-1 text-[12.5px] font-medium text-ink">
                {lastUpdated}
              </p>
            </div>
            <RefreshButton
              isRefreshing={isRefreshing}
              onClick={() => void query.refetch()}
              className="h-9"
            />
          </div>
        </div>

        <div className="mt-3.5 flex flex-col gap-1.5 border-t border-line pt-3 text-[11.5px] leading-relaxed text-subtle sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          {dataSource === "demo" ? (
            <span className="inline-flex items-start gap-1.5 sm:items-center">
              <span
                aria-hidden
                className="mt-[5px] size-1.5 shrink-0 rounded-full bg-[#D99A2B] sm:mt-0"
              />
              <span>
                <span className="font-medium text-[#835A16]">Demo data</span> — illustrative
                figures, not verified programme outcomes.
              </span>
            </span>
          ) : (
            <span className="inline-flex items-start gap-1.5 sm:items-center">
              <span
                aria-hidden
                className="mt-[5px] size-1.5 shrink-0 rounded-full bg-success sm:mt-0"
              />
              <span>
                <span className="font-medium text-[#0F7A50]">Live database</span> — figures
                reflect records at the last update.
              </span>
            </span>
          )}
          <span className="shrink-0">Auto-refresh every {refreshCadenceLabel()}</span>
        </div>
      </section>

      {query.isError && data ? (
        <ErrorState
          title="Refresh failed — showing the last loaded snapshot"
          description={`${errorMessage(query.error)} Last successful update: ${formatDateTime(data.generatedAt)} IST. No demo data has been substituted.`}
          action={
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="inline-flex h-9 items-center rounded-lg border border-line bg-white px-3.5 text-[12.5px] font-medium text-ink transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              Try again
            </button>
          }
        />
      ) : null}

      {query.isPending ? (
        <OverviewSkeleton />
      ) : query.isError && !data ? (
        <ErrorState
          title="Programme data unavailable"
          description={`${errorMessage(query.error)} No demo data has been substituted.`}
          action={
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="inline-flex h-9 items-center rounded-lg bg-navy px-3.5 text-[12.5px] font-medium text-white transition-colors outline-none hover:bg-navy-700 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
            >
              Retry
            </button>
          }
        />
      ) : data ? (
        <motion.div
          key={`${data.filters.range}-${data.filters.partnerId ?? "all"}`}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          <section aria-labelledby="scorecard-heading" className="space-y-3.5">
            <div>
              <h2
                id="scorecard-heading"
                className="text-[15px] font-semibold tracking-[-0.005em] text-ink"
              >
                Pilot scorecard
              </h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-subtle">
                Eight indicators tracked against SIDBI pilot targets. Open the info icon on
                any card for its definition.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {data.metrics.map((metric) => (
                <MetricCard key={metric.key} metric={metric} />
              ))}
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-12">
            <ProgressSection items={data.progress} />
            <PartnerPerformanceChart
              data={data.partnerPerformance}
              rangeLabel={rangeLabel(data.filters.range)}
            />
          </div>

          <RecentActivityTable activities={data.recentActivity} />
        </motion.div>
      ) : null}
    </div>
  );
}
