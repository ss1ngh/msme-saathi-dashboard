# MSME Saathi — SIDBI Programme Dashboard

An administrative monitoring dashboard for the MSME Saathi programme by AIONOS. It is a read-only interface for programme administrators, SIDBI stakeholders and counsellors to monitor onboarding, engagement and outcomes, and to review historical MSME ↔ MSME Saathi conversations.

It is **not** the MSME owner chatbot: there is no AI response generation. The only composer is the counsellor reply box on a session that has an active escalation/case, which sends a human counsellor message to the owner's app in real time.

## Routes

| Route | Purpose |
|---|---|
| `/` | **Programme Overview** — filters, eight KPI cards, progress against pilot targets, partner performance chart, recent programme activity |
| `/history` | **Interaction History** — debounced search, filters, server-paginated/sorted owner table, mobile cards, owner conversations drawer |
| `/history/[conversationId]` | **Conversation Transcript** — read-only historical transcript with sources and owner context |
| `/api/overview` | `GET` — filtered overview payload (no-store) |
| `/api/business-owners` | `GET` — validated search/filter/sort/pagination (no-store) |
| `/api/business-owners/[id]` | `GET` — owner profile and conversations for the drawer (no-store) |

Unknown records and routes render a useful not-found page.

## Tech stack

- **Next.js 16.5** (App Router, Server Components, Route Handlers, `next/font`)
- **React 19.3** and **TypeScript 5.9** (strict)
- **Tailwind CSS 4** with **shadcn/ui** (Base UI primitives) and **Lucide React**
- **Recharts 3** for the partner bar chart
- **TanStack Table 8** for sortable tables, **TanStack Query 5** for client fetching/refetching and polling
- **Fira Sans** as the single UI/data typeface, with tabular numerals for programme metrics
- One restrained **CSS-only reveal** for filter changes (no runtime animation library)
- **date-fns 4**, **Zod 4**, **pg 8**
- **Vitest 5** (unit) and **Playwright 1.66** (browser tests)

Installed packages (direct):

- Runtime: `next`, `react`, `react-dom`, `@base-ui/react`, `@tanstack/react-query`, `@tanstack/react-table`, `class-variance-authority`, `cn`, `date-fns`, `lucide-react`, `pg`, `recharts`, `shadcn`, `tw-animate-css`, `zod`
- Development: `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/pg`, `tailwindcss`, `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`, `vitest`, `@playwright/test`

## Run locally

```bash
pnpm install
cp .env.example .env.local   # optional: demo mode is the default
pnpm dev                     # http://localhost:3000
```

Production check:

```bash
pnpm build
pnpm start
```

Quality commands:

```bash
pnpm typecheck
pnpm lint
pnpm test          # Vitest: repository metrics, search, validation, config
pnpm test:e2e      # Playwright: 18 browser tests (uses port 3100)
pnpm check         # typecheck + lint + unit tests + production build
```

`pnpm test:e2e` starts its own dev server on port 3100. Next.js 16 allows one dev server per project directory, so stop `pnpm dev` first. Playwright uses `/usr/bin/google-chrome` when present; set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to another Chrome/Chromium path if needed.

## Data sources

The dashboard never decides silently which data to show. The active source is visible in the header and sidebar on every screen.

| Mode | How to enable | What appears |
|---|---|---|
| **Demo** (current default) | `DATA_SOURCE=demo` or unset | Clearly labelled **Demo data** / **Illustrative** figures. Never described as live. |
| **Live PostgreSQL** | `DATA_SOURCE=postgres` **and** `DATABASE_URL` set | Reads from the tables described in [`docs/live-schema.sql`](docs/live-schema.sql). |
| **Unavailable** | `DATA_SOURCE=postgres` without `DATABASE_URL`, or an unknown `DATA_SOURCE` | Header/sidebar show **Data connection unavailable**; pages show an error state. No demo data is substituted. |

If a live query fails during use (manual refresh, polling, filter change, search), the API returns a `503`/`500` with a safe message. The UI shows an error state and never fills the gap with demo records. On a failed refresh only, the last successfully loaded snapshot stays visible with a warning and its timestamp.

### Current connection status

**No database, backend, API credentials or `.env` files were present in this workspace.** The app is therefore running on the demo adapter; no live programme data is connected.

The PostgreSQL adapter is implemented and was exercised against a temporary local PostgreSQL 19 instance initialised with `docs/live-schema.sql` and synthetic rows. Every repository read operation (overview metrics/windows, partner filters, search by all four fields, combined filters, sorting, pagination, owner lookup and transcript with JSONB sources) passed against that instance. It has **not** been run against the actual programme database or production-scale data, so live programme integration is not claimed as complete.

