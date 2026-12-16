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
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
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
    helper: "Illustrative sample figures",
    dot: "bg-[#F3C36B]",
  },
  live: {
    label: "Live database",
    helper: "Connected data source",
    dot: "bg-[#4ADE80]",
  },
  unavailable: {
    label: "Connection unavailable",
    helper: "Check server configuration",
    dot: "bg-[#F87171]",
  },
};

type SidebarInnerProps = {
  collapsed: boolean;
  connectionState: DataConnectionState;
  onNavigate?: () => void;
};

function SidebarInner({ collapsed, connectionState, onNavigate }: SidebarInnerProps) {
  const pathname = usePathname();
  const state = DATA_STATE_COPY[connectionState];

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex items-center gap-3 px-5 pt-6 pb-7",
          collapsed && "justify-center px-0",
        )}
      >
        <BrandMark className="size-10" />
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-white/50">
              AIONOS
            </p>
            <p className="mt-0.5 truncate text-[19px] leading-tight font-semibold tracking-[-0.01em] text-white">
              MSME Saathi
            </p>
            <p className="mt-0.5 text-xs text-[#A9C4F5]">Programme Dashboard</p>
          </div>
        )}
      </div>

      <nav aria-label="Primary" className={cn("px-3", collapsed && "px-3")}>
        {!collapsed && (
          <p className="mb-2 px-3 text-[11px] font-medium text-white/40">Workspace</p>
        )}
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
                    "group relative flex h-11 items-center gap-3 rounded-lg px-3 text-[13.5px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#7AA7FF]/70",
                    collapsed && "justify-center px-0",
                    active
                      ? "bg-white/[0.11] text-white"
                      : "text-white/65 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  {active && (
                    <span
                      aria-hidden
                      className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#7AA7FF]"
                    />
                  )}
                  <Icon
                    aria-hidden
                    className={cn(
                      "size-[18px] shrink-0",
                      active ? "text-[#9DBBFF]" : "text-white/55 group-hover:text-white/80",
                    )}
                    strokeWidth={1.9}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto space-y-3 px-3 pb-5">
        <div
          className={cn(
            "rounded-xl border border-white/10 bg-white/[0.055] p-3.5",
            collapsed && "flex justify-center p-2.5",
          )}
          title={collapsed ? `${state.label} — ${state.helper}` : undefined}
        >
          {collapsed ? (
            <span className="relative inline-flex">
              <Database aria-hidden className="size-[18px] text-white/70" />
              <span
                aria-hidden
                className={cn(
                  "absolute -top-0.5 -right-0.5 size-2 rounded-full ring-2 ring-[#122A57]",
                  state.dot,
                )}
              />
              <span className="sr-only">{state.label}</span>
            </span>
          ) : (
            <>
              <p className="text-[10.5px] font-medium text-white/45">Data source</p>
              <p className="mt-1.5 flex items-center gap-2 text-[13px] font-medium text-white">
                <span aria-hidden className={cn("size-2 rounded-full", state.dot)} />
                {state.label}
              </p>
              <p className="mt-1 text-[11.5px] leading-snug text-white/45">{state.helper}</p>
            </>
          )}
        </div>
        <p
          className={cn(
            "px-1 text-[11px] leading-relaxed text-white/35",
            collapsed && "sr-only",
          )}
        >
          SIDBI programme monitoring · Controlled review build
        </p>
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
          "sidebar-grid fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/[0.07] bg-navy transition-[width] duration-200 ease-out lg:flex",
          collapsed ? "w-[84px]" : "w-[264px]",
        )}
      >
        <SidebarInner collapsed={collapsed} connectionState={connectionState} />
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "absolute top-[26px] right-3 z-10 flex size-8 items-center justify-center rounded-lg text-white/50 transition-colors outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7AA7FF]/70",
            collapsed && "right-1/2 top-[88px] translate-x-1/2",
          )}
        >
          {collapsed ? (
            <PanelLeftOpen aria-hidden className="size-[17px]" />
          ) : (
            <PanelLeftClose aria-hidden className="size-[17px]" />
          )}
        </button>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="sidebar-grid w-[288px] max-w-[86vw] gap-0 border-r-0 bg-navy p-0 text-white sm:max-w-[288px]"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Move between the programme overview and interaction history.
          </SheetDescription>
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close navigation"
                className="absolute top-5 right-3 z-10 text-white/60 hover:bg-white/10 hover:text-white"
              />
            }
          >
            <X aria-hidden className="size-[18px]" />
          </SheetClose>
          <SidebarInner
            collapsed={false}
            connectionState={connectionState}
            onNavigate={() => onMobileOpenChange(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
