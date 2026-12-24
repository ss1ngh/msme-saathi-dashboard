import { DataSourceError } from "@/lib/db/errors";
import { toIsoDate } from "@/lib/format";
import {
  buildMetrics,
  buildProgressItems,
  round1,
  type AggregatedTotals,
} from "@/lib/metrics";
import { getRangeStartDate } from "@/lib/programme";
import type { ProgrammeRepository } from "@/lib/repositories/types";
import type { ActivityType, ProgrammeActivity } from "@/types/activity";
import type { BusinessOwner, BusinessOwnerSummary } from "@/types/business-owner";
import type { ActivityStatus, AgentModule, ConversationStatus, DataSourceKind } from "@/types/common";
import type {
  Conversation,
  ConversationDetail,
  Message,
  OwnerConversations,
} from "@/types/conversation";
import type {
  BusinessOwnerQuery,
  MetricKey,
  OverviewData,
  OverviewFilters,
  Partner,
  PartnerPerformance,
} from "@/types/dashboard";
import {
  METRIC_DETAIL_PAGE_SIZE,
  type MetricDetail,
  type MetricDetailActivity,
  type MetricDetailOwner,
} from "@/types/metric-detail";

/**
 * Read-only adapter for the MSME Saathi mobile API.
 *
 * Rows are fetched server-side with DASHBOARD_API_KEY and mapped into the
 * dashboard's existing ProgrammeRepository shapes so every screen keeps its
 * original layout and KPI definitions.
 */

const NOT_COLLECTED = "—";
const PARTNER_CHANNELS = ["A", "B", "C", "D"] as const;
const DEFAULT_TIME_TO_ACTION_BASELINE_MIN = 60;

type ApiEvent = {
  id: string;
  ts: string;
  session_id: string | null;
  partner_channel: string | null;
  source: string | null;
  lang: string | null;
  channel: string | null;
  type: string;
  intent: string | null;
  decision: string | null;
  confidence: number | null;
  kb_ids: string[];
  kb_version: string | null;
  provider: string | null;
  model: string | null;
  latency_ms: number | null;
  case_id: string | null;
  doc_type: string | null;
  step_key: string | null;
  rating: number | null;
};

type ApiKpis = {
  consenting_msmes: number;
  profiles_completed: number;
  credit_readiness_packs: number;
  compliance_checklists: number;
  referrals: number;
  referrals_accepted: number;
  referrals_closed: number;
  time_to_next_action_median_min: number | null;
  pct_taking_advised_step: number | null;
  satisfaction: {
    n: number;
    avg: number | null;
    distribution: Record<string, number>;
  };
};

type ApiMetricsResponse = {
  generated_at: string;
  total: ApiKpis;
  by_partner: Record<string, ApiKpis>;
};

type SessionProfile = {
  name?: string;
  stage?: string;
  sector?: string;
  district?: string;
  udyam?: string;
};

type ApiSessionRow = {
  id: string;
  created_at: string;
  last_seen_at: string;
  lang: string;
  partner_channel: string;
  source: string;
  consent_active: boolean;
  data_deleted?: boolean;
  profile: SessionProfile | null;
  counts?: { messages?: number; documents?: number; cases?: number };
};

type ApiSessionDetail = {
  session_id: string;
  lang: string;
  partner_channel: string;
  source: string;
  profile: SessionProfile | null;
  consent: unknown | null;
  data_deleted?: boolean;
  last_seen_at?: string | null;
  case: { status?: string } | null;
  conversation?: Array<{
    id: string;
    role: string;
    text: string;
    channel?: string | null;
    lang?: string | null;
    intent?: string | null;
    decision?: string | null;
    created_at: string;
  }>;
  documents?: Array<{
    id: string;
    type: string;
    status: string;
    method: string;
    confidence: number;
    masked_fields?: Record<string, string>;
    mime?: string | null;
    size_bytes?: number;
    file_stored?: boolean;
    created_at: string;
    expires_at: string;
  }>;
};

type ApiCaseRow = {
  id: string;
  session_id: string;
  status: string;
  partner_channel: string;
  created_at: string;
  question?: string;
  counsellor?: string | null;
  closed_by?: string | null;
  sla?: string;
  sla_due?: string;
  messages?: Array<{ id: string; sender: string; text: string; created_at: string }>;
};

