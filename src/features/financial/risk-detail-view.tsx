import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  CircleAlert,
  Clock3,
  FileCheck2,
  FileText,
  FileWarning,
  Info,
  ListTree,
  ShieldAlert,
} from "lucide-react";
import { ErrorState } from "@/components/ui/error-state";
import { LinkButton } from "@/components/ui/action";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatDateTime, formatRelative } from "@/lib/format";
import {
  formatBps,
  formatPaiseString,
  formatWholeRupees,
} from "@/lib/money";
import {
  RiskBandBadge,
  SelfDeclaredBadge,
  SeverityBadge,
} from "@/features/financial/risk-badges";
import { MonthlyCashflowChart } from "@/features/financial/monthly-cashflow-chart";
import { PeriodReviewForm } from "@/features/financial/period-review-form";
import type {
  DocumentExtraction,
  FinancialPeriod,
  RiskDetailResponse,
  RiskReason,
} from "@/types/financial";

const FAILURE_LABELS: Record<string, string> = {
  unconfigured: "Extraction provider not configured",
  password_protected: "PDF is password-protected",
  corrupt: "File could not be read",
  unsupported: "Not a bank statement",
  duplicate: "Duplicate of another uploaded statement",
  overlap: "Months overlap another statement",
  low_confidence: "Extraction confidence too low",
  missing_period: "Could not determine statement months",
  reconciliation_failed: "Opening + credits − debits ≠ closing",
  missing_fields: "Some required totals are missing",
  scanned_pdf: "Scanned PDF — needs manual review",
  llm_failed: "Extraction failed",
};

