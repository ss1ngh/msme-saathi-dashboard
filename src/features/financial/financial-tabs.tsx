import Link from "next/link";
import { Scale, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "advisory", href: "/financial/advisory", label: "Advisory", icon: Scale },
  { key: "risks", href: "/financial/risks", label: "Risks", icon: ShieldAlert },
] as const;

export function FinancialTabs({ active }: { active: "advisory" | "risks" }) {
  return (
    <nav
      aria-label="Financial Advisory sections"
      className="inline-flex items-center gap-1 rounded-xl border border-line bg-white p-1 shadow-[0_6px_18px_-14px_rgba(11,31,70,0.35)]"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              isActive
                ? "bg-[#2563eb] text-white"
                : "text-subtle hover:bg-muted hover:text-ink",
            )}
          >
            <Icon aria-hidden className="size-3.5" strokeWidth={2} />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
