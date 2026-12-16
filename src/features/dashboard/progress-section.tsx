import { formatNumber, formatPercent } from "@/lib/format";
import type { ProgrammeProgressItem } from "@/types/dashboard";

function formatActual(value: number, unit: ProgrammeProgressItem["unit"]): string {
  if (unit === "count") return formatNumber(value);
  return `${Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1)}%`;
}

function formatTarget(value: number, unit: ProgrammeProgressItem["unit"]): string {
  return unit === "count" ? formatNumber(value) : `${value}%`;
}

export function ProgressSection({ items }: { items: ProgrammeProgressItem[] }) {
  const atOrAboveTarget = items.filter((item) => item.percent >= 100).length;

  return (
    <section
      aria-labelledby="programme-progress-heading"
      className="card-surface flex flex-col rounded-xl p-5 sm:p-6 lg:col-span-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="programme-progress-heading"
            className="text-[15px] font-semibold tracking-[-0.005em] text-ink"
          >
            Programme progress
          </h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-subtle">
            Actuals against SIDBI pilot targets for the selected filters.
          </p>
        </div>
        <span className="inline-flex h-6 shrink-0 items-center rounded-full border border-line bg-muted/70 px-2.5 text-[11px] font-medium text-subtle">
          {atOrAboveTarget} of {items.length} at or above target
        </span>
      </div>

      <ol className="mt-6 space-y-[18px]">
        {items.map((item) => (
          <li key={item.key}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="text-[12.5px] font-medium text-ink">{item.label}</span>
              <span className="tabular shrink-0 text-[11.5px] text-subtle">
                <span className="font-semibold text-ink">
                  {formatActual(item.current, item.unit)}
                </span>{" "}
                / {formatTarget(item.target, item.unit)}
                <span className="ml-2 inline-block w-10 text-right text-[11.5px] font-medium text-navy-700">
                  {formatPercent(item.percent)}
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
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E9EEF5]"
            >
              <div
                className="h-full rounded-full bg-navy-700 transition-[width] duration-500"
                style={{ width: `${item.barPercent}%` }}
              />
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-6 border-t border-line pt-4 text-[11.5px] leading-relaxed text-subtle">
        Progress is calculated from current values against each target. Bars stop at 100%;
        the percentage text keeps the actual figure and may exceed 100%.
      </p>
    </section>
  );
}
