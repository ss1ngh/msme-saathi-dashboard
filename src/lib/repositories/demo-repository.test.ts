import { describe, expect, it } from "vitest";
import { buildDemoDataset } from "@/data/demo/dataset";
import { fillTemplate } from "@/data/demo/dataset";
import { createDemoRepository } from "@/lib/repositories/demo-repository";
import type { BusinessOwnerQuery } from "@/types/dashboard";

const NOW = new Date("2026-12-16T12:00:00.000Z");
const repo = createDemoRepository({ now: () => NOW });

const baseQuery: BusinessOwnerQuery = {
  page: 1,
  pageSize: 8,
  sortBy: "lastInteractionAt",
  sortDir: "desc",
};

function metricMap(metrics: Awaited<ReturnType<typeof repo.getOverview>>["metrics"]) {
  return Object.fromEntries(metrics.map((metric) => [metric.key, metric]));
}

describe("demo repository — overview", () => {
  it("matches the illustrative SIDBI figures for all-time, all partners", async () => {
    const data = await repo.getOverview({ range: "all", partnerId: null });
    const metrics = metricMap(data.metrics);
    const progress = Object.fromEntries(data.progress.map((item) => [item.key, item]));

    expect(data.dataSource).toBe("demo");
    expect(metrics.consentingMsmes.value).toBe(214);
    expect(metrics.profilesCompleted.value).toBe(168);
    expect(metrics.creditReadinessPacks.value).toBe(71);
    expect(metrics.complianceChecklists.value).toBe(58);
    expect(metrics.referrals.value).toBe(29);
    expect(metrics.escalationsHandled.value).toBe(36);
    expect(metrics.escalationsHandled.secondary).toEqual({
      label: "of",
      value: 36,
      total: 41,
    });
    expect(metrics.escalationsHandled.progressPercent).toBeCloseTo(87.8, 1);
    expect(metrics.timeToActionReduction.value).toBe(21.9);
    expect(metrics.advisedStepRate.value).toBe(67.8);
    expect(progress.satisfactionRate.current).toBe(81.9);

    // Raw values stay exact; only the visual bar is capped at 100%.
    expect(progress.satisfactionRate.percent).toBeCloseTo(102.4, 1);
    expect(progress.satisfactionRate.barPercent).toBe(100);
    expect(progress.consentingMsmes.percent).toBeCloseTo(42.8, 1);
    expect(progress.consentingMsmes.barPercent).toBeCloseTo(42.8, 1);
    expect(progress.profilesCompleted.percent).toBeCloseTo(56, 1);
    expect(progress.advisedStepRate.percent).toBeCloseTo(96.9, 1);
    expect(progress.advisedStepRate.barPercent).toBeCloseTo(96.9, 1);

    expect(data.partnerPerformance.map((partner) => partner.onboardedCount)).toEqual([
      61, 55, 52, 46,
    ]);
    expect(data.partnerPerformance.reduce((sum, p) => sum + p.onboardedCount, 0)).toBe(214);
    expect(data.recentActivity).toHaveLength(8);
  });

  it("recomputes KPIs, progress and the chart for a partner filter", async () => {
    const data = await repo.getOverview({ range: "all", partnerId: "partner-a" });
    const metrics = metricMap(data.metrics);
    expect(metrics.consentingMsmes.value).toBe(61);
    expect(metrics.profilesCompleted.value).toBe(48);
    expect(metrics.timeToActionReduction.value).toBe(24);
    expect(data.partnerPerformance).toHaveLength(1);
    expect(data.partnerPerformance[0]).toMatchObject({
      id: "partner-a",
      name: "Partner A",
      onboardedCount: 61,
    });
    expect(new Set(data.recentActivity.map((activity) => activity.businessOwnerId))).toEqual(
      new Set(["owner-1", "owner-5", "owner-9"]),
    );
    expect(data.recentActivity).toHaveLength(5);
  });

  it("recomputes values for a shorter date range and marks demo data", async () => {
    const data = await repo.getOverview({ range: "7d", partnerId: null });
    const metrics = metricMap(data.metrics);
    expect(data.dataSource).toBe("demo");
    expect(metrics.consentingMsmes.value).toBe(
      Math.round(61 * 0.14) +
        Math.round(55 * 0.14) +
        Math.round(52 * 0.14) +
        Math.round(46 * 0.14),
    );
    expect(metrics.consentingMsmes.value).toBeLessThan(214);
    expect(metrics.timeToActionReduction.value).toBeLessThan(21.9);
    expect(data.metrics).toHaveLength(8);
    expect(data.progress).toHaveLength(7);
  });

  it("supports six-month and one-year ranges for the card-level selectors", async () => {
    const sixMonths = await repo.getOverview({ range: "6m", partnerId: null });
    const oneYear = await repo.getOverview({ range: "1y", partnerId: null });
    const allTime = await repo.getOverview({ range: "all", partnerId: null });
    const onboarded = (data: typeof sixMonths) =>
      data.partnerPerformance.reduce((sum, partner) => sum + partner.onboardedCount, 0);

    expect(onboarded(sixMonths)).toBe(201);
    expect(onboarded(oneYear)).toBe(214);
    expect(onboarded(allTime)).toBe(214);
    expect(sixMonths.progress).toHaveLength(7);
    const metric = (data: typeof sixMonths, key: string) =>
      data.metrics.find((entry) => entry.key === key)?.value ?? 0;
    expect(metric(sixMonths, "timeToActionReduction")).toBeLessThan(
      metric(oneYear, "timeToActionReduction"),
    );
  });

  it("returns zeros and an empty activity list for an unknown partner without falling back", async () => {
    const data = await repo.getOverview({ range: "all", partnerId: "does-not-exist" });
    expect(data.dataSource).toBe("demo");
    expect(data.metrics.every((metric) => metric.value === 0)).toBe(true);
    expect(data.partnerPerformance).toEqual([]);
    expect(data.recentActivity).toEqual([]);
  });
});

