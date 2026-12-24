import { afterEach, describe, expect, it, vi } from "vitest";
import { createApiRepository } from "@/lib/repositories/api-repository";
import { DataSourceError } from "@/lib/db/errors";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const METRICS = {
  generated_at: "2026-12-22T18:00:00.000Z",
  total: {
    consenting_msmes: 10,
    profiles_completed: 6,
    credit_readiness_packs: 2,
    compliance_checklists: 3,
    referrals: 1,
    referrals_accepted: 0,
    referrals_closed: 0,
    time_to_next_action_median_min: 30,
    pct_taking_advised_step: 50,
    satisfaction: { n: 2, avg: 4.5, distribution: { "4": 1, "5": 1 } },
  },
  by_partner: {
    A: {
      consenting_msmes: 10,
      profiles_completed: 6,
      credit_readiness_packs: 2,
      compliance_checklists: 3,
      referrals: 1,
      referrals_accepted: 0,
      referrals_closed: 0,
      time_to_next_action_median_min: 30,
      pct_taking_advised_step: 50,
      satisfaction: { n: 2, avg: 4.5, distribution: { "4": 1, "5": 1 } },
    },
  },
};

const SESSIONS = [
  {
    id: "s_one",
    created_at: "2026-12-22T17:00:00.000Z",
    last_seen_at: "2026-12-22T17:10:00.000Z",
    lang: "en",
    partner_channel: "A",
    source: "direct",
    consent_active: true,
    data_deleted: false,
    profile: { name: "Meena Devi", district: "Varanasi", sector: "handloom" },
    counts: { messages: 2, documents: 1, cases: 1 },
  },
  {
    id: "s_deleted",
    created_at: "2026-12-22T16:00:00.000Z",
    last_seen_at: "2026-12-22T16:05:00.000Z",
    lang: "hi",
    partner_channel: "A",
    source: "direct",
    consent_active: false,
    data_deleted: true,
    profile: null,
    counts: { messages: 0, documents: 0, cases: 0 },
  },
  {
    id: "s_empty",
    created_at: "2026-12-22T15:00:00.000Z",
    last_seen_at: "2026-12-22T15:05:00.000Z",
    lang: "en",
    partner_channel: "A",
    source: "direct",
    consent_active: true,
    data_deleted: false,
    profile: { name: "", district: null, sector: undefined },
    counts: { messages: 0, documents: 0, cases: 0 },
  },
];

const EVENTS = [
  {
    id: "e1",
    ts: "2026-12-22T17:00:00.000Z",
    session_id: "s_one",
    partner_channel: "A",
    type: "profile_completed",
    kb_version: "v1.3",
    step_key: null,
    intent: null,
  },
  {
    id: "e2",
    ts: "2026-12-22T17:00:00.000Z",
    session_id: "s_one",
    partner_channel: "A",
    type: "consent_given",
    kb_version: "v1.3",
    step_key: null,
    intent: null,
  },
  {
    id: "e3",
    ts: "2026-12-22T17:30:00.000Z",
    session_id: "s_one",
    partner_channel: "A",
    type: "step_completed",
    kb_version: "v1.3",
    step_key: "compliance_reviewed",
    intent: null,
  },
  {
    id: "e4",
    ts: "2026-12-22T17:31:00.000Z",
    session_id: "s_one",
    partner_channel: "A",
    type: "case_created",
    kb_version: null,
    step_key: null,
    intent: null,
    case_id: "case-1",
  },
];

const CASES = [
  { id: "case-1", session_id: "s_one", status: "resolved", partner_channel: "A", created_at: "2026-12-22T17:03:00.000Z", question: "What documents do I need for a loan?" },
  { id: "case-2", session_id: "s_empty", status: "open", partner_channel: "A", created_at: "2026-12-22T15:04:00.000Z", question: "Need a counsellor" },
];

