"use client";

import { SlidersHorizontal } from "lucide-react";
import { Popover } from "@base-ui/react/popover";
import { FilterSelect, type FilterOption } from "@/components/ui/filter-select";
import type { DateRangeKey } from "@/types/common";
import type { OverviewFilters } from "@/types/dashboard";

export function OverviewFilterMenu({
  filters,
  rangeOptions,
  partnerOptions,
  onChange,
  open,
  onOpenChange,
}: {
  filters: OverviewFilters;
  rangeOptions: FilterOption[];
  partnerOptions: FilterOption[];
  onChange: (next: OverviewFilters) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const activeCount =
    (filters.range !== "all" ? 1 : 0) + (filters.partnerId ? 1 : 0);

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger
        render={
          <button
            type="button"
            aria-label="Filter programme data"
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-[12.5px] font-semibold text-ink shadow-[0_8px_20px_-16px_rgba(19,36,29,0.45)] transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        }
      >
        <SlidersHorizontal aria-hidden className="size-3.5 text-subtle" />
        Filter
        {activeCount > 0 ? (
          <span className="tabular inline-flex size-5 items-center justify-center rounded-full bg-[#F1F5F9] text-[11px] font-bold text-[#2563EB]">
            {activeCount}
          </span>
        ) : null}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="end"
          sideOffset={6}
          className="isolate z-50"
        >
          <Popover.Popup className="w-[288px] rounded-xl border border-line bg-white p-4 shadow-[0_12px_32px_-12px_rgba(11,31,70,0.25)] outline-none">
            <div className="flex flex-col gap-3">
              <FilterSelect
                id="overview-date-range"
                label="Date range"
                value={filters.range}
                onChange={(value) =>
                  onChange({ ...filters, range: value as DateRangeKey })
                }
                options={rangeOptions}
                className="w-full"
              />
              <FilterSelect
                id="overview-partner"
                label="Partner / channel"
                value={filters.partnerId ?? "all"}
                onChange={(value) =>
                  onChange({
                    ...filters,
                    partnerId: value === "all" ? null : value,
                  })
                }
                options={partnerOptions}
                className="w-full"
              />
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