describe("demo repository — metric details", () => {
  it("lists owners for completed profiles with business, industry, location and contact details", async () => {
    const detail = await repo.getMetricDetail(
      "profilesCompleted",
      { range: "all", partnerId: null },
      1,
    );
    expect(detail.kind).toBe("owners");
    if (detail.kind !== "owners") return;
    expect(detail.total).toBe(3);
    expect(detail.items.map((item) => item.name)).toEqual([
      "Rajesh Kumar",
      "Deepak Meena",
      "Priya Sharma",
    ]);
    expect(detail.items[0]).toMatchObject({
      businessName: "Kumar Textiles",
      industry: "Textile manufacturing",
      location: "Kanpur, Uttar Pradesh",
      phone: "+91 98765 43210",
      email: "rajesh.kumar@example.com",
      partnerName: "Partner A",
      reference: "Business profile completed",
    });
  });

  it("lists escalations with their status and respects partner filters", async () => {
    const all = await repo.getMetricDetail(
      "escalationsHandled",
      { range: "all", partnerId: null },
      1,
    );
    expect(all.kind).toBe("activities");
    if (all.kind !== "activities") return;
    expect(all.total).toBe(2);
    expect(all.items.map((item) => item.status).sort()).toEqual(["escalated", "resolved"]);
    expect(all.items.map((item) => item.activityType)).toEqual([
      "Counsellor escalation raised",
      "Counsellor escalation resolved",
    ]);

    const partnerA = await repo.getMetricDetail(
      "escalationsHandled",
      { range: "all", partnerId: "partner-a" },
      1,
    );
    expect(partnerA.total).toBe(0);
    expect(partnerA.items).toEqual([]);
  });

  it("lists institutional and market referrals together", async () => {
    const detail = await repo.getMetricDetail(
      "referrals",
      { range: "all", partnerId: null },
      1,
    );
    expect(detail.kind).toBe("activities");
    if (detail.kind !== "activities") return;
    expect(detail.total).toBe(4);
    expect(new Set(detail.items.map((item) => item.activityType))).toEqual(
      new Set(["Institutional referral created", "Market access guidance requested"]),
    );
  });

  it("paginates consenting owners and clamps an out-of-range page", async () => {
    const page1 = await repo.getMetricDetail(
      "consentingMsmes",
      { range: "all", partnerId: null },
      1,
    );
    const page2 = await repo.getMetricDetail(
      "consentingMsmes",
      { range: "all", partnerId: null },
      99,
    );
    expect(page1.kind).toBe("owners");
    expect(page2.kind).toBe("owners");
    if (page1.kind !== "owners" || page2.kind !== "owners") return;
    expect(page1.total).toBe(12);
    expect(page1.totalPages).toBe(2);
    expect(page1.items).toHaveLength(10);
    expect(page2.page).toBe(2);
    expect(page2.items).toHaveLength(2);
  });
});

