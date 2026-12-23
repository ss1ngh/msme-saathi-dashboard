"use client";

import { useState } from "react";
import Link from "next/link";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowRight, CalendarClock } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { SortButton } from "@/components/ui/sort-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { VersionCell } from "@/components/ui/version-cell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatTime, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProgrammeActivity } from "@/types/activity";

const COLUMNS: ColumnDef<ProgrammeActivity>[] = [
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Date & time",
    cell: ({ row }) => (
      <span className="tabular block text-[13px] leading-snug whitespace-nowrap">
        <span className="block text-ink">{formatDate(row.original.createdAt)}</span>
        <span className="mt-0.5 block text-[12px] text-subtle">
          {formatTime(row.original.createdAt)}
        </span>
      </span>
    ),
  },
  {
    id: "businessOwnerName",
    accessorKey: "businessOwnerName",
    header: "Business owner",
    cell: ({ row }) => (
      <span className="flex items-center gap-2 whitespace-nowrap">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full bg-[#EFF6FF] text-[11.5px] font-bold text-[#2563EB]"
        >
          {initials(row.original.businessOwnerName)}
        </span>
        <span className="font-medium text-ink">{row.original.businessOwnerName}</span>
      </span>
    ),
  },
  {
    id: "businessName",
    accessorKey: "businessName",
    header: "Business name",
    cell: ({ row }) => <span className="text-subtle">{row.original.businessName}</span>,
  },
  {
    id: "activityType",
    accessorKey: "activityType",
    header: "Activity",
    cell: ({ row }) => (
      <span className="font-medium text-ink">{row.original.activityType}</span>
    ),
  },
  {
    id: "module",
    accessorKey: "module",
    header: "Agent / module",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-subtle">{row.original.module}</span>
    ),
  },
  {
    id: "status",
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    id: "version",
    header: "Version",
    enableSorting: false,
    accessorFn: (row) =>
      [row.contentVersion, row.ruleVersion].filter(Boolean).join(" ") || "—",
    cell: ({ row }) => (
      <VersionCell
        contentVersion={row.original.contentVersion}
        ruleVersion={row.original.ruleVersion}
      />
    ),
  },
];

export function RecentActivityTable({ activities }: { activities: ProgrammeActivity[] }) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns non-memoizable handlers; React Compiler skips this component.
  const table = useReactTable({
    data: activities,
    columns: COLUMNS,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <section
      aria-labelledby="recent-activity-heading"
      className="card-surface overflow-hidden rounded-2xl"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-5 sm:px-6">
        <h2
          id="recent-activity-heading"
          className="text-[16px] font-bold tracking-[-0.02em] text-ink"
        >
          Recent programme activity
        </h2>
        <Link
          href="/history"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-brand-blue px-3 text-[12.5px] font-semibold text-white transition-colors duration-150 outline-none hover:bg-navy-700 focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          View all history
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>

      {activities.length === 0 ? (
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <EmptyState
            icon={CalendarClock}
            title="No recent activity"
            description="No programme events were recorded for these filters."
          />
        </div>
      ) : (
        <>
          <ul className="grid gap-3 border-t border-line p-4 sm:grid-cols-2 sm:p-5 xl:hidden">
            {table.getRowModel().rows.map((row) => {
              const activity = row.original;
              return (
                <li key={row.id}>
                  <article className="flex h-full flex-col rounded-xl border border-line bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden
                          className="grid size-8 shrink-0 place-items-center rounded-full bg-[#EFF6FF] text-[11.5px] font-bold text-[#2563EB]"
                        >
                          {initials(activity.businessOwnerName)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold text-ink">
                            {activity.businessOwnerName}
                          </span>
                          <span className="mt-0.5 block truncate text-[12.5px] text-subtle">
                            {activity.businessName}
                          </span>
                        </span>
                      </span>
                      <StatusBadge status={activity.status} />
                    </div>

                    <p className="mt-3 text-[13px] leading-snug font-medium text-ink">
                      {activity.activityType}
                    </p>
                    <p className="mt-1 truncate text-[12.5px] text-subtle">
                      {activity.module}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[12px] text-subtle">
                      <span className="tabular">
                        {formatDate(activity.createdAt)} · {formatTime(activity.createdAt)}
                      </span>
                      <VersionCell
                        contentVersion={activity.contentVersion}
                        ruleVersion={activity.ruleVersion}
                      />
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
          <div className="hidden xl:block">
        <Table
          containerClassName="scrollbar-slim"
          className="border-collapse text-left"
        >
          <caption className="sr-only">
            Recent programme activity. Sortable by date, business owner, business name,
            activity, agent or module, and status. Times are shown in IST.
          </caption>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-y border-line bg-[#F8FAFC] hover:bg-[#F8FAFC]"
              >
                {headerGroup.headers.map((header, index) => {
                  const column = header.column;
                  const sorted = column.getIsSorted();
                  const canSort = column.getCanSort();
                  const content = flexRender(column.columnDef.header, header.getContext());
                  return (
                    <TableHead
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted === "asc"
                          ? "ascending"
                          : sorted === "desc"
                            ? "descending"
                            : canSort
                              ? "none"
                              : undefined
                      }
                      className={cn(
                        "h-9 px-2.5 text-[12.5px] font-medium whitespace-nowrap text-subtle",
                        index === 0 && "pl-5 sm:pl-6",
                        index === headerGroup.headers.length - 1 && "pr-5 sm:pr-6",
                      )}
                    >
                      {canSort ? (
                        <SortButton
                          sorted={sorted}
                          onClick={column.getToggleSortingHandler()}
                        >
                          {content}
                        </SortButton>
                      ) : (
                        content
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className="border-line/80 transition-colors duration-150 hover:bg-[#F8FAFC]"
              >
                {row.getVisibleCells().map((cell, index) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "px-2.5 py-3 align-middle text-[13px] whitespace-nowrap",
                      index === 0 && "pl-5 sm:pl-6",
                      index === row.getVisibleCells().length - 1 && "pr-5 sm:pr-6",
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
          </div>
        </>
      )}
    </section>
  );
}
