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
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="programme-progress-heading"
          className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
        >
          Programme progress
        </h2>
        <span className="text-[11.5px] whitespace-nowrap text-subtle">
          <span className="tabular font-medium text-ink">{atOrAboveTarget}</span> of{" "}
          {items.length} at target
        </span>
      </div>

      <ol className="mt-5 space-y-[18px]">
        {items.map((item) => (
          <li key={item.key}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="text-[12.5px] font-medium text-ink">{item.label}</span>
              <span className="tabular shrink-0 text-[11.5px] text-subtle">
                <span className="font-semibold text-ink">
                  {formatActual(item.current, item.unit)}
                </span>{" "}
                / {formatTarget(item.target, item.unit)}
                <span className="ml-2 inline-block w-10 text-right font-medium text-navy-700">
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
                className="h-full w-full origin-left rounded-full bg-brand-blue transition-transform duration-500"
                style={{ transform: `scaleX(${item.barPercent / 100})` }}
              />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
