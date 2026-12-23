"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  BookOpenCheck,
  ExternalLink,
  Landmark,
  ListChecks,
  MessageCircleQuestion,
  Tag,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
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
  other: {
    label: "Other",
    icon: Tag,
    hint: "Additional guidance.",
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
  const tabs: Array<{ category: string; items: AdvisoryItem[] }> = [
    ...groups,
    ...(extraItems.length > 0 ? [{ category: "other", items: extraItems }] : []),
  ];
  const [selectedCategory, setSelectedCategory] = useState<string>(
    CATEGORY_ORDER[0],
  );
  const activeTab =
    tabs.find((tab) => tab.category === selectedCategory) ?? tabs[0] ?? null;
  const stats = data.programme_stats;

  return (
    <div className="space-y-4">
      <section className="card-surface rounded-2xl px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Sector filter"
          >
            <span className="mr-1 text-[13px] font-semibold text-subtle">Guidance for</span>
            <Link
              href="/financial/advisory"
              aria-current={sector === null ? "true" : undefined}
              className={cn(
                "inline-flex h-8 items-center rounded-lg border px-2.5 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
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
                  "inline-flex h-8 items-center rounded-lg border px-2.5 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  sector === key
                    ? "border-[#2563eb] bg-[#EFF6FF] text-[#2563eb]"
                    : "border-line bg-white text-subtle hover:bg-muted hover:text-ink",
                )}
              >
                {SECTOR_LABELS[key] ?? key}
              </Link>
            ))}
          </div>

          {!stats.suppressed ? (
            <div className="flex flex-wrap items-center gap-1.5 text-[13px] text-subtle">
              <Tag aria-hidden className="size-3.5 shrink-0" strokeWidth={1.9} />
              <span className="font-medium text-ink">Portfolio n = {stats.n}</span>
              {Object.entries(stats.by_sector).map(([key, count]) => (
                <span
                  key={key}
                  className="inline-flex h-6 items-center rounded-md border border-line bg-white px-2"
                >
                  {SECTOR_LABELS[key] ?? key}{" "}
                  <strong className="ml-1 tabular font-semibold text-ink">{count}</strong>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {!activeTab ? (
        <div className="card-surface rounded-2xl px-4 py-10 text-center">
          <p className="text-[13.5px] font-semibold text-ink">
            No advisory content for this filter yet
          </p>
          <p className="mt-1 text-[13px] text-subtle">
            Switch to Universal to see the guidance that applies to every MSME.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
          <nav aria-label="Advisory sections" className="min-w-0">
            <div className="scrollbar-slim flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
              {tabs.map(({ category, items }) => {
                const meta = CATEGORY_META[category];
                const isActive = category === activeTab.category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={isActive}
                    className={cn(
                      "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      isActive
                        ? "border-[#2563eb] bg-[#EFF6FF] text-[#2563eb]"
                        : "border-line bg-white text-subtle hover:border-[#C3D3EA] hover:text-ink",
                    )}
                  >
                    {meta.label}
                    <span
                      className={cn(
                        "tabular rounded px-1 text-[13px]",
                        isActive ? "bg-white/70 text-[#2563eb]" : "text-subtle",
                      )}
                    >
                      {items.length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="sticky top-6 hidden lg:block">
              <p className="px-2.5 text-[13px] font-semibold text-subtle">On this page</p>
              <ul className="mt-2 space-y-0.5 border-l border-line">
                {tabs.map(({ category, items }) => {
                  const meta = CATEGORY_META[category];
                  const Icon = meta.icon;
                  const isActive = category === activeTab.category;
                  return (
                    <li key={category}>
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        aria-current={isActive ? "true" : undefined}
                        className={cn(
                          "-ml-px flex w-full items-center justify-between gap-2 rounded-r-lg border-l-2 px-2.5 py-2 text-left text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                          isActive
                            ? "border-[#2563eb] bg-[#EFF6FF] text-[#2563eb]"
                            : "border-transparent text-subtle hover:border-[#93b4e8] hover:bg-[#F8FAFC] hover:text-ink",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon
                            aria-hidden
                            className={cn(
                              "size-4 shrink-0",
                              isActive ? "text-[#2563eb]" : "text-subtle",
                            )}
                            strokeWidth={1.9}
                          />
                          <span className="truncate">{meta.label}</span>
                        </span>
                        <span
                          className={cn(
                            "tabular rounded px-1.5 py-0.5 text-[13px]",
                            isActive
                              ? "bg-white/70 font-semibold text-[#2563eb]"
                              : "text-subtle",
                          )}
                        >
                          {items.length}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>

          <div className="min-w-0">
            {(() => {
              const meta = CATEGORY_META[activeTab.category];
              const Icon = meta.icon;
              return (
                <section
                  key={activeTab.category}
                  aria-labelledby={`advisory-${activeTab.category}-heading`}
                  className="scroll-mt-6"
                >
                  <div className="mb-2.5 flex items-start gap-2.5">
                    <span
                      aria-hidden
                      className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-[#EDF2F8] text-navy-700"
                    >
                      <Icon className="size-4" strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0">
                      <h2
                        id={`advisory-${activeTab.category}-heading`}
                        className="text-[15px] leading-tight font-semibold tracking-[-0.005em] text-navy"
                      >
                        {meta.label}
                        <span className="ml-2 tabular text-[13px] font-normal text-subtle">
                          {activeTab.items.length}
                        </span>
                      </h2>
                      <p className="mt-0.5 text-[13px] text-subtle">{meta.hint}</p>
                    </div>
                  </div>

                  <div className="card-surface overflow-hidden rounded-2xl">
                    <ul className="divide-y divide-line">
                      {activeTab.items.map((item) => (
                        <AdvisoryRow key={item.id} item={item} />
                      ))}
                    </ul>
                  </div>
                </section>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

function AdvisoryRow({ item }: { item: AdvisoryItem }) {
  return (
    <li className="px-4 py-4 transition-colors hover:bg-[#FBFCFE] sm:px-5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h3 className="min-w-0 text-[14px] leading-snug font-semibold break-words text-ink">
          {item.title}
        </h3>
        {item.sector ? (
          <span className="inline-flex h-5 shrink-0 items-center rounded border border-line bg-[#F3F5F8] px-1.5 text-[12px] font-medium text-[#56657A] uppercase">
            {SECTOR_LABELS[item.sector] ?? item.sector}
          </span>
        ) : null}
      </div>
      <p className="mt-1.5 max-w-3xl text-[13.5px] leading-relaxed break-words whitespace-pre-line text-subtle">
        {item.body}
      </p>
      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-[13px] text-subtle">
        <a
          href={item.source_url}
          target="_blank"
          rel="noopener noreferrer"
          title={`${item.version}${item.reviewed_by ? ` · reviewed by ${item.reviewed_by}` : ""}`}
          className="inline-flex items-center gap-1 rounded font-medium text-[#2563eb] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          Official source
          <ExternalLink aria-hidden className="size-3.5" strokeWidth={2} />
        </a>
      </div>
    </li>
  );
}
