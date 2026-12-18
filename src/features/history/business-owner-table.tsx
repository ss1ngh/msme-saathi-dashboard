"use client";

import { useMemo } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatDate,
  formatDateTime,
  formatTime,
  initials,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BusinessOwnerSummary } from "@/types/business-owner";
import type { BusinessOwnerSortField } from "@/types/dashboard";

function OwnerIdentity({
  owner,
  onOpen,
}: {
  owner: BusinessOwnerSummary;
  onOpen: (ownerId: string) => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-full border border-[#DCE5F0] bg-[#EEF3FA] text-[10.5px] font-semibold text-navy-700"
      >
        {initials(owner.name)}
      </span>
      <button
        type="button"
        onClick={() => onOpen(owner.id)}
        className="truncate rounded-sm text-left text-[12.5px] font-medium text-ink transition-colors outline-none hover:text-[#2563EB] hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        {owner.name}
      </button>
    </div>
  );
}

function buildColumns(
  onOpenOwner: (ownerId: string) => void,
): ColumnDef<BusinessOwnerSummary>[] {
  return [
    {
      id: "name",
      accessorKey: "name",
      header: "Business Owner",
      cell: ({ row }) => (
        <OwnerIdentity owner={row.original} onOpen={onOpenOwner} />
      ),
    },
    {
      id: "businessName",
      accessorKey: "businessName",
      header: "Business Name",
      cell: ({ row }) => (
        <span className="block max-w-[132px] text-[12px] leading-snug whitespace-normal text-ink">
          {row.original.businessName}
        </span>
      ),
    },
    {
      id: "phone",
      accessorKey: "phone",
      header: "Phone",
      enableSorting: false,
      cell: ({ row }) => (
        <span className="tabular text-[12px] whitespace-nowrap text-subtle">
          {row.original.phone}
        </span>
      ),
    },
    {
      id: "email",
      accessorKey: "email",
      header: "Email",
      enableSorting: false,
      cell: ({ row }) => (
        <span
          className="block max-w-[164px] truncate text-[12px] text-subtle"
          title={row.original.email}
        >
          {row.original.email}
        </span>
      ),
    },
    {
      id: "location",
      accessorKey: "location",
      header: "Location",
      cell: ({ row }) => (
        <span className="block max-w-[120px] text-[12px] leading-snug whitespace-normal text-subtle">
          {row.original.location}
        </span>
      ),
    },
    {
      id: "conversationCount",
      accessorKey: "conversationCount",
      header: "Conversations",
      cell: ({ row }) => (
        <span className="tabular inline-flex h-6 min-w-7 items-center justify-center rounded-md bg-muted px-1.5 text-[11.5px] font-semibold text-ink">
          {row.original.conversationCount}
        </span>
      ),
    },
    {
      id: "lastInteractionAt",
      accessorKey: "lastInteractionAt",
      header: "Last Interaction",
      cell: ({ row }) => {
        const value = row.original.lastInteractionAt;
        if (!value) return <span className="text-subtle">—</span>;
        return (
          <span className="tabular block text-[11.5px] leading-snug whitespace-nowrap text-subtle">
            <span className="block text-ink">{formatDate(value)}</span>
            <span className="block">{formatTime(value)} IST</span>
          </span>
        );
      },
    },
    {
      id: "latestStatus",
      accessorKey: "latestStatus",
      header: "Latest Status",
      cell: ({ row }) => <StatusBadge status={row.original.latestStatus} />,
    },
    {
      id: "action",
      header: "Action",
      enableSorting: false,
      cell: ({ row }) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onOpenOwner(row.original.id)}
          aria-label={`View conversations for ${row.original.name}`}
          className="h-8 gap-1.5 border-line bg-white px-2.5 text-[11.5px] font-medium text-ink hover:bg-accent hover:text-[#2563EB]"
        >
          <MessageSquare aria-hidden className="size-3.5" />
          View
        </Button>
      ),
    },
  ];
}

function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="text-[12px] text-subtle">
        Showing{" "}
        <span className="tabular font-medium text-ink">
          {from}–{to}
        </span>{" "}
        of <span className="tabular font-medium text-ink">{total}</span> business{" "}
        {total === 1 ? "owner" : "owners"}
      </p>
      <nav aria-label="Pagination" className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="h-8 border-line bg-white px-2.5 text-[11.5px] font-medium text-ink hover:bg-muted"
        >
          <ChevronLeft aria-hidden className="size-3.5" />
          Previous
        </Button>
        <span
          className="tabular px-1 text-[12px] whitespace-nowrap text-subtle"
          aria-live="polite"
        >
          Page {page} of {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="h-8 border-line bg-white px-2.5 text-[11.5px] font-medium text-ink hover:bg-muted"
        >
          Next
          <ChevronRight aria-hidden className="size-3.5" />
        </Button>
      </nav>
    </div>
  );
}

