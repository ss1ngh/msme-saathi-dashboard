"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Database,
  Landmark,
  LayoutDashboard,
  MessagesSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  ShieldAlert,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { DataConnectionState } from "@/types/common";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact: boolean;
  children?: { href: string; label: string; icon: typeof LayoutDashboard }[];
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/financial",
    label: "Financial Advisory",
    icon: Landmark,
    exact: false,
    children: [
      { href: "/financial/advisory", label: "Advisory", icon: Scale },
      { href: "/financial/risks", label: "Risks", icon: ShieldAlert },
    ],
  },
  { href: "/history", label: "Interaction History", icon: MessagesSquare, exact: false },
];

const NOTICE_KEY = "msme-financial-notice-dismissed";
const NOTICE_EVENT = "msme-financial-notice-change";
let memoryNoticeDismissed = false;

function subscribeNotice(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(NOTICE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(NOTICE_EVENT, callback);
  };
}

function readNoticeDismissed(): boolean {
  try {
    return window.localStorage.getItem(NOTICE_KEY) === "1";
  } catch {
    return memoryNoticeDismissed;
  }
}

const DATA_STATE_COPY: Record<
  Exclude<DataConnectionState, "demo">,
  { label: string; helper: string; dot: string }
> = {
  live: {
    label: "Live database",
    helper: "Connected source",
    dot: "bg-[#4ADE80]",
  },
  unavailable: {
    label: "Connection unavailable",
    helper: "Check server config",
    dot: "bg-[#F87171]",
  },
};

type SidebarInnerProps = {
  collapsed: boolean;
  connectionState: DataConnectionState;
  onNavigate?: () => void;
  onToggleCollapsed?: () => void;
  onCloseMobile?: () => void;
};

function SidebarToggle({
  expanded,
  onClick,
  className,
}: {
  expanded: boolean;
  onClick: () => void;
  className?: string;
}) {
  const Icon = expanded ? PanelLeftClose : PanelLeftOpen;
  const label = expanded ? "Collapse sidebar" : "Expand sidebar";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-expanded={expanded}
      title={label}
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg text-subtle transition-colors duration-150 outline-none hover:bg-secondary hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/40",
        className,
      )}
    >
      <Icon aria-hidden className="size-[17px]" strokeWidth={1.9} />
    </button>
  );
}

