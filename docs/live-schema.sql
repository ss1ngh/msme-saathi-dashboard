-- MSME Saathi Programme Dashboard — live PostgreSQL schema contract (reference only)
--
-- This file documents the tables and columns the live adapter
-- (src/lib/repositories/live-repository.ts) expects. It is NOT a migration and is
-- NOT applied automatically. If your real database already exists, map its fields
-- in the adapter instead of creating duplicate tables. Review with your DBA before
-- applying anything, and never run it against production without a backup.
--
-- Expected connection: DATA_SOURCE=postgres + server-only DATABASE_URL.
-- All ids are text so existing external ids can be reused.

CREATE TABLE IF NOT EXISTS partners (
  id text PRIMARY KEY,
  name text NOT NULL,
  channel text NOT NULL
);

CREATE TABLE IF NOT EXISTS business_owners (
  id text PRIMARY KEY,
  name text NOT NULL,
  business_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  location text NOT NULL,
  industry text NOT NULL DEFAULT '',
  partner_id text NOT NULL REFERENCES partners(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_interaction_at timestamptz
);

CREATE TABLE IF NOT EXISTS conversations (
  id text PRIMARY KEY,
  business_owner_id text NOT NULL REFERENCES business_owners(id) ON DELETE CASCADE,
  title text NOT NULL,
  -- Must match AgentModule in src/types/common.ts exactly.
  agent text NOT NULL CHECK (agent IN (
    'Compliance Navigator',
    'Credit Readiness',
    'Market Access Navigator',
    'Business Setup',
    'Institutional Referral'
  )),
  status text NOT NULL CHECK (status IN ('completed', 'active', 'escalated', 'referred')),
  started_at timestamptz NOT NULL,
  last_message_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id text PRIMARY KEY,
  conversation_id text NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('user', 'assistant')),
  -- Store the transcript verbatim. The dashboard never edits or rewrites content.
  content text NOT NULL,
  created_at timestamptz NOT NULL,
  -- Optional. Array of { "title": string, "url": string, "publisher"?: string, "publishedAt"?: ISO date }.
  -- Only citations actually stored here are displayed; the dashboard invents none.
  sources jsonb CHECK (sources IS NULL OR jsonb_typeof(sources) = 'array'),
  metadata jsonb
);

CREATE TABLE IF NOT EXISTS programme_activities (
  id text PRIMARY KEY,
  business_owner_id text NOT NULL REFERENCES business_owners(id) ON DELETE CASCADE,
  -- May be blank; the adapter falls back to business_owners.business_name.
  business_name text NOT NULL DEFAULT '',
  -- Must match ActivityType in src/types/activity.ts.
  activity_type text NOT NULL CHECK (activity_type IN (
    'Business profile completed',
    'Compliance checklist generated',
    'Credit-readiness pack generated',
    'Market access guidance requested',
    'Business Setup pack completed',
    'Institutional referral created',
    'Counsellor escalation raised',
    'Counsellor escalation resolved'
  )),
  module text NOT NULL CHECK (module IN (
    'Compliance Navigator',
    'Credit Readiness',
    'Market Access Navigator',
    'Business Setup',
    'Institutional Referral'
  )),
  status text NOT NULL CHECK (status IN (
    'completed', 'in_progress', 'escalated', 'resolved', 'pending'
  )),
  created_at timestamptz NOT NULL DEFAULT now(),
  -- Leave NULL when the source system has no version. The UI then shows an em dash.
  content_version text,
  rule_version text
);

-- Seed of programme KPIs. Each row is attributed to a metric_date and a partner.
-- The dashboard sums rows across the selected date window and partner filter.
--
-- Counting rules the data load must respect:
--   * consenting_msmes and advised_step_users are unique owners attributed to the
--     date they first qualified. Never count the same owner in more than one row.
--   * satisfaction_respondents and satisfaction_satisfied are unique survey responses.
--   * time_to_action_*_days are totals for the rows represented; the dashboard computes
--     reduction as (1 - SUM(current) / SUM(baseline)) * 100, so longer/shorter periods
--     are weighted correctly.
--   * Rates are not stored here; they are always derived from these totals.
CREATE TABLE IF NOT EXISTS programme_metric_daily (
  metric_date date NOT NULL,
  partner_id text NOT NULL REFERENCES partners(id),
  consenting_msmes integer NOT NULL DEFAULT 0 CHECK (consenting_msmes >= 0),
  profiles_completed integer NOT NULL DEFAULT 0 CHECK (profiles_completed >= 0),
  credit_readiness_packs integer NOT NULL DEFAULT 0 CHECK (credit_readiness_packs >= 0),
  compliance_checklists integer NOT NULL DEFAULT 0 CHECK (compliance_checklists >= 0),
  referrals integer NOT NULL DEFAULT 0 CHECK (referrals >= 0),
  escalations_total integer NOT NULL DEFAULT 0 CHECK (escalations_total >= 0),
  escalations_handled integer NOT NULL DEFAULT 0 CHECK (escalations_handled >= 0),
  advised_step_users integer NOT NULL DEFAULT 0 CHECK (advised_step_users >= 0),
  time_to_action_baseline_days numeric(12, 2) NOT NULL DEFAULT 0 CHECK (time_to_action_baseline_days >= 0),
  time_to_action_current_days numeric(12, 2) NOT NULL DEFAULT 0 CHECK (time_to_action_current_days >= 0),
  satisfaction_respondents integer NOT NULL DEFAULT 0 CHECK (satisfaction_respondents >= 0),
  satisfaction_satisfied integer NOT NULL DEFAULT 0 CHECK (satisfaction_satisfied >= 0),
  PRIMARY KEY (metric_date, partner_id),
  CHECK (escalations_handled <= escalations_total),
  CHECK (satisfaction_satisfied <= satisfaction_respondents)
);

CREATE INDEX IF NOT EXISTS idx_business_owners_partner ON business_owners (partner_id);
CREATE INDEX IF NOT EXISTS idx_business_owners_last_interaction ON business_owners (last_interaction_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_owner_last ON conversations (business_owner_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_last_message ON conversations (last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_agent_status ON conversations (agent, status);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON messages (conversation_id, created_at, id);
CREATE INDEX IF NOT EXISTS idx_activities_created ON programme_activities (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_owner ON programme_activities (business_owner_id);
CREATE INDEX IF NOT EXISTS idx_metric_daily_partner_date ON programme_metric_daily (partner_id, metric_date);

-- Optional for large owner directories: case-insensitive substring search uses ILIKE
-- and regexp_replace on phone. pg_trgm indexes can accelerate the text predicates;
-- for small programme cohorts the existing indexes are sufficient.
