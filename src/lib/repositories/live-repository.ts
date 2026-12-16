import { Pool } from "pg";
import { DataSourceError } from "@/lib/db/errors";
import { toIsoDate } from "@/lib/format";
import { getRangeStartDate } from "@/lib/programme";
import type {
  AggregatedTotals,
} from "@/lib/repositories/demo-repository";
import { buildMetrics, buildProgressItems } from "@/lib/repositories/demo-repository";
import type { ProgrammeRepository } from "@/lib/repositories/types";
import type { ProgrammeActivity } from "@/types/activity";
import type {
  BusinessOwner,
  BusinessOwnerSummary,
} from "@/types/business-owner";
import type {
  Conversation,
  ConversationDetail,
  Message,
  OwnerConversations,
} from "@/types/conversation";
import type {
  BusinessOwnerQuery,
  BusinessOwnerSortField,
  OverviewData,
  Partner,
  PartnerPerformance,
} from "@/types/dashboard";
import type {
  AgentModule,
  ConversationStatus,
  DataSourceKind,
  SourceCitation,
} from "@/types/common";

/**
 * Live PostgreSQL adapter.
 *
 * Required schema contract: docs/live-schema.sql
 * Tables: partners, business_owners, conversations, messages,
 *         programme_activities, programme_metric_daily.
 *
 * All values are parameterised. Sort columns come from a closed whitelist.
 */

type PartnerRow = { id: string; name: string; channel: string };

type MetricRow = {
  partner_id: string;
  consenting_msmes: number;
  profiles_completed: number;
  credit_readiness_packs: number;
  compliance_checklists: number;
  referrals: number;
  escalations_total: number;
  escalations_handled: number;
  advised_step_users: number;
  baseline_days: number;
  current_days: number;
  satisfaction_respondents: number;
  satisfaction_satisfied: number;
};

type OwnerRow = {
  id: string;
  name: string;
  business_name: string;
  phone: string;
  email: string;
  location: string;
  industry: string;
  partner_id: string;
  created_at: Date | string;
  last_interaction_at?: Date | string | null;
  conversation_count?: number;
  latest_status?: ConversationStatus | null;
};

type ConversationRow = {
  id: string;
  business_owner_id: string;
  title: string;
  agent: AgentModule;
  status: ConversationStatus;
  started_at: Date | string;
  last_message_at: Date | string;
  message_count: number;
};

type MessageRow = {
  id: string;
  conversation_id: string;
  sender: "user" | "assistant";
  content: string;
  created_at: Date | string;
  sources: SourceCitation[] | string | null;
  metadata: Record<string, unknown> | string | null;
};

type ActivityRow = {
  id: string;
  business_owner_id: string;
  business_owner_name: string;
  business_name: string;
  activity_type: ProgrammeActivity["activityType"];
  module: AgentModule;
  status: ProgrammeActivity["status"];
  created_at: Date | string;
  content_version: string | null;
  rule_version: string | null;
};

const SORT_COLUMNS: Record<BusinessOwnerSortField, string> = {
  name: "b.name",
  businessName: "b.business_name",
  location: "b.location",
  conversationCount: "m.conversation_count",
  lastInteractionAt: "m.last_message_at",
  latestStatus: "m.status",
};

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

function mapOwner(row: OwnerRow): BusinessOwner {
  return {
    id: row.id,
    name: row.name,
    businessName: row.business_name,
    phone: row.phone,
    email: row.email,
    location: row.location,
    industry: row.industry,
    partnerId: row.partner_id,
    createdAt: iso(row.created_at),
    lastInteractionAt: row.last_interaction_at ? iso(row.last_interaction_at) : null,
  };
}

function mapSummary(row: OwnerRow): BusinessOwnerSummary {
  return {
    ...mapOwner(row),
    conversationCount: Number(row.conversation_count ?? 0),
    latestStatus: row.latest_status ?? null,
  };
}

function mapConversation(row: ConversationRow): Conversation {
  return {
    id: row.id,
    businessOwnerId: row.business_owner_id,
    title: row.title,
    agent: row.agent,
    status: row.status,
    startedAt: iso(row.started_at),
    lastMessageAt: iso(row.last_message_at),
    messageCount: Number(row.message_count),
  };
}

function parseJson<T>(value: T | string | null): T | null {
  if (value === null) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }
  return value;
}

function mapMessage(row: MessageRow): Message {
  const sources = parseJson<SourceCitation[]>(row.sources);
  const metadata = parseJson<Record<string, unknown>>(row.metadata);
  return {
    id: row.id,
    conversationId: row.conversation_id,
    sender: row.sender,
    content: row.content,
    timestamp: iso(row.created_at),
    ...(Array.isArray(sources) && sources.length ? { sources } : {}),
    ...(metadata ? { metadata } : {}),
  };
}

