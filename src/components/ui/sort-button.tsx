"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

export function SortButton({
  sorted,
  onClick,
  children,
}: {
  sorted: "asc" | "desc" | false;
  onClick?: (event: unknown) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-ml-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      {children}
      {sorted === "asc" ? (
        <ArrowUp aria-hidden className="size-3 text-navy-700" />
      ) : sorted === "desc" ? (
        <ArrowDown aria-hidden className="size-3 text-navy-700" />
      ) : (
        <ChevronsUpDown aria-hidden className="size-3 text-[#A9B6AE]" />
      )}
      <span className="sr-only">
        {sorted === "asc"
          ? "sorted ascending"
          : sorted === "desc"
            ? "sorted descending"
            : "not sorted"}
      </span>
    </button>
  );
}