type ApiSessionsPage = {
  sessions: ApiSessionRow[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

type LoadedContext = {
  generatedAt: string;
  filters: OverviewFilters;
  now: Date;
  since: string | undefined;
  partners: Partner[];
  selectedKpis: ApiKpis;
  byPartnerKpis: Record<string, ApiKpis>;
  events: ApiEvent[];
  activeEvents: ApiEvent[];
  deletedEvents: ApiEvent[];
  sessions: ApiSessionRow[];
  cases: ApiCaseRow[];
  activeCases: ApiCaseRow[];
};

class ApiHttpError extends Error {
  constructor(readonly status: number) {
    super(`API HTTP ${status}`);
  }
}

function apiConfig(): { baseUrl: string; apiKey: string } {
  const baseUrl = process.env.API_BASE_URL?.trim().replace(/\/+$/, "");
  const apiKey = process.env.DASHBOARD_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    throw new DataSourceError(
      "CONFIG",
      "API data source is selected but API_BASE_URL or DASHBOARD_API_KEY is not configured on the server.",
    );
  }
  return { baseUrl, apiKey };
}

export function isApiConfigValid(): boolean {
  return Boolean(process.env.API_BASE_URL?.trim() && process.env.DASHBOARD_API_KEY?.trim());
}

async function apiGet<T>(path: string): Promise<T> {
  const { baseUrl, apiKey } = apiConfig();
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json", "x-api-key": apiKey },
    });
  } catch {
    throw new DataSourceError("UNAVAILABLE", "The mobile API could not be reached. Try again in a moment.");
  }
  if (!response.ok) {
    if (response.status === 401) {
      throw new DataSourceError(
        "UNAVAILABLE",
        "The mobile API rejected the dashboard credentials. Check DASHBOARD_API_KEY on both servers.",
      );
    }
    if (response.status === 404) throw new ApiHttpError(response.status);
    throw new DataSourceError(
      "UNAVAILABLE",
      `The mobile API returned an error (HTTP ${response.status}). Try again in a moment.`,
    );
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw new DataSourceError("UNAVAILABLE", "The mobile API returned an unreadable response. Try again in a moment.");
  }
}

async function apiSend<T>(path: string, method: "POST" | "PATCH" | "DELETE", body?: unknown): Promise<T | null> {
  const { baseUrl, apiKey } = apiConfig();
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "x-api-key": apiKey,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new DataSourceError("UNAVAILABLE", "The mobile API could not be reached. Try again in a moment.");
  }
  if (response.status === 404) return null;
  if (!response.ok) {
    if (response.status === 401) {
      throw new DataSourceError(
        "UNAVAILABLE",
        "The mobile API rejected the dashboard credentials. Check DASHBOARD_API_KEY on both servers.",
      );
    }
    throw new DataSourceError(
      "UNAVAILABLE",
      `The mobile API returned an error (HTTP ${response.status}). Try again in a moment.`,
    );
  }
  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}


const READ_CACHE_TTL_MS = 5_000;
const readCache = new Map<string, { at: number; data: unknown }>();

/** Short-lived cache for expensive list/metrics reads; mutations clear it. */
async function cachedApiGet<T>(path: string): Promise<T> {
  const now = Date.now();
  const hit = readCache.get(path);
  if (hit && now - hit.at < READ_CACHE_TTL_MS) return hit.data as T;
  const data = await apiGet<T>(path);
  readCache.set(path, { at: Date.now(), data });
  if (readCache.size > 200) {
    const oldest = readCache.keys().next().value;
    if (oldest) readCache.delete(oldest);
  }
  return data;
}

function emptyKpis(): ApiKpis {
  return {
    consenting_msmes: 0,
    profiles_completed: 0,
    credit_readiness_packs: 0,
    compliance_checklists: 0,
    referrals: 0,
    referrals_accepted: 0,
    referrals_closed: 0,
    time_to_next_action_median_min: null,
    pct_taking_advised_step: null,
    satisfaction: { n: 0, avg: null, distribution: {} },
  };
}

function textOrNotCollected(value: string | null | undefined): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : NOT_COLLECTED;
}

function partnerName(id: string): string {
  return `Partner ${id}`;
}

function buildPartner(id: string): Partner {
  return { id, name: partnerName(id), channel: `Partner channel ${id}` };
}

function isPartnerChannel(value: string | null | undefined): value is (typeof PARTNER_CHANNELS)[number] {
  return Boolean(value && (PARTNER_CHANNELS as readonly string[]).includes(value));
}

function sessionIsDeleted(session: ApiSessionRow | ApiSessionDetail): boolean {
  return Boolean(session.data_deleted);
}

function sessionName(session: ApiSessionRow | ApiSessionDetail): string {
  if (sessionIsDeleted(session)) return NOT_COLLECTED;
  return textOrNotCollected(session.profile?.name);
}

function sessionLocation(session: ApiSessionRow | ApiSessionDetail): string {
  if (sessionIsDeleted(session)) return NOT_COLLECTED;
  return textOrNotCollected(session.profile?.district);
}

function sessionIndustry(session: ApiSessionRow | ApiSessionDetail): string {
  if (sessionIsDeleted(session)) return NOT_COLLECTED;
  return textOrNotCollected(session.profile?.sector);
}

function ownerFromSession(
  session: ApiSessionRow | ApiSessionDetail,
  lastInteractionAt: string | null,
): BusinessOwner {
  return {
    id: "id" in session ? session.id : session.session_id,
    name: sessionName(session),
    businessName: NOT_COLLECTED,
    phone: NOT_COLLECTED,
    email: NOT_COLLECTED,
    location: sessionLocation(session),
    industry: sessionIndustry(session),
    partnerId: session.partner_channel,
    createdAt: "created_at" in session ? session.created_at : (lastInteractionAt ?? new Date().toISOString()),
    lastInteractionAt,
  };
}

function agentFromIntent(intent: string | null | undefined): AgentModule {
  if (intent === "compliance_check") return "Compliance Navigator";
  if (intent === "credit_readiness") return "Credit Readiness";
  if (intent === "market_access") return "Market Access Navigator";
  if (intent === "human_request") return "Institutional Referral";
  if (intent === "business_setup") return "Business Setup";
  return "Compliance Navigator";
}

