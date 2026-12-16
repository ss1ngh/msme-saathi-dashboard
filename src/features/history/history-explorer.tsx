"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { SearchX, UsersRound } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { errorMessage, fetchJson } from "@/lib/api/client";
import { BusinessOwnersSkeleton } from "@/features/history/business-owners-skeleton";
import { BusinessOwnerTable } from "@/features/history/business-owner-table";
import { BusinessSearch } from "@/features/history/business-search";
import { HistoryFilters } from "@/features/history/history-filters";
import {
  HISTORY_PAGE_SIZE,
  hasActiveFilters,
  queryMatches,
  stateFromQuery,
  toApiSearchParams,
  toOwnerQuery,
  toShareableHistoryUrl,
  type HistoryQueryState,
} from "@/features/history/history-utils";
import { OwnerConversationsSheet } from "@/features/history/owner-conversations-sheet";
import type { BusinessOwnerSearchResult } from "@/types/business-owner";
import type { BusinessOwnerQuery } from "@/types/dashboard";

const EMPTY_STATE: HistoryQueryState = {
  q: "",
  agent: "all",
  status: "all",
  from: "",
  to: "",
  page: 1,
  pageSize: HISTORY_PAGE_SIZE,
  sortBy: "lastInteractionAt",
  sortDir: "desc",
};

