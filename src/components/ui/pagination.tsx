import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_CLASS =
  "h-8 rounded-lg border border-line bg-white px-2.5 text-[12.5px] font-medium text-ink hover:bg-muted";

function PageControl({
  href,
  onClick,
  disabled,
  children,
}: {
  href?: string;
  onClick?: () => void;
  disabled: boolean;
  children: ReactNode;
}) {
  if (disabled && !onClick) {
    return (
      <span
        aria-disabled="true"
        className="pointer-events-none inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[12.5px] font-medium text-subtle opacity-50"
      >
        {children}
      </span>
    );
  }
  if (href) {
    return (
      <Link href={href} className={`inline-flex items-center gap-1 ${NAV_CLASS}`}>
        {children}
      </Link>
    );
  }
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onClick}
      disabled={disabled}
      className={NAV_CLASS}
    >
      {children}
    </Button>
  );
}

export function PageNav({
  page,
  totalPages,
  buildPageHref,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  buildPageHref?: (page: number) => string;
  onPageChange?: (page: number) => void;
}) {
  const prevDisabled = page <= 1;
  const nextDisabled = page >= totalPages;

  return (
    <nav aria-label="Pagination" className="flex items-center gap-2">
      <PageControl
        href={buildPageHref && !prevDisabled ? buildPageHref(page - 1) : undefined}
        onClick={onPageChange ? () => onPageChange(page - 1) : undefined}
        disabled={prevDisabled}
      >
        <ChevronLeft aria-hidden className="size-3.5" />
        Previous
      </PageControl>
      <span
        className="tabular px-1 text-[13px] whitespace-nowrap text-subtle"
        aria-live="polite"
      >
        Page {page} of {totalPages}
      </span>
      <PageControl
        href={buildPageHref && !nextDisabled ? buildPageHref(page + 1) : undefined}
        onClick={onPageChange ? () => onPageChange(page + 1) : undefined}
        disabled={nextDisabled}
      >
        Next
        <ChevronRight aria-hidden className="size-3.5" />
      </PageControl>
    </nav>
  );
}