function statusFromCase(
  session: ApiSessionRow | ApiSessionDetail,
  caseStatus: string | null | undefined,
  messageCount: number,
): ConversationStatus {
  if (sessionIsDeleted(session)) return "completed";
  if (caseStatus === "open" || caseStatus === "in_progress") return "escalated";
  if (caseStatus === "closed") return "closed";
  if (caseStatus === "resolved") return "referred";
  return messageCount > 0 ? "active" : "completed";
}

function queryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

async function fetchEvents(since?: string, partner?: string | null): Promise<ApiEvent[]> {
  const events: ApiEvent[] = [];
  let cursor: string | null | undefined = since;
  for (let i = 0; i < 20; i++) {
    const payload: { events: ApiEvent[]; next_since: string | null } = await cachedApiGet(
      `/v1/events${queryString({ since: cursor ?? undefined, partner: partner ?? undefined, limit: 5000 })}`,
    );
    events.push(...payload.events);
    if (!payload.next_since) break;
    cursor = payload.next_since;
  }
  return events;
}

async function fetchAllSessions(partner?: string | null): Promise<ApiSessionRow[]> {
  const sessions: ApiSessionRow[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const payload = await cachedApiGet<ApiSessionsPage>(
      `/v1/sessions${queryString({ page, page_size: 500, partner: partner ?? undefined })}`,
    );
    sessions.push(...payload.sessions);
    totalPages = Math.max(1, payload.total_pages);
    page += 1;
  } while (page <= totalPages);
  return sessions;
}

async function fetchSessionDetail(id: string, open = false): Promise<ApiSessionDetail | null> {
  try {
    return await apiGet<ApiSessionDetail>(
      `/v1/sessions/${encodeURIComponent(id)}${open ? "?open=1" : ""}`,
    );
  } catch (error) {
    if (error instanceof ApiHttpError && error.status === 404) return null;
    if (error instanceof ApiHttpError) {
      throw new DataSourceError("UNAVAILABLE", "The mobile API returned an error while loading this session.");
    }
    throw error;
  }
}

async function fetchAllCases(partner?: string | null): Promise<ApiCaseRow[]> {
  const payload = await cachedApiGet<{ cases: ApiCaseRow[] }>(
    `/v1/cases${queryString({ partner: partner ?? undefined })}`,
  );
  return payload.cases;
}

async function loadContext(filters: OverviewFilters): Promise<LoadedContext> {
  const now = new Date();
  const rangeStart = getRangeStartDate(filters.range, now);
  const since = rangeStart ? `${toIsoDate(rangeStart)}T00:00:00+05:30` : undefined;
  const partner = filters.partnerId;

  const [metrics, events, sessions, cases] = await Promise.all([
    cachedApiGet<ApiMetricsResponse>(`/v1/metrics${queryString({ since })}`),
    fetchEvents(since, partner),
    fetchAllSessions(partner),
    fetchAllCases(partner),
  ]);

  const deletedSessionIds = new Set(
    sessions.filter((session) => sessionIsDeleted(session)).map((session) => session.id),
  );
  const activeEvents = events.filter(
    (event) => !event.session_id || !deletedSessionIds.has(event.session_id),
  );
  const deletedEvents = events.filter(
    (event) => Boolean(event.session_id && deletedSessionIds.has(event.session_id)),
  );
  const activeCases = cases.filter(
    (entry) =>
      !deletedSessionIds.has(entry.session_id) &&
      (!since || new Date(entry.created_at).getTime() >= new Date(since).getTime()),
  );

  const partnerIds = new Set<string>([
    ...Object.keys(metrics.by_partner ?? {}),
    ...sessions.map((session) => session.partner_channel),
    ...events.map((event) => event.partner_channel ?? ""),
  ]);
  const partnerList = [...partnerIds].filter(isPartnerChannel).sort().map(buildPartner);
  const partners = partnerList;

  const selectedKpis =
    partner && metrics.by_partner?.[partner]
      ? metrics.by_partner[partner]
      : partner
        ? emptyKpis()
        : metrics.total;

  return {
    generatedAt: metrics.generated_at,
    filters,
    now,
    since,
    partners,
    selectedKpis,
    byPartnerKpis: metrics.by_partner ?? {},
    events,
    activeEvents,
    deletedEvents,
    sessions,
    cases,
    activeCases,
  };
}

function eventOwnerName(sessions: Map<string, ApiSessionRow>, sessionId: string | null): string {
  if (!sessionId) return NOT_COLLECTED;
  const session = sessions.get(sessionId);
  return session ? sessionName(session) : NOT_COLLECTED;
}

