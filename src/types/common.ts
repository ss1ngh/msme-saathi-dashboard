export const AGENT_MODULES = [
  "Compliance Navigator",
  "Credit Readiness",
  "Market Access Navigator",
  "Business Setup",
  "Institutional Referral",
] as const;

export type AgentModule = (typeof AGENT_MODULES)[number];

export const CONVERSATION_STATUSES = [
  "completed",
  "active",
  "escalated",
  "referred",
] as const;

export type ConversationStatus = (typeof CONVERSATION_STATUSES)[number];

export const ACTIVITY_STATUSES = [
  "completed",
  "in_progress",
  "escalated",
  "resolved",
  "pending",
] as const;

export type ActivityStatus = (typeof ACTIVITY_STATUSES)[number];

export type DataSourceKind = "demo" | "live";
export type DataConnectionState = "demo" | "live" | "unavailable";

export type DateRangeKey = "7d" | "30d" | "90d" | "6m" | "1y" | "all";

export type SourceCitation = {
  title: string;
  url: string;
  publisher?: string;
  publishedAt?: string;
};

export type DataSourceMeta = {
  kind: DataSourceKind;
  generatedAt: string;
};
