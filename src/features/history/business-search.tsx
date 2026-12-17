"use client";

import { Loader2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function BusinessSearch({
  value,
  onChange,
  onClear,
  isSearching,
}: {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  isSearching: boolean;
}) {
  return (
    <div>
      <label htmlFor="business-search" className="sr-only">
        Search business owners
      </label>
      <div className="relative">
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-subtle"
        >
          {isSearching ? (
            <Loader2 className="size-[18px] motion-safe:animate-spin" strokeWidth={1.9} />
          ) : (
            <Search className="size-[18px]" strokeWidth={1.9} />
          )}
        </span>
        <Input
          id="business-search"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && value) onClear();
          }}
          placeholder="Search by business owner name, phone number, email or business name…"
          autoComplete="off"
          spellCheck={false}
          className="h-11 w-full rounded-lg border-line bg-white pr-20 pl-11 text-[13.5px] text-ink shadow-none transition-colors duration-150 placeholder:text-subtle focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 md:text-[13.5px] [&::-webkit-search-cancel-button]:appearance-none"
        />
        {value ? (
          <button
            type="button"
            onClick={onClear}
            className="absolute top-1/2 right-2 inline-flex h-7 -translate-y-1/2 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium text-subtle transition-colors outline-none hover:bg-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X aria-hidden className="size-3.5" />
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function SearchHint({ className }: { className?: string }) {
  return (
    <p className={cn("text-[11.5px] text-subtle", className)}>
      Searches names, phone numbers, email addresses and business names. Press Escape to
      clear.
    </p>
  );
}
