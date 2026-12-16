import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function ErrorState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-4 rounded-xl border border-[#F0D3D3] bg-[#FFFBFB] p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6",
        className,
      )}
    >
      <span
        aria-hidden
        className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#F3D2D2] bg-[#FEF1F1] text-danger"
      >
        <CircleAlert className="size-5" strokeWidth={1.9} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-[14.5px] font-semibold text-ink">{title}</h3>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-subtle">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