function mapActivity(row: ActivityRow): ProgrammeActivity {
  return {
    id: row.id,
    businessOwnerId: row.business_owner_id,
    businessOwnerName: row.business_owner_name,
    businessName: row.business_name,
    activityType: row.activity_type,
    module: row.module,
    status: row.status,
    createdAt: iso(row.created_at),
    ...(row.content_version ? { contentVersion: row.content_version } : {}),
    ...(row.rule_version ? { ruleVersion: row.rule_version } : {}),
  };
}

function buildOwnerSearchSql(query: BusinessOwnerQuery) {
  const params: unknown[] = [];
  const add = (value: unknown): string => {
    params.push(value);
    return `$${params.length}`;
  };

  const convClauses: string[] = [];
  if (query.agent) convClauses.push(`fc.agent = ${add(query.agent)}`);
  if (query.status) convClauses.push(`fc.status = ${add(query.status)}`);
  if (query.from) {
    convClauses.push(
      `fc.last_message_at >= (${add(query.from)}::date::timestamp AT TIME ZONE 'Asia/Kolkata')`,
    );
  }
  if (query.to) {
    convClauses.push(
      `fc.last_message_at < ((${add(query.to)}::date + 1)::timestamp AT TIME ZONE 'Asia/Kolkata')`,
    );
  }

  const ownerClauses: string[] = [];
  const q = query.q?.trim();
  if (q) {
    const pattern = add(`%${escapeLike(q)}%`);
    const parts = [
      `b.name ILIKE ${pattern} ESCAPE '\\'`,
      `b.business_name ILIKE ${pattern} ESCAPE '\\'`,
      `b.email ILIKE ${pattern} ESCAPE '\\'`,
      `b.phone ILIKE ${pattern} ESCAPE '\\'`,
    ];
    const digits = q.replace(/\D/g, "");
    if (digits.length >= 3) {
      parts.push(`regexp_replace(b.phone, '\\D', '', 'g') LIKE ${add(`%${digits}%`)}`);
    }
    ownerClauses.push(`(${parts.join(" OR ")})`);
  }

  return {
    params,
    add,
    convWhere: convClauses.length ? convClauses.join(" AND ") : "TRUE",
    ownerWhere: ownerClauses.length ? ownerClauses.join(" AND ") : "TRUE",
  };
}

