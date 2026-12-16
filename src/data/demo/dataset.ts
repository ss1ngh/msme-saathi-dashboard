import type {
  ActivityStatus,
  AgentModule,
  ConversationStatus,
} from "@/types/common";
import type { ActivityType, ProgrammeActivity } from "@/types/activity";
import type { BusinessOwner } from "@/types/business-owner";
import type { Conversation, Message } from "@/types/conversation";
import type { Partner } from "@/types/dashboard";
import { SCENARIO_BY_ID } from "@/data/demo/transcripts";

export type DemoPartnerTotals = {
  partnerId: string;
  consentingMsmes: number;
  profilesCompleted: number;
  creditReadinessPacks: number;
  complianceChecklists: number;
  referrals: number;
  escalationsTotal: number;
  escalationsHandled: number;
  advisedStepUsers: number;
  /** Period reduction in time to next relevant action, in percent. */
  timeToActionReductionPct: number;
  /** Sampled satisfaction, in percent. */
  satisfactionPct: number;
};

export type DemoDataset = {
  now: Date;
  partners: Partner[];
  partnerTotals: DemoPartnerTotals[];
  owners: BusinessOwner[];
  conversations: Conversation[];
  messagesByConversation: Record<string, Message[]>;
  activities: ProgrammeActivity[];
};

/** Illustrative pilot totals only. These are never shown as live data. */
export const DEMO_PARTNERS: Partner[] = [
  { id: "partner-a", name: "Partner A", channel: "Bank partnership" },
  { id: "partner-b", name: "Partner B", channel: "Industry association" },
  { id: "partner-c", name: "Partner C", channel: "Government facilitation centre" },
  { id: "partner-d", name: "Partner D", channel: "Counsellor network" },
];

export const DEMO_PARTNER_TOTALS: DemoPartnerTotals[] = [
  {
    partnerId: "partner-a",
    consentingMsmes: 61,
    profilesCompleted: 48,
    creditReadinessPacks: 21,
    complianceChecklists: 17,
    referrals: 9,
    escalationsTotal: 12,
    escalationsHandled: 11,
    advisedStepUsers: 42,
    timeToActionReductionPct: 24,
    satisfactionPct: 84,
  },
  {
    partnerId: "partner-b",
    consentingMsmes: 55,
    profilesCompleted: 44,
    creditReadinessPacks: 19,
    complianceChecklists: 16,
    referrals: 8,
    escalationsTotal: 11,
    escalationsHandled: 10,
    advisedStepUsers: 37,
    timeToActionReductionPct: 22,
    satisfactionPct: 82,
  },
  {
    partnerId: "partner-c",
    consentingMsmes: 52,
    profilesCompleted: 41,
    creditReadinessPacks: 17,
    complianceChecklists: 14,
    referrals: 7,
    escalationsTotal: 10,
    escalationsHandled: 9,
    advisedStepUsers: 35,
    timeToActionReductionPct: 21,
    satisfactionPct: 81,
  },
  {
    partnerId: "partner-d",
    consentingMsmes: 46,
    profilesCompleted: 35,
    creditReadinessPacks: 14,
    complianceChecklists: 11,
    referrals: 5,
    escalationsTotal: 8,
    escalationsHandled: 6,
    advisedStepUsers: 31,
    timeToActionReductionPct: 20,
    satisfactionPct: 80,
  },
];

type OwnerSeed = {
  name: string;
  businessName: string;
  phone: string;
  email: string;
  location: string;
  industry: string;
  partnerId: string;
  businessType: string;
};