describe("demo repository — search", () => {
  it("finds owners by full or partial name, case-insensitively", async () => {
    const result = await repo.searchBusinessOwners({ ...baseQuery, q: "pRiYa" });
    expect(result.total).toBe(1);
    expect(result.items[0]).toMatchObject({
      name: "Priya Sharma",
      businessName: "Sharma Food Products",
    });
  });

  it("finds owners by phone number with or without spacing", async () => {
    const spaced = await repo.searchBusinessOwners({ ...baseQuery, q: "98765 43210" });
    const digits = await repo.searchBusinessOwners({ ...baseQuery, q: "9876543210" });
    const local = await repo.searchBusinessOwners({ ...baseQuery, q: "98765" });
    expect(spaced.items[0].name).toBe("Rajesh Kumar");
    expect(digits.items[0].name).toBe("Rajesh Kumar");
    expect(local.total).toBe(1);
  });

  it("finds owners by email address and business name", async () => {
    const email = await repo.searchBusinessOwners({ ...baseQuery, q: "MEERA.IYER@example.com" });
    const business = await repo.searchBusinessOwners({ ...baseQuery, q: "agro mills" });
    expect(email.items[0].name).toBe("Meera Iyer");
    expect(business.items[0].name).toBe("Sanjay Singh");
  });

  it("treats SQL-like wildcard characters as literal search text", async () => {
    const result = await repo.searchBusinessOwners({ ...baseQuery, q: "%" });
    expect(result.total).toBe(0);
  });

  it("applies module, status and date filters individually and together", async () => {
    const compliance = await repo.searchBusinessOwners({
      ...baseQuery,
      agent: "Compliance Navigator",
    });
    expect(compliance.total).toBe(5);
    expect(compliance.items.every((owner) => owner.conversationCount === 1)).toBe(true);

    const escalated = await repo.searchBusinessOwners({ ...baseQuery, status: "escalated" });
    expect(escalated.total).toBe(3);

    const combined = await repo.searchBusinessOwners({
      ...baseQuery,
      agent: "Compliance Navigator",
      status: "escalated",
    });
    expect(combined.total).toBe(1);
    expect(combined.items[0].latestStatus).toBe("escalated");
    expect(combined.items[0].name).toBe("Amit Verma");

    const today = "2026-12-16";
    const dated = await repo.searchBusinessOwners({ ...baseQuery, from: today, to: today });
    // Latest interactions are 4h, 11h and 18h before 17:30 IST on 16 Dec; the
    // third falls at 23:30 IST on 15 Dec, so two owners remain in today's window.
    expect(dated.total).toBe(2);
    expect(dated.items.map((owner) => owner.name)).toEqual(["Rajesh Kumar", "Priya Sharma"]);

    const searchAndFilter = await repo.searchBusinessOwners({
      ...baseQuery,
      q: "sharma",
      status: "referred",
    });
    expect(searchAndFilter.total).toBe(1);
    expect(searchAndFilter.items[0].name).toBe("Priya Sharma");
  });

  it("paginates and clamps an out-of-range page", async () => {
    const page1 = await repo.searchBusinessOwners({ ...baseQuery, page: 1 });
    const page2 = await repo.searchBusinessOwners({ ...baseQuery, page: 2 });
    const clamped = await repo.searchBusinessOwners({ ...baseQuery, page: 99 });

    expect(page1.total).toBe(12);
    expect(page1.totalPages).toBe(2);
    expect(page1.items).toHaveLength(8);
    expect(page2.items).toHaveLength(4);
    expect(new Set([...page1.items, ...page2.items].map((item) => item.id)).size).toBe(12);
    expect(clamped.page).toBe(2);
    expect(clamped.items).toHaveLength(4);
  });

  it("sorts by name ascending and descending, and by last interaction by default", async () => {
    const asc = await repo.searchBusinessOwners({ ...baseQuery, sortBy: "name", sortDir: "asc" });
    const desc = await repo.searchBusinessOwners({ ...baseQuery, sortBy: "name", sortDir: "desc" });
    const recent = await repo.searchBusinessOwners(baseQuery);
    expect(asc.items[0].name).toBe("Amit Verma");
    expect(desc.items[0].name).toBe("Suresh Patel");
    expect(recent.items[0].name).toBe("Rajesh Kumar");
    for (let i = 1; i < recent.items.length; i += 1) {
      const previous = recent.items[i - 1].lastInteractionAt ?? "";
      const current = recent.items[i].lastInteractionAt ?? "";
      expect(previous >= current).toBe(true);
    }
  });
});

