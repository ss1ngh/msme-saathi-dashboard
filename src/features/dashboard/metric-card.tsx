import {
  ClipboardCheck,
  FileCheck2,
  Footprints,
  Headset,
  ListChecks,
  Network,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react";
import { InfoHint } from "@/components/ui/info-hint";
import { formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardMetric, MetricKey } from "@/types/dashboard";

const ICONS: Record<MetricKey, LucideIcon> = {
  consentingMsmes: Users,
  profilesCompleted: ClipboardCheck,
  creditReadinessPacks: FileCheck2,
  complianceChecklists: ListChecks,
  referrals: Network,
  escalationsHandled: Headset,
  timeToActionReduction: Timer,
  advisedStepRate: Footprints,
};

const ICON_TONES: Record<MetricKey, string> = {
  consentingMsmes: "bg-[#EAF1FF] text-[#1D4ED8]",
  profilesCompleted: "bg-[#EEF2F8] text-[#173A70]",
  creditReadinessPacks: "bg-[#EAF1FF] text-[#1D4ED8]",
  complianceChecklists: "bg-[#EEF2F8] text-[#173A70]",
  referrals: "bg-[#EAF1FF] text-[#1D4ED8]",
  escalationsHandled: "bg-[#EDF8F2] text-[#0F7A50]",
  timeToActionReduction: "bg-[#EDF8F2] text-[#0F7A50]",
  advisedStepRate: "bg-[#EAF1FF] text-[#1D4ED8]",
};

function formatValue(value: number, unit: DashboardMetric["unit"]): string {
  return unit === "percent" ? formatPercent(value) : formatNumber(value);
}

export function MetricCard({ metric }: { metric: DashboardMetric }) {
  const Icon = ICONS[metric.key];
  const barPercent = Math.min(100, Math.max(0, metric.progressPercent ?? 0));
  const hasTarget = metric.target !== null && metric.progressPercent !== null;

  return (
    <article className="card-surface group flex min-h-[198px] flex-col rounded-xl p-5 transition-shadow duration-200 hover:shadow-[0_2px_4px_rgba(11,31,70,0.04),0_14px_30px_-20px_rgba(11,31,70,0.28)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            aria-hidden
            className={cn(
              "mt-[-1px] grid size-8 shrink-0 place-items-center rounded-lg",
              ICON_TONES[metric.key],
            )}
          >
            <Icon className="size-4" strokeWidth={1.9} />
          </span>
          <h3 className="text-[12.5px] leading-[1.35] font-medium text-subtle">
            {metric.label}
          </h3>
        </div>
        <InfoHint
          label={`About ${metric.label}`}
          content={metric.description}
          className="-mt-1 -mr-1"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <p className="tabular font-display text-[38px] leading-none font-medium tracking-[-0.025em] text-navy">
          {formatValue(metric.value, metric.unit)}
        </p>
        {metric.key === "timeToActionReduction" && (
          <span className="text-[11.5px] font-medium text-[#0F7A50]">reduction</span>
        )}
        {metric.key === "advisedStepRate" && (
          <span className="text-[11.5px] text-subtle">of consenting MSMEs</span>
        )}
      </div>

      <div className="mt-auto pt-5">
        <div className="mb-2 flex items-baseline justify-between gap-3 text-[11.5px]">
          {metric.secondary ? (
            <span className="text-subtle">
              <span className="tabular font-semibold text-ink">
                {formatNumber(metric.secondary.value)}
              </span>{" "}
              {metric.secondary.label}{" "}
              <span className="tabular">{formatNumber(metric.secondary.total)}</span> handled
            </span>
          ) : hasTarget ? (
            <span className="text-subtle">
              Target{" "}
              <span className="tabular font-medium text-ink">
                {formatValue(metric.target as number, metric.unit)}
              </span>
            </span>
          ) : (
            <span className="text-subtle">No pilot target</span>
          )}
          {metric.secondary ? (
            <span className="tabular shrink-0 font-medium text-ink">
              {formatPercent(metric.progressPercent ?? 0)} handled
            </span>
          ) : hasTarget ? (
            <span className="tabular shrink-0 font-medium text-ink">
              {formatPercent(metric.progressPercent as number)} of target
            </span>
          ) : null}
        </div>
        <div
          role="progressbar"
          aria-label={
            metric.secondary
              ? `${metric.label}: share of escalations handled`
              : `${metric.label}: progress toward pilot target`
          }
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(barPercent)}
          className="h-1.5 w-full overflow-hidden rounded-full bg-[#E9EEF5]"
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-500",
              metric.key === "escalationsHandled" ? "bg-success" : "bg-navy-700",
            )}
            style={{ width: `${barPercent}%` }}
          />
        </div>
      </div>
    </article>
  );
}
