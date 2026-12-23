import {
  CheckCircle2,
  CircleHelp,
  ShieldAlert,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { RiskBand, RiskSeverity } from "@/types/financial";

const BAND_STYLES: Record<
  RiskBand,
  { className: string; icon: LucideIcon; short: string }
> = {
  "Ready for lender review": {
    className: "border-[#C5E7D6] bg-[#EDF8F2] text-[#0F7A50]",
    icon: CheckCircle2,
    short: "Ready",
  },
  "Needs work": {
    className: "border-[#F2DAB0] bg-[#FEF5E7] text-[#91600F]",
    icon: TriangleAlert,
    short: "Needs work",
  },
  "High concern": {
    className: "border-[#F0CFCF] bg-[#FEF1F1] text-[#A83232]",
    icon: ShieldAlert,
    short: "High concern",
  },
  "Insufficient data": {
    className: "border-[#D3DCF3] bg-[#EEF1FA] text-[#38528A]",
    icon: CircleHelp,
    short: "Insufficient data",
  },
};

export function RiskBandBadge({
  band,
  size = "default",
  className,
}: {
  band: RiskBand | string;
  size?: "default" | "lg";
  className?: string;
}) {
  const style = BAND_STYLES[band as RiskBand] ?? BAND_STYLES["Insufficient data"];
  const Icon = style.icon;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md border font-medium whitespace-nowrap",
        size === "lg" ? "h-9 px-3 text-[13px]" : "h-6 px-2 text-[12px]",
        style.className,
        className,
      )}
    >
      <Icon
        aria-hidden
        className={size === "lg" ? "size-4" : "size-3"}
        strokeWidth={2.1}
      />
      {band}
    </span>
  );
}

const SEVERITY_STYLES: Record<
  RiskSeverity,
  { className: string; icon: LucideIcon; label: string }
> = {
  high: {
    className: "border-[#F0CFCF] bg-[#FEF1F1] text-[#A83232]",
    icon: ShieldAlert,
    label: "High",
  },
  medium: {
    className: "border-[#F2DAB0] bg-[#FEF5E7] text-[#91600F]",
    icon: TriangleAlert,
    label: "Medium",
  },
  info: {
    className: "border-[#D3DCF3] bg-[#EEF1FA] text-[#38528A]",
    icon: CircleHelp,
    label: "Info",
  },
};

export function SeverityBadge({ severity }: { severity: RiskSeverity }) {
  const style = SEVERITY_STYLES[severity] ?? SEVERITY_STYLES.info;
  const Icon = style.icon;
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md border px-2 text-[12px] font-medium",
        style.className,
      )}
    >
      <Icon aria-hidden className="size-3" strokeWidth={2.1} />
      {style.label}
    </span>
  );
}

export function SelfDeclaredBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded border border-[#DDE4ED] bg-[#F3F5F8] px-1.5 text-[11.5px] font-medium whitespace-nowrap text-[#56657A]",
        className,
      )}
    >
      Self-declared
    </span>
  );
}