function mapActivityForEvent(event: ApiEvent): ProgrammeActivity | null {
  const simple = (
    activityType: ActivityType,
    module: AgentModule,
    status: ActivityStatus,
  ): Omit<ProgrammeActivity, "businessOwnerName" | "businessName"> => ({
    id: event.id,
    businessOwnerId: event.session_id ?? NOT_COLLECTED,
    activityType,
    module,
    status,
    createdAt: event.ts,
    ...(event.kb_version ? { contentVersion: event.kb_version } : {}),
  });

  let base: Omit<ProgrammeActivity, "businessOwnerName" | "businessName"> | null = null;
  if (event.type === "profile_completed") {
    base = simple("Business profile completed", "Business Setup", "completed");
  } else if (event.type === "checklist_shown" && event.step_key === "compliance") {
    base = simple("Compliance checklist generated", "Compliance Navigator", "completed");
  } else if (event.type === "pack_downloaded") {
    base = simple("Credit-readiness pack generated", "Credit Readiness", "completed");
  } else if (event.type === "case_created") {
    base = simple("Counsellor escalation raised", "Institutional Referral", "escalated");
  } else if (event.type === "case_closed" && event.step_key === "chat_closed") {
    base = simple("Counsellor escalation closed", "Institutional Referral", "closed");
  } else if (event.type === "case_closed") {
    base = simple("Counsellor escalation resolved", "Institutional Referral", "resolved");
  } else if (event.type === "step_completed" && event.step_key === "setup_reviewed") {
    base = simple("Business Setup pack completed", "Business Setup", "completed");
  } else if (event.type === "step_completed" && event.step_key === "compliance_reviewed") {
    base = simple("Compliance checklist generated", "Compliance Navigator", "completed");
  }
  if (!base) return null;
  return base as ProgrammeActivity;
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function buildAggregatedTotals(context: LoadedContext): AggregatedTotals {
  const { selectedKpis: kpis, activeEvents, deletedEvents, activeCases } = context;

  const distinctDeleted = (predicate: (event: ApiEvent) => boolean) =>
    new Set(
      deletedEvents
        .filter((event) => event.session_id && predicate(event))
        .map((event) => event.session_id!),
    ).size;
  const countDeleted = (predicate: (event: ApiEvent) => boolean) =>
    deletedEvents.filter(predicate).length;

  const consentingMsmes = Math.max(
    0,
    kpis.consenting_msmes - distinctDeleted((event) => event.type === "consent_given"),
  );
  const profilesCompleted = Math.max(
    0,
    kpis.profiles_completed - distinctDeleted((event) => event.type === "profile_completed"),
  );
  const creditReadinessPacks = Math.max(
    0,
    kpis.credit_readiness_packs - countDeleted((event) => event.type === "pack_downloaded"),
  );
  const complianceChecklists = Math.max(
    0,
    kpis.compliance_checklists -
      countDeleted((event) => event.type === "checklist_shown" && event.step_key === "compliance"),
  );
  const referrals = Math.max(
    0,
    kpis.referrals - countDeleted((event) => event.type === "case_created"),
  );

  const consentingSessions = new Set(
    activeEvents
      .filter((event) => event.type === "consent_given" && event.session_id)
      .map((event) => event.session_id!),
  );
  const profiledSessions = new Set(
    activeEvents
      .filter((event) => event.type === "profile_completed" && event.session_id)
      .map((event) => event.session_id!),
  );
  const advisedSessions = new Set(
    activeEvents
      .filter(
        (event) =>
          event.type === "step_completed" &&
          event.step_key !== "profile" &&
          event.session_id &&
          profiledSessions.has(event.session_id) &&
          consentingSessions.has(event.session_id),
      )
      .map((event) => event.session_id!),
  );

  const escalationsTotal = activeCases.length;
  const escalationsHandled = activeCases.filter((entry) => entry.status === "resolved" || entry.status === "closed").length;

  const ratings = activeEvents
    .filter((event) => event.type === "satisfaction_rating" && typeof event.rating === "number")
    .map((event) => event.rating as number);
  const satisfactionPct = ratings.length
    ? round1((ratings.filter((rating) => rating >= 4).length / ratings.length) * 100)
    : 0;

  const progressTimesBySession = new Map<string, number[]>();
  for (const event of activeEvents) {
    if (!event.session_id || (event.type !== "step_completed" && event.type !== "profile_completed")) {
      continue;
    }
    const list = progressTimesBySession.get(event.session_id) ?? [];
    list.push(new Date(event.ts).getTime());
    progressTimesBySession.set(event.session_id, list);
  }
  const gaps: number[] = [];
  for (const times of progressTimesBySession.values()) {
    times.sort((a, b) => a - b);
    for (let i = 1; i < times.length; i++) gaps.push((times[i] - times[i - 1]) / 60_000);
  }
  const medianMin = median(gaps);
  const baselineRaw = Number(process.env.API_TIME_TO_ACTION_BASELINE_MIN);
  const baselineMin =
    Number.isFinite(baselineRaw) && baselineRaw > 0
      ? baselineRaw
      : DEFAULT_TIME_TO_ACTION_BASELINE_MIN;
  const timeToActionReductionPct =
    medianMin === null || !Number.isFinite(medianMin)
      ? 0
      : Math.max(0, Math.min(100, round1((1 - medianMin / baselineMin) * 100)));

  const deletedConsentingByPartner = new Map<string, Set<string>>();
  for (const event of deletedEvents) {
    if (event.type !== "consent_given" || !event.session_id || !isPartnerChannel(event.partner_channel)) {
      continue;
    }
    const set = deletedConsentingByPartner.get(event.partner_channel) ?? new Set<string>();
    set.add(event.session_id);
    deletedConsentingByPartner.set(event.partner_channel, set);
  }
  const performancePartners = context.filters.partnerId
    ? context.partners.filter((partner) => partner.id === context.filters.partnerId)
    : context.partners;
  const byPartner: PartnerPerformance[] = performancePartners.map((partner) => ({
    ...partner,
    onboardedCount: Math.max(
      0,
      (context.byPartnerKpis[partner.id]?.consenting_msmes ?? 0) -
        (deletedConsentingByPartner.get(partner.id)?.size ?? 0),
    ),
  }));

  return {
    consentingMsmes,
    profilesCompleted,
    creditReadinessPacks,
    complianceChecklists,
    referrals,
    escalationsTotal,
    escalationsHandled,
    advisedStepUsers: advisedSessions.size,
    timeToActionReductionPct,
    satisfactionPct,
    byPartner,
  };
}

function buildRecentActivity(context: LoadedContext): ProgrammeActivity[] {
  const sessionMap = new Map(context.sessions.map((session) => [session.id, session]));
  const activities = context.activeEvents
    .map((event) => {
      const mapped = mapActivityForEvent(event);
      if (!mapped) return null;
      const session = event.session_id ? sessionMap.get(event.session_id) : undefined;
      return {
        ...mapped,
        businessOwnerName: eventOwnerName(sessionMap, event.session_id),
        businessName: session ? textOrNotCollected(session.profile?.sector) : NOT_COLLECTED,
      } satisfies ProgrammeActivity;
    })
    .filter((activity): activity is ProgrammeActivity => activity !== null)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);
  return activities;
}

