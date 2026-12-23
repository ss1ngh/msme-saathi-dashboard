import {
  Building2,
  FileCheck2,
  Handshake,
  ShieldCheck,
  Store,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentModule } from "@/types/common";

export const AGENT_ICONS: Record<AgentModule, LucideIcon> = {
  "Compliance Navigator": ShieldCheck,
  "Credit Readiness": FileCheck2,
  "Market Access Navigator": Store,
  "Business Setup": Building2,
  "Institutional Referral": Handshake,
};

export function AgentTag({
  agent,
  className,
}: {
  agent: AgentModule;
  className?: string;
}) {
  const Icon = AGENT_ICONS[agent] ?? ShieldCheck;
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md border border-line bg-[#F8FAFC] px-2 text-[12px] font-medium whitespace-nowrap text-ink",
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5 shrink-0 text-navy-700" strokeWidth={1.9} />
      {agent}
    </span>
  );
}