const DETAIL = {
  session_id: "s_one",
  lang: "en",
  partner_channel: "A",
  source: "direct",
  profile: { name: "Meena Devi", district: "Varanasi, Uttar Pradesh", sector: "handloom" },
  consent: { version: "consent-v1.0" },
  data_deleted: false,
  last_seen_at: "2026-12-22T17:10:00.000Z",
  case: { status: "open" },
  conversation: [
    { id: "m1", role: "user", text: "What documents do I need for a loan?", channel: "text", lang: "en", intent: "credit_readiness", decision: "rules", created_at: "2026-12-22T17:00:00.000Z" },
    { id: "m2", role: "bot", text: "Start with KYC and bank statements.", channel: "text", lang: "en", intent: "credit_readiness", decision: "rules", created_at: "2026-12-22T17:00:02.000Z" },
  ],
  documents: [
    {
      id: "d1",
      type: "kyc",
      status: "recognised",
      method: "tesseract",
      confidence: 0.8,
      masked_fields: { name: "Meena Devi", last4: "5678" },
      mime: "image/png",
      size_bytes: 123,
      file_stored: true,
      filePath: "/tmp/original-should-not-exist",
      created_at: "2026-12-22T17:02:00.000Z",
      expires_at: "2026-12-23T17:02:00.000Z",
    },
  ],
};

