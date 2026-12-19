import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary:
    "bg-brand-blue text-white hover:bg-navy-700 focus-visible:ring-ring/50 focus-visible:ring-offset-2",
  outline:
    "border border-line bg-white text-ink hover:bg-muted focus-visible:ring-ring/50",
} as const;

type Variant = keyof typeof VARIANTS;

const BASE = "h-9 px-3.5 text-[12.5px] font-medium focus-visible:ring-2";

export function LinkButton({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center rounded-lg transition-colors outline-none",
        BASE,
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function ActionButton({
  variant = "primary",
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, "variant"> & { variant?: Variant }) {
  return (
    <Button
      type="button"
      className={cn(BASE, VARIANTS[variant], className)}
      {...props}
    />
  );
}