export function BusinessOwnerTable({
  items,
  total,
  page,
  pageSize,
  totalPages,
  sortBy,
  sortDir,
  onSortChange,
  onPageChange,
  onOpenOwner,
}: {
  items: BusinessOwnerSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  sortBy: BusinessOwnerSortField;
  sortDir: "asc" | "desc";
  onSortChange: (sortBy: BusinessOwnerSortField, sortDir: "asc" | "desc") => void;
  onPageChange: (page: number) => void;
  onOpenOwner: (ownerId: string) => void;
}) {
  const sorting: SortingState = [{ id: sortBy, desc: sortDir === "desc" }];
  const columns = useMemo(() => buildColumns(onOpenOwner), [onOpenOwner]);

  function handleSortingChange(updater: Updater<SortingState>) {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    const first = next[0];
    if (!first) {
      onSortChange("lastInteractionAt", "desc");
      return;
    }
    onSortChange(first.id as BusinessOwnerSortField, first.desc ? "desc" : "asc");
  }

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns non-memoizable handlers; React Compiler skips this component.
  const table = useReactTable({
    data: items,
    columns,
    state: { sorting },
    manualSorting: true,
    onSortingChange: handleSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  });

  return (
    <div>
      <div className="hidden lg:block">
        <Table
          containerClassName="scrollbar-slim"
          className="min-w-[1040px] border-collapse text-left"
        >
          <caption className="sr-only">
            Business owners matching the current search and filters. Click a column
            heading to sort, or use the View button to open an owner&apos;s conversations.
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
                        "h-10 px-2 text-[11.5px] font-medium whitespace-nowrap text-subtle",
                        index === 0 &&
                          "sticky left-0 z-20 bg-[#F8FAFC] pl-5 shadow-[1px_0_0_#E5EAF1] sm:pl-6",
                        index === headerGroup.headers.length - 1 && "pr-5 sm:pr-6",
                      )}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={column.getToggleSortingHandler()}
                          className="-ml-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50"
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
                data-owner-id={row.original.id}
                className="group border-line/80 transition-colors hover:bg-[#F8FAFD]"
              >
                {row.getVisibleCells().map((cell, index) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "px-2 py-3 align-middle text-[12px] whitespace-nowrap",
                      index === 0 &&
                        "sticky left-0 z-10 bg-white pl-5 shadow-[1px_0_0_#E5EAF1] transition-colors group-hover:bg-[#F8FAFD] sm:pl-6",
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

      <ul className="grid gap-3 px-4 py-4 md:grid-cols-2 lg:hidden">
        {items.map((owner) => (
          <li key={owner.id} data-owner-id={owner.id}>
            <article className="flex h-full flex-col rounded-xl border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <OwnerIdentity owner={owner} onOpen={onOpenOwner} />
                <StatusBadge status={owner.latestStatus} />
              </div>
              <p className="mt-2 pl-[42px] text-[12px] font-medium text-subtle">
                {owner.businessName}
              </p>
              <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2.5 text-[12px] sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] text-subtle">Phone</dt>
                  <dd className="tabular mt-0.5 text-ink">{owner.phone}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11px] text-subtle">Email</dt>
                  <dd className="mt-0.5 truncate text-ink" title={owner.email}>
                    {owner.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-subtle">Location</dt>
                  <dd className="mt-0.5 text-ink">{owner.location}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-subtle">Last interaction</dt>
                  <dd className="tabular mt-0.5 text-ink">
                    {owner.lastInteractionAt ? formatDateTime(owner.lastInteractionAt) : "—"}
                  </dd>
                </div>
              </dl>
              <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3.5">
                <span className="pt-1.5 text-[11.5px] text-subtle">
                  <span className="tabular font-semibold text-ink">
                    {owner.conversationCount}
                  </span>{" "}
                  {owner.conversationCount === 1 ? "conversation" : "conversations"}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenOwner(owner.id)}
                  aria-label={`View conversations for ${owner.name}`}
                  className="h-8 gap-1.5 border-line bg-white px-2.5 text-[11.5px] font-medium text-ink hover:bg-accent hover:text-[#2563EB]"
                >
                  <MessageSquare aria-hidden className="size-3.5" />
                  View conversations
                </Button>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </div>
  );
}
