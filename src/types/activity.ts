import type { ActivityStatus, AgentModule } from "@/types/common";

export const ACTIVITY_TYPES = [
  "Business profile completed",
  "Compliance checklist generated",
  "Credit-readiness pack generated",
  "Market access guidance requested",
  "Business Setup pack completed",
  "Institutional referral created",
  "Counsellor escalation raised",
  "Counsellor escalation resolved",
  "Counsellor escalation closed",
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export type ProgrammeActivity = {
  id: string;
  businessOwnerId: string;
  businessOwnerName: string;
  businessName: string;
  activityType: ActivityType;
  module: AgentModule;
  status: ActivityStatus;
  createdAt: string;
  contentVersion?: string;
  ruleVersion?: string;
};