function SidebarInner({
  collapsed,
  connectionState,
  onNavigate,
  onToggleCollapsed,
  onCloseMobile,
}: SidebarInnerProps) {
  const pathname = usePathname();
  const state = connectionState === "demo" ? null : DATA_STATE_COPY[connectionState];
  const isFinancial = pathname === "/financial" || pathname.startsWith("/financial/");
  const noticeDismissed = useSyncExternalStore(
    subscribeNotice,
    readNoticeDismissed,
    () => true,
  );

  function dismissNotice() {
    memoryNoticeDismissed = true;
    try {
      window.localStorage.setItem(NOTICE_KEY, "1");
    } catch {
      // Storage may be unavailable; dismissal still applies for this view.
    }
    window.dispatchEvent(new Event(NOTICE_EVENT));
  }

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-[76px] shrink-0 items-center border-b border-line",
          collapsed ? "justify-center px-0" : "justify-between gap-2 pr-3 pl-5",
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="MSME Saathi programme dashboard"
          className={cn(
            "flex min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            collapsed && "justify-center",
          )}
        >
          <BrandMark className="size-9" />
          {!collapsed && (
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[18px] leading-tight font-bold tracking-[-0.025em] text-ink">
                MSME Saathi
              </span>
              <span className="mt-0.5 truncate text-[12px] leading-tight font-medium text-subtle">
                Programme Dashboard
              </span>
            </span>
          )}
        </Link>

        {!collapsed && !onCloseMobile && onToggleCollapsed && (
          <SidebarToggle expanded onClick={onToggleCollapsed} />
        )}

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-subtle transition-colors duration-150 outline-none hover:bg-secondary hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <X aria-hidden className="size-[18px]" />
          </button>
        )}
      </div>

      {/* Collapsed rail: the toggle gets its own row so it never overlaps the brand or nav. */}
      {collapsed && onToggleCollapsed && (
        <div className="flex justify-center px-3 pt-4">
          <SidebarToggle expanded={false} onClick={onToggleCollapsed} />
        </div>
      )}

      <nav
        aria-label="Primary"
        className={cn("flex-1 px-4", collapsed ? "pt-3" : "pt-6")}
      >
        <ul className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active && !item.children ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-lg px-3.5 text-[13.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                    collapsed && "justify-center px-0",
                    active
                      ? "bg-[#e2e8f0] font-semibold text-[#2563eb]"
                      : "text-subtle hover:bg-secondary hover:text-ink",
                  )}
                >
                  <Icon
                    aria-hidden
                    className={cn(
                      "size-[18px] shrink-0",
                      active ? "text-[#2563eb]" : "text-subtle",
                    )}
                    strokeWidth={1.9}
                  />
                  {collapsed ? (
                    <span className="sr-only">{item.label}</span>
                  ) : (
                    <span className="truncate">{item.label}</span>
                  )}
                </Link>

                {!collapsed && item.children ? (
                  <ul className="mt-1 ml-[30px] space-y-1 border-l border-line pl-2.5">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const childActive =
                        pathname === child.href ||
                        (child.href === "/financial/risks" &&
                          pathname.startsWith(`${child.href}/`));
                      return (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={onNavigate}
                            aria-current={childActive ? "page" : undefined}
                            className={cn(
                              "flex h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                              childActive
                                ? "bg-[#EFF6FF] font-semibold text-[#2563eb]"
                                : "text-subtle hover:bg-secondary hover:text-ink",
                            )}
                          >
                            <ChildIcon
                              aria-hidden
                              className={cn(
                                "size-3.5 shrink-0",
                                childActive ? "text-[#2563eb]" : "text-subtle",
                              )}
                              strokeWidth={1.9}
                            />
                            <span className="truncate">{child.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-4 pb-5">
        {isFinancial && !noticeDismissed ? (
          <div
            className={cn(
              "relative mb-3 border border-[#D3DCF3] bg-[#F7F9FE]",
              collapsed ? "flex justify-center rounded-xl p-2.5" : "rounded-xl p-3 pr-8",
            )}
            title={
              collapsed
                ? "Guidance, not a lending decision. MSME Saathi never approves or rejects a loan, says “safe to fund”, or asks for an OTP, PIN or password."
                : undefined
            }
          >
            <button
              type="button"
              onClick={dismissNotice}
              aria-label="Dismiss guidance notice"
              title="Dismiss guidance notice"
              className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-md text-subtle transition-colors outline-none hover:bg-white hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <X aria-hidden className="size-3" strokeWidth={2} />
            </button>
            <div className={cn("flex gap-2", collapsed && "items-center")}>
              <ShieldAlert
                aria-hidden
                className="mt-0.5 size-3.5 shrink-0 text-[#2563eb]"
                strokeWidth={1.9}
              />
              {collapsed ? (
                <span className="sr-only">
                  Guidance, not a lending decision. MSME Saathi never approves or rejects a
                  loan, says “safe to fund”, or asks for an OTP, PIN or password.
                </span>
              ) : (
                <p className="min-w-0 text-[12px] leading-[1.55] text-subtle">
                  <span className="block font-semibold text-ink">
                    Guidance, not a lending decision.
                  </span>
                  MSME Saathi never approves or rejects a loan, says an applicant is “safe to
                  fund”, or asks for an OTP, PIN or password.
                </p>
              )}
            </div>
          </div>
        ) : null}
        <div className="border-t border-line pt-4">
          <div
            className={cn(
              "flex items-center gap-3",
              collapsed ? "justify-center" : "rounded-xl border border-line bg-white p-3",
            )}
            title={collapsed ? "Programme Administrator — SIDBI review" : undefined}
          >
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-full bg-[#2563eb] text-[12px] font-bold text-white"
            >
              PA
            </span>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[13px] font-semibold text-ink">
                  Programme Administrator
                </p>
                <p className="mt-1 truncate text-[12px] text-subtle">SIDBI review</p>
              </div>
            )}
          </div>

          {state ? (
            <div
              className={cn(
                "mt-3 flex items-center gap-2 px-1",
                collapsed && "justify-center px-0",
              )}
              title={collapsed ? `${state.label} — ${state.helper}` : undefined}
            >
              <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
                <Database aria-hidden className="size-[15px] text-subtle" />
                <span
                  aria-hidden
                  className={cn(
                    "absolute -top-0.5 -right-0.5 size-1.5 rounded-full",
                    state.dot,
                  )}
                />
              </span>
              {collapsed ? (
                <span className="sr-only">{state.label}</span>
              ) : (
                <p className="min-w-0 truncate text-[12px] text-subtle">
                  <span className="font-medium text-ink">{state.label}</span> · {state.helper}
                </p>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

type AppSidebarProps = {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  connectionState: DataConnectionState;
};

export function AppSidebar({
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onMobileOpenChange,
  connectionState,
}: AppSidebarProps) {
  return (
    <>
      <aside
        className={cn(
          "sidebar-azure fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line transition-[width] duration-200 ease-out lg:flex",
          collapsed ? "w-[84px]" : "w-[264px]",
        )}
      >
        <SidebarInner
          collapsed={collapsed}
          connectionState={connectionState}
          onToggleCollapsed={onToggleCollapsed}
        />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="sidebar-azure w-[288px] max-w-[86vw] gap-0 border-r border-line p-0 text-ink sm:max-w-[288px]"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Move between the programme overview, Financial Advisory and interaction history.
          </SheetDescription>
          <SidebarInner
            collapsed={false}
            connectionState={connectionState}
            onNavigate={() => onMobileOpenChange(false)}
            onCloseMobile={() => onMobileOpenChange(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