export function HistoryExplorer({
  initialData,
  initialQuery,
  initialOwnerId,
}: {
  initialData: BusinessOwnerSearchResult;
  initialQuery: BusinessOwnerQuery;
  initialOwnerId: string | null;
}) {
  const pathname = usePathname();
  const [state, setState] = useState<HistoryQueryState>(() =>
    stateFromQuery(initialQuery),
  );
  const [selectedOwnerId, setSelectedOwnerId] = useState<string | null>(
    initialOwnerId,
  );
  const debouncedQ = useDebouncedValue(state.q, 300);

  const effectiveQuery = toOwnerQuery(state, debouncedQ);
  const apiParams = toApiSearchParams(effectiveQuery);
  const isTyping = state.q.trim() !== debouncedQ.trim();
  const isInitialQuery = queryMatches(effectiveQuery, initialQuery);

  const query = useQuery<BusinessOwnerSearchResult>({
    queryKey: ["business-owners", apiParams],
    queryFn: () =>
      fetchJson<BusinessOwnerSearchResult>(`/api/business-owners?${apiParams}`),
    initialData: isInitialQuery ? initialData : undefined,
    initialDataUpdatedAt: isInitialQuery
      ? Date.parse(initialData.generatedAt)
      : undefined,
  });

  // Keep the URL shareable without triggering a server navigation for every keystroke.
  const shareableUrl = toShareableHistoryUrl(pathname, effectiveQuery, selectedOwnerId);
  useEffect(() => {
    window.history.replaceState(null, "", shareableUrl);
  }, [shareableUrl]);

  const data = query.data;
  const showSkeleton = isTyping || query.isPending;
  const activeFilters = hasActiveFilters(state);
  const dataSource = (data ?? initialData).dataSource;

  function patchState(patch: Partial<HistoryQueryState>) {
    setState((previous) => ({
      ...previous,
      ...patch,
      page: patch.page ?? 1,
    }));
  }

  function resetFilters() {
    setState((previous) => ({
      ...EMPTY_STATE,
      pageSize: previous.pageSize,
    }));
  }

  const openOwner = useCallback((ownerId: string) => {
    setSelectedOwnerId(ownerId);
  }, []);

  const closeOwner = useCallback(() => {
    setSelectedOwnerId(null);
  }, []);

  function handleOwnerConversationPage(page: number) {
    setState((previous) => ({ ...previous, page }));
  }

  const selectedSummary =
    selectedOwnerId
      ? (data?.items.find((owner) => owner.id === selectedOwnerId) ??
        initialData.items.find((owner) => owner.id === selectedOwnerId) ??
        null)
      : null;

  return (
    <div className="space-y-5">
      <section
        aria-label="Search and filter business owners"
        className="card-surface rounded-xl p-4 sm:p-5"
      >
        <BusinessSearch
          value={state.q}
          onChange={(value) => patchState({ q: value })}
          onClear={() => patchState({ q: "" })}
          isSearching={
            isTyping || (query.isFetching && !query.isPending && Boolean(debouncedQ.trim()))
          }
        />
        <HistoryFilters
          state={state}
          onChange={patchState}
          onReset={resetFilters}
          canReset={activeFilters}
        />
        <div className="mt-3.5 flex flex-col gap-1 border-t border-line pt-3 text-[11.5px] leading-relaxed text-subtle sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          {dataSource === "demo" ? (
            <span className="inline-flex items-start gap-1.5 sm:items-center">
              <span
                aria-hidden
                className="mt-[5px] size-1.5 shrink-0 rounded-full bg-[#D99A2B] sm:mt-0"
              />
              <span>
                <span className="font-medium text-[#835A16]">Demo data</span> — illustrative
                owners and transcripts, not real programme participants.
              </span>
            </span>
          ) : (
            <span className="inline-flex items-start gap-1.5 sm:items-center">
              <span
                aria-hidden
                className="mt-[5px] size-1.5 shrink-0 rounded-full bg-success sm:mt-0"
              />
              <span>
                <span className="font-medium text-[#0F7A50]">Live database</span> —
                results come from consented programme records.
              </span>
            </span>
          )}
          <span className="shrink-0">Filters combine with search. Newest conversations first.</span>
        </div>
      </section>

      {query.isError && data ? (
        <ErrorState
          title="Could not refresh this view — showing the last loaded results"
          description={`${errorMessage(query.error)} No demo data has been substituted.`}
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

      <section
        aria-labelledby="business-owners-heading"
        className="card-surface overflow-hidden rounded-xl"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 px-4 pt-5 pb-4 sm:px-6">
          <div>
            <h2
              id="business-owners-heading"
              className="text-[15px] font-semibold tracking-[-0.005em] text-ink"
            >
              Business owners
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-subtle">
              {dataSource === "demo"
                ? "Select an owner to review their illustrative conversations."
                : "Select an owner to review their conversations."}
            </p>
          </div>
          <p
            role="status"
            aria-live="polite"
            className="tabular shrink-0 rounded-full border border-line bg-muted/70 px-2.5 py-1 text-[11.5px] font-medium text-ink"
          >
            {showSkeleton
              ? state.q.trim()
                ? "Searching business owners…"
                : "Loading business owners…"
              : data
                ? `${data.total} business ${data.total === 1 ? "owner" : "owners"}`
                : "Results unavailable"}
          </p>
        </div>

        {showSkeleton ? (
          <BusinessOwnersSkeleton />
        ) : query.isError && !data ? (
          <div className="border-t border-line p-4 sm:p-6">
            <ErrorState
              title="Business owners could not be loaded"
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
          </div>
        ) : data && data.items.length === 0 ? (
          <div className="border-t border-line p-4 sm:p-6">
            {activeFilters ? (
              <EmptyState
                icon={SearchX}
                title="No business owners match these filters"
                description="Try a different name, phone number, email or business name, adjust the date range, or clear the filters to see everyone."
                action={
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex h-9 items-center rounded-lg bg-navy px-3.5 text-[12.5px] font-medium text-white transition-colors outline-none hover:bg-navy-700 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
                  >
                    Clear search and filters
                  </button>
                }
              />
            ) : (
              <EmptyState
                icon={UsersRound}
                title="No business owners yet"
                description="Business owners will appear here once they consent and start a conversation with MSME Saathi."
              />
            )}
          </div>
        ) : data ? (
          <div className="border-t border-line">
            <BusinessOwnerTable
              items={data.items}
              total={data.total}
              page={data.page}
              pageSize={data.pageSize}
              totalPages={data.totalPages}
              sortBy={state.sortBy}
              sortDir={state.sortDir}
              onSortChange={(sortBy, sortDir) => patchState({ sortBy, sortDir })}
              onPageChange={handleOwnerConversationPage}
              onOpenOwner={openOwner}
            />
          </div>
        ) : null}
      </section>

      <OwnerConversationsSheet
        ownerId={selectedOwnerId}
        seedOwner={selectedSummary}
        onClose={closeOwner}
      />
    </div>
  );
}
