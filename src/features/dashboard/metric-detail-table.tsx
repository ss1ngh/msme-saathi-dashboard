import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Inbox } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageNav } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { VersionCell } from "@/components/ui/version-cell";
import { EscalationActions } from "@/features/dashboard/escalation-actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatDateTime, formatTime, initials } from "@/lib/format";
import type {
  MetricDetail,
  MetricDetailActivity,
  MetricDetailOwner,
} from "@/types/metric-detail";

const OWNER_COLUMNS = [
  "Business owner",
  "Business name",
  "Industry",
  "Location",
  "Contact",
  "Partner",
  "Recorded",
];

const ACTIVITY_COLUMNS = [
  "Business owner",
  "Business name",
  "Location",
  "Activity",
  "Module",
  "Status",
  "Date & time",
  "Version",
];

function OwnerName({
  id,
  name,
  href,
  unread,
}: {
  id: string;
  name: string;
  href?: string;
  unread?: boolean;
}) {
  return (
    <Link
      href={href ?? `/history?owner=${encodeURIComponent(id)}`}
      className="inline-flex items-center gap-2.5 rounded-md font-medium text-ink transition-colors outline-none hover:text-[#2563eb] hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-full bg-[#eff6ff] text-[10px] font-bold text-[#2563eb]"
      >
        {initials(name)}
      </span>
      {name}
      {unread ? (
        <span
          aria-label="New escalation"
          title="New escalation"
          className="inline-block size-2 shrink-0 rounded-full bg-[#2563EB]"
        />
      ) : null}
    </Link>
  );
}

