import Link from "next/link";
import {
  ArrowUpRight,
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

const TONES: Record<
  MetricKey,
  { card: string; icon: string; bar: string; track: string }
> = {
  consentingMsmes: {
    card: "bg-white",
    icon: "bg-[#EFF6FF] text-[#2563EB]",
    bar: "bg-[#2563EB]",
    track: "bg-[#E2E8F0]",
  },
  profilesCompleted: {
    card: "bg-[#F8FAFC]",
    icon: "bg-[#EFF6FF] text-[#2563EB]",
    bar: "bg-[#2563EB]",
    track: "bg-[#E2E8F0]",
  },
  creditReadinessPacks: {
    card: "bg-white",
    icon: "bg-[#F1F5F9] text-[#2563EB]",
    bar: "bg-[#3B86F7]",
    track: "bg-[#E2E8F0]",
  },
  complianceChecklists: {
    card: "bg-[#F8FAFC]",
    icon: "bg-[#EFF6FF] text-[#020817]",
    bar: "bg-[#60A8FB]",
    track: "bg-[#E2E8F0]",
  },
  referrals: {
    card: "bg-white",
    icon: "bg-[#EFF6FF] text-[#2563EB]",
    bar: "bg-[#2563EB]",
    track: "bg-[#E2E8F0]",
  },
  escalationsHandled: {
    card: "bg-[#F8FAFC]",
    icon: "bg-[#EFF6FF] text-[#2563EB]",
    bar: "bg-[#2563EB]",
    track: "bg-[#E2E8F0]",
  },
  timeToActionReduction: {
    card: "bg-white",
    icon: "bg-[#F1F5F9] text-[#2563EB]",
    bar: "bg-[#3B86F7]",
    track: "bg-[#E2E8F0]",
  },
  advisedStepRate: {
    card: "bg-[#F8FAFC]",
    icon: "bg-[#EFF6FF] text-[#020817]",
    bar: "bg-[#60A8FB]",
    track: "bg-[#E2E8F0]",
  },
};

function formatValue(value: number, unit: DashboardMetric["unit"]): string {
  return unit === "percent" ? formatPercent(value) : formatNumber(value);
}

export function MetricCard({
  metric,
  href,
}: {
  metric: DashboardMetric;
  href?: string;
}) {
  const Icon = ICONS[metric.key];
  const tone = TONES[metric.key];
  const barPercent = Math.min(100, Math.max(0, metric.progressPercent ?? 0));
  const hasTarget = metric.target !== null && metric.progressPercent !== null;

  return (
    <article
      className={cn(
        "relative flex min-h-[176px] flex-col overflow-hidden rounded-2xl border border-line p-5 shadow-[0_4px_10px_rgba(0,0,0,0.08)] transition-[border-color,box-shadow] duration-200",
        href &&
          "group hover:border-[#bfdbfe] hover:shadow-[0_8px_18px_rgba(37,99,235,0.14)]",
        tone.card,
      )}
    >
      {href ? (
        <Link
          href={href}
          aria-label={`View ${metric.label} details`}
          className="absolute inset-0 z-10 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/60"
        />
      ) : null}
      <div className="relative flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-full",
              tone.icon,
            )}
          >
            <Icon aria-hidden className="size-[15px]" strokeWidth={2} />
          </span>
          <h3 className="text-[11.5px] leading-[1.35] font-semibold tracking-[0.01em] text-ink/75">
            {metric.label}
          </h3>
        </div>
        <div className="pointer-events-none relative z-20 -mt-1 -mr-1 flex shrink-0 items-center gap-0.5">
          <InfoHint
            label={`About ${metric.label}`}
            content={metric.description}
            className="pointer-events-auto text-subtle hover:bg-muted hover:text-ink"
          />
          {href ? (
            <span
              aria-hidden
              className="grid size-7 place-items-center rounded-full bg-[#f1f5f9] text-subtle transition-colors duration-200 group-hover:bg-brand-blue group-hover:text-white"
            >
              <ArrowUpRight
                className="size-3.5 transition-transform duration-200 ease-out group-hover:rotate-45"
                strokeWidth={2.1}
              />
            </span>
          ) : null}
        </div>
      </div>

      <div className="relative mt-4 flex flex-wrap items-baseline justify-center gap-x-2 gap-y-0.5">
        <p className="tabular text-[32px] leading-none font-bold tracking-[-0.035em] text-ink">
          {formatValue(metric.value, metric.unit)}
        </p>
        {metric.key === "timeToActionReduction" && (
          <span className="text-[11px] font-semibold text-ink/65">reduction</span>
        )}
      </div>

      <div className="relative mt-auto pt-5">
        <div className="mb-2 flex items-baseline justify-between gap-3 text-[11px] text-ink/65">
          {metric.secondary ? (
            <span>
              <span className="tabular font-semibold text-ink">
                {formatNumber(metric.secondary.value)}
              </span>{" "}
              {metric.secondary.label}{" "}
              <span className="tabular">{formatNumber(metric.secondary.total)}</span> handled
            </span>
          ) : hasTarget ? (
            <span>
              Target{" "}
              <span className="tabular font-semibold text-ink">
                {formatValue(metric.target as number, metric.unit)}
              </span>
            </span>
          ) : (
            <span>No pilot target</span>
          )}
          {metric.secondary ? (
            <span className="tabular shrink-0 font-semibold text-ink">
              {formatPercent(metric.progressPercent ?? 0)} handled
            </span>
          ) : hasTarget ? (
            <span className="tabular shrink-0 font-semibold text-ink">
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
          className={cn("h-1.5 w-full overflow-hidden rounded-full", tone.track)}
        >
          <div
            className={cn(
              "h-full w-full origin-left rounded-full transition-transform duration-500",
              tone.bar,
            )}
            style={{ transform: `scaleX(${barPercent / 100})` }}
          />
        </div>
      </div>
    </article>
  );
}