export function createLiveRepository(
  connectionString: string,
  options: { now?: () => Date } = {},
): ProgrammeRepository {
  const now = options.now ?? (() => new Date());
  const dataSource: DataSourceKind = "live";
  const pool = new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
    ssl: /sslmode=require|sslmode=verify-(ca|full)/i.test(connectionString)
      ? { rejectUnauthorized: false }
      : undefined,
  });
  // An idle client can be dropped by the server (restart/failover); log the code only
  // so it cannot crash the process or leak connection details.
  pool.on("error", (error) => {
    const code = (error as { code?: string }).code ?? "unknown";
    console.error(`[live-data] idle client error (code: ${code})`);
  });

  async function safeQuery<T extends Record<string, unknown>>(
    text: string,
    values: unknown[] = [],
  ): Promise<T[]> {
    try {
      const result = await pool.query<T>(text, values);
      return result.rows;
    } catch (error) {
      // Do not log query text or values: search terms may contain personal data.
      const code = (error as { code?: string }).code ?? "unknown";
      console.error(`[live-data] query failed (code: ${code})`);
      throw new DataSourceError(
        "UNAVAILABLE",
        "The live programme database could not be reached or the query failed. No demo data has been substituted.",
      );
    }
  }

  async function listPartners(): Promise<Partner[]> {
    return safeQuery<PartnerRow & Record<string, unknown>>(
      `SELECT id, name, channel FROM partners ORDER BY name ASC, id ASC`,
    );
  }

  return {
    dataSource,

    async getPartners() {
      return listPartners();
    },

    async getOverview(filters): Promise<OverviewData> {
      const currentTime = now();
      const generatedAt = currentTime.toISOString();
      const rangeStart = getRangeStartDate(filters.range, currentTime);
      const startDate = rangeStart ? toIsoDate(rangeStart) : null;
      const partners = await listPartners();

      const metricRows = await safeQuery<MetricRow & Record<string, unknown>>(
        `SELECT
           partner_id,
           COALESCE(SUM(consenting_msmes), 0)::int AS consenting_msmes,
           COALESCE(SUM(profiles_completed), 0)::int AS profiles_completed,
           COALESCE(SUM(credit_readiness_packs), 0)::int AS credit_readiness_packs,
           COALESCE(SUM(compliance_checklists), 0)::int AS compliance_checklists,
           COALESCE(SUM(referrals), 0)::int AS referrals,
           COALESCE(SUM(escalations_total), 0)::int AS escalations_total,
           COALESCE(SUM(escalations_handled), 0)::int AS escalations_handled,
           COALESCE(SUM(advised_step_users), 0)::int AS advised_step_users,
           COALESCE(SUM(time_to_action_baseline_days), 0)::float8 AS baseline_days,
           COALESCE(SUM(time_to_action_current_days), 0)::float8 AS current_days,
           COALESCE(SUM(satisfaction_respondents), 0)::int AS satisfaction_respondents,
           COALESCE(SUM(satisfaction_satisfied), 0)::int AS satisfaction_satisfied
         FROM programme_metric_daily
         WHERE ($1::date IS NULL OR metric_date >= $1::date)
           AND ($2::text IS NULL OR partner_id = $2::text)
         GROUP BY partner_id`,
        [startDate, filters.partnerId],
      );

      const sum = (pick: (row: MetricRow) => number) =>
        metricRows.reduce((acc, row) => acc + Number(pick(row)), 0);

      const consentingMsmes = sum((r) => r.consenting_msmes);
      const advisedStepUsers = sum((r) => r.advised_step_users);
      const baselineDays = sum((r) => r.baseline_days);
      const currentDays = sum((r) => r.current_days);
      const respondents = sum((r) => r.satisfaction_respondents);
      const satisfied = sum((r) => r.satisfaction_satisfied);

      const partnerPerformance: PartnerPerformance[] = partners
        .filter((partner) => !filters.partnerId || partner.id === filters.partnerId)
        .map((partner) => {
          const row = metricRows.find((entry) => entry.partner_id === partner.id);
          return {
            ...partner,
            onboardedCount: Number(row?.consenting_msmes ?? 0),
          };
        });

      const totals: AggregatedTotals = {
        consentingMsmes,
        profilesCompleted: sum((r) => r.profiles_completed),
        creditReadinessPacks: sum((r) => r.credit_readiness_packs),
        complianceChecklists: sum((r) => r.compliance_checklists),
        referrals: sum((r) => r.referrals),
        escalationsTotal: sum((r) => r.escalations_total),
        escalationsHandled: sum((r) => r.escalations_handled),
        advisedStepUsers,
        timeToActionReductionPct:
          baselineDays > 0 ? round1((1 - currentDays / baselineDays) * 100) : 0,
        satisfactionPct: respondents > 0 ? round1((satisfied / respondents) * 100) : 0,
        byPartner: partnerPerformance,
      };

      const activityRows = await safeQuery<ActivityRow & Record<string, unknown>>(
        `SELECT
           a.id,
           a.business_owner_id,
           b.name AS business_owner_name,
           COALESCE(NULLIF(a.business_name, ''), b.business_name) AS business_name,
           a.activity_type,
           a.module,
           a.status,
           a.created_at,
           a.content_version,
           a.rule_version
         FROM programme_activities a
         JOIN business_owners b ON b.id = a.business_owner_id
         WHERE ($1::timestamptz IS NULL OR a.created_at >= $1::timestamptz)
           AND ($2::text IS NULL OR b.partner_id = $2::text)
         ORDER BY a.created_at DESC
         LIMIT 8`,
        [
          startDate ? `${startDate}T00:00:00+05:30` : null,
          filters.partnerId,
        ],
      );

      return {
        dataSource,
        generatedAt,
        filters,
        partners,
        metrics: buildMetrics(totals),
        progress: buildProgressItems(totals),
        partnerPerformance,
        recentActivity: activityRows.map(mapActivity),
      };
    },

    async searchBusinessOwners(query) {
      const { params, add, convWhere, ownerWhere } = buildOwnerSearchSql(query);
      const generatedAt = now().toISOString();

      const countRows = await safeQuery<{ total: number } & Record<string, unknown>>(
        `WITH matched AS (
           SELECT fc.business_owner_id
           FROM conversations fc
           WHERE ${convWhere}
         )
         SELECT COUNT(DISTINCT m.business_owner_id)::int AS total
         FROM matched m
         JOIN business_owners b ON b.id = m.business_owner_id
         WHERE ${ownerWhere}`,
        params,
      );
      const total = Number(countRows[0]?.total ?? 0);
      const totalPages = Math.ceil(total / query.pageSize);
      const page = totalPages === 0 ? 1 : Math.min(Math.max(1, query.page), totalPages);
      const offset = (page - 1) * query.pageSize;

      const limitPlaceholder = add(query.pageSize);
      const offsetPlaceholder = add(offset);
      const orderColumn = SORT_COLUMNS[query.sortBy] ?? SORT_COLUMNS.lastInteractionAt;
      const orderDirection = query.sortDir === "asc" ? "ASC" : "DESC";

      const rows = await safeQuery<OwnerRow & Record<string, unknown>>(
        `WITH matched AS (
           SELECT
             fc.business_owner_id,
             fc.status,
             fc.last_message_at,
             COUNT(*) OVER (PARTITION BY fc.business_owner_id)::int AS conversation_count,
             ROW_NUMBER() OVER (
               PARTITION BY fc.business_owner_id
               ORDER BY fc.last_message_at DESC, fc.id DESC
             ) AS rn
           FROM conversations fc
           WHERE ${convWhere}
         )
         SELECT
           b.id, b.name, b.business_name, b.phone, b.email, b.location, b.industry,
           b.partner_id, b.created_at,
           m.last_message_at AS last_interaction_at,
           m.conversation_count,
           m.status AS latest_status
         FROM matched m
         JOIN business_owners b ON b.id = m.business_owner_id
         WHERE m.rn = 1 AND ${ownerWhere}
         ORDER BY ${orderColumn} ${orderDirection} NULLS LAST, b.name ASC
         LIMIT ${limitPlaceholder} OFFSET ${offsetPlaceholder}`,
        params,
      );

      return {
        dataSource,
        generatedAt,
        items: rows.map(mapSummary),
        total,
        page,
        pageSize: query.pageSize,
        totalPages,
        query: { ...query, page },
      };
    },

    async getOwnerWithConversations(ownerId): Promise<OwnerConversations | null> {
      const ownerRows = await safeQuery<OwnerRow & Record<string, unknown>>(
        `SELECT id, name, business_name, phone, email, location, industry,
                partner_id, created_at, last_interaction_at
         FROM business_owners WHERE id = $1`,
        [ownerId],
      );
      const ownerRow = ownerRows[0];
      if (!ownerRow) return null;

      const conversationRows = await safeQuery<ConversationRow & Record<string, unknown>>(
        `SELECT id, business_owner_id, title, agent, status, started_at, last_message_at,
                (SELECT COUNT(*)::int FROM messages msg WHERE msg.conversation_id = c.id) AS message_count
         FROM conversations c
         WHERE business_owner_id = $1
         ORDER BY last_message_at DESC, id DESC`,
        [ownerId],
      );

      return {
        owner: mapOwner(ownerRow),
        conversations: conversationRows.map(mapConversation),
      };
    },

    async getConversationDetail(conversationId): Promise<ConversationDetail | null> {
      const rows = await safeQuery<
        (ConversationRow & OwnerRow & Record<string, unknown>)
      >(
        `SELECT
           c.id AS id, c.business_owner_id, c.title, c.agent, c.status,
           c.started_at, c.last_message_at,
           (SELECT COUNT(*)::int FROM messages msg WHERE msg.conversation_id = c.id) AS message_count,
           b.id AS owner_id, b.name AS owner_name, b.business_name, b.phone, b.email,
           b.location, b.industry, b.partner_id, b.created_at AS owner_created_at
         FROM conversations c
         JOIN business_owners b ON b.id = c.business_owner_id
         WHERE c.id = $1`,
        [conversationId],
      );
      const row = rows[0];
      if (!row) return null;

      const messageRows = await safeQuery<MessageRow & Record<string, unknown>>(
        `SELECT id, conversation_id, sender, content, created_at, sources, metadata
         FROM messages
         WHERE conversation_id = $1
         ORDER BY created_at ASC, id ASC`,
        [conversationId],
      );

      const conversation: Conversation = mapConversation(row);
      const owner: BusinessOwner = {
        id: String((row as Record<string, unknown>).owner_id),
        name: String((row as Record<string, unknown>).owner_name),
        businessName: row.business_name,
        phone: row.phone,
        email: row.email,
        location: row.location,
        industry: row.industry,
        partnerId: row.partner_id,
        createdAt: iso((row as Record<string, unknown>).owner_created_at as Date | string),
        lastInteractionAt: null,
      };

      return {
        dataSource,
        generatedAt: now().toISOString(),
        conversation,
        owner,
        messages: messageRows.map(mapMessage),
      };
    },
  };
}