function OwnersTable({ items }: { items: MetricDetailOwner[] }) {
  return (
    <Table containerClassName="scrollbar-slim" className="border-collapse text-left">
      <caption className="sr-only">
        Business owners related to this programme metric, with contact and business details.
      </caption>
      <TableHeader>
        <TableRow className="border-y border-line bg-[#f8fafc] hover:bg-[#f8fafc]">
          {OWNER_COLUMNS.map((label, index) => (
            <TableHead
              key={label}
              scope="col"
              className={`h-10 px-3 text-[11.5px] font-medium whitespace-nowrap text-subtle ${
                index === 0 ? "pl-5 sm:pl-6" : ""
              } ${index === OWNER_COLUMNS.length - 1 ? "pr-5 sm:pr-6" : ""}`}
            >
              {label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((owner) => (
          <TableRow
            key={owner.id}
            className="border-line/80 transition-colors duration-150 hover:bg-[#f8fafc]"
          >
            <TableCell className="px-3 py-3.5 pl-5 align-top whitespace-nowrap sm:pl-6">
              <OwnerName id={owner.id} name={owner.name} />
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top text-[12.5px] font-medium whitespace-nowrap text-ink">
              {owner.businessName}
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top text-[12px] text-subtle">
              {owner.industry || "—"}
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top text-[12px] whitespace-nowrap text-subtle">
              {owner.location}
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top text-[12px]">
              <span className="flex flex-col gap-0.5 whitespace-nowrap">
                <a
                  href={`mailto:${owner.email}`}
                  className="rounded-sm text-ink transition-colors outline-none hover:text-[#2563eb] hover:underline hover:underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {owner.email}
                </a>
                <a
                  href={`tel:${owner.phone.replace(/\s+/g, "")}`}
                  className="tabular rounded-sm text-subtle transition-colors outline-none hover:text-[#2563eb] hover:underline hover:underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {owner.phone}
                </a>
              </span>
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top text-[12px] whitespace-nowrap text-subtle">
              {owner.partnerName}
            </TableCell>
            <TableCell className="px-3 py-3.5 pr-5 align-top text-[12px] whitespace-nowrap sm:pr-6">
              <span className="flex flex-col gap-0.5">
                <span className="font-medium text-ink">{owner.reference}</span>
                <span className="tabular text-[11px] text-subtle">
                  {owner.referenceAt ? formatDate(owner.referenceAt) : "—"}
                </span>
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ActivitiesTable({ items }: { items: MetricDetailActivity[] }) {
  const showActions = items.some((item) => Boolean(item.caseId));
  const columns = showActions ? [...ACTIVITY_COLUMNS, "Actions"] : ACTIVITY_COLUMNS;
  return (
    <Table containerClassName="scrollbar-slim" className="border-collapse text-left">
      <caption className="sr-only">
        Programme records related to this metric, with owner, status and timing.
      </caption>
      <TableHeader>
        <TableRow className="border-y border-line bg-[#f8fafc] hover:bg-[#f8fafc]">
          {columns.map((label, index) => (
            <TableHead
              key={label}
              scope="col"
              className={`h-10 px-3 text-[11.5px] font-medium whitespace-nowrap text-subtle ${
                index === 0 ? "pl-5 sm:pl-6" : ""
              } ${index === columns.length - 1 ? "pr-5 text-right sm:pr-6" : ""}`}
            >
              {label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow
            key={item.id}
            className="border-line/80 transition-colors duration-150 hover:bg-[#f8fafc]"
          >
            <TableCell className="px-3 py-3.5 pl-5 align-top whitespace-nowrap sm:pl-6">
              <OwnerName
                id={item.businessOwnerId}
                name={item.businessOwnerName}
                href={item.targetHref}
                unread={item.unread}
              />
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top text-[12.5px] font-medium whitespace-nowrap text-ink">
              {item.businessName}
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top text-[12px] whitespace-nowrap text-subtle">
              {item.ownerLocation}
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top text-[12.5px] font-medium text-ink">
              {item.targetHref ? (
                <Link
                  href={item.targetHref}
                  className="inline-flex items-center gap-1 rounded-sm transition-colors outline-none hover:text-[#2563eb] hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {item.activityType}
                  <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
                </Link>
              ) : (
                item.activityType
              )}
              {item.unread ? (
                <span
                  aria-label="New escalation"
                  title="New escalation"
                  className="ml-2 inline-block size-2 shrink-0 rounded-full bg-[#2563EB]"
                />
              ) : null}
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top text-[12px] whitespace-nowrap text-subtle">
              {item.module}
            </TableCell>
            <TableCell className="px-3 py-3.5 align-top">
              <StatusBadge status={item.status} />
            </TableCell>
            <TableCell className="tabular px-3 py-3.5 align-top text-[12px] leading-snug whitespace-nowrap text-subtle">
              <span className="block text-ink">{formatDate(item.createdAt)}</span>
              <span className="mt-0.5 block text-[11px]">{formatTime(item.createdAt)}</span>
            </TableCell>
            <TableCell className="px-3 py-3.5 pr-5 align-top whitespace-nowrap sm:pr-6">
              <VersionCell
                contentVersion={item.contentVersion}
                ruleVersion={item.ruleVersion}
              />
            </TableCell>
            {showActions ? (
              <TableCell className="px-3 py-3.5 pr-5 align-top whitespace-nowrap sm:pr-6">
                {item.caseId ? (
                  <EscalationActions
                    caseId={item.caseId}
                    resolved={item.status === "resolved"}
                  />
                ) : null}
              </TableCell>
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function MetricDetailTable({
  detail,
  sort,
  buildSortHref,
  buildPageHref,
  onEmptyAction,
}: {
  detail: MetricDetail;
  sort?: "asc" | "desc";
  buildSortHref?: (sort: "asc" | "desc") => string;
  buildPageHref: (page: number) => string;
  onEmptyAction: ReactNode;
}) {
  const from = detail.total === 0 ? 0 : (detail.page - 1) * detail.pageSize + 1;
  const to = Math.min(detail.total, detail.page * detail.pageSize);
  const nounBase = detail.kind === "owners" ? "owner" : "record";
  const noun = detail.total === 1 ? nounBase : `${nounBase}s`;

  return (
    <section
      aria-labelledby="metric-detail-heading"
      className="card-surface overflow-hidden rounded-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <div>
          <h2
            id="metric-detail-heading"
            className="text-[16px] font-bold tracking-[-0.02em] text-ink"
          >
            {detail.kind === "owners"
              ? "Owners matching this metric"
              : "Records matching this metric"}
          </h2>
          {detail.kind === "activities" ? (
            <p className="mt-0.5 text-[11.5px] text-subtle">
              Recorded activity, newest first. Contact details are available from each
              owner&apos;s history.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {detail.kind === "activities" && sort && buildSortHref ? (
            <div
              role="group"
              aria-label="Sort records"
              className="inline-flex items-center rounded-lg border border-line bg-white p-0.5"
            >
              {([
                ["desc", "Latest first"],
                ["asc", "Earliest first"],
              ] as const).map(([value, label]) => (
                <Link
                  key={value}
                  href={buildSortHref(value)}
                  aria-current={sort === value ? "true" : undefined}
                  className={
                    sort === value
                      ? "inline-flex h-6 items-center rounded-md bg-[#2563EB] px-2 text-[11px] font-semibold text-white"
                      : "inline-flex h-6 items-center rounded-md px-2 text-[11px] font-medium text-subtle hover:text-ink"
                  }
                >
                  {label}
                </Link>
              ))}
            </div>
          ) : null}
          <span className="tabular inline-flex h-7 shrink-0 items-center rounded-lg bg-[#f1f5f9] px-2.5 text-[11px] font-semibold text-[#2563eb]">
            {detail.total} {noun}
          </span>
        </div>
      </div>

      {detail.total === 0 ? (
        <div className="border-t border-line p-5 sm:p-6">
          <EmptyState
            icon={Inbox}
            title="No records match these filters"
            description="No recorded activity matches the selected date range and partner. Try all time or a different partner from the overview."
            action={onEmptyAction}
          />
        </div>
      ) : (
        <>
          {detail.kind === "owners" ? (
            <OwnersTable items={detail.items} />
          ) : (
            <ActivitiesTable items={detail.items} />
          )}

          <div className="flex flex-col gap-3 border-t border-line px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-[12px] text-subtle">
              Showing{" "}
              <span className="tabular font-medium text-ink">
                {from}–{to}
              </span>{" "}
              of <span className="tabular font-medium text-ink">{detail.total}</span>{" "}
              {noun}
              {detail.kind === "activities" ? (
                <>
                  {" "}
                  · Updated{" "}
                  <span className="tabular">{formatDateTime(detail.generatedAt)} IST</span>
                </>
              ) : null}
            </p>
            <PageNav
              page={detail.page}
              totalPages={detail.totalPages}
              buildPageHref={buildPageHref}
            />
          </div>
        </>
      )}
    </section>
  );
}
