"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function RefreshButton({
  isRefreshing,
  onClick,
  disabled,
  label = "Refresh data",
  className,
}: {
  isRefreshing: boolean;
  onClick: () => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      disabled={disabled || isRefreshing}
      className={cn(
        "h-9 border-line bg-white px-3.5 text-[12.5px] font-medium text-ink hover:bg-muted",
        className,
      )}
    >
      <RotateCw
        aria-hidden
        className={cn("size-3.5", isRefreshing && "motion-safe:animate-spin")}
      />
      {isRefreshing ? "Refreshing…" : label}
    </Button>
  );
}
