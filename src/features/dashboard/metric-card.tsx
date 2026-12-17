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
  consentingMsmes: "text-[#2563EB]",
  profilesCompleted: "text-[#173A70]",
  creditReadinessPacks: "text-[#2563EB]",
  complianceChecklists: "text-[#173A70]",
  referrals: "text-[#2563EB]",
  escalationsHandled: "text-[#9A6412]",
  timeToActionReduction: "text-[#0F7A50]",
  advisedStepRate: "text-[#2563EB]",
};

function formatValue(value: number, unit: DashboardMetric["unit"]): string {
  return unit === "percent" ? formatPercent(value) : formatNumber(value);
}

export function MetricCard({ metric }: { metric: DashboardMetric }) {
  const Icon = ICONS[metric.key];
  const barPercent = Math.min(100, Math.max(0, metric.progressPercent ?? 0));
  const hasTarget = metric.target !== null && metric.progressPercent !== null;

  return (
    <article className="flex min-h-[164px] flex-col bg-white p-5 transition-colors duration-150 hover:bg-[#FBFCFE]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <Icon
            aria-hidden
            className={cn("mt-[2px] size-4 shrink-0", ICON_TONES[metric.key])}
            strokeWidth={2}
          />
          <h3 className="text-[12px] leading-[1.4] font-medium text-subtle">
            {metric.label}
          </h3>
        </div>
        <InfoHint
          label={`About ${metric.label}`}
          content={metric.description}
          className="-mt-1.5 -mr-1.5"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <p className="tabular text-[30px] leading-none font-semibold tracking-[-0.03em] text-navy">
          {formatValue(metric.value, metric.unit)}
        </p>
        {metric.key === "timeToActionReduction" && (
          <span className="text-[11px] font-medium text-[#0F7A50]">reduction</span>
        )}
      </div>

      <div className="mt-auto pt-4">
        <div className="mb-2 flex items-baseline justify-between gap-3 text-[11px]">
          {metric.secondary ? (
            <span className="text-subtle">
              <span className="tabular font-medium text-ink">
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
          className="h-1 w-full overflow-hidden rounded-full bg-[#E9EEF5]"
        >
          <div
            className={cn(
              "h-full w-full origin-left rounded-full transition-transform duration-500",
              metric.key === "escalationsHandled" ? "bg-success" : "bg-brand-blue",
            )}
            style={{ transform: `scaleX(${barPercent / 100})` }}
          />
        </div>
      </div>
    </article>
  );
}
