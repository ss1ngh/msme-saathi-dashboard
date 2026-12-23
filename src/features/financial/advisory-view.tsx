import Link from "next/link";
import {
  BadgeCheck,
  BookOpenCheck,
  ExternalLink,
  Info,
  Landmark,
  ListChecks,
  MessageCircleQuestion,
  ShieldAlert,
  Tag,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import type { AdvisoryItem, AdvisoryResponse } from "@/types/financial";

const CATEGORY_ORDER = [
  "universal_rule",
  "compliance",
  "scheme",
  "sector_risk",
  "missing_docs",
  "discovery_question",
] as const;

const CATEGORY_META: Record<string, { label: string; icon: LucideIcon; hint: string }> = {
  universal_rule: {
    label: "Universal rules",
    icon: ListChecks,
    hint: "Apply to every MSME conversation.",
  },
  compliance: {
    label: "Compliance",
    icon: BadgeCheck,
    hint: "Registration and statutory checks.",
  },
  scheme: {
    label: "Government schemes",
    icon: Landmark,
    hint: "Always phrase as “may be eligible” — the lender decides.",
  },
  sector_risk: {
    label: "Sector risks",
    icon: TriangleAlert,
    hint: "What to probe for this sector.",
  },
  missing_docs: {
    label: "Documents to collect",
    icon: BookOpenCheck,
    hint: "Ask for these before lender review.",
  },
  discovery_question: {
    label: "Discovery questions",
    icon: MessageCircleQuestion,
    hint: "Open questions to understand the business.",
  },
};

const SECTOR_LABELS: Record<string, string> = {
  handloom: "Handloom",
  food: "Food",
  retail: "Retail",
  services: "Services",
  mfg: "Manufacturing",
};

export function AdvisoryView({
  data,
  selectedSector,
}: {
  data: AdvisoryResponse;
  selectedSector: string | null;
}) {
  const sector = selectedSector && data.sectors.includes(selectedSector) ? selectedSector : null;
  const visible = data.items.filter((item) => item.sector === null || item.sector === sector);
  const groups = CATEGORY_ORDER.map((category) => ({
    category,
    items: visible.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);
  const extraItems = visible.filter(
    (item) => !CATEGORY_ORDER.includes(item.category as (typeof CATEGORY_ORDER)[number]),
  );

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-3 rounded-2xl border border-[#D3DCF3] bg-[#F7F9FE] p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#D3DCF3] bg-white text-[#2563eb]"
        >
          <ShieldAlert className="size-[18px]" strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <h2 className="text-[13.5px] font-semibold text-ink">
            Advisory guidance — not an approval or rejection
          </h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-subtle">
            Counsellors explain readiness, documents and next steps. MSME Saathi never
            approves or rejects a loan, never says an applicant is “safe to fund”, and
            never asks for an OTP, PIN or password.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="sector-filter-heading"
        className="card-surface rounded-2xl p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="sector-filter-heading"
              className="text-[14px] font-semibold tracking-[-0.005em] text-navy"
            >
              Guidance for
            </h2>
            <p className="mt-1 text-[12px] text-subtle">
              Universal rules always apply; sector guidance follows the MSME&apos;s
              declared sector.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sector filter">
            <Link
              href="/financial/advisory"
              aria-current={sector === null ? "true" : undefined}
              className={cn(
                "inline-flex h-8 items-center rounded-lg border px-3 text-[12px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                sector === null
                  ? "border-[#2563eb] bg-[#EFF6FF] text-[#2563eb]"
                  : "border-line bg-white text-subtle hover:bg-muted hover:text-ink",
              )}
            >
              Universal
            </Link>
            {data.sectors.map((key) => (
              <Link
                key={key}
                href={`/financial/advisory?sector=${encodeURIComponent(key)}`}
                aria-current={sector === key ? "true" : undefined}
                className={cn(
                  "inline-flex h-8 items-center rounded-lg border px-3 text-[12px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  sector === key
                    ? "border-[#2563eb] bg-[#EFF6FF] text-[#2563eb]"
                    : "border-line bg-white text-subtle hover:bg-muted hover:text-ink",
                )}
              >
                {SECTOR_LABELS[key] ?? key}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="programme-benchmarks-heading"
        className="card-surface rounded-2xl p-4 sm:p-5"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#EDF2F8] text-navy-700"
          >
            {data.programme_stats.suppressed ? (
              <Info className="size-[17px]" strokeWidth={1.9} />
            ) : (
              <Tag className="size-[17px]" strokeWidth={1.9} />
            )}
          </span>
          <div className="min-w-0">
            <h2
              id="programme-benchmarks-heading"
              className="text-[14px] font-semibold tracking-[-0.005em] text-navy"
            >
              Programme benchmarks
            </h2>
            {data.programme_stats.suppressed ? (
              <p className="mt-1 text-[12.5px] leading-relaxed text-subtle">
                {data.programme_stats.note} Benchmarks stay hidden when fewer than{" "}
                {data.programme_stats.minimum_n} MSMEs are in the programme, so small
                numbers are never shown as if they were representative.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="inline-flex h-7 items-center rounded-lg border border-line bg-white px-2.5 text-[12px] font-medium text-ink">
                  Portfolio n = {data.programme_stats.n}
                </span>
                {Object.entries(data.programme_stats.by_sector).map(([key, count]) => (
                  <span
                    key={key}
                    className="inline-flex h-7 items-center rounded-lg border border-line bg-white px-2.5 text-[12px] text-subtle"
                  >
                    {SECTOR_LABELS[key] ?? key}: <strong className="ml-1 text-ink">{count}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {groups.length === 0 && extraItems.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#D4DEEA] bg-white px-4 py-8 text-center text-[13px] text-subtle">
          No advisory content is available for this filter yet.
        </p>
      ) : null}

      {groups.map(({ category, items }) => {
        const meta = CATEGORY_META[category];
        const Icon = meta.icon;
        return (
          <section key={category} aria-labelledby={`advisory-${category}`} className="space-y-3">
            <div className="flex items-start gap-2.5">
              <span
                aria-hidden
                className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-[#EDF2F8] text-navy-700"
              >
                <Icon className="size-4" strokeWidth={1.9} />
              </span>
              <div>
                <h2
                  id={`advisory-${category}`}
                  className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
                >
                  {meta.label}
                  <span className="ml-2 text-[12px] font-normal text-subtle">
                    {items.length}
                  </span>
                </h2>
                <p className="mt-0.5 text-[12px] text-subtle">{meta.hint}</p>
              </div>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {items.map((item) => (
                <AdvisoryCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        );
      })}

      {extraItems.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-[15px] font-semibold text-navy">Other guidance</h2>
          <div className="grid gap-3 lg:grid-cols-2">
            {extraItems.map((item) => (
              <AdvisoryCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function AdvisoryCard({ item }: { item: AdvisoryItem }) {
  return (
    <article className="card-surface flex h-full flex-col rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        {item.sector ? (
          <span className="inline-flex h-5 items-center rounded border border-line bg-[#F3F5F8] px-1.5 text-[10px] font-medium text-[#56657A] uppercase">
            {SECTOR_LABELS[item.sector] ?? item.sector}
          </span>
        ) : (
          <span className="inline-flex h-5 items-center rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 text-[10px] font-medium text-[#2563eb] uppercase">
            Universal
          </span>
        )}
        <span className="inline-flex h-5 items-center rounded border border-line bg-white px-1.5 text-[10px] text-subtle">
          {item.version}
        </span>
      </div>
      <h3 className="mt-2.5 text-[14px] leading-snug font-semibold break-words text-ink">{item.title}</h3>
      <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed break-words whitespace-pre-line text-subtle">
        {item.body}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[11px] text-subtle">
        <span>Last verified {formatDate(item.last_verified)}</span>
        <a
          href={item.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded font-medium text-[#2563eb] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          Official source
          <ExternalLink aria-hidden className="size-3" strokeWidth={2} />
        </a>
      </div>
    </article>
  );
}
