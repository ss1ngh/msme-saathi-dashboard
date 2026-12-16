"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { DataConnectionState } from "@/types/common";

type Crumb = { label: string; href?: string };

function getCrumbs(pathname: string): Crumb[] {
  if (pathname === "/") {
    return [{ label: "Programme Dashboard" }, { label: "Programme Overview" }];
  }
  if (pathname === "/history") {
    return [{ label: "Programme Dashboard" }, { label: "Interaction History" }];
  }
  if (pathname.startsWith("/history/")) {
    return [
      { label: "Programme Dashboard" },
      { label: "Interaction History", href: "/history" },
      { label: "Conversation Transcript" },
    ];
  }
  return [{ label: "Programme Dashboard" }];
}

const STATE_COPY: Record<DataConnectionState, { label: string; className: string; dot: string }> = {
  demo: {
    label: "Demo data",
    className: "border-[#F1DDB7] bg-[#FFF9EE] text-[#835A16]",
    dot: "bg-[#D99A2B]",
  },
  live: {
    label: "Live database",
    className: "border-[#BCE5D2] bg-[#F0FAF5] text-[#0F7A50]",
    dot: "bg-[#16A36A]",
  },
  unavailable: {
    label: "Data connection unavailable",
    className: "border-[#F3C9C9] bg-[#FEF3F3] text-[#A83232]",
    dot: "bg-[#DC5252]",
  },
};

export function AppHeader({
  onOpenMobile,
  connectionState,
}: {
  onOpenMobile: () => void;
  connectionState: DataConnectionState;
}) {
  const pathname = usePathname();
  const crumbs = getCrumbs(pathname);
  const state = STATE_COPY[connectionState];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-[#F4F7FB]/92 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onOpenMobile}
            aria-label="Open navigation"
            className="mr-0.5 border-line bg-white text-ink hover:bg-muted lg:hidden"
          >
            <Menu aria-hidden className="size-[18px]" />
          </Button>
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex items-center gap-1.5 text-[13px]">
              {crumbs.map((crumb, index) => {
                const isLast = index === crumbs.length - 1;
                return (
                  <li
                    key={`${crumb.label}-${index}`}
                    className={cn(
                      "flex min-w-0 items-center gap-1.5",
                      // On mobile show only the current page; full trail from sm up.
                      (index === 0 || !isLast) && "hidden sm:flex",
                    )}
                  >
                    {index > 0 && (
                      <ChevronRight
                        aria-hidden
                        className="size-3.5 shrink-0 text-[#A3B0C2]"
                      />
                    )}
                    {crumb.href ? (
                      <Link
                        href={crumb.href}
                        className="rounded-sm truncate text-subtle transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        aria-current={isLast ? "page" : undefined}
                        className={cn(
                          "truncate",
                          isLast ? "font-medium text-ink" : "text-subtle",
                        )}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium",
              state.className,
            )}
            title={state.label}
          >
            <span aria-hidden className={cn("size-1.5 rounded-full", state.dot)} />
            <span className="hidden md:inline">{state.label}</span>
            <span className="md:hidden">{connectionState === "unavailable" ? "Unavailable" : state.label}</span>
          </span>

          <Tooltip>
            <TooltipTrigger
              render={
                <span
                  tabIndex={0}
                  role="img"
                  aria-label="Notifications are not connected in this build"
                  className="hidden size-9 items-center justify-center rounded-full text-subtle outline-none transition-colors hover:bg-white hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50 sm:inline-flex"
                />
              }
            >
              <Bell aria-hidden className="size-[18px]" strokeWidth={1.8} />
            </TooltipTrigger>
            <TooltipContent side="bottom">
              Notifications are not connected in this build
            </TooltipContent>
          </Tooltip>

          <span aria-hidden className="hidden h-6 w-px bg-line sm:block" />

          <div className="flex items-center gap-2.5">
            <span
              aria-hidden
              className="grid size-9 place-items-center rounded-full bg-navy text-[11px] font-semibold text-white"
            >
              PA
            </span>
            <div className="hidden leading-tight xl:block">
              <p className="text-[12.5px] font-medium text-ink">Programme Administrator</p>
              <p className="mt-0.5 text-[11px] text-subtle">SIDBI review</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