const OWNER_SEEDS: OwnerSeed[] = [
  {
    name: "Rajesh Kumar",
    businessName: "Kumar Textiles",
    phone: "+91 98765 43210",
    email: "rajesh.kumar@example.com",
    location: "Kanpur, Uttar Pradesh",
    industry: "Textile manufacturing",
    partnerId: "partner-a",
    businessType: "textile manufacturing",
  },
  {
    name: "Priya Sharma",
    businessName: "Sharma Food Products",
    phone: "+91 98200 11223",
    email: "priya.sharma@example.com",
    location: "Lucknow, Uttar Pradesh",
    industry: "Food processing",
    partnerId: "partner-b",
    businessType: "food processing",
  },
  {
    name: "Amit Verma",
    businessName: "Verma Manufacturing",
    phone: "+91 98110 33445",
    email: "amit.verma@example.com",
    location: "Noida, Uttar Pradesh",
    industry: "Auto components",
    partnerId: "partner-c",
    businessType: "auto component manufacturing",
  },
  {
    name: "Neha Gupta",
    businessName: "Gupta Handicrafts",
    phone: "+91 98370 55667",
    email: "neha.gupta@example.com",
    location: "Agra, Uttar Pradesh",
    industry: "Handicrafts",
    partnerId: "partner-d",
    businessType: "handicrafts",
  },
  {
    name: "Suresh Patel",
    businessName: "Patel Engineering Works",
    phone: "+91 98980 77889",
    email: "suresh.patel@example.com",
    location: "Ahmedabad, Gujarat",
    industry: "Precision engineering",
    partnerId: "partner-a",
    businessType: "precision engineering",
  },
  {
    name: "Meera Iyer",
    businessName: "Iyer Spice Gardens",
    phone: "+91 98430 22110",
    email: "meera.iyer@example.com",
    location: "Coimbatore, Tamil Nadu",
    industry: "Spice processing",
    partnerId: "partner-b",
    businessType: "spice processing",
  },
  {
    name: "Arjun Reddy",
    businessName: "Deccan Auto Components",
    phone: "+91 98490 44332",
    email: "arjun.reddy@example.com",
    location: "Hyderabad, Telangana",
    industry: "Auto components",
    partnerId: "partner-c",
    businessType: "auto component manufacturing",
  },
  {
    name: "Kavita Joshi",
    businessName: "Joshi Organic Foods",
    phone: "+91 98220 66554",
    email: "kavita.joshi@example.com",
    location: "Pune, Maharashtra",
    industry: "Organic food",
    partnerId: "partner-d",
    businessType: "organic food processing",
  },
  {
    name: "Sanjay Singh",
    businessName: "Bundelkhand Agro Mills",
    phone: "+91 98390 88776",
    email: "sanjay.singh@example.com",
    location: "Jhansi, Uttar Pradesh",
    industry: "Agro processing",
    partnerId: "partner-a",
    businessType: "agro processing",
  },
  {
    name: "Farida Khan",
    businessName: "Crescent Leather Crafts",
    phone: "+91 98300 10998",
    email: "farida.khan@example.com",
    location: "Kolkata, West Bengal",
    industry: "Leather goods",
    partnerId: "partner-b",
    businessType: "leather goods manufacturing",
  },
  {
    name: "Deepak Meena",
    businessName: "Jaipur Stone Studio",
    phone: "+91 98290 32109",
    email: "deepak.meena@example.com",
    location: "Jaipur, Rajasthan",
    industry: "Stone carving",
    partnerId: "partner-c",
    businessType: "stone carving",
  },
  {
    name: "Lakshmi Nair",
    businessName: "Kerala Coir Collective",
    phone: "+91 98470 54321",
    email: "lakshmi.nair@example.com",
    location: "Kochi, Kerala",
    industry: "Coir products",
    partnerId: "partner-d",
    businessType: "coir products",
  },
];

const OWNER_SCENARIOS: [string, string][] = [
  ["compliance-1", "credit-1"],
  ["market-1", "setup-1"],
  ["referral-1", "compliance-2"],
  ["credit-2", "market-2"],
  ["setup-2", "referral-2"],
  ["compliance-1", "credit-2"],
  ["market-1", "referral-1"],
  ["setup-1", "compliance-2"],
  ["credit-1", "market-2"],
  ["referral-2", "setup-2"],
  ["compliance-2", "market-1"],
  ["credit-2", "setup-1"],
];

