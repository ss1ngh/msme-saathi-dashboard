import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  CircleDot,
  Clock3,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ACTIVITY_STATUS_LABELS,
  CONVERSATION_STATUS_LABELS,
} from "@/lib/programme";
import { titleCaseStatus } from "@/lib/format";

type Tone = {
  className: string;
  icon: LucideIcon;
  iconClassName?: string;
};

const TONES: Record<string, Tone> = {
  completed: {
    className: "border-[#C5E7D6] bg-[#EDF8F2] text-[#0F7A50]",
    icon: CheckCircle2,
  },
  resolved: {
    className: "border-[#C5E7D6] bg-[#EDF8F2] text-[#0F7A50]",
    icon: CheckCircle2,
  },
  active: {
    className: "border-[#C9DBFF] bg-[#EAF1FF] text-[#1D4ED8]",
    icon: CircleDot,
  },
  in_progress: {
    className: "border-[#C9DBFF] bg-[#EAF1FF] text-[#1D4ED8]",
    icon: Clock3,
  },
  escalated: {
    className: "border-[#F2DAB0] bg-[#FEF5E7] text-[#91600F]",
    icon: TriangleAlert,
  },
  referred: {
    className: "border-[#D3DCF3] bg-[#EEF1FA] text-[#173A70]",
    icon: ArrowUpRight,
  },
  pending: {
    className: "border-[#DDE4ED] bg-[#F3F5F8] text-[#56657A]",
    icon: Circle,
  },
};

const LABELS: Record<string, string> = {
  ...CONVERSATION_STATUS_LABELS,
  ...ACTIVITY_STATUS_LABELS,
};

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: string | null | undefined;
  label?: string;
  className?: string;
}) {
  if (!status) {
    return (
      <span
        className={cn(
          "inline-flex h-6 items-center rounded-full border border-[#DDE4ED] bg-[#F3F5F8] px-2.5 text-[11.5px] font-medium text-[#56657A]",
          className,
        )}
      >
        No status
      </span>
    );
  }

  const tone = TONES[status] ?? {
    className: "border-[#DDE4ED] bg-[#F3F5F8] text-[#56657A]",
    icon: Circle,
  };
  const Icon = tone.icon;

  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium whitespace-nowrap",
        tone.className,
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5 shrink-0" strokeWidth={2} />
      {label ?? LABELS[status] ?? titleCaseStatus(status)}
    </span>
  );
}
