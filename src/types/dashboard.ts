import type {
  AgentModule,
  ConversationStatus,
  DataSourceKind,
  DateRangeKey,
} from "@/types/common";
import type { ProgrammeActivity } from "@/types/activity";

export const METRIC_KEYS = [
  "consentingMsmes",
  "profilesCompleted",
  "creditReadinessPacks",
  "complianceChecklists",
  "referrals",
  "escalationsHandled",
  "timeToActionReduction",
  "advisedStepRate",
] as const;

export type MetricKey = (typeof METRIC_KEYS)[number];

export type ProgressKey =
  | "consentingMsmes"
  | "profilesCompleted"
  | "creditReadinessPacks"
  | "complianceChecklists"
  | "referrals"
  | "advisedStepRate"
  | "satisfactionRate";

export type MetricUnit = "count" | "percent";

export type DashboardMetric = {
  key: MetricKey;
  label: string;
  value: number;
  unit: MetricUnit;
  target: number | null;
  /** Progress toward target, 0–100+ (not capped). Null when there is no target. */
  progressPercent: number | null;
  /** Optional value-relative bar width (0–100) for API-mode cards so bars match the displayed number. */
  barPercent?: number;
  description: string;
  secondary?: {
    label: string;
    value: number;
    total: number;
  };
};

export type ProgrammeProgressItem = {
  key: ProgressKey;
  label: string;
  current: number;
  target: number;
  unit: MetricUnit;
  /** Uncapped percentage: (current / target) * 100. */
  percent: number;
  /** Visual bar width, capped at 100. */
  barPercent: number;
};

export type Partner = {
  id: string;
  name: string;
  channel: string;
};

export type PartnerPerformance = Partner & {
  onboardedCount: number;
};

export type OverviewFilters = {
  range: DateRangeKey;
  partnerId: string | null;
};

export type OverviewData = {
  dataSource: DataSourceKind;
  generatedAt: string;
  filters: OverviewFilters;
  partners: Partner[];
  metrics: DashboardMetric[];
  progress: ProgrammeProgressItem[];
  partnerPerformance: PartnerPerformance[];
  recentActivity: ProgrammeActivity[];
};

export type BusinessOwnerSortField =
  | "name"
  | "businessName"
  | "location"
  | "conversationCount"
  | "lastInteractionAt"
  | "latestStatus";

export type BusinessOwnerQuery = {
  q?: string;
  agent?: AgentModule;
  status?: ConversationStatus;
  from?: string;
  to?: string;
  page: number;
  pageSize: number;
  sortBy: BusinessOwnerSortField;
  sortDir: "asc" | "desc";
};