const LATEST_STATUS_CYCLE: ConversationStatus[] = [
  "active",
  "referred",
  "escalated",
  "completed",
];

const ACTIVITY_SEEDS: {
  ownerIndex: number;
  activityType: ActivityType;
  module: AgentModule;
  status: ActivityStatus;
  hoursAgo: number;
  contentVersion?: string;
  ruleVersion?: string;
}[] = [
  { ownerIndex: 0, activityType: "Business profile completed", module: "Business Setup", status: "completed", hoursAgo: 2, contentVersion: "v2.4", ruleVersion: "v1.8" },
  { ownerIndex: 1, activityType: "Credit-readiness pack generated", module: "Credit Readiness", status: "completed", hoursAgo: 5, contentVersion: "v1.6", ruleVersion: "v2.1" },
  { ownerIndex: 2, activityType: "Counsellor escalation raised", module: "Institutional Referral", status: "escalated", hoursAgo: 9, ruleVersion: "v1.2" },
  { ownerIndex: 3, activityType: "Compliance checklist generated", module: "Compliance Navigator", status: "completed", hoursAgo: 14, contentVersion: "v3.0", ruleVersion: "v2.3" },
  { ownerIndex: 4, activityType: "Market access guidance requested", module: "Market Access Navigator", status: "in_progress", hoursAgo: 20, contentVersion: "v1.3" },
  { ownerIndex: 5, activityType: "Institutional referral created", module: "Institutional Referral", status: "completed", hoursAgo: 26, contentVersion: "v1.1", ruleVersion: "v1.2" },
  { ownerIndex: 6, activityType: "Counsellor escalation resolved", module: "Institutional Referral", status: "resolved", hoursAgo: 31, ruleVersion: "v1.2" },
  { ownerIndex: 7, activityType: "Business Setup pack completed", module: "Business Setup", status: "completed", hoursAgo: 40, contentVersion: "v2.0", ruleVersion: "v1.8" },
  { ownerIndex: 8, activityType: "Credit-readiness pack generated", module: "Credit Readiness", status: "completed", hoursAgo: 49, contentVersion: "v1.6", ruleVersion: "v2.1" },
  { ownerIndex: 9, activityType: "Compliance checklist generated", module: "Compliance Navigator", status: "completed", hoursAgo: 58, contentVersion: "v3.0", ruleVersion: "v2.3" },
  { ownerIndex: 10, activityType: "Business profile completed", module: "Business Setup", status: "completed", hoursAgo: 70, contentVersion: "v2.4", ruleVersion: "v1.8" },
  { ownerIndex: 11, activityType: "Market access guidance requested", module: "Market Access Navigator", status: "completed", hoursAgo: 82, contentVersion: "v1.3" },
  { ownerIndex: 0, activityType: "Compliance checklist generated", module: "Compliance Navigator", status: "completed", hoursAgo: 96, contentVersion: "v3.0", ruleVersion: "v2.3" },
  { ownerIndex: 1, activityType: "Business profile completed", module: "Business Setup", status: "completed", hoursAgo: 110, contentVersion: "v2.4", ruleVersion: "v1.8" },
  { ownerIndex: 3, activityType: "Institutional referral created", module: "Institutional Referral", status: "pending", hoursAgo: 125, contentVersion: "v1.1", ruleVersion: "v1.2" },
  { ownerIndex: 4, activityType: "Credit-readiness pack generated", module: "Credit Readiness", status: "completed", hoursAgo: 140, contentVersion: "v1.6", ruleVersion: "v2.1" },
];

function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function fillTemplate(template: string, ctx: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => ctx[key] ?? match);
}

