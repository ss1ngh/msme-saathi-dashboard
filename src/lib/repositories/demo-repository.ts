import {
  buildDemoDataset,
  type DemoDataset,
  type DemoPartnerTotals,
} from "@/data/demo/dataset";
import { toIsoDate } from "@/lib/format";
import {
  PILOT_TARGETS,
  PROGRESS_LABELS,
  TIME_TO_ACTION_TARGET,
  progressBarWidth,
} from "@/lib/programme";
import type { ProgrammeRepository } from "@/lib/repositories/types";
import type {
  BusinessOwner,
  BusinessOwnerSummary,
} from "@/types/business-owner";
import type { Conversation } from "@/types/conversation";
import type {
  BusinessOwnerQuery,
  DashboardMetric,
  MetricKey,
  OverviewData,
  OverviewFilters,
  PartnerPerformance,
  ProgrammeProgressItem,
} from "@/types/dashboard";
import type { ActivityType, ProgrammeActivity } from "@/types/activity";
import {
  METRIC_DETAIL_PAGE_SIZE,
  type MetricDetail,
  type MetricDetailActivity,
  type MetricDetailOwner,
} from "@/types/metric-detail";
import type {
  ConversationStatus,
  DataSourceKind,
  DateRangeKey,
} from "@/types/common";

const RANGE_FACTOR: Record<DateRangeKey, number> = {
  all: 1,
  "1y": 1,
  "6m": 0.94,
  "90d": 0.82,
  "30d": 0.43,
  "7d": 0.14,
};

const RANGE_RATE_DELTA: Record<DateRangeKey, number> = {
  all: 0,
  "1y": 0,
  "6m": -0.5,
  "90d": -1,
  "30d": -2,
  "7d": -3,
};

