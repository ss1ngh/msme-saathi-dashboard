import { CardRangeToggle } from "@/features/dashboard/card-range-toggle";
import { formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DateRangeKey } from "@/types/common";
import type { ProgrammeProgressItem } from "@/types/dashboard";

function formatActual(value: number, unit: ProgrammeProgressItem["unit"]): string {
  if (!Number.isFinite(value)) return unit === "count" ? "0" : "0%";
  if (unit === "count") return formatNumber(value);
  return `${Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1)}%`;
}

function formatTarget(value: number, unit: ProgrammeProgressItem["unit"]): string {
  if (!Number.isFinite(value)) return unit === "count" ? "0" : "0%";
  return unit === "count" ? formatNumber(value) : `${value}%`;
}

export function ProgressSection({
  items,
  range,
  onRangeChange,
  isLoading = false,
}: {
  items: ProgrammeProgressItem[];
  range: DateRangeKey;
  onRangeChange: (range: DateRangeKey) => void;
  isLoading?: boolean;
}) {
  return (
    <section
      aria-labelledby="programme-progress-heading"
      aria-busy={isLoading}
      className="card-surface flex flex-col rounded-2xl p-5 sm:p-6 lg:col-span-7 xl:col-span-6"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
        <h2
          id="programme-progress-heading"
          className="text-[17px] font-bold tracking-[-0.02em] text-ink"
        >
          Programme progress
        </h2>
        <CardRangeToggle
          value={range}
          onChange={onRangeChange}
          label="Programme progress time range"
        />
      </div>

      <ol
        className={cn(
          "mt-5 space-y-5 transition-opacity duration-150",
          isLoading && "opacity-50",
        )}
      >
        {items.map((item, index) => (
          <li key={item.key}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="min-w-0 text-[13.5px] font-medium text-ink">{item.label}</span>
              <span className="tabular shrink-0 text-[13px] whitespace-nowrap text-subtle">
                <span className="font-semibold text-ink">
                  {formatActual(item.current, item.unit)}
                </span>{" "}
                / {formatTarget(item.target, item.unit)}
                <span className="ml-2 inline-block min-w-[3.5rem] text-right font-semibold text-[#2563EB]">
                  {formatPercent(item.percent, Number.isInteger(item.percent) ? 0 : 1)}
                </span>
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${item.label}: progress toward pilot target`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(Math.min(100, Math.max(0, item.barPercent)))}
              aria-valuetext={`${formatPercent(item.percent)} of target (${formatActual(item.current, item.unit)} of ${formatTarget(item.target, item.unit)})`}
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EEF3EF]"
            >
              <div
                className={
                  index % 2 === 0
                    ? "h-full w-full origin-left rounded-full bg-[#2563EB] transition-transform duration-500"
                    : "h-full w-full origin-left rounded-full bg-[#3B86F7] transition-transform duration-500"
                }
                style={{ transform: `scaleX(${item.barPercent / 100})` }}
              />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
