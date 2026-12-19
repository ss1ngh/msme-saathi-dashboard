import {
  buildDemoDataset,
  type DemoDataset,
  type DemoPartnerTotals,
} from "@/data/demo/dataset";
import { toIsoDate } from "@/lib/format";
import { getRangeStartDate } from "@/lib/programme";
import {
  buildMetrics,
  buildProgressItems,
  METRIC_ACTIVITY_TYPES,
  OWNER_METRIC_KEYS,
  round1,
  type AggregatedTotals,
} from "@/lib/metrics";
import type { ProgrammeRepository } from "@/lib/repositories/types";
import type { BusinessOwner, BusinessOwnerSummary } from "@/types/business-owner";
import type { Conversation } from "@/types/conversation";
import type {
  BusinessOwnerQuery,
  MetricKey,
  OverviewData,
  OverviewFilters,
  PartnerPerformance,
} from "@/types/dashboard";
import type { ProgrammeActivity } from "@/types/activity";
import {
  METRIC_DETAIL_PAGE_SIZE,
  type MetricDetail,
  type MetricDetailActivity,
  type MetricDetailOwner,
} from "@/types/metric-detail";
import type { ConversationStatus, DataSourceKind, DateRangeKey } from "@/types/common";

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

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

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

function buildDemoMetricDetail(
  dataset: DemoDataset,
  metricKey: MetricKey,
  filters: OverviewFilters,
  page: number,
): MetricDetail {
  const generatedAt = dataset.now.toISOString();
  const partnerById = new Map(dataset.partners.map((partner) => [partner.id, partner]));
  const ownerById = new Map(dataset.owners.map((owner) => [owner.id, owner]));
  const rangeStart = getRangeStartDate(filters.range, dataset.now);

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

      const rangeStart = getRangeStartDate(filters.range, dataset.now);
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