const RANGE_DAYS: Record<DateRangeKey, number | null> = {
  all: null,
  "1y": 365,
  "6m": 180,
  "90d": 90,
  "30d": 30,
  "7d": 7,
};

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function getDemoRangeStart(range: DateRangeKey, now: Date): Date | null {
  const days = RANGE_DAYS[range];
  if (days === null) return null;
  return new Date(now.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
}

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

function aggregatePartnerTotals(
  partnerTotals: DemoPartnerTotals[],
  range: DateRangeKey,
): AggregatedTotals {
  const factor = RANGE_FACTOR[range];
  const rateDelta = RANGE_RATE_DELTA[range];
  const scaled = partnerTotals.map((totals) => {
    const consentingMsmes = Math.round(totals.consentingMsmes * factor);
    return {
      totals,
      consentingMsmes,
      profilesCompleted: Math.round(totals.profilesCompleted * factor),
      creditReadinessPacks: Math.round(totals.creditReadinessPacks * factor),
      complianceChecklists: Math.round(totals.complianceChecklists * factor),
      referrals: Math.round(totals.referrals * factor),
      escalationsTotal: Math.round(totals.escalationsTotal * factor),
      escalationsHandled: Math.round(totals.escalationsHandled * factor),
      advisedStepUsers: Math.round(totals.advisedStepUsers * factor),
      timeToActionReductionPct: clampPercent(totals.timeToActionReductionPct + rateDelta),
      satisfactionPct: clampPercent(totals.satisfactionPct + rateDelta),
    };
  });

  const sum = (pick: (entry: (typeof scaled)[number]) => number) =>
    scaled.reduce((acc, entry) => acc + pick(entry), 0);

  const weightedRate = (pick: (entry: (typeof scaled)[number]) => number) => {
    const weight = sum((entry) => entry.consentingMsmes);
    if (weight === 0) return 0;
    return round1(
      scaled.reduce((acc, entry) => acc + pick(entry) * entry.consentingMsmes, 0) / weight,
    );
  };

  return {
    consentingMsmes: sum((e) => e.consentingMsmes),
    profilesCompleted: sum((e) => e.profilesCompleted),
    creditReadinessPacks: sum((e) => e.creditReadinessPacks),
    complianceChecklists: sum((e) => e.complianceChecklists),
    referrals: sum((e) => e.referrals),
    escalationsTotal: sum((e) => e.escalationsTotal),
    escalationsHandled: sum((e) => e.escalationsHandled),
    advisedStepUsers: sum((e) => e.advisedStepUsers),
    timeToActionReductionPct: weightedRate((e) => e.timeToActionReductionPct),
    satisfactionPct: weightedRate((e) => e.satisfactionPct),
    byPartner: scaled.map((entry) => ({
      id: entry.totals.partnerId,
      name: "",
      channel: "",
      onboardedCount: entry.consentingMsmes,
    })),
  };
}

export function buildProgressItems(totals: AggregatedTotals): ProgrammeProgressItem[] {
  const advisedStepRate =
    totals.consentingMsmes > 0
      ? round1((totals.advisedStepUsers / totals.consentingMsmes) * 100)
      : 0;

  const entries: { key: keyof typeof PILOT_TARGETS; current: number }[] = [
    { key: "consentingMsmes", current: totals.consentingMsmes },
    { key: "profilesCompleted", current: totals.profilesCompleted },
    { key: "creditReadinessPacks", current: totals.creditReadinessPacks },
    { key: "complianceChecklists", current: totals.complianceChecklists },
    { key: "referrals", current: totals.referrals },
    { key: "advisedStepRate", current: advisedStepRate },
    { key: "satisfactionRate", current: totals.satisfactionPct },
  ];

  return entries.map(({ key, current }) => {
    const target = PILOT_TARGETS[key];
    const percent = round1((current / target) * 100);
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

function progressToTarget(key: keyof typeof PILOT_TARGETS, value: number): number {
  const target = PILOT_TARGETS[key];
  return round1((value / target) * 100);
}

export function buildMetrics(totals: AggregatedTotals): DashboardMetric[] {
  const advisedStepRate =
    totals.consentingMsmes > 0
      ? round1((totals.advisedStepUsers / totals.consentingMsmes) * 100)
      : 0;
  const escalationRate =
    totals.escalationsTotal > 0
      ? round1((totals.escalationsHandled / totals.escalationsTotal) * 100)
      : 0;

  return [
    {
      key: "consentingMsmes",
      label: "Consenting MSMEs",
      value: totals.consentingMsmes,
      unit: "count",
      target: PILOT_TARGETS.consentingMsmes,
      progressPercent: progressToTarget("consentingMsmes", totals.consentingMsmes),
      description:
        "Unique MSME owners who have given consent for MSME Saathi to use their data for programme support and monitoring.",
    },
    {
      key: "profilesCompleted",
      label: "Profiles Completed",
      value: totals.profilesCompleted,
      unit: "count",
      target: PILOT_TARGETS.profilesCompleted,
      progressPercent: progressToTarget("profilesCompleted", totals.profilesCompleted),
      description:
        "MSMEs that have completed their business profile and diagnostic, giving counsellors enough context to offer relevant support.",
    },
    {
      key: "creditReadinessPacks",
      label: "Credit-Readiness Packs",
      value: totals.creditReadinessPacks,
      unit: "count",
      target: PILOT_TARGETS.creditReadinessPacks,
      progressPercent: progressToTarget("creditReadinessPacks", totals.creditReadinessPacks),
      description:
        "Document and assessment packs generated to help an MSME prepare for a lender conversation. A pack is not a loan application or an approval.",
    },
    {
      key: "complianceChecklists",
      label: "Compliance Checklists",
      value: totals.complianceChecklists,
      unit: "count",
      target: PILOT_TARGETS.complianceChecklists,
      progressPercent: progressToTarget("complianceChecklists", totals.complianceChecklists),
      description:
        "Action checklists generated by the Compliance Navigator so owners know which registrations and filings to review. MSME Saathi does not file returns.",
    },
    {
      key: "referrals",
      label: "Institutional / Market Referrals",
      value: totals.referrals,
      unit: "count",
      target: PILOT_TARGETS.referrals,
      progressPercent: progressToTarget("referrals", totals.referrals),
      description:
        "Referred connections to institutions, schemes or market channels. Institutional referrals are created only after the required human approval.",
    },
    {
      key: "escalationsHandled",
      label: "Escalations Handled",
      value: totals.escalationsHandled,
      unit: "count",
      target: null,
      progressPercent: escalationRate,
      description:
        "Counsellor escalations raised by the platform that have been resolved. The bar shows the share of all raised escalations that were handled.",
      secondary: {
        label: "of",
        value: totals.escalationsHandled,
        total: totals.escalationsTotal,
      },
    },
    {
      key: "timeToActionReduction",
      label: "Time to Next Relevant Action",
      value: totals.timeToActionReductionPct,
      unit: "percent",
      target: TIME_TO_ACTION_TARGET,
      progressPercent: round1((totals.timeToActionReductionPct / TIME_TO_ACTION_TARGET) * 100),
      description:
        "Reduction in the time between an owner's question and their next relevant action, compared with the baseline journey. A larger reduction is a positive outcome; the pilot target is 25%.",
    },
    {
      key: "advisedStepRate",
      label: "Users Taking an Advised Step",
      value: advisedStepRate,
      unit: "percent",
      target: PILOT_TARGETS.advisedStepRate,
      progressPercent: progressToTarget("advisedStepRate", advisedStepRate),
      description:
        "Share of consenting MSME owners who completed at least one step recommended by MSME Saathi, such as gathering documents or updating a registration.",
    },
  ];
}

function matchesSearch(owner: BusinessOwner, q: string): boolean {
  const query = q.trim().toLowerCase();
  if (!query) return true;
  const textMatch =
    owner.name.toLowerCase().includes(query) ||
    owner.businessName.toLowerCase().includes(query) ||
    owner.email.toLowerCase().includes(query) ||
    owner.phone.toLowerCase().includes(query);
  if (textMatch) return true;

  const digits = query.replace(/\D/g, "");
  if (digits.length < 3) return false;
  return owner.phone.replace(/\D/g, "").includes(digits);
}

function matchesDateRange(isoDate: string, from?: string, to?: string): boolean {
  const date = toIsoDate(isoDate);
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

function compareNullsLast(
  a: string | number | null,
  b: string | number | null,
  direction: "asc" | "desc",
): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  const order = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));
  return direction === "asc" ? order : -order;
}

function sortSummaries(
  items: BusinessOwnerSummary[],
  query: BusinessOwnerQuery,
): BusinessOwnerSummary[] {
  return [...items].sort((a, b) => {
    let result: number;
    switch (query.sortBy) {
      case "name":
        result = compareNullsLast(a.name, b.name, query.sortDir);
        break;
      case "businessName":
        result = compareNullsLast(a.businessName, b.businessName, query.sortDir);
        break;
      case "location":
        result = compareNullsLast(a.location, b.location, query.sortDir);
        break;
      case "conversationCount":
        result = compareNullsLast(a.conversationCount, b.conversationCount, query.sortDir);
        break;
      case "latestStatus":
        result = compareNullsLast(a.latestStatus, b.latestStatus, query.sortDir);
        break;
      case "lastInteractionAt":
      default:
        result = compareNullsLast(a.lastInteractionAt, b.lastInteractionAt, query.sortDir);
        break;
    }
    return result !== 0 ? result : a.name.localeCompare(b.name);
  });
}

function filterConversationsForOwner(
  conversations: Conversation[],
  query: BusinessOwnerQuery,
): Conversation[] {
  return conversations
    .filter((conversation) => {
      if (query.agent && conversation.agent !== query.agent) return false;
      if (query.status && conversation.status !== query.status) return false;
      return matchesDateRange(conversation.lastMessageAt, query.from, query.to);
    })
    .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
}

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

export const OWNER_METRIC_KEYS: MetricKey[] = [
  "consentingMsmes",
  "profilesCompleted",
  "advisedStepRate",
];

function buildDemoMetricDetail(
  dataset: DemoDataset,
  metricKey: MetricKey,
  filters: OverviewFilters,
  page: number,
): MetricDetail {
  const generatedAt = dataset.now.toISOString();
  const partnerById = new Map(dataset.partners.map((partner) => [partner.id, partner]));
  const ownerById = new Map(dataset.owners.map((owner) => [owner.id, owner]));
  const rangeStart = getDemoRangeStart(filters.range, dataset.now);

  const activitiesInScope = dataset.activities.filter((activity) => {
    const owner = ownerById.get(activity.businessOwnerId);
    if (!owner) return false;
    if (filters.partnerId && owner.partnerId !== filters.partnerId) return false;
    return !rangeStart || new Date(activity.createdAt) >= rangeStart;
  });

  const paginate = <T,>(items: T[]) => {
    const total = items.length;
    const totalPages = Math.ceil(total / METRIC_DETAIL_PAGE_SIZE);
    const currentPage = totalPages === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
    const start = (currentPage - 1) * METRIC_DETAIL_PAGE_SIZE;
    return {
      items: items.slice(start, start + METRIC_DETAIL_PAGE_SIZE),
      total,
      page: currentPage,
      totalPages,
    };
  };

  const base = {
    dataSource: "demo" as const,
    generatedAt,
    filters,
    metricKey,
    pageSize: METRIC_DETAIL_PAGE_SIZE,
  };

  if (OWNER_METRIC_KEYS.includes(metricKey)) {
    let owners: MetricDetailOwner[];

    if (metricKey === "consentingMsmes") {
      owners = dataset.owners
        .filter((owner) => {
          if (filters.partnerId && owner.partnerId !== filters.partnerId) return false;
          return !rangeStart || new Date(owner.createdAt) >= rangeStart;
        })
        .map((owner) => ({
          ...owner,
          partnerName: partnerById.get(owner.partnerId)?.name ?? owner.partnerId,
          reference: "Owner onboarded",
          referenceAt: owner.createdAt,
        }));
    } else {
      // Activities are newest first, so the first match per owner is the latest one.
      const latestByOwner = new Map<string, ProgrammeActivity>();
      activitiesInScope.forEach((activity) => {
        const qualifies =
          metricKey === "profilesCompleted"
            ? activity.activityType === "Business profile completed"
            : activity.status === "completed" &&
              activity.activityType !== "Business profile completed";
        if (!qualifies || latestByOwner.has(activity.businessOwnerId)) return;
        latestByOwner.set(activity.businessOwnerId, activity);
      });

      owners = [...latestByOwner.values()].flatMap((activity) => {
        const owner = ownerById.get(activity.businessOwnerId);
        if (!owner) return [];
        return [
          {
            ...owner,
            partnerName: partnerById.get(owner.partnerId)?.name ?? owner.partnerId,
            reference: activity.activityType,
            referenceAt: activity.createdAt,
          },
        ];
      });
    }

    owners.sort(
      (a, b) =>
        (b.referenceAt ?? "").localeCompare(a.referenceAt ?? "") ||
        a.name.localeCompare(b.name),
    );
    const result = paginate(owners);
    return { ...base, ...result, kind: "owners" };
  }

  const allowedTypes = new Set(METRIC_ACTIVITY_TYPES[metricKey]);
  const rows: MetricDetailActivity[] = activitiesInScope
    .filter((activity) => allowedTypes.has(activity.activityType))
    .flatMap((activity) => {
      const owner = ownerById.get(activity.businessOwnerId);
      if (!owner) return [];
      return [
        {
          ...activity,
          ownerPhone: owner.phone,
          ownerEmail: owner.email,
          ownerLocation: owner.location,
          ownerIndustry: owner.industry,
          partnerName: partnerById.get(owner.partnerId)?.name ?? owner.partnerId,
        },
      ];
    })
    .sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
    );
  const result = paginate(rows);
  return { ...base, ...result, kind: "activities" };
}

export type DemoRepositoryOptions = {
  now?: () => Date;
};

export function createDemoRepository(
  options: DemoRepositoryOptions = {},
): ProgrammeRepository {
  const now = options.now ?? (() => new Date());
  const dataSource: DataSourceKind = "demo";

  return {
    dataSource,

    async getPartners() {
      return buildDemoDataset(now()).partners;
    },

    async getOverview(filters): Promise<OverviewData> {
      const dataset: DemoDataset = buildDemoDataset(now());
      const generatedAt = dataset.now.toISOString();
      const partnerTotals = filters.partnerId
        ? dataset.partnerTotals.filter((entry) => entry.partnerId === filters.partnerId)
        : dataset.partnerTotals;

      const totals = aggregatePartnerTotals(partnerTotals, filters.range);
      const partnerById = new Map(dataset.partners.map((partner) => [partner.id, partner]));
      const ownerById = new Map(dataset.owners.map((owner) => [owner.id, owner]));

      const partnerPerformance: PartnerPerformance[] = totals.byPartner.map((entry) => {
        const partner = partnerById.get(entry.id);
        return {
          id: entry.id,
          name: partner?.name ?? entry.id,
          channel: partner?.channel ?? "",
          onboardedCount: entry.onboardedCount,
        };
      });

      const rangeStart = getDemoRangeStart(filters.range, dataset.now);
      const recentActivity: ProgrammeActivity[] = dataset.activities
        .filter((activity) => {
          if (rangeStart && new Date(activity.createdAt) < rangeStart) return false;
          if (!filters.partnerId) return true;
          return ownerById.get(activity.businessOwnerId)?.partnerId === filters.partnerId;
        })
        .slice(0, 8);

      return {
        dataSource,
        generatedAt,
        filters,
        partners: dataset.partners,
        metrics: buildMetrics(totals),
        progress: buildProgressItems(totals),
        partnerPerformance,
        recentActivity,
      };
    },

    async getMetricDetail(metricKey, filters, page) {
      return buildDemoMetricDetail(buildDemoDataset(now()), metricKey, filters, page);
    },

    async searchBusinessOwners(query) {
      const dataset = buildDemoDataset(now());
      const generatedAt = dataset.now.toISOString();
      const conversationsByOwner = new Map<string, Conversation[]>();
      dataset.conversations.forEach((conversation) => {
        const list = conversationsByOwner.get(conversation.businessOwnerId) ?? [];
        list.push(conversation);
        conversationsByOwner.set(conversation.businessOwnerId, list);
      });

      const summaries: BusinessOwnerSummary[] = [];
      dataset.owners.forEach((owner) => {
        if (!matchesSearch(owner, query.q ?? "")) return;
        const matching = filterConversationsForOwner(
          conversationsByOwner.get(owner.id) ?? [],
          query,
        );
        // Owners only appear when they have at least one matching conversation.
        if (matching.length === 0) return;
        summaries.push({
          ...owner,
          conversationCount: matching.length,
          latestStatus: matching[0].status as ConversationStatus,
          lastInteractionAt: matching[0].lastMessageAt,
        });
      });

      const sorted = sortSummaries(summaries, query);
      const total = sorted.length;
      const totalPages = Math.ceil(total / query.pageSize);
      const page = totalPages === 0 ? 1 : Math.min(Math.max(1, query.page), totalPages);
      const start = (page - 1) * query.pageSize;
      const items = sorted.slice(start, start + query.pageSize);

      return {
        dataSource,
        generatedAt,
        items,
        total,
        page,
        pageSize: query.pageSize,
        totalPages,
        query: { ...query, page },
      };
    },

    async getOwnerWithConversations(ownerId) {
      const dataset = buildDemoDataset(now());
      const owner = dataset.owners.find((entry) => entry.id === ownerId);
      if (!owner) return null;
      const conversations = dataset.conversations
        .filter((conversation) => conversation.businessOwnerId === ownerId)
        .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
      return { owner, conversations };
    },

    async getConversationDetail(conversationId) {
      const dataset = buildDemoDataset(now());
      const conversation = dataset.conversations.find((entry) => entry.id === conversationId);
      if (!conversation) return null;
      const owner = dataset.owners.find((entry) => entry.id === conversation.businessOwnerId);
      if (!owner) return null;
      return {
        dataSource,
        generatedAt: dataset.now.toISOString(),
        conversation,
        owner,
        messages: dataset.messagesByConversation[conversationId] ?? [],
      };
    },
  };
}
