import type { ActivityType } from "@/types/activity";
import type {
  DashboardMetric,
  MetricKey,
  PartnerPerformance,
  ProgrammeProgressItem,
} from "@/types/dashboard";
import {
  METRIC_DESCRIPTIONS,
  METRIC_LABELS,
  PILOT_TARGETS,
  PROGRESS_LABELS,
  TIME_TO_ACTION_TARGET,
  progressBarWidth,
} from "@/lib/programme";

/** Raw programme totals both data adapters build their metrics from. */
export type AggregatedTotals = {
  consentingMsmes: number;
  profilesCompleted: number;
  creditReadinessPacks: number;
  complianceChecklists: number;
  referrals: number;
  escalationsTotal: number;
  escalationsHandled: number;
  advisedStepUsers: number;
  timeToActionReductionPct: number;
  satisfactionPct: number;
  byPartner: PartnerPerformance[];
};

/** Metrics whose detail view lists owners rather than activity records. */
export const OWNER_METRIC_KEYS: MetricKey[] = [
  "consentingMsmes",
  "profilesCompleted",
  "advisedStepRate",
];

export const METRIC_ACTIVITY_TYPES: Record<MetricKey, ActivityType[]> = {
  consentingMsmes: [],
  profilesCompleted: [],
  creditReadinessPacks: ["Credit-readiness pack generated"],
  complianceChecklists: ["Compliance checklist generated"],
  referrals: ["Institutional referral created", "Market access guidance requested"],
  escalationsHandled: [
    "Counsellor escalation raised",
    "Counsellor escalation resolved",
  ],
  timeToActionReduction: [
    "Business profile completed",
    "Compliance checklist generated",
    "Credit-readiness pack generated",
    "Market access guidance requested",
    "Business Setup pack completed",
    "Institutional referral created",
  ],
  advisedStepRate: [],
};

export function round1(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 10) / 10;
}

function progressToTarget(key: keyof typeof PILOT_TARGETS, value: number): number {
  const target = PILOT_TARGETS[key];
  if (!Number.isFinite(target) || target <= 0 || !Number.isFinite(value)) return 0;
  return round1((value / target) * 100);
}

function advisedStepRate(totals: AggregatedTotals): number {
  if (!Number.isFinite(totals.consentingMsmes) || totals.consentingMsmes <= 0) return 0;
  if (!Number.isFinite(totals.advisedStepUsers)) return 0;
  return round1((totals.advisedStepUsers / totals.consentingMsmes) * 100);
}

export function buildProgressItems(totals: AggregatedTotals): ProgrammeProgressItem[] {
  const entries: { key: keyof typeof PILOT_TARGETS; current: number }[] = [
    { key: "consentingMsmes", current: totals.consentingMsmes },
    { key: "profilesCompleted", current: totals.profilesCompleted },
    { key: "creditReadinessPacks", current: totals.creditReadinessPacks },
    { key: "complianceChecklists", current: totals.complianceChecklists },
    { key: "referrals", current: totals.referrals },
    { key: "advisedStepRate", current: advisedStepRate(totals) },
    { key: "satisfactionRate", current: totals.satisfactionPct },
  ];

  return entries.map(({ key, current }) => {
    const target = PILOT_TARGETS[key];
    const percent = target > 0 && Number.isFinite(current) ? round1((current / target) * 100) : 0;
    return {
      key,
      label: PROGRESS_LABELS[key],
      current,
      target,
      unit: key === "advisedStepRate" || key === "satisfactionRate" ? "percent" : "count",
      percent,
      barPercent: progressBarWidth(percent),
    };
  });
}

export function buildMetrics(totals: AggregatedTotals): DashboardMetric[] {
  const escalationRate =
    totals.escalationsTotal > 0 && Number.isFinite(totals.escalationsTotal)
      ? round1((totals.escalationsHandled / totals.escalationsTotal) * 100)
      : 0;

  return [
    {
      key: "consentingMsmes",
      label: METRIC_LABELS.consentingMsmes,
      value: totals.consentingMsmes,
      unit: "count",
      target: PILOT_TARGETS.consentingMsmes,
      progressPercent: progressToTarget("consentingMsmes", totals.consentingMsmes),
      description: METRIC_DESCRIPTIONS.consentingMsmes,
    },
    {
      key: "profilesCompleted",
      label: METRIC_LABELS.profilesCompleted,
      value: totals.profilesCompleted,
      unit: "count",
      target: PILOT_TARGETS.profilesCompleted,
      progressPercent: progressToTarget("profilesCompleted", totals.profilesCompleted),
      description: METRIC_DESCRIPTIONS.profilesCompleted,
    },
    {
      key: "creditReadinessPacks",
      label: METRIC_LABELS.creditReadinessPacks,
      value: totals.creditReadinessPacks,
      unit: "count",
      target: PILOT_TARGETS.creditReadinessPacks,
      progressPercent: progressToTarget("creditReadinessPacks", totals.creditReadinessPacks),
      description: METRIC_DESCRIPTIONS.creditReadinessPacks,
    },
    {
      key: "complianceChecklists",
      label: METRIC_LABELS.complianceChecklists,
      value: totals.complianceChecklists,
      unit: "count",
      target: PILOT_TARGETS.complianceChecklists,
      progressPercent: progressToTarget("complianceChecklists", totals.complianceChecklists),
      description: METRIC_DESCRIPTIONS.complianceChecklists,
    },
    {
      key: "referrals",
      label: METRIC_LABELS.referrals,
      value: totals.referrals,
      unit: "count",
      target: PILOT_TARGETS.referrals,
      progressPercent: progressToTarget("referrals", totals.referrals),
      description: METRIC_DESCRIPTIONS.referrals,
    },
    {
      key: "escalationsHandled",
      label: METRIC_LABELS.escalationsHandled,
      value: totals.escalationsHandled,
      unit: "count",
      target: null,
      progressPercent: escalationRate,
      description: METRIC_DESCRIPTIONS.escalationsHandled,
      secondary: {
        label: "of",
        value: totals.escalationsHandled,
        total: totals.escalationsTotal,
      },
    },
    {
      key: "timeToActionReduction",
      label: METRIC_LABELS.timeToActionReduction,
      value: totals.timeToActionReductionPct,
      unit: "percent",
      target: TIME_TO_ACTION_TARGET,
      progressPercent: round1((totals.timeToActionReductionPct / TIME_TO_ACTION_TARGET) * 100),
      description: METRIC_DESCRIPTIONS.timeToActionReduction,
    },
    {
      key: "advisedStepRate",
      label: METRIC_LABELS.advisedStepRate,
      value: advisedStepRate(totals),
      unit: "percent",
      target: PILOT_TARGETS.advisedStepRate,
      progressPercent: progressToTarget("advisedStepRate", advisedStepRate(totals)),
      description: METRIC_DESCRIPTIONS.advisedStepRate,
    },
  ];
}
