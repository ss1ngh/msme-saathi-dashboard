import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[62vh] flex-col items-center justify-center text-center">
      <span
        aria-hidden
        className="grid size-14 place-items-center rounded-2xl border border-line bg-white text-navy-700 shadow-[0_1px_2px_rgba(11,31,70,0.05)]"
      >
        <FileQuestion className="size-6" strokeWidth={1.8} />
      </span>
      <p className="mt-5 text-[11.5px] font-medium text-subtle">Page not found</p>
      <h1 className="mt-1.5 font-display text-[28px] leading-tight font-medium tracking-[-0.02em] text-navy sm:text-[32px]">
        We couldn&apos;t find that record
      </h1>
      <p className="mt-2.5 max-w-md text-[13px] leading-relaxed text-subtle">
        The business owner or conversation may not exist, or the link may be out of date.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/history"
          className="inline-flex h-9 items-center rounded-lg bg-brand-blue px-4 text-[12.5px] font-medium text-white transition-colors outline-none hover:bg-navy-700 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
        >
          Go to Interaction History
        </Link>
        <Link
          href="/"
          className="inline-flex h-9 items-center rounded-lg border border-line bg-white px-4 text-[12.5px] font-medium text-ink transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          Open Programme Overview
        </Link>
      </div>
    </div>
  );
}