export function buildDemoDataset(now: Date = new Date()): DemoDataset {
  const owners: BusinessOwner[] = [];
  const conversations: Conversation[] = [];
  const messagesByConversation: Record<string, Message[]> = {};

  OWNER_SEEDS.forEach((seed, ownerIndex) => {
    const ownerId = `owner-${ownerIndex + 1}`;
    const scenarioIds = OWNER_SCENARIOS[ownerIndex];
    const ctx = {
      firstName: seed.name.split(" ")[0],
      businessName: seed.businessName,
      businessType: seed.businessType,
      location: seed.location,
    };

    let latestInteraction = addHours(now, -1000);

    scenarioIds.forEach((scenarioId, conversationIndex) => {
      const scenario = SCENARIO_BY_ID[scenarioId];
      const conversationId = `conv-${ownerIndex + 1}-${conversationIndex + 1}`;
      const newerHoursAgo = 4 + ownerIndex * 7;
      const olderExtraDays = 48 + (ownerIndex % 3) * 12;
      const hoursAgo =
        conversationIndex === 1
          ? newerHoursAgo
          : newerHoursAgo + olderExtraDays;
      const lastMessageAt = addHours(now, -hoursAgo);
      const status: ConversationStatus =
        conversationIndex === 1
          ? LATEST_STATUS_CYCLE[ownerIndex % LATEST_STATUS_CYCLE.length]
          : "completed";

      const messageOffsets = [-90, -86, -61, -57, -26, 0];
      const messages: Message[] = [];
      scenario.exchanges.forEach((exchange, exchangeIndex) => {
        messages.push({
          id: `${conversationId}-m${exchangeIndex * 2 + 1}`,
          conversationId,
          sender: "user",
          content: fillTemplate(exchange.user, ctx),
          timestamp: addMinutes(lastMessageAt, messageOffsets[exchangeIndex * 2]).toISOString(),
        });
        messages.push({
          id: `${conversationId}-m${exchangeIndex * 2 + 2}`,
          conversationId,
          sender: "assistant",
          content: fillTemplate(exchange.assistant, ctx),
          timestamp: addMinutes(lastMessageAt, messageOffsets[exchangeIndex * 2 + 1]).toISOString(),
          ...(exchange.sources?.length ? { sources: exchange.sources } : {}),
          metadata: { demo: true, scenarioId },
        });
      });

      messagesByConversation[conversationId] = messages;
      conversations.push({
        id: conversationId,
        businessOwnerId: ownerId,
        title: scenario.title,
        agent: scenario.agent,
        status,
        startedAt: messages[0].timestamp,
        lastMessageAt: lastMessageAt.toISOString(),
        messageCount: messages.length,
      });

      if (lastMessageAt > latestInteraction) latestInteraction = lastMessageAt;
    });

    owners.push({
      id: ownerId,
      name: seed.name,
      businessName: seed.businessName,
      phone: seed.phone,
      email: seed.email,
      location: seed.location,
      industry: seed.industry,
      partnerId: seed.partnerId,
      createdAt: addHours(now, -(30 + ownerIndex * 4) * 24).toISOString(),
      lastInteractionAt: latestInteraction.toISOString(),
    });
  });

  const activities: ProgrammeActivity[] = ACTIVITY_SEEDS.map((seed, index) => {
    const owner = owners[seed.ownerIndex];
    return {
      id: `activity-${index + 1}`,
      businessOwnerId: owner.id,
      businessOwnerName: owner.name,
      businessName: owner.businessName,
      activityType: seed.activityType,
      module: seed.module,
      status: seed.status,
      createdAt: addHours(now, -seed.hoursAgo).toISOString(),
      ...(seed.contentVersion ? { contentVersion: seed.contentVersion } : {}),
      ...(seed.ruleVersion ? { ruleVersion: seed.ruleVersion } : {}),
    };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    now,
    partners: DEMO_PARTNERS,
    partnerTotals: DEMO_PARTNER_TOTALS,
    owners,
    conversations,
    messagesByConversation,
    activities,
  };
}
