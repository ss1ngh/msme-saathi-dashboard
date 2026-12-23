import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  FileWarning,
  Filter,
  Search,
  UsersRound,
} from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageNav } from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import { formatWholeRupees } from "@/lib/money";
import { RiskBandBadge, SelfDeclaredBadge } from "@/features/financial/risk-badges";
import { RISK_BANDS, type RisksResponse } from "@/types/financial";

const BAND_DESCRIPTIONS: Record<string, string> = {
  "Ready for lender review": "No High or Medium flags in verified data",
  "Needs work": "Medium flags or missing documents",
  "High concern": "At least one High flag",
  "Insufficient data": "Fewer than 6 verified bank months",
};

export type RisksQuery = {
  q: string;
  band: string;
  sector: string;
  page: number;
};

function risksHref(query: Partial<RisksQuery>): string {
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set("q", query.q.trim());
  if (query.band) params.set("band", query.band);
  if (query.sector) params.set("sector", query.sector);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return search ? `/financial/risks?${search}` : "/financial/risks";
}

export function RisksQueue({
  data,
  query,
}: {
  data: RisksResponse;
  query: RisksQuery;
}) {
  const hasFilters = Boolean(query.q || query.band || query.sector);
  return (
    <div className="space-y-5">
      <section aria-labelledby="portfolio-summary-heading" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="portfolio-summary-heading"
              className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
            >
              Portfolio readiness
            </h2>
            <p className="mt-0.5 text-[12px] text-subtle">
              Latest computed snapshot per MSME profile · {data.summary.total_sessions}{" "}
              {data.summary.total_sessions === 1 ? "MSME" : "MSMEs"} · generated{" "}
              {formatDateTime(data.generated_at)}
            </p>
          </div>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-[11.5px] text-subtle">
            <FileWarning aria-hidden className="size-3.5" />
            {data.summary.needs_review_documents} document
            {data.summary.needs_review_documents === 1 ? "" : "s"} needing review
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {RISK_BANDS.map((band) => {
            const count = data.summary.bands[band] ?? 0;
            const active = query.band === band;
            return (
              <Link
                key={band}
                href={risksHref({ ...query, band: active ? "" : band, page: 1 })}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "group rounded-2xl border bg-white p-4 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  active
                    ? "border-[#2563eb] ring-1 ring-[#2563eb]/20"
                    : "border-line hover:border-[#C3D3EA] hover:bg-[#FBFCFE]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <RiskBandBadge band={band} />
                  <span className="tabular text-[22px] font-bold tracking-[-0.03em] text-ink">
                    {count}
                  </span>
                </div>
                <p className="mt-2.5 text-[11.5px] leading-snug text-subtle">
                  {BAND_DESCRIPTIONS[band]}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Search and filter MSMEs"
        className="card-surface rounded-2xl p-4"
      >
        <form action="/financial/risks" method="get" className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <label
              htmlFor="risk-search"
              className="mb-1.5 block text-[11px] font-medium text-subtle"
            >
              Search
            </label>
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-subtle"
              />
              <input
                id="risk-search"
                name="q"
                type="search"
                defaultValue={query.q}
                maxLength={120}
                placeholder="MSME name, session ID or district"
                className="h-9 w-full rounded-lg border border-line bg-white pr-3 pl-8 text-[12.5px] text-ink outline-none placeholder:text-subtle focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
              />
            </div>
          </div>
          <div>
            <label htmlFor="risk-band" className="mb-1.5 block text-[11px] font-medium text-subtle">
              Band
            </label>
            <select
              id="risk-band"
              name="band"
              defaultValue={query.band}
              className="h-9 rounded-lg border border-line bg-white px-2.5 text-[12.5px] font-medium text-ink outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
            >
              <option value="">All bands</option>
              {RISK_BANDS.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="risk-sector" className="mb-1.5 block text-[11px] font-medium text-subtle">
              Sector
            </label>
            <select
              id="risk-sector"
              name="sector"
              defaultValue={query.sector}
              className="h-9 rounded-lg border border-line bg-white px-2.5 text-[12.5px] font-medium text-ink outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
            >
              <option value="">All sectors</option>
              {data.filters.sectors.map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563eb] px-3.5 text-[12.5px] font-medium text-white transition-colors outline-none hover:bg-navy-700 focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <Filter aria-hidden className="size-3.5" />
            Apply
          </button>
          {hasFilters ? (
            <Link
              href="/financial/risks"
              className="inline-flex h-9 items-center rounded-lg border border-line bg-white px-3 text-[12.5px] font-medium text-ink transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              Clear
            </Link>
          ) : null}
        </form>
      </section>

      <section
        aria-labelledby="risk-queue-heading"
        className="card-surface overflow-hidden rounded-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <h2
            id="risk-queue-heading"
            className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
          >
            MSME review queue
          </h2>
          <p role="status" aria-live="polite" className="tabular text-[12px] font-medium text-subtle">
            {data.total} {data.total === 1 ? "MSME" : "MSMEs"}
            {hasFilters ? " match these filters" : ""}
          </p>
        </div>

        {data.items.length === 0 ? (
          <div className="border-t border-line p-4 sm:p-6">
            {hasFilters ? (
              <EmptyState
                icon={Search}
                title="No MSMEs match these filters"
                description="Try a different name, band or sector, or clear the filters to see the whole portfolio."
                action={
                  <Link
                    href="/financial/risks"
                    className="inline-flex h-9 items-center rounded-lg bg-[#2563eb] px-3.5 text-[12.5px] font-medium text-white hover:bg-navy-700"
                  >
                    Clear filters
                  </Link>
                }
              />
            ) : (
              <EmptyState
                icon={UsersRound}
                title="No MSME profiles yet"
                description="MSMEs appear in the Financial Advisory queue once they complete their profile in the mobile app."
              />
            )}
          </div>
        ) : (
          <>
            <ul className="grid gap-3 border-t border-line p-4 sm:grid-cols-2 sm:p-5 xl:hidden">
              {data.items.map((item) => (
                <li key={item.session_id}>
                  <article className="flex h-full flex-col rounded-xl border border-line bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/financial/risks/${encodeURIComponent(item.session_id)}`}
                          className="rounded text-[13.5px] leading-snug font-semibold break-words text-ink outline-none hover:text-[#2563eb] hover:underline focus-visible:ring-2 focus-visible:ring-ring/40"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-subtle">
                          <span className="font-mono break-all">{item.session_id}</span>
                          {item.district ? <span>· {item.district}</span> : null}
                        </p>
                      </div>
                      <RiskBandBadge band={item.band} />
                    </div>

                    {item.score !== null ? (
                      <p className="tabular mt-1.5 text-[10.5px] text-subtle">
                        Readiness score {item.score}/100 · {item.sector ?? "—"}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-[10.5px] text-subtle capitalize">
                        {item.sector ?? "—"}
                      </p>
                    )}

                    <p className="mt-3 text-[12px] leading-relaxed break-words text-subtle">
                      {item.top_reason}
                    </p>

                    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-line pt-3 text-[11.5px]">
                      <div>
                        <dt className="text-[10.5px] text-subtle">Completeness</dt>
                        <dd className="tabular mt-0.5 font-medium text-ink">
                          {item.document_completeness_pct}% docs
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10.5px] text-subtle">Verified bank months</dt>
                        <dd className="tabular mt-0.5 font-medium text-ink">
                          {item.verified_bank_months}/6
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10.5px] text-subtle">Self-declared loan goal</dt>
                        <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 font-medium text-ink">
                          {formatWholeRupees(item.loan_goal_self_declared)}
                          {item.loan_goal_self_declared ? <SelfDeclaredBadge /> : null}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10.5px] text-subtle">Needs review</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          {item.needs_review_count > 0 ? (
                            <span className="inline-flex items-center gap-1 text-[#91600F]">
                              <FileWarning aria-hidden className="size-3" />
                              {item.needs_review_count} document
                              {item.needs_review_count === 1 ? "" : "s"}
                            </span>
                          ) : (
                            "None"
                          )}
                        </dd>
                      </div>
                    </dl>

                    {item.stale && item.snapshot_computed_at ? (
                      <p className="mt-3 inline-flex items-center gap-1 self-start rounded border border-[#F2DAB0] bg-[#FEF5E7] px-1.5 py-0.5 text-[10.5px] font-medium text-[#91600F]">
                        <Clock3 aria-hidden className="size-3" />
                        Stale snapshot · computed {formatRelative(item.snapshot_computed_at)}
                      </p>
                    ) : null}

                    <div className="mt-auto flex justify-end pt-4">
                      <Link
                        href={`/financial/risks/${encodeURIComponent(item.session_id)}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[12px] font-medium text-ink transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        Review
                        <ArrowRight aria-hidden className="size-3.5" />
                      </Link>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
            <div className="hidden xl:block">
          <Table containerClassName="border-t border-line">
            <TableHeader>
              <TableRow className="bg-[#F8FAFC] hover:bg-[#F8FAFC]">
                <TableHead className="h-9 px-4 text-[11px] font-semibold tracking-wide text-subtle uppercase sm:pl-6">
                  MSME
                </TableHead>
                <TableHead className="h-9 px-3 text-[11px] font-semibold tracking-wide text-subtle uppercase">
                  Sector
                </TableHead>
                <TableHead className="h-9 px-3 text-[11px] font-semibold tracking-wide text-subtle uppercase">
                  Band
                </TableHead>
                <TableHead className="h-9 px-3 text-[11px] font-semibold tracking-wide text-subtle uppercase">
                  Top reason
                </TableHead>
                <TableHead className="h-9 px-3 text-[11px] font-semibold tracking-wide text-subtle uppercase">
                  Completeness
                </TableHead>
                <TableHead className="h-9 px-3 text-[11px] font-semibold tracking-wide text-subtle uppercase">
                  Loan goal
                </TableHead>
                <TableHead className="h-9 px-4 text-right text-[11px] font-semibold tracking-wide text-subtle uppercase sm:pr-6">
                  <span className="sr-only">Open</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((item) => (
                <TableRow key={item.session_id} className="align-top">
                  <TableCell className="px-4 py-3 whitespace-normal sm:pl-6">
                    <Link
                      href={`/financial/risks/${encodeURIComponent(item.session_id)}`}
                      className="rounded text-[13px] font-semibold text-ink outline-none hover:text-[#2563eb] hover:underline focus-visible:ring-2 focus-visible:ring-ring/40"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-subtle">
                      <span className="font-mono">{item.session_id}</span>
                      {item.district ? <span>· {item.district}</span> : null}
                    </p>
                    {item.stale && item.snapshot_computed_at ? (
                      <p className="mt-1.5 inline-flex items-center gap-1 rounded border border-[#F2DAB0] bg-[#FEF5E7] px-1.5 py-0.5 text-[10.5px] font-medium text-[#91600F]">
                        <Clock3 aria-hidden className="size-3" />
                        Stale snapshot · computed {formatRelative(item.snapshot_computed_at)}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-[12.5px] whitespace-normal text-subtle capitalize">
                    {item.sector ?? "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <RiskBandBadge band={item.band} />
                    {item.score !== null ? (
                      <p className="tabular mt-1 text-[10.5px] text-subtle">Score {item.score}/100</p>
                    ) : null}
                  </TableCell>
                  <TableCell className="min-w-[240px] max-w-[360px] px-3 py-3 text-[12px] leading-relaxed break-words whitespace-normal text-subtle">
                    {item.top_reason}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <p className="tabular text-[12.5px] font-medium text-ink">
                      {item.document_completeness_pct}% docs
                    </p>
                    <p className="tabular mt-1 text-[11px] text-subtle">
                      {item.verified_bank_months}/6 bank months
                    </p>
                    {item.needs_review_count > 0 ? (
                      <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-medium text-[#91600F]">
                        <FileWarning aria-hidden className="size-3" />
                        {item.needs_review_count} needing review
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="px-3 py-3 whitespace-normal">
                    <p className="text-[12.5px] font-medium text-ink">
                      {formatWholeRupees(item.loan_goal_self_declared)}
                    </p>
                    {item.loan_goal_self_declared ? (
                      <SelfDeclaredBadge className="mt-1" />
                    ) : null}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right sm:pr-6">
                    <Link
                      href={`/financial/risks/${encodeURIComponent(item.session_id)}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[12px] font-medium text-ink transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
                    >
                      Review
                      <ArrowRight aria-hidden className="size-3.5" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
            </div>
          </>
        )}

        {data.total_pages > 1 ? (
          <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-6">
            <p className="text-[11.5px] text-subtle">
              Showing {(data.page - 1) * data.page_size + 1}–
              {Math.min(data.page * data.page_size, data.total)} of {data.total}
            </p>
            <PageNav
              page={data.page}
              totalPages={data.total_pages}
              buildPageHref={(page) => risksHref({ ...query, page })}
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}
