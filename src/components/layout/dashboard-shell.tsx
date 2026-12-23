"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { cn } from "@/lib/utils";
import type { DataConnectionState } from "@/types/common";

export function DashboardShell({
  children,
  connectionState,
}: {
  children: ReactNode;
  connectionState: DataConnectionState;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const showTopRule =
    pathname === "/" ||
    pathname === "/history" ||
    pathname.startsWith("/overview/") ||
    pathname === "/financial" ||
    pathname === "/financial/advisory" ||
    pathname === "/financial/risks";

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-md bg-white px-4 py-2 text-sm font-medium text-ink shadow focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <AppSidebar
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
        connectionState={connectionState}
      />
      <div
        className={cn(
          "relative flex min-h-screen flex-col transition-[padding] duration-200 ease-out",
          collapsed ? "lg:pl-[84px]" : "lg:pl-[264px]",
        )}
      >
        {showTopRule ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-[76px] z-20 hidden h-px bg-line lg:block"
          />
        ) : null}
        <AppHeader
          onOpenMobile={() => setMobileOpen(true)}
          connectionState={connectionState}
        />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-4 pb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 sm:px-6 sm:pt-5 lg:px-8 lg:pt-0 lg:pb-8"
        >
          {children}
        </main>
        <footer className="mx-auto flex w-full max-w-[1440px] flex-col gap-1 px-4 pb-6 text-[12px] text-subtle sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>MSME Saathi · SIDBI programme dashboard</span>
          <span>Password protected</span>
        </footer>
      </div>
    </div>
  );
}