To finish the live connection you need:

1. A PostgreSQL database reachable from the Next.js server, with a **read-only** role (ideally row-level access limited to consented programme records) and TLS.
2. Tables/views matching the schema contract in `docs/live-schema.sql`, or an adapter mapping for your existing schema. The adapter reads:
   - `partners(id, name, channel)`
   - `business_owners(id, name, business_name, phone, email, location, industry, partner_id, created_at, last_interaction_at)`
   - `conversations(id, business_owner_id, title, agent, status, started_at, last_message_at)`
   - `messages(id, conversation_id, sender, content, created_at, sources, metadata)`
   - `programme_activities(id, business_owner_id, business_name, activity_type, module, status, created_at, content_version, rule_version)`
   - `programme_metric_daily(metric_date, partner_id, consenting_msmes, profiles_completed, credit_readiness_packs, compliance_checklists, referrals, escalations_total, escalations_handled, advised_step_users, time_to_action_baseline_days, time_to_action_current_days, satisfaction_respondents, satisfaction_satisfied)`
3. `DATA_SOURCE=postgres` and `DATABASE_URL` in the server environment (`.env.local` locally, server-side secret store in deployment).
4. Verification against the real data: KPI reconciliation with the source of truth, search on large owner sets, query plans/indexes, and row-level access review.

`docs/live-schema.sql` is a reference contract only — it is not auto-applied, and it is not a claim that those tables exist in your database. If a real schema already exists, do not duplicate tables; adapt the field mapping in `src/lib/repositories/live-repository.ts`.

### Environment variables

| Name | Scope | Required | Notes |
|---|---|---|---|
| `DATA_SOURCE` | Server | No (default `demo`) | `demo` or `postgres` (alias `live`) |
| `DATABASE_URL` | Server only | When `DATA_SOURCE=postgres` | Never prefix with `NEXT_PUBLIC_`; never commit it |
| `NEXT_PUBLIC_REFRESH_INTERVAL_MS` | Public | No (default `30000`) | Overview polling cadence in ms; minimum 5000. Public by design — no secrets |

### Demo dataset (illustrative only)

- 12 clearly fictional business owners (`.example.com` emails, sample phone numbers) across four partners, with 24 conversations and six-message transcripts covering all five journeys: Compliance Navigator, Credit Readiness, Market Access Navigator, Business Setup, Institutional Referral.
- All-time, all-partner totals match the illustrative SIDBI slide: 214 / 168 / 71 / 58 / 29, escalations 36 of 41, time-to-action reduction 22%, advised-step users 68%, sampled satisfaction 82%, partners 61 / 55 / 52 / 46.
- Shorter date ranges scale the illustrative partner totals and shift rates slightly; they are synthetic and must never be read as programme outcomes.
- Demo sources point to official root portals and are illustrative citations, not verified quotations. The transcripts are not real conversations and include guardrail-respecting language (no loan approval, credit scores, return filing, binding legal advice, automatic institutional referral or live brokerage).
- Demo activity rows include content/rule versions; live rows only show versions when the database supplies them.

## Behaviour and data semantics

### Programme Overview

- **Date range:** Last 7 / 30 / 90 days or all time. Windows are inclusive and anchored to the current IST calendar date for live `programme_metric_daily.metric_date`.
- **Partner / channel:** filters KPIs, progress, partner chart and activity to one partner. The chart shows only that partner's bar.
- **Refresh:** triggers an immediate refetch. Overview also polls every 30 seconds (or `NEXT_PUBLIC_REFRESH_INTERVAL_MS`) while the tab is visible; the cadence is not shown in the UI. Initial render is server-side with `no-store`; filters/reloads are reflected in the URL.
- **Card ranges:** Programme progress and Partner performance each have independent **7 Days / 30 Days / 6 Months / 1 Year** controls (default 1 Year). They keep the active partner filter but do not change KPIs, recent activity or the other card.
- **Progress:** `percent = (current / target) * 100`. Bars cap at 100%; displayed percentages keep the uncapped value (e.g. sampled satisfaction at 81.9% vs 80% shows 102%). Advised-step rate = advised-step users ÷ consenting MSMEs. Time-to-action reduction uses weighted totals: `(1 − current days / baseline days) × 100`, where a larger reduction is positive. Escalations have no pilot target; their bar shows handled ÷ raised.
- **Tooltips:** every KPI card has a keyboard-focusable info control with its definition.
- **Recent activity:** latest eight events, sortable client-side, with status badges and "View all history".

### Interaction History