function asMetricDetailBase(
  context: LoadedContext,
  metricKey: MetricKey,
  total: number,
  page: number,
) {
  const totalPages = Math.ceil(total / METRIC_DETAIL_PAGE_SIZE);
  const safePage = totalPages === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  return {
    dataSource: "live" as DataSourceKind,
    generatedAt: context.generatedAt,
    filters: context.filters,
    metricKey,
    total,
    page: safePage,
    pageSize: METRIC_DETAIL_PAGE_SIZE,
    totalPages,
  };
}

function ownerDetailFromSession(
  session: ApiSessionRow,
  reference: string,
  referenceAt: string | null,
): MetricDetailOwner {
  const owner = ownerFromSession(session, referenceAt);
  return {
    ...owner,
    partnerName: partnerName(session.partner_channel),
    reference,
    referenceAt,
  };
}

function metricEvents(metricKey: MetricKey, events: ApiEvent[]): ApiEvent[] {
  switch (metricKey) {
    case "creditReadinessPacks":
      return events.filter((event) => event.type === "pack_downloaded");
    case "complianceChecklists":
      return events.filter(
        (event) => event.type === "checklist_shown" && event.step_key === "compliance",
      );
    case "referrals":
      return events.filter((event) => event.type === "case_created");
    case "escalationsHandled":
      // One record per escalation (case_created); later status is reflected on that row from the case.
      return events.filter((event) => event.type === "case_created");
    case "timeToActionReduction":
      return events.filter((event) => mapActivityForEvent(event) !== null);
    default:
      return [];
  }
}

function detailActivityFromEvent(
  event: ApiEvent,
  metricKey: MetricKey,
  session: ApiSessionRow | undefined,
  partner: string,
): MetricDetailActivity {
  const mapped = mapActivityForEvent(event);
  let activityType: ActivityType = mapped?.activityType ?? "Business profile completed";
  let moduleName: AgentModule = mapped?.module ?? "Compliance Navigator";
  let status: ActivityStatus = mapped?.status ?? "completed";

  if (metricKey === "creditReadinessPacks") {
    activityType = "Credit-readiness pack generated";
    moduleName = "Credit Readiness";
    status = "completed";
  } else if (metricKey === "complianceChecklists") {
    activityType = "Compliance checklist generated";
    moduleName = "Compliance Navigator";
    status = "completed";
  } else if (metricKey === "referrals") {
    activityType = "Institutional referral created";
    moduleName = "Institutional Referral";
    status = "completed";
  } else if (metricKey === "escalationsHandled") {
    moduleName = "Institutional Referral";
    if (event.type === "case_closed" && event.step_key === "chat_closed") {
      activityType = "Counsellor escalation closed";
      status = "closed";
    } else if (event.type === "case_closed") {
      activityType = "Counsellor escalation resolved";
      status = "resolved";
    } else {
      activityType = "Counsellor escalation raised";
      status = event.type === "case_accepted" ? "in_progress" : "escalated";
    }
  }

  return {
    id: event.id,
    businessOwnerId: event.session_id ?? NOT_COLLECTED,
    businessOwnerName: session ? sessionName(session) : NOT_COLLECTED,
    businessName: session ? textOrNotCollected(session.profile?.sector) : NOT_COLLECTED,
    activityType,
    module: moduleName,
    status,
    createdAt: event.ts,
    ...(event.kb_version ? { contentVersion: event.kb_version } : {}),
    ownerPhone: NOT_COLLECTED,
    ownerEmail: NOT_COLLECTED,
    ownerLocation: session ? sessionLocation(session) : NOT_COLLECTED,
    ownerIndustry: session ? sessionIndustry(session) : NOT_COLLECTED,
    partnerName: partner,
  };
}

function mapMessage(message: NonNullable<ApiSessionDetail["conversation"]>[number], conversationId: string): Message {
  return {
    id: message.id,
    conversationId,
    sender: message.role === "user" ? "user" : "assistant",
    content: message.text,
    timestamp: message.created_at,
    ...(message.channel || message.lang || message.intent || message.decision
      ? {
          metadata: {
            ...(message.channel ? { channel: message.channel } : {}),
            ...(message.lang ? { lang: message.lang } : {}),
            ...(message.intent ? { intent: message.intent } : {}),
            ...(message.decision ? { decision: message.decision } : {}),
          },
        }
      : {}),
  };
}

