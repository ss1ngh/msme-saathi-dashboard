"use client";

import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function InfoHint({
  label,
  content,
  side = "top",
  className,
}: {
  label: string;
  content: string;
  side?: "top" | "right" | "bottom" | "left";
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label}
        className={cn(
          "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[#8B98AA] transition-colors duration-150 outline-none hover:bg-[#F1F5FA] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50",
          className,
        )}
      >
        <Info aria-hidden className="size-[14px]" strokeWidth={1.8} />
      </TooltipTrigger>
      <TooltipContent side={side} className="max-w-[270px] leading-relaxed">
        {content}
      </TooltipContent>
    </Tooltip>
  );
}