function mockApi(options: { detail?: unknown; status?: number } = {}) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input));
    if (options.status) return jsonResponse({ error: "failed" }, options.status);
    if (url.pathname === "/v1/metrics") return jsonResponse(METRICS);
    if (url.pathname === "/v1/events") return jsonResponse({ events: EVENTS, next_since: null });
    if (url.pathname === "/v1/sessions") {
      return jsonResponse({ sessions: SESSIONS, total: SESSIONS.length, page: 1, page_size: 500, total_pages: 1 });
    }
    if (url.pathname === "/v1/cases") return jsonResponse({ cases: CASES });
    if (url.pathname === "/v1/sessions/s_one") return jsonResponse(options.detail ?? DETAIL);
    return jsonResponse({}, 404);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("mobile API repository mapping", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  function configure() {
    vi.stubEnv("API_BASE_URL", "http://api.test:8787/");
    vi.stubEnv("DASHBOARD_API_KEY", "server-secret-key");
  }

  it("fails closed without API config and never falls back to demo data", async () => {
    vi.stubEnv("API_BASE_URL", "");
    vi.stubEnv("DASHBOARD_API_KEY", "");
    const repo = createApiRepository();
    await expect(repo.getOverview({ range: "all", partnerId: null })).rejects.toBeInstanceOf(DataSourceError);
    await expect(repo.getOverview({ range: "all", partnerId: null })).rejects.toMatchObject({ code: "CONFIG" });
  });

  it("computes the existing dashboard KPI cards from API metrics, events and cases", async () => {
    configure();
    const fetchMock = mockApi();
    const repo = createApiRepository();
    const overview = await repo.getOverview({ range: "all", partnerId: null });
    expect(overview.dataSource).toBe("live");
    expect(overview.generatedAt).toBe("2026-12-22T18:00:00.000Z");
    expect(overview.partners).toEqual([
      { id: "A", name: "Partner A", channel: "Partner channel A" },
    ]);
    const metric = (key: string) => overview.metrics.find((entry) => entry.key === key);
    expect(metric("consentingMsmes")?.value).toBe(10);
    expect(metric("profilesCompleted")?.value).toBe(6);
    expect(metric("creditReadinessPacks")?.value).toBe(2);
    expect(metric("complianceChecklists")?.value).toBe(3);
    expect(metric("referrals")?.value).toBe(1);
    expect(metric("escalationsHandled")).toMatchObject({
      label: "Escalations",
      value: 2,
      secondary: { label: "of", value: 1, total: 2 },
    });
    expect(metric("timeToActionReduction")?.value).toBe(50);
    expect(metric("advisedStepRate")?.value).toBe(10);
    expect(metric("consentingMsmes")?.progressPercent).toBe(2);
    expect(overview.progress[0].percent).toBe(2);
    expect(overview.progress[0].barPercent).toBe(2);
    expect(overview.partnerPerformance[0]).toMatchObject({ id: "A", onboardedCount: 10 });
    expect(overview.progress.length).toBeGreaterThan(0);
    expect(overview.recentActivity.length).toBeGreaterThan(0);
    expect(overview.recentActivity[0]).toMatchObject({
      businessOwnerId: "s_one",
      businessOwnerName: "Meena Devi",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://api.test:8787/v1/metrics",
      expect.objectContaining({
        cache: "no-store",
        headers: { Accept: "application/json", "x-api-key": "server-secret-key" },
      }),
    );
  });

  it("maps API users into the existing search shape and marks deleted/uncollected data", async () => {
    configure();
    mockApi();
    const repo = createApiRepository();
    const result = await repo.searchBusinessOwners({
      page: 1,
      pageSize: 10,
      sortBy: "lastInteractionAt",
      sortDir: "desc",
    });
    expect(result.total).toBe(2);
    expect(result.items.map((item) => item.name)).toEqual(["Meena Devi", "—"]);
    expect(result.items[0]).toMatchObject({
      id: "s_one",
      location: "Varanasi",
      industry: "handloom",
      latestStatus: "referred",
      conversationCount: 1,
    });
    expect(result.items.some((item) => item.id === "s_deleted")).toBe(false);
    expect(result.items[1]).toMatchObject({
      id: "s_empty",
      location: "—",
      latestStatus: "escalated",
      phone: "—",
    });
  });

  it("maps chat history when a counsellor opens a conversation and audits via open=1", async () => {
    configure();
    const fetchMock = mockApi();
    const repo = createApiRepository();
    const detail = await repo.getConversationDetail("s_one");
    expect(detail).not.toBeNull();
    expect(detail?.owner).toMatchObject({ id: "s_one", name: "Meena Devi", location: "Varanasi, Uttar Pradesh" });
    expect(detail?.conversation).toMatchObject({ id: "s_one", agent: "Institutional Referral", status: "escalated" });
    expect(detail?.messages.map((m) => [m.id, m.sender, m.content])).toEqual([
      ["m1", "user", "What documents do I need for a loan?"],
      ["m2", "assistant", "Start with KYC and bank statements."],
    ]);
    expect(detail?.documents?.[0]).toMatchObject({
      id: "d1",
      type: "kyc",
      status: "recognised",
      maskedFields: { name: "Meena Devi", last4: "5678" },
      fileStored: true,
    });
    expect(detail?.documents?.[0]).not.toHaveProperty("filePath");
    expect(JSON.stringify(detail)).not.toContain("original-should-not-exist");
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("/v1/sessions/s_one?open=1"))).toBe(true);
  });

  it("does not reopen the session audit log when polling conversation detail", async () => {
    configure();
    const fetchMock = mockApi();
    const repo = createApiRepository();
    const detail = await repo.getConversationDetail("s_one", { markOpened: false });
    expect(detail?.conversation.id).toBe("s_one");
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("?open=1"))).toBe(false);
  });

  it("maps metric details and owner conversation summaries", async () => {
    configure();
    mockApi();
    const repo = createApiRepository();
    const owners = await repo.getMetricDetail("profilesCompleted", { range: "all", partnerId: null }, 1);
    expect(owners.kind).toBe("owners");
    if (owners.kind === "owners") {
      expect(owners.items).toHaveLength(1);
      expect(owners.items[0]).toMatchObject({ id: "s_one", reference: "Business profile completed" });
    }
    const activities = await repo.getMetricDetail("escalationsHandled", { range: "all", partnerId: null }, 1);
    expect(activities.kind).toBe("activities");
    if (activities.kind === "activities") {
      expect(activities.items[0]).toMatchObject({
        activityType: "Counsellor escalation resolved",
        status: "resolved",
        caseId: "case-1",
        targetHref: "/history/s_one#message-m1",
      });
    }
    const owner = await repo.getOwnerWithConversations("s_one");
    expect(owner?.owner.name).toBe("Meena Devi");
    expect(owner?.conversations).toHaveLength(1);
  });

  it("resolves and deletes escalations through the API", async () => {
    configure();
    const fetchMock = vi.fn(async () => jsonResponse({ status: "resolved", ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    const repo = createApiRepository();
    expect(await repo.resolveEscalation?.("case-1")).toBe(true);
    expect(await repo.deleteEscalation?.("case-1")).toBe(true);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "http://api.test:8787/v1/cases/case-1",
      expect.objectContaining({ method: "PATCH", body: JSON.stringify({ action: "close" }) }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "http://api.test:8787/v1/cases/case-1",
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it("surfaces upstream auth and server errors as DataSourceError, never demo data", async () => {
    configure();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ error: "unauthorised" }, 401)));
    const repo = createApiRepository();
    await expect(repo.getOverview({ range: "all", partnerId: null })).rejects.toMatchObject({ code: "UNAVAILABLE" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ error: "server_error" }, 500)));
    await expect(repo.getOverview({ range: "all", partnerId: null })).rejects.toBeInstanceOf(DataSourceError);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNREFUSED")));
    await expect(repo.searchBusinessOwners({ page: 1, pageSize: 10, sortBy: "name", sortDir: "asc" })).rejects.toMatchObject({ code: "UNAVAILABLE" });
  });
});