function conversationFromSession(
  session: ApiSessionRow | ApiSessionDetail,
  caseStatus?: string | null,
): Conversation {
  const detailConversation = "conversation" in session ? (session.conversation ?? []) : [];
  const messageCount =
    detailConversation.length ||
    ("counts" in session ? (session.counts?.messages ?? 0) : 0);
  const lastMessage = detailConversation[detailConversation.length - 1];
  const intent = [...detailConversation].reverse().find((message) => message.intent)?.intent;
  const id = "id" in session ? session.id : session.session_id;
  const startedAt = "created_at" in session ? session.created_at : (session.last_seen_at ?? new Date().toISOString());
  const lastMessageAt =
    lastMessage?.created_at ??
    ("last_seen_at" in session && session.last_seen_at ? session.last_seen_at : startedAt);
  const title = `Conversation with ${sessionName(session)}`;
  return {
    id,
    businessOwnerId: id,
    title,
    agent: "case" in session && session.case ? "Institutional Referral" : agentFromIntent(intent),
    status: statusFromCase(session, caseStatus, messageCount),
    startedAt,
    lastMessageAt,
    messageCount,
  };
}

async function escalationMessageHref(
  sessionId: string,
  caseRow: ApiCaseRow | undefined,
  fallbackTs: string,
  detailCache: Map<string, ApiSessionDetail | null>,
): Promise<string> {
  const base = `/history/${encodeURIComponent(sessionId)}`;
  let detail = detailCache.get(sessionId);
  if (detail === undefined) {
    detail = await fetchSessionDetail(sessionId);
    detailCache.set(sessionId, detail);
  }
  const allUserMessages = (detail?.conversation ?? []).filter((message) => message.role === "user");
  if (allUserMessages.length === 0) return base;
  const eventTime = new Date(caseRow?.created_at ?? fallbackTs).getTime();
  const beforeCase = allUserMessages.filter(
    (message) => new Date(message.created_at).getTime() <= eventTime,
  );
  const userMessages = beforeCase.length > 0 ? beforeCase : allUserMessages;
  const normalize = (value: string) => value.replace(/\s+/g, " ").trim().toLowerCase();
  const question = caseRow?.question?.trim();
  let match = question
    ? [...userMessages].reverse().find((message) => normalize(message.text) === normalize(question))
    : undefined;
  if (!match) match = userMessages[userMessages.length - 1];
  return match ? `${base}#message-${encodeURIComponent(match.id)}` : base;
}