function monthLabel(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

function periodRange(period: FinancialPeriod): string {
  return `${monthLabel(period.period_start)}`;
}

export function RiskDetailView({ data }: { data: RiskDetailResponse }) {
  const { profile, snapshot } = data;
  const name = profile?.name || "Unnamed MSME";
  const metrics = snapshot?.metrics ?? {};
  const monthly = metrics.monthly ?? [];
  const reasons = snapshot?.reasons ?? [];
  const checklist = metrics.documentChecklist ?? [];
  const extractionByDoc = new Map<string, DocumentExtraction>(
    data.extractions.map((e) => [e.document_id, e]),
  );
  const bankPeriods = data.periods.filter((p) => p.kind === "bank");
  const otherPeriods = data.periods.filter((p) => p.kind !== "bank");

  return (
    <div className="space-y-5 pt-3 sm:pt-4 lg:pt-6">
      <div>
        <Link
          href="/financial/risks"
          className="inline-flex items-center gap-1.5 rounded text-[12.5px] font-medium text-subtle outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          Back to risk queue
        </Link>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
        <div className="min-w-0">
          <h1 className="text-[27px] leading-[1.2] font-bold tracking-[-0.03em] text-ink sm:text-[30px]">
            {name}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-subtle">
            <span className="font-mono">{data.session_id}</span>
            {profile?.sector ? <span>· {profile.sector}</span> : null}
            {profile?.district ? <span>· {profile.district}</span> : null}
            {profile?.stage ? <span>· {profile.stage}</span> : null}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2">
            <div>
              <p className="text-[10.5px] font-medium text-subtle">Self-declared loan goal</p>
              <p className="text-[13px] font-semibold text-ink">
                {formatWholeRupees(profile?.loan_goal_self_declared ?? profile?.goal)}
              </p>
            </div>
            {profile?.loan_goal_self_declared || profile?.goal ? <SelfDeclaredBadge /> : null}
          </div>
          <LinkButton href="/financial/risks" variant="outline">
            Risk queue
          </LinkButton>
        </div>
      </div>

      {!snapshot ? (
        <ErrorState
          title="No risk snapshot yet"
          description="This MSME has not had a financial risk snapshot computed. Upload documents or review periods from the mobile flow, then reload."
          action={<LinkButton href={`/financial/risks/${encodeURIComponent(data.session_id)}`}>Reload</LinkButton>}
        />
      ) : (
        <>
          <section
            aria-labelledby="band-heading"
            className="card-surface rounded-2xl p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wide text-subtle uppercase">
                  Readiness band
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <RiskBandBadge band={snapshot.band} size="lg" />
                  {snapshot.score !== null ? (
                    <span className="tabular inline-flex h-9 items-center rounded-lg border border-line bg-white px-3 text-[12.5px] font-medium text-ink">
                      Readiness score {snapshot.score}/100
                    </span>
                  ) : null}
                  {snapshot.stale ? (
                    <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F2DAB0] bg-[#FEF5E7] px-3 text-[12px] font-medium text-[#91600F]">
                      <Clock3 aria-hidden className="size-3.5" />
                      Stale snapshot · computed {formatRelative(snapshot.computed_at)}
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <MetricPill
                  label="Verified bank months"
                  value={`${snapshot.verified_bank_months}/6`}
                />
                <MetricPill
                  label="Document completeness"
                  value={`${snapshot.document_completeness_pct}%`}
                />
                <MetricPill
                  label="Needs review"
                  value={String(snapshot.needs_review_count)}
                  tone={snapshot.needs_review_count > 0 ? "warn" : undefined}
                />
                <MetricPill label="Coverage" value={`${snapshot.coverage_pct}%`} />
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-line bg-[#F8FAFC] p-3.5">
              <p className="text-[11px] font-semibold tracking-wide text-subtle uppercase">
                Top reason
              </p>
              <p className="mt-1 text-[13px] leading-relaxed font-medium text-ink">
                {snapshot.top_reason ?? "No reason recorded."}
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-subtle">
                Computed {formatDateTime(snapshot.computed_at)} · rules{" "}
                {snapshot.config_version} / {snapshot.formula_version}. This band is a
                counsellor triage signal, not a lender decision — MSME Saathi never approves
                or rejects a loan or says an applicant is “safe to fund”.
              </p>
            </div>
          </section>

          <section aria-labelledby="reasons-heading" className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert aria-hidden className="size-4 text-navy-700" />
              <h2
                id="reasons-heading"
                className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
              >
                Flags and reasons
                <span className="ml-2 text-[12px] font-normal text-subtle">{reasons.length}</span>
              </h2>
            </div>
            {reasons.length === 0 ? (
              <p className="card-surface rounded-2xl px-4 py-5 text-[12.5px] text-subtle">
                No High or Medium flags were found in the verified data. Check the document
                checklist and confirm the figures before preparing the lender pack.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {reasons.map((reason, index) => (
                  <ReasonCard key={`${reason.code}-${index}`} reason={reason} />
                ))}
              </ul>
            )}
          </section>

          <section
            aria-labelledby="cashflow-heading"
            className="card-surface rounded-2xl p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2
                  id="cashflow-heading"
                  className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
                >
                  Monthly credits and debits
                </h2>
                <p className="mt-1 text-[12px] text-subtle">
                  Latest verified bank months only. Exact amounts are shown in the table
                  below; missing values are “—” and never treated as zero.
                </p>
              </div>
              {metrics.totals ? (
                <div className="flex flex-wrap gap-2">
                  <Chip
                    label="EMI burden"
                    value={formatBps(metrics.totals.emiBurdenBps)}
                    hint="total EMI ÷ operating credits"
                  />
                  <Chip
                    label="3m vs prior 3m credit drop"
                    value={formatBps(metrics.totals.operatingCreditTrendDropBps)}
                    hint="operating credits"
                  />
                </div>
              ) : null}
            </div>
            <div className="mt-4">
              <MonthlyCashflowChart points={monthly} />
            </div>

            {monthly.length > 0 ? (
              <>
                <ul className="mt-4 grid gap-2.5 xl:hidden">
                  {monthly.map((point) => (
                    <li
                      key={point.month}
                      className="rounded-xl border border-line bg-white p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[13px] font-semibold text-ink">
                          {monthLabel(point.periodStart)}
                        </p>
                        <span className="font-mono text-[10.5px] break-all text-subtle">
                          {point.sourceDocumentId ?? "—"}
                        </span>
                      </div>
                      <dl className="mt-3 grid grid-cols-2 gap-2">
                        <Fact label="Credits" value={formatPaiseString(point.creditsPaise)} />
                        <Fact label="Debits" value={formatPaiseString(point.debitsPaise)} />
                        <Fact
                          label="Operating credits"
                          value={formatPaiseString(point.operatingCreditsPaise)}
                        />
                        <Fact label="EMI" value={formatPaiseString(point.emiPaise)} />
                        <Fact
                          label="Bounces"
                          value={point.inwardBounces == null ? "—" : String(point.inwardBounces)}
                        />
                      </dl>
                    </li>
                  ))}
                </ul>
                <div className="hidden xl:block">
              <Table containerClassName="mt-4 rounded-xl border border-line">
                <TableHeader>
                  <TableRow className="bg-[#F8FAFC] hover:bg-[#F8FAFC]">
                    <TableHead className="h-9 px-3 text-[11px] font-semibold tracking-wide text-subtle uppercase">
                      Month
                    </TableHead>
                    <TableHead className="h-9 px-3 text-right text-[11px] font-semibold tracking-wide text-subtle uppercase">
                      Credits
                    </TableHead>
                    <TableHead className="h-9 px-3 text-right text-[11px] font-semibold tracking-wide text-subtle uppercase">
                      Debits
                    </TableHead>
                    <TableHead className="h-9 px-3 text-right text-[11px] font-semibold tracking-wide text-subtle uppercase">
                      Operating credits
                    </TableHead>
                    <TableHead className="h-9 px-3 text-right text-[11px] font-semibold tracking-wide text-subtle uppercase">
                      EMI
                    </TableHead>
                    <TableHead className="h-9 px-3 text-right text-[11px] font-semibold tracking-wide text-subtle uppercase">
                      Bounces
                    </TableHead>
                    <TableHead className="h-9 px-3 text-[11px] font-semibold tracking-wide text-subtle uppercase">
                      Source document
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthly.map((point) => (
                    <TableRow key={point.month}>
                      <TableCell className="px-3 py-2.5 text-[12.5px] font-medium text-ink">
                        {monthLabel(point.periodStart)}
                      </TableCell>
                      <TableCell className="tabular px-3 py-2.5 text-right text-[12.5px] text-ink">
                        {formatPaiseString(point.creditsPaise)}
                      </TableCell>
                      <TableCell className="tabular px-3 py-2.5 text-right text-[12.5px] text-ink">
                        {formatPaiseString(point.debitsPaise)}
                      </TableCell>
                      <TableCell className="tabular px-3 py-2.5 text-right text-[12.5px] text-ink">
                        {formatPaiseString(point.operatingCreditsPaise)}
                      </TableCell>
                      <TableCell className="tabular px-3 py-2.5 text-right text-[12.5px] text-ink">
                        {formatPaiseString(point.emiPaise)}
                      </TableCell>
                      <TableCell className="tabular px-3 py-2.5 text-right text-[12.5px] text-ink">
                        {point.inwardBounces ?? "—"}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 font-mono text-[11px] text-subtle">
                        {point.sourceDocumentId ?? "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
                </div>
              </>
            ) : null}
          </section>

          <div className="space-y-5">
            <section
              aria-labelledby="checklist-heading"
              className="card-surface rounded-2xl p-5 sm:p-6"
            >
              <h2
                id="checklist-heading"
                className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
              >
                Document checklist
              </h2>
              <p className="mt-1 text-[12px] text-subtle">
                Only recognised documents count; template placeholders are excluded.
              </p>
              <ul className="mt-4 space-y-2">
                {(checklist.length > 0
                  ? checklist
                  : [
                      { key: "kyc", label: "KYC (Aadhaar/PAN)", status: "missing" as const },
                      { key: "udyam", label: "Udyam registration", status: "missing" as const },
                      { key: "bank", label: "Bank statement", status: "missing" as const },
                      { key: "itr", label: "Income tax return", status: "missing" as const },
                      { key: "gstreturns", label: "GST returns (GSTR-1/3B)", status: "missing" as const },
                    ]
                ).map((doc) => (
                  <li
                    key={doc.key}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2.5"
                  >
                    <span className="text-[12.5px] font-medium text-ink">{doc.label}</span>
                    {doc.status === "present" ? (
                      <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-[#C5E7D6] bg-[#EDF8F2] px-2 text-[11px] font-medium text-[#0F7A50]">
                        <CheckCircle2 aria-hidden className="size-3" strokeWidth={2.1} />
                        Present
                      </span>
                    ) : (
                      <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-[#F2DAB0] bg-[#FEF5E7] px-2 text-[11px] font-medium text-[#91600F]">
                        <Circle aria-hidden className="size-3" strokeWidth={2.1} />
                        Missing
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-t border-line pt-4">
                <h3 className="text-[12.5px] font-semibold text-ink">
                  Uploaded documents & extraction
                </h3>
                {data.documents.length === 0 ? (
                  <p className="mt-2 text-[12px] text-subtle">No documents uploaded yet.</p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {data.documents.map((doc) => {
                      const extraction = extractionByDoc.get(doc.id);
                      const needsReview =
                        doc.status !== "recognised" ||
                        (extraction && extraction.status !== "verified");
                      return (
                        <li
                          key={doc.id}
                          className="rounded-xl border border-line px-3 py-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                              <FileText aria-hidden className="size-3.5 text-subtle" />
                              {doc.type}
                              <span className="font-mono text-[10.5px] font-normal text-subtle">
                                {doc.id}
                              </span>
                            </span>
                            <span
                              className={
                                needsReview
                                  ? "inline-flex h-6 items-center gap-1.5 rounded-md border border-[#F2DAB0] bg-[#FEF5E7] px-2 text-[11px] font-medium text-[#91600F]"
                                  : "inline-flex h-6 items-center gap-1.5 rounded-md border border-[#C5E7D6] bg-[#EDF8F2] px-2 text-[11px] font-medium text-[#0F7A50]"
                              }
                            >
                              {needsReview ? (
                                <FileWarning aria-hidden className="size-3" />
                              ) : (
                                <FileCheck2 aria-hidden className="size-3" />
                              )}
                              {doc.status}
                            </span>
                          </div>
                          {extraction ? (
                            <p className="mt-1.5 text-[11.5px] leading-relaxed text-subtle">
                              Extraction:{" "}
                              <span className="font-medium text-ink">{extraction.status}</span>
                              {extraction.failure_reason
                                ? ` — ${FAILURE_LABELS[extraction.failure_reason] ?? extraction.failure_reason}`
                                : ""}
                              {extraction.month_count
                                ? ` · ${extraction.month_count} month(s)`
                                : ""}
                              {extraction.confidence != null
                                ? ` · confidence ${(extraction.confidence * 100).toFixed(0)}%`
                                : ""}
                              {extraction.duplicate_of_id
                                ? ` · duplicate of ${extraction.duplicate_of_id}`
                                : ""}
                            </p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>

            <section
              aria-labelledby="periods-heading"
              className="card-surface rounded-2xl p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2
                    id="periods-heading"
                    className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
                  >
                    Bank periods & counsellor review
                  </h2>
                  <p className="mt-1 text-[12px] text-subtle">
                    Only <strong className="font-medium text-ink">verified</strong> months
                    feed the risk band. Needs-review months stay out of scoring until
                    corrected.
                  </p>
                </div>
              </div>

              {bankPeriods.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-[#D4DEEA] bg-white/60 px-4 py-6 text-center text-[12.5px] text-subtle">
                  No bank periods extracted yet. Upload a digital bank statement PDF or a
                  clear photo in the mobile app; extraction runs on upload and stores
                  only monthly aggregates.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {bankPeriods.map((period) => (
                    <li key={period.id} className="rounded-xl border border-line p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[13px] font-semibold text-ink">
                            {periodRange(period)}
                          </span>
                          <span className="min-w-0 font-mono text-[10.5px] break-all text-subtle">
                            {period.document_id ?? "manual"}
                          </span>
                        </div>
                        {period.status === "verified" ? (
                          <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-[#C5E7D6] bg-[#EDF8F2] px-2 text-[11px] font-medium text-[#0F7A50]">
                            <CheckCircle2 aria-hidden className="size-3" strokeWidth={2.1} />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-[#F2DAB0] bg-[#FEF5E7] px-2 text-[11px] font-medium text-[#91600F]">
                            <CircleAlert aria-hidden className="size-3" strokeWidth={2.1} />
                            Needs review
                          </span>
                        )}
                      </div>

                      <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11.5px] sm:grid-cols-4">
                        <Fact label="Opening" value={formatPaiseString(period.opening_paise)} />
                        <Fact label="Credits" value={formatPaiseString(period.total_credits_paise)} />
                        <Fact label="Debits" value={formatPaiseString(period.total_debits_paise)} />
                        <Fact label="Closing" value={formatPaiseString(period.closing_paise)} />
                        <Fact label="EMI" value={formatPaiseString(period.emi_paise)} />
                        <Fact label="Bounces" value={period.inward_bounces == null ? "—" : String(period.inward_bounces)} />
                        <Fact
                          label="Difference"
                          value={
                            period.reconciliation_diff_paise === null
                              ? "—"
                              : formatPaiseString(period.reconciliation_diff_paise)
                          }
                        />
                        <Fact
                          label="Method"
                          value={period.extraction_method ?? "manual"}
                        />
                      </dl>

                      {period.review_note ? (
                        <p className="mt-2.5 rounded-lg bg-[#F8FAFC] px-2.5 py-2 text-[11.5px] leading-relaxed text-subtle">
                          <span className="font-medium text-ink">Review note:</span>{" "}
                          {period.review_note}
                          {period.reviewed_by ? ` — ${period.reviewed_by}` : ""}
                          {period.reviewed_at ? `, ${formatDate(period.reviewed_at)}` : ""}
                        </p>
                      ) : null}

                      {period.status !== "verified" ? (
                        <div className="mt-3 border-t border-line pt-3">
                          <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-subtle">
                            <Info aria-hidden className="size-3.5" />
                            Correct the figures against the statement and save. The balance
                            check below uses exact BigInt arithmetic.
                          </p>
                          <PeriodReviewForm period={period} />
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}

              {otherPeriods.length > 0 ? (
                <div className="mt-5 border-t border-line pt-4">
                  <h3 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink">
                    <ListTree aria-hidden className="size-3.5 text-subtle" />
                    Other extracted periods
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    {otherPeriods.map((period) => (
                      <li
                        key={period.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line px-2.5 py-2 text-[11.5px]"
                      >
                        <span className="font-medium text-ink">
                          {period.kind} · {monthLabel(period.period_start)}
                        </span>
                        <span className="text-subtle">{period.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-4 rounded-lg bg-[#F8FAFC] px-3 py-2 text-[11.5px] leading-relaxed text-subtle">
                  GST returns and financial-statement periods are accepted by the schema
                  but are not used in the band yet; the score keeps the GST component at 0
                  rather than inventing a value.
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function MetricPill({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warn";
}) {
  return (
    <div
      className={
        tone === "warn"
          ? "rounded-xl border border-[#F2DAB0] bg-[#FEF5E7] px-3 py-2"
          : "rounded-xl border border-line bg-white px-3 py-2"
      }
    >
      <p className="text-[10.5px] font-medium text-subtle">{label}</p>
      <p className="tabular mt-0.5 text-[14px] font-semibold text-ink">{value}</p>
    </div>
  );
}

function Chip({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2" title={hint}>
      <p className="text-[10.5px] font-medium text-subtle">{label}</p>
      <p className="tabular mt-0.5 text-[13px] font-semibold text-ink">{value}</p>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 border-b border-dashed border-line pb-1">
      <dt className="text-[10.5px] text-subtle">{label}</dt>
      <dd className="tabular mt-0.5 text-right text-[12px] font-medium break-words text-ink">
        {value}
      </dd>
    </div>
  );
}

function ReasonCard({ reason }: { reason: RiskReason }) {
  return (
    <li className="card-surface rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          <SeverityBadge severity={reason.severity} />
          <h3 className="text-[13.5px] leading-snug font-semibold text-ink">
            {reason.title}
          </h3>
        </div>
        <code className="rounded bg-[#F3F5F8] px-1.5 py-0.5 text-[10.5px] text-subtle">
          {reason.code}
        </code>
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-subtle">{reason.detail}</p>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <ReasonFact label="Observed" value={reason.observed} />
        <ReasonFact label="Formula / threshold" value={reason.threshold} />
        <ReasonFact label="Period" value={reason.period} />
        <ReasonFact
          label="Source document"
          value={reason.sourceDocumentId}
          mono
        />
      </dl>
      {reason.nextAction ? (
        <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-[#F8FAFC] px-3 py-2 text-[12px] leading-relaxed text-ink">
          <Info aria-hidden className="mt-0.5 size-3.5 shrink-0 text-subtle" />
          <span>
            <span className="font-medium text-subtle">Next step:</span> {reason.nextAction}
          </span>
        </p>
      ) : null}
    </li>
  );
}

function ReasonFact({
  label,
  value,
  mono,
}: {
  label: string;
  value: string | null;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-line bg-white px-2.5 py-2">
      <dt className="text-[10.5px] font-medium text-subtle">{label}</dt>
      <dd
        className={
          mono
            ? "mt-0.5 font-mono text-[11px] break-all text-ink"
            : "mt-0.5 text-[12px] font-medium break-words text-ink"
        }
      >
        {value ?? "—"}
      </dd>
    </div>
  );
}
