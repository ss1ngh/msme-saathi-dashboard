export const RISK_BANDS = [
  "Ready for lender review",
  "Needs work",
  "High concern",
  "Insufficient data",
] as const;

export type RiskBand = (typeof RISK_BANDS)[number];

export type RiskSeverity = "high" | "medium" | "info";

export type RiskReason = {
  code: string;
  severity: RiskSeverity;
  title: string;
  detail: string;
  observed: string | null;
  threshold: string | null;
  period: string | null;
  sourceDocumentId: string | null;
  nextAction: string | null;
};

export type MonthlyPoint = {
  month: string;
  periodStart: string;
  periodEnd: string;
  sourceDocumentId: string | null;
  creditsPaise: string | null;
  debitsPaise: string | null;
  operatingCreditsPaise: string | null;
  totalDebitsPaise: string | null;
  emiPaise: string | null;
  inwardBounces: number | null;
};

export type RiskMetrics = {
  generatedAt?: string;
  monthly?: MonthlyPoint[];
  totals?: {
    totalOperatingCreditsPaise: string | null;
    totalEmiPaise: string | null;
    emiBurdenBps: string | null;
    operatingCreditTrendDropBps: string | null;
    inwardBounces6m: number | null;
    negativeCashFlowMonths: number | null;
  };
  scoreComponents?: Record<string, number | null>;
  documentChecklist?: Array<{
    key: string;
    label: string;
    status: "present" | "missing";
  }>;
  hasEmiConfirmationPending?: boolean;
};

export type RiskQueueItem = {
  session_id: string;
  name: string;
  sector: string | null;
  district: string | null;
  stage: string | null;
  udyam_declared: string | null;
  loan_goal_self_declared: string | null;
  band: RiskBand;
  score: number | null;
  top_reason: string;
  coverage_pct: number;
  document_completeness_pct: number;
  document_completeness_count?: number;
  document_completeness_total?: number;
  verified_bank_months: number;
  needs_review_count: number;
  snapshot_computed_at: string | null;
  stale: boolean;
  hard_flags: string[];
};

export type RiskSummary = {
  bands: Record<string, number>;
  total_sessions: number;
  needs_review_documents: number;
};

export type RisksResponse = {
  generated_at: string;
  summary: RiskSummary;
  filters: { sectors: string[] };
  items: RiskQueueItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type FinancialPeriod = {
  id: string;
  session_id: string;
  document_id: string | null;
  kind: string;
  period_start: string;
  period_end: string;
  status: string;
  opening_paise: string | null;
  closing_paise: string | null;
  total_credits_paise: string | null;
  total_debits_paise: string | null;
  own_account_credits_paise: string | null;
  loan_disbursals_paise: string | null;
  reversals_refunds_paise: string | null;
  emi_paise: string | null;
  emi_confirmed: boolean | null;
  inward_bounces: number | null;
  presented_debits: number | null;
  gst_taxable_paise: string | null;
  gst_zero_rated_paise: string | null;
  gst_exempt_paise: string | null;
  gst_outward_total_paise: string | null;
  gst_filing_due_date: string | null;
  gst_filed_at: string | null;
  pat_paise: string | null;
  depreciation_paise: string | null;
  interest_paise: string | null;
  principal_due_paise: string | null;
  total_borrowings_paise: string | null;
  current_assets_paise: string | null;
  current_liabilities_paise: string | null;
  equity_paise: string | null;
  receivables_paise: string | null;
  credit_sales_paise: string | null;
  reconciliation_diff_paise: string | null;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  confidence: number | null;
  extraction_method: string | null;
  formula_version: string;
  computed_at: string;
};

export type FinancialProfile = {
  name: string;
  stage: string | null;
  sector: string | null;
  district: string | null;
  udyam: string | null;
  turn: string | null;
  goal: string | null;
  loan_goal_self_declared: string | null;
};

export type RiskDocument = {
  id: string;
  type: string;
  status: string;
  method: string | null;
  confidence: number | null;
  created_at: string;
};

export type DocumentExtraction = {
  document_id: string;
  status: string;
  failure_reason: string | null;
  duplicate_of_id: string | null;
  confidence: number | null;
  extraction_method: string | null;
  period_start: string | null;
  period_end: string | null;
  month_count: number;
  reconciliation_diff_paise: string | null;
  created_at: string;
};

export type RiskSnapshot = {
  id: string;
  session_id: string;
  band: RiskBand;
  score: number | null;
  top_reason: string | null;
  coverage_pct: number;
  document_completeness_pct: number;
  verified_bank_months: number;
  needs_review_count: number;
  reasons: RiskReason[];
  metrics: RiskMetrics;
  hard_flags: string[];
  config_version: string;
  formula_version: string;
  computed_at: string;
  stale: boolean;
};

export type RiskDetailResponse = {
  session_id: string;
  profile: FinancialProfile | null;
  snapshot: RiskSnapshot | null;
  periods: FinancialPeriod[];
  documents: RiskDocument[];
  extractions: DocumentExtraction[];
  engine: {
    config_version: string;
    formula_version: string;
    score_weights: Record<string, number>;
  };
};

export type AdvisoryItem = {
  id: string;
  slug: string;
  sector: string | null;
  category: string;
  title: string;
  body: string;
  source_url: string;
  last_verified: string;
  version: string;
  reviewed_by: string | null;
};

export type ProgrammeStats =
  | { n: number; suppressed: false; by_sector: Record<string, number> }
  | { n: number; suppressed: true; minimum_n: number; note: string };

export type AdvisoryResponse = {
  generated_at: string;
  sectors: string[];
  items: AdvisoryItem[];
  programme_stats: ProgrammeStats;
};
