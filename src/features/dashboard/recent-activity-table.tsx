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
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarClock,
  ChevronsUpDown,
} from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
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
      <span className="tabular block text-[12px] leading-snug whitespace-nowrap">
        <span className="block text-ink">{formatDate(row.original.createdAt)}</span>
        <span className="mt-0.5 block text-[11px] text-subtle">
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
          className="grid size-7 shrink-0 place-items-center rounded-full bg-[#EEF3FA] text-[9.5px] font-semibold text-navy-700"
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
    cell: ({ row }) => {
      const { contentVersion, ruleVersion } = row.original;
      if (!contentVersion && !ruleVersion) {
        return <span className="text-subtle">—</span>;
      }
      return (
        <span className="tabular flex flex-col gap-0.5 text-[11px] leading-snug text-subtle">
          {contentVersion ? <span>Content {contentVersion}</span> : null}
          {ruleVersion ? <span>Rule {ruleVersion}</span> : null}
        </span>
      );
    },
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
      className="card-surface overflow-hidden rounded-xl"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <h2
          id="recent-activity-heading"
          className="text-[15px] font-semibold tracking-[-0.005em] text-navy"
        >
          Recent programme activity
        </h2>
        <Link
          href="/history"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-brand-blue transition-colors duration-150 outline-none hover:bg-accent hover:text-navy-700 focus-visible:ring-2 focus-visible:ring-ring/50"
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
                        "h-9 px-2.5 text-[11.5px] font-medium whitespace-nowrap text-subtle",
                        index === 0 && "pl-5 sm:pl-6",
                        index === headerGroup.headers.length - 1 && "pr-5 sm:pr-6",
                      )}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={column.getToggleSortingHandler()}
                          className="-ml-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 transition-colors duration-150 outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50"
                        >
                          {content}
                          {sorted === "asc" ? (
                            <ArrowUp aria-hidden className="size-3 text-navy-700" />
                          ) : sorted === "desc" ? (
                            <ArrowDown aria-hidden className="size-3 text-navy-700" />
                          ) : (
                            <ChevronsUpDown aria-hidden className="size-3 text-[#A3B0C2]" />
                          )}
                          <span className="sr-only">
                            {sorted === "asc"
                              ? "sorted ascending"
                              : sorted === "desc"
                                ? "sorted descending"
                                : "not sorted"}
                          </span>
                        </button>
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
                className="border-line/80 transition-colors duration-150 hover:bg-[#FAFBFD]"
              >
                {row.getVisibleCells().map((cell, index) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "px-2.5 py-3 align-middle text-[12px] whitespace-nowrap",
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
      )}
    </section>
  );
}
