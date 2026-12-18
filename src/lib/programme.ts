import type {
  ActivityStatus,
  AgentModule,
  ConversationStatus,
  DateRangeKey,
} from "@/types/common";
import type { ProgressKey } from "@/types/dashboard";

export const PROGRAMME_NAME = "MSME Saathi";
export const PROGRAMME_PARTNER = "AIONOS";

export const PILOT_TARGETS: Record<ProgressKey, number> = {
  consentingMsmes: 500,
  profilesCompleted: 300,
  creditReadinessPacks: 175,
  complianceChecklists: 125,
  referrals: 75,
  advisedStepRate: 70,
  satisfactionRate: 80,
};

export const TIME_TO_ACTION_TARGET = 25;

export const PROGRESS_LABELS: Record<ProgressKey, string> = {
  consentingMsmes: "Consenting MSMEs",
  profilesCompleted: "Completed profiles",
  creditReadinessPacks: "Credit-readiness packs",
  complianceChecklists: "Compliance checklists",
  referrals: "Institutional / market referrals",
  advisedStepRate: "Advised-step rate",
  satisfactionRate: "Sampled satisfaction",
};

export const AGENT_LABELS: Record<AgentModule, string> = {
  "Compliance Navigator": "Compliance Navigator",
  "Credit Readiness": "Credit Readiness",
  "Market Access Navigator": "Market Access Navigator",
  "Business Setup": "Business Setup",
  "Institutional Referral": "Institutional Referral",
};

export const CONVERSATION_STATUS_LABELS: Record<ConversationStatus, string> = {
  completed: "Completed",
  active: "Active",
  escalated: "Escalated",
  referred: "Referred",
};

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  completed: "Completed",
  in_progress: "In progress",
  escalated: "Escalated",
  resolved: "Resolved",
  pending: "Pending",
};

export const DATE_RANGE_OPTIONS: { value: DateRangeKey; label: string; shortLabel: string }[] = [
  { value: "7d", label: "Last 7 days", shortLabel: "7 days" },
  { value: "30d", label: "Last 30 days", shortLabel: "30 days" },
  { value: "90d", label: "Last 90 days", shortLabel: "90 days" },
  { value: "all", label: "All time", shortLabel: "All time" },
];

export const CARD_RANGE_OPTIONS: { value: DateRangeKey; label: string }[] = [
  { value: "7d", label: "7 Days" },
  { value: "30d", label: "30 Days" },
  { value: "6m", label: "6 Months" },
  { value: "1y", label: "1 Year" },
];

export const DATE_RANGE_VALUES = ["7d", "30d", "90d", "6m", "1y", "all"] as const;

export function progressBarWidth(percent: number): number {
  return Math.max(0, Math.min(100, percent));
}

const RANGE_LOOKBACK_DAYS: Record<DateRangeKey, number | null> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "6m": 180,
  "1y": 365,
  all: null,
};

/** Start of the selected window (inclusive), or null for all time. */
export function getRangeStartDate(range: DateRangeKey, now: Date): Date | null {
  const days = RANGE_LOOKBACK_DAYS[range];
  if (days === null) return null;
  return new Date(now.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
}