describe("demo repository — owners and conversations", () => {
  it("returns both conversations for an owner, newest first", async () => {
    const result = await repo.getOwnerWithConversations("owner-1");
    if (!result) throw new Error("expected owner-1 to exist");
    expect(result.owner.name).toBe("Rajesh Kumar");
    expect(result.conversations.map((conversation) => conversation.agent)).toEqual([
      "Credit Readiness",
      "Compliance Navigator",
    ]);
    expect(
      result.conversations[0].lastMessageAt > result.conversations[1].lastMessageAt,
    ).toBe(true);
  });

  it("returns null for unknown owners and conversations", async () => {
    expect(await repo.getOwnerWithConversations("owner-unknown")).toBeNull();
    expect(await repo.getConversationDetail("conv-unknown")).toBeNull();
  });

  it("returns a conversation with its owner and at least three exchanges (six messages)", async () => {
    const detail = await repo.getConversationDetail("conv-1-2");
    expect(detail?.conversation.title).toBe("Documents required for working capital");
    expect(detail?.owner.name).toBe("Rajesh Kumar");
    expect(detail?.messages).toHaveLength(6);
    expect(detail?.messages.filter((message) => message.sender === "user")).toHaveLength(3);
    expect(detail?.messages.filter((message) => message.sender === "assistant")).toHaveLength(3);
    expect(detail?.messages.some((message) => (message.sources?.length ?? 0) > 0)).toBe(true);
    // Transcripts are stored as-is; the adapter does not trim or rewrite content.
    expect(detail?.messages[1].content).toContain("Rajesh");
  });

  it("covers all five programme journeys across the demo conversations", async () => {
    const dataset = buildDemoDataset(NOW);
    const agents = new Set(dataset.conversations.map((conversation) => conversation.agent));
    expect(agents.size).toBe(5);
    expect(dataset.owners.length).toBeGreaterThanOrEqual(10);
    expect(dataset.conversations.every((conversation) => conversation.messageCount >= 6)).toBe(
      true,
    );
    expect(dataset.conversations.every((conversation) => conversation.businessOwnerId)).toBe(true);
  });

  it("fills transcript placeholders without leaving template tokens", () => {
    const filled = fillTemplate("Hi {firstName} at {businessName} in {location}", {
      firstName: "Asha",
      businessName: "Asha Foods",
      location: "Pune",
    });
    expect(filled).toBe("Hi Asha at Asha Foods in Pune");
  });
});
