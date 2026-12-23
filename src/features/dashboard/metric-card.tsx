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
import { formatMetricValue, formatNumber, formatPercent } from "@/lib/format";
import { progressBarWidth } from "@/lib/programme";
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
  { card: string; icon: string; bar: string }
> = {
  consentingMsmes: {
    card: "bg-white",
    icon: "bg-[#EFF6FF] text-[#2563EB]",
    bar: "bg-[#2563EB]",
  },
  profilesCompleted: {
    card: "bg-[#F8FAFC]",
    icon: "bg-[#EFF6FF] text-[#2563EB]",
    bar: "bg-[#2563EB]",
  },
  creditReadinessPacks: {
    card: "bg-white",
    icon: "bg-[#F1F5F9] text-[#2563EB]",
    bar: "bg-[#3B86F7]",
  },
  complianceChecklists: {
    card: "bg-[#F8FAFC]",
    icon: "bg-[#EFF6FF] text-[#020817]",
    bar: "bg-[#60A8FB]",
  },
  referrals: {
    card: "bg-white",
    icon: "bg-[#EFF6FF] text-[#2563EB]",
    bar: "bg-[#2563EB]",
  },
  escalationsHandled: {
    card: "bg-[#F8FAFC]",
    icon: "bg-[#EFF6FF] text-[#2563EB]",
    bar: "bg-[#2563EB]",
  },
  timeToActionReduction: {
    card: "bg-white",
    icon: "bg-[#F1F5F9] text-[#2563EB]",
    bar: "bg-[#3B86F7]",
  },
  advisedStepRate: {
    card: "bg-[#F8FAFC]",
    icon: "bg-[#EFF6FF] text-[#020817]",
    bar: "bg-[#60A8FB]",
  },
};

export function MetricCard({
  metric,
  href,
}: {
  metric: DashboardMetric;
  href?: string;
}) {
  const Icon = ICONS[metric.key];
  const tone = TONES[metric.key];
  const barPercent = progressBarWidth(metric.progressPercent ?? 0);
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
          <h3 className="text-[13px] leading-[1.35] font-semibold tracking-[0.005em] text-ink/80">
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
        <p className="tabular text-[34px] leading-none font-bold tracking-[-0.035em] text-ink">
          {formatMetricValue(metric.value, metric.unit)}
        </p>
        {metric.key === "timeToActionReduction" && (
          <span className="text-[13px] font-semibold text-ink/65">reduction</span>
        )}
      </div>

      <div className="relative mt-auto pt-5">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[13px] text-ink/65">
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
                {formatMetricValue(metric.target as number, metric.unit)}
              </span>
            </span>
          ) : (
            <span>No pilot target</span>
          )}
          {metric.secondary ? (
            <span className="tabular shrink-0 font-semibold text-ink">
              {formatPercent(
                metric.progressPercent ?? 0,
                Number.isInteger(metric.progressPercent ?? 0) ? 0 : 1,
              )}{" "}
              handled
            </span>
          ) : hasTarget ? (
            <span className="tabular shrink-0 font-semibold text-ink">
              {formatPercent(
                metric.progressPercent as number,
                Number.isInteger(metric.progressPercent as number) ? 0 : 1,
              )}{" "}
              of target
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
          className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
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
