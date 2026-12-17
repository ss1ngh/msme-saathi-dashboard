import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D4DEEA] bg-white/60 px-6 py-12 text-center",
        className,
      )}
    >
      <span
        aria-hidden
        className="grid size-10 place-items-center rounded-lg bg-[#EDF2F8] text-navy-700"
      >
        <Icon className="size-[18px]" strokeWidth={1.8} />
      </span>
      <h3 className="mt-3.5 text-[14px] font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-md text-[12.5px] leading-relaxed text-subtle">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