- **Search:** server-side over owner name, phone, email and business name. Case-insensitive for text; phone search also matches digits-only so `9876543210` finds `+91 98765 43210`. Input is debounced by 300 ms. Wildcard characters are treated literally in live SQL.
- **Filters:** agent/module, conversation status and inclusive last-interaction date range. All filters combine with search.
- **Filter meaning:** owners appear only when they have at least one conversation matching the conversation filters. Conversation count, latest status and last interaction are computed from the matching conversations, so they stay consistent with the active filters.
- **Debounce, URL and back behaviour:** the URL is kept shareable via `history.replaceState`; reloading restores filters and an open owner drawer (`?owner=...`). Typing state is client memory only.
- **Sorting and pagination:** server-side; sortable columns are business owner, business name, location, conversations, last interaction and latest status. Default is newest last interaction first; page size is 8.
- **Owner drawer:** fetches `/api/business-owners/[id]` on open (not from a hardcoded list), shows owner details and newest-first conversations, and deep-links each transcript.
- **Mobile:** below `lg` the table becomes cards; at `lg` and above it is a horizontally scrollable table with a sticky owner column.

### Conversation transcript

- Header preserves the business owner ↔ business name ↔ conversation relationship, agent, status, conversation date, last activity and message count.
- User messages are right-aligned, AI messages left-aligned with distinct restrained backgrounds, avatars, timestamps and verbatim content (`whitespace-pre-wrap`).
- Sources render only when present in stored message data and only for `http(s)` URLs; nothing is fabricated for live records.
- The page is read-only and ends with: “This is a historical conversation. Messages are displayed for reference only.”
- The back link returns to `/history?owner=...`, reopening that owner's conversations.

## Architecture

```text
src/
  app/                      App Router pages, API route handlers, not-found
  components/
    layout/                 DashboardShell, AppSidebar, AppHeader, BrandMark
    providers.tsx           TanStack Query + Tooltip providers
    ui/                     shadcn base components + StatusBadge, PageHeader,
                            EmptyState, ErrorState, RefreshButton, InfoHint,
                            FilterSelect, AgentTag
  features/
    dashboard/              OverviewView, MetricCard, ProgressSection,
                            PartnerPerformanceChart, RecentActivityTable, skeleton
    history/                HistoryExplorer, BusinessSearch, HistoryFilters,
                            BusinessOwnerTable, OwnerConversationsSheet,
                            ConversationCard/List, ChatTranscript, ChatMessage,
                            SourceCitation, skeletons, URL/query helpers
  data/demo/                Illustrative dataset + scenario transcripts
  lib/
    api/                    Zod schemas, client fetch helper, HTTP responses
    db/                     data-source config, typed errors
    repositories/           ProgrammeRepository interface, demo adapter, live PostgreSQL adapter
    format.ts, programme.ts formatting, targets, labels, date windows
  types/                    common, dashboard, business-owner, conversation, activity
docs/live-schema.sql        Live PostgreSQL contract (reference only)
e2e/                        Playwright browser tests
```

- All database access is server-side through `ProgrammeRepository`; client components fetch only from validated, read-only Route Handlers.
- API query parameters are validated with Zod. Live SQL is fully parameterised, with a closed sort-column whitelist and `ILIKE` escaping.
- No write operations exist for conversations, messages or programme data.
- TanStack Query handles refetching, polling and drawer fetching; no WebSocket/SSE infrastructure is introduced.

## Security, privacy and production limitations

- **No authentication or authorization is implemented, by design for this phase.** This build is for local development and controlled review only. Do not expose it publicly or put real personal data in it until authentication, role-based access control and audit logging are in place.
- Business-owner data and transcripts are sensitive. The app does not log search terms, phone numbers, emails or message content. Server-side data error logs include only a database error code.
- The notification bell is informational only and explicitly says notifications are not connected; there is no fake action or unread state.
- The Programme Administrator profile is a static placeholder; there is no fake login or account switching.
- Demo mode is intentionally in-memory and synthetic; it is not a database. Replace it by implementing the live contract, not by editing the demo figures.
- The live adapter supports PostgreSQL via `pg`; supporting another provider means adding another adapter implementing `ProgrammeRepository`.
- Live pagination is offset-based, which is appropriate for programme cohorts; very large directories may need keyset pagination and trigram indexes for phone/name search.
- Production hardening still needed for real deployment: authentication/RBAC, consent-aware row-level access, audit trails, encryption/key management, India data residency, export/exit workflows, rate limiting, CSP/security headers and data-retention policies.
- Verified in this environment: TypeScript, ESLint, 27 unit tests, 18 Playwright browser tests, a production build, fail-closed live configuration without credentials, and the live PostgreSQL adapter against a temporary local PostgreSQL 19 instance using the documented schema. Not verified: the actual programme database, production data volume/query plans, and the real data's consent/identity semantics.
