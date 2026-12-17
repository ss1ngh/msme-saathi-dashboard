"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Database,
  LayoutDashboard,
  MessagesSquare,
  PanelLeftClose,
  PanelLeftOpen,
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

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/history", label: "Interaction History", icon: MessagesSquare, exact: false },
];

const DATA_STATE_COPY: Record<
  DataConnectionState,
  { label: string; helper: string; dot: string }
> = {
  demo: {
    label: "Demo data",
    helper: "Illustrative figures",
    dot: "bg-[#F3C36B]",
  },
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
        "flex size-8 shrink-0 items-center justify-center rounded-lg text-white/55 transition-colors duration-150 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-[#9DBBFF]/70",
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
  const state = DATA_STATE_COPY[connectionState];

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-white/[0.08]",
          collapsed ? "justify-center px-0" : "justify-between gap-2 pr-3 pl-5",
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="MSME Saathi programme dashboard"
          className={cn(
            "flex min-w-0 items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#9DBBFF]/70",
            collapsed && "justify-center",
          )}
        >
          <BrandMark className="size-9" />
          {!collapsed && (
            <span className="flex min-w-0 flex-col">
              <span className="text-[10px] leading-none font-semibold tracking-[0.16em] text-white/55">
                AIONOS
              </span>
              <span className="mt-1 truncate text-[17px] leading-tight font-semibold tracking-[-0.015em] text-white">
                MSME Saathi
              </span>
              <span className="mt-0.5 truncate text-[11px] leading-tight text-[#9DBBFF]">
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
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white/60 transition-colors duration-150 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-[#9DBBFF]/70"
          >
            <X aria-hidden className="size-[18px]" />
          </button>
        )}
      </div>

      {/* Collapsed rail: the toggle gets its own row so it never overlaps the brand or nav. */}
      {collapsed && onToggleCollapsed && (
        <div className="flex justify-center px-3 pt-3">
          <SidebarToggle expanded={false} onClick={onToggleCollapsed} />
        </div>
      )}

      <nav
        aria-label="Primary"
        className={cn("flex-1 px-3", collapsed ? "pt-2" : "pt-5")}
      >
        <ul className="space-y-1">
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
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#9DBBFF]/70",
                    collapsed && "justify-center px-0",
                    active
                      ? "bg-white/[0.09] text-white"
                      : "text-white/65 hover:bg-white/[0.05] hover:text-white",
                  )}
                >
                  <Icon
                    aria-hidden
                    className={cn(
                      "size-[17px] shrink-0",
                      active ? "text-[#9DBBFF]" : "text-white/55",
                    )}
                    strokeWidth={1.9}
                  />
                  {collapsed ? (
                    <span className="sr-only">{item.label}</span>
                  ) : (
                    <span className="truncate">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-3 pb-4">
        <div
          className={cn(
            "border-t border-white/[0.08] px-2 pt-4",
            collapsed && "flex justify-center px-0",
          )}
          title={collapsed ? `${state.label} — ${state.helper}` : undefined}
        >
          {collapsed ? (
            <span className="relative inline-flex size-8 items-center justify-center">
              <Database aria-hidden className="size-[18px] text-white/65" />
              <span
                aria-hidden
                className={cn(
                  "absolute top-1 right-0.5 size-1.5 rounded-full",
                  state.dot,
                )}
              />
              <span className="sr-only">{state.label}</span>
            </span>
          ) : (
            <>
              <p className="flex items-center gap-2 text-[12.5px] font-medium text-white/90">
                <span aria-hidden className={cn("size-1.5 rounded-full", state.dot)} />
                {state.label}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-white/55">{state.helper}</p>
            </>
          )}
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
          "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/[0.07] bg-navy transition-[width] duration-200 ease-out lg:flex",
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
          className="w-[288px] max-w-[86vw] gap-0 border-r-0 bg-navy p-0 text-white sm:max-w-[288px]"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Move between the programme overview and interaction history.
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
