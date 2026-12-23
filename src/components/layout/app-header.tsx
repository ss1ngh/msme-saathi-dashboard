"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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

const METRIC_CRUMB_LABELS: Record<string, string> = {
  consentingMsmes: "Consenting MSMEs",
  profilesCompleted: "Profiles Completed",
  creditReadinessPacks: "Credit-Readiness Packs",
  complianceChecklists: "Compliance Checklists",
  referrals: "Referrals",
  escalationsHandled: "Escalations Handled",
  timeToActionReduction: "Time to Next Relevant Action",
  advisedStepRate: "Advised Steps",
};

function getCrumbs(pathname: string): Crumb[] {
  if (pathname === "/") {
    return [{ label: "Programme" }, { label: "Overview" }];
  }
  if (pathname.startsWith("/overview/")) {
    return [
      { label: "Programme" },
      { label: "Overview", href: "/" },
      { label: METRIC_CRUMB_LABELS[pathname.split("/")[2] ?? ""] ?? "Metric details" },
    ];
  }
  if (pathname === "/financial" || pathname.startsWith("/financial/")) {
    const tail = pathname.split("/")[2];
    if (tail === "risks") {
      if (pathname.split("/")[3]) {
        return [
          { label: "Programme" },
          { label: "Financial Advisory", href: "/financial/risks" },
          { label: "Risks", href: "/financial/risks" },
          { label: "Risk detail" },
        ];
      }
      return [
        { label: "Programme" },
        { label: "Financial Advisory", href: "/financial/risks" },
        { label: "Risks" },
      ];
    }
    return [
      { label: "Programme" },
      { label: "Financial Advisory", href: "/financial/advisory" },
      { label: "Advisory" },
    ];
  }
  if (pathname === "/history") {
    return [{ label: "Programme" }, { label: "Interaction History" }];
  }
  if (pathname.startsWith("/history/")) {
    return [
      { label: "Programme" },
      { label: "Interaction History", href: "/history" },
      { label: "Conversation Transcript" },
    ];
  }
  return [{ label: "Programme" }];
}

const STATE_COPY: Record<
  Exclude<DataConnectionState, "demo">,
  { label: string; shortLabel: string; className: string; dot: string }
> = {
  live: {
    label: "Live database",
    shortLabel: "Live",
    className: "border-[#C5E5D4] bg-[#F4FBF7] text-[#0F7A50]",
    dot: "bg-[#16A36A]",
  },
  unavailable: {
    label: "Data connection unavailable",
    shortLabel: "Unavailable",
    className: "border-[#F0CFCF] bg-[#FEF6F6] text-[#A83232]",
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
  const router = useRouter();
  const crumbs = getCrumbs(pathname);
  const state = connectionState === "demo" ? null : STATE_COPY[connectionState];

  return (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-sm lg:hidden">
      <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onOpenMobile}
            aria-label="Open navigation"
            className="mr-0.5 size-9 rounded-xl border-line bg-white text-navy hover:bg-muted lg:hidden"
          >
            <Menu aria-hidden className="size-[17px]" />
          </Button>
          <nav aria-label="Breadcrumb" className="min-w-0 lg:hidden">
            <ol className="flex items-center gap-1.5 text-[12.5px]">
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
                        className="size-3.5 shrink-0 text-[#9AA8BA]"
                      />
                    )}
                    {crumb.href ? (
                      <Link
                        href={crumb.href}
                        className="truncate rounded-sm text-subtle transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2"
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
          {state ? (
            <span
              className={cn(
                "inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium",
                state.className,
              )}
              title={state.label}
            >
              <span aria-hidden className={cn("size-1.5 rounded-full", state.dot)} />
              <span className="hidden sm:inline">{state.label}</span>
              <span className="sm:hidden">{state.shortLabel}</span>
            </span>
          ) : null}

          <Tooltip>
            <TooltipTrigger
              render={
                <span
                  tabIndex={0}
                  role="img"
                  aria-label="Notifications are not connected in this build"
                  className="hidden size-9 items-center justify-center rounded-full border border-line bg-white text-subtle shadow-[0_6px_18px_-12px_rgba(11,31,70,0.35)] outline-none transition-colors duration-150 hover:bg-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/40 sm:inline-flex"
                />
              }
            >
              <Bell aria-hidden className="size-[17px]" strokeWidth={1.8} />
            </TooltipTrigger>
            <TooltipContent side="bottom">
              Notifications are not connected in this build
            </TooltipContent>
          </Tooltip>

          <span aria-hidden className="hidden h-6 w-px bg-line sm:block" />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
              router.push("/login");
              router.refresh();
            }}
            className="h-8 border-line bg-white px-2.5 text-[11.5px] font-medium text-ink hover:bg-muted"
          >
            Sign out
          </Button>

          <div className="flex items-center gap-2.5">
            <span
              aria-hidden
              className="grid size-9 place-items-center rounded-full bg-[#2563eb] text-[10.5px] font-bold text-white shadow-sm"
            >
              PA
            </span>
            <div className="hidden leading-tight xl:block">
              <p className="text-[12.5px] font-semibold text-ink">
                Programme Administrator
              </p>
              <p className="mt-0.5 text-[10.5px] text-subtle">SIDBI review</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