export function createApiRepository(): ProgrammeRepository {
  readCache.clear();
  const dataSource: DataSourceKind = "live";

  return {
    dataSource,

    async getOverview(filters): Promise<OverviewData> {
      const context = await loadContext(filters);
      const totals = buildAggregatedTotals(context);
      return {
        dataSource,
        generatedAt: context.generatedAt,
        filters,
        partners: context.partners,
        metrics: buildMetrics(totals).map((metric) =>
          metric.key === "escalationsHandled"
            ? {
                ...metric,
                label: "Escalations",
                value: totals.escalationsTotal,
                description:
                  "Counsellor escalations raised by users. The bar shows the share of all raised escalations that have been resolved.",
                secondary: {
                  label: "of",
                  value: totals.escalationsHandled,
                  total: totals.escalationsTotal,
                },
              }
            : metric,
        ),
        progress: buildProgressItems(totals),
        partnerPerformance: totals.byPartner,
        recentActivity: buildRecentActivity(context),
      };
    },

    async getMetricDetail(metricKey, filters, requestedPage, sort = "desc"): Promise<MetricDetail> {
      const context = await loadContext(filters);
      const sessionMap = new Map(context.sessions.map((session) => [session.id, session]));

      if (metricKey === "consentingMsmes" || metricKey === "profilesCompleted" || metricKey === "advisedStepRate") {
        const profileSessions = new Set(
          context.activeEvents
            .filter((event) => event.type === "profile_completed" && event.session_id)
            .map((event) => event.session_id!),
        );
        const records = new Map<string, { reference: string; referenceAt: string | null }>();
        for (const event of context.activeEvents) {
          if (!event.session_id) continue;
          if (metricKey === "consentingMsmes" && event.type === "consent_given") {
            const current = records.get(event.session_id);
            if (!current || new Date(event.ts).getTime() < new Date(current.referenceAt ?? 0).getTime()) {
              records.set(event.session_id, { reference: "Consent given", referenceAt: event.ts });
            }
          } else if (metricKey === "profilesCompleted" && event.type === "profile_completed") {
            records.set(event.session_id, { reference: "Business profile completed", referenceAt: event.ts });
          } else if (
            metricKey === "advisedStepRate" &&
            event.type === "step_completed" &&
            event.step_key !== "profile" &&
            profileSessions.has(event.session_id)
          ) {
            const current = records.get(event.session_id);
            if (!current || new Date(event.ts).getTime() > new Date(current.referenceAt ?? 0).getTime()) {
              records.set(event.session_id, {
                reference: `Advised step completed: ${event.step_key ?? NOT_COLLECTED}`,
                referenceAt: event.ts,
              });
            }
          }
        }
        const items = [...records.entries()]
          .map(([sessionId, record]) => {
            const session = sessionMap.get(sessionId);
            return session ? ownerDetailFromSession(session, record.reference, record.referenceAt) : null;
          })
          .filter((item): item is MetricDetailOwner => item !== null)
          .sort((a, b) => {
            const diff = new Date(a.referenceAt ?? 0).getTime() - new Date(b.referenceAt ?? 0).getTime();
            return sort === "asc" ? diff : -diff;
          });
        const base = asMetricDetailBase(context, metricKey, items.length, requestedPage);
        const start = (base.page - 1) * base.pageSize;
        return { ...base, kind: "owners", items: items.slice(start, start + base.pageSize) };
      }

      const filteredEvents = metricEvents(metricKey, context.activeEvents).sort((a, b) => {
        const diff = new Date(a.ts).getTime() - new Date(b.ts).getTime();
        return sort === "asc" ? diff : -diff;
      });
      const escalationHrefs = new Map<string, string>();
      const escalationUnread = new Set<string>();
      const escalationResolved = new Set<string>();
      const escalationClosed = new Set<string>();
      if (metricKey === "escalationsHandled") {
        const caseById = new Map(context.activeCases.map((entry) => [entry.id, entry]));
        const detailCache = new Map<string, ApiSessionDetail | null>();
        const sessionIds = [
          ...new Set(
            filteredEvents
              .map((event) => event.session_id)
              .filter((id): id is string => Boolean(id)),
          ),
        ];
        await Promise.all(
          sessionIds.map(async (sessionId) => {
            detailCache.set(sessionId, await fetchSessionDetail(sessionId));
          }),
        );
        for (const event of filteredEvents) {
          if (!event.session_id) continue;
          const caseRow = event.case_id
            ? caseById.get(event.case_id) ?? context.cases.find((entry) => entry.id === event.case_id)
            : undefined;
          if (caseRow?.status === "open") escalationUnread.add(event.id);
          if (caseRow?.status === "resolved") escalationResolved.add(event.id);
          if (caseRow?.status === "closed") escalationClosed.add(event.id);
          escalationHrefs.set(
            event.id,
            await escalationMessageHref(event.session_id, caseRow, event.ts, detailCache),
          );
        }
      }
      const items = filteredEvents.map((event) => {
        const base = detailActivityFromEvent(
          event,
          metricKey,
          event.session_id ? sessionMap.get(event.session_id) : undefined,
          event.partner_channel ? partnerName(event.partner_channel) : NOT_COLLECTED,
        );
        const escalationOverride =
          metricKey === "escalationsHandled" && escalationClosed.has(event.id)
            ? { activityType: "Counsellor escalation closed" as const, status: "closed" as const }
            : metricKey === "escalationsHandled" && escalationResolved.has(event.id)
              ? { activityType: "Counsellor escalation resolved" as const, status: "resolved" as const }
              : {};
        return {
          ...base,
          ...escalationOverride,
          ...(metricKey === "escalationsHandled" && event.case_id ? { caseId: event.case_id } : {}),
          ...(escalationHrefs.has(event.id) ? { targetHref: escalationHrefs.get(event.id) } : {}),
          ...(escalationUnread.has(event.id) ? { unread: true } : {}),
        };
      });
      const base = asMetricDetailBase(context, metricKey, items.length, requestedPage);
      const start = (base.page - 1) * base.pageSize;
      return { ...base, kind: "activities", items: items.slice(start, start + base.pageSize) };
    },

    async searchBusinessOwners(query): Promise<{
      dataSource: DataSourceKind;
      generatedAt: string;
      items: BusinessOwnerSummary[];
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
      query: BusinessOwnerQuery;
    }> {
      const [sessions, cases, allEvents] = await Promise.all([
        fetchAllSessions(),
        fetchAllCases(),
        fetchEvents(),
      ]);
      const generatedAt = new Date().toISOString();
      const caseBySession = new Map(cases.map((entry) => [entry.session_id, entry]));
      const lastIntentBySession = new Map<string, string | null>();
      for (const event of allEvents) {
        if (event.session_id && (event.type === "query" || event.type === "answer") && event.intent) {
          lastIntentBySession.set(event.session_id, event.intent);
        }
      }

      const rows = sessions
        .filter((session) => !sessionIsDeleted(session) && Boolean(session.profile))
        .map((session) => {
          const caseRow = caseBySession.get(session.id);
          const messageCount = session.counts?.messages ?? 0;
          const lastInteractionAt = session.last_seen_at ?? null;
          const owner = ownerFromSession(session, lastInteractionAt);
          const latestStatus = statusFromCase(session, caseRow?.status, messageCount);
          const agent =
            caseRow ? "Institutional Referral" : agentFromIntent(lastIntentBySession.get(session.id));
          const summary: BusinessOwnerSummary = {
            ...owner,
            conversationCount: 1,
            latestStatus,
          };
          return { summary, agent };
        })
        .filter(({ summary, agent }) => {
          const q = query.q?.trim().toLowerCase();
          if (q) {
            const haystack = [
              summary.name,
              summary.location,
              summary.industry,
              summary.id,
            ]
              .join(" ")
              .toLowerCase();
            if (!haystack.includes(q)) return false;
          }
          if (query.agent && agent !== query.agent) return false;
          if (query.status && summary.latestStatus !== query.status) return false;
          if (query.from || query.to) {
            const interactionDate = summary.lastInteractionAt
              ? toIsoDate(summary.lastInteractionAt)
              : null;
            if (!interactionDate) return false;
            if (query.from && interactionDate < query.from) return false;
            if (query.to && interactionDate > query.to) return false;
          }
          return true;
        })
        .map(({ summary }) => summary);

      const direction = query.sortDir === "asc" ? 1 : -1;
      rows.sort((a, b) => {
        switch (query.sortBy) {
          case "name":
            return a.name.localeCompare(b.name) * direction;
          case "businessName":
            return a.businessName.localeCompare(b.businessName) * direction;
          case "location":
            return a.location.localeCompare(b.location) * direction;
          case "conversationCount":
            return (a.conversationCount - b.conversationCount) * direction;
          case "latestStatus":
            return String(a.latestStatus ?? "").localeCompare(String(b.latestStatus ?? "")) * direction;
          case "lastInteractionAt":
          default:
            return (
              (new Date(a.lastInteractionAt ?? 0).getTime() -
                new Date(b.lastInteractionAt ?? 0).getTime()) *
              direction
            );
        }
      });

      const pageSize = Math.min(50, Math.max(1, query.pageSize || 8));
      const total = rows.length;
      const totalPages = Math.ceil(total / pageSize);
      const page = totalPages === 0 ? 1 : Math.min(Math.max(1, query.page), totalPages);
      const start = (page - 1) * pageSize;
      return {
        dataSource,
        generatedAt,
        items: rows.slice(start, start + pageSize),
        total,
        page,
        pageSize,
        totalPages,
        query: { ...query, page, pageSize },
      };
    },

    async sendCaseMessage(caseId: string, text: string, counsellor?: string) {
      readCache.clear();
      const r = await apiSend<{ id: string; sender: string; text: string; created_at: string }>(
        `/v1/cases/${encodeURIComponent(caseId)}/messages`,
        "POST",
        { text, ...(counsellor ? { counsellor } : {}) },
      );
      if (!r) return null;
      return { id: r.id, sender: r.sender, text: r.text, createdAt: r.created_at };
    },

    async closeCaseChat(caseId: string): Promise<boolean> {
      readCache.clear();
      const result = await apiSend<{ status?: string }>(
        `/v1/cases/${encodeURIComponent(caseId)}`,
        "PATCH",
        { action: "close_chat" },
      );
      return result !== null;
    },

    async resolveEscalation(caseId: string): Promise<boolean> {
      readCache.clear();
      const result = await apiSend<{ status?: string }>(
        `/v1/cases/${encodeURIComponent(caseId)}`,
        "PATCH",
        { action: "close" },
      );
      return result !== null;
    },

    async deleteEscalation(caseId: string): Promise<boolean> {
      readCache.clear();
      const result = await apiSend<{ ok?: boolean }>(
        `/v1/cases/${encodeURIComponent(caseId)}`,
        "DELETE",
      );
      return result !== null;
    },

    async getOwnerWithConversations(ownerId): Promise<OwnerConversations | null> {
      const detail = await fetchSessionDetail(ownerId);
      if (!detail || sessionIsDeleted(detail)) return null;
      const owner = ownerFromSession(detail, detail.last_seen_at ?? null);
      return {
        owner,
        conversations: [conversationFromSession(detail, detail.case?.status)],
      };
    },

    async getConversationDetail(conversationId, options): Promise<ConversationDetail | null> {
      // Opening the transcript is the counsellor opening the session, so audit once here.
      // Polling passes markOpened: false so repeated reads do not flood the audit log.
      const detail = await fetchSessionDetail(conversationId, options?.markOpened !== false);
      if (!detail || sessionIsDeleted(detail)) return null;
      const messages = (detail.conversation ?? []).map((message) =>
        mapMessage(message, detail.session_id),
      );
      const conversation = conversationFromSession(detail, detail.case?.status);
      const owner = ownerFromSession(detail, detail.last_seen_at ?? conversation.lastMessageAt);
      let supportCase: ConversationDetail["supportCase"];
      if (detail.case) {
        try {
          const cases = await apiGet<{ cases: ApiCaseRow[] }>("/v1/cases");
          const row = cases.cases.find((entry) => entry.session_id === detail.session_id);
          if (row) {
            supportCase = {
              id: row.id,
              status: row.status,
              question: row.question ?? "",
              counsellor: row.counsellor ?? null,
              closedBy: row.closed_by ?? null,
              sla: row.sla ?? "",
              slaDue: row.sla_due ?? "",
              messages: (row.messages ?? []).map((m) => ({
                id: m.id,
                sender: m.sender,
                text: m.text,
                createdAt: m.created_at,
              })),
            };
          }
        } catch {
          supportCase = undefined;
        }
      }
      return {
        dataSource,
        generatedAt: new Date().toISOString(),
        conversation,
        owner,
        messages,
        supportCase,
        documents: (detail.documents ?? [])
          .filter((document) => document.status === "recognised")
          .map((document) => ({
            id: document.id,
            type: document.type,
            status: document.status,
            method: document.method,
            confidence: document.confidence,
            maskedFields: document.masked_fields ?? {},
            fileStored: Boolean(document.file_stored),
            createdAt: document.created_at,
            expiresAt: document.expires_at,
          })),
      };
    },
  };
}

export type ApiRepository = ReturnType<typeof createApiRepository>;
