import { CARD_RANGE_OPTIONS } from "@/lib/programme";
import { cn } from "@/lib/utils";
import type { DateRangeKey } from "@/types/common";

export function CardRangeToggle({
  value,
  onChange,
  label,
}: {
  value: DateRangeKey;
  onChange: (range: DateRangeKey) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="ml-auto inline-flex shrink-0 items-center rounded-lg bg-[#f1f5f9] p-1"
    >
      {CARD_RANGE_OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-7 rounded-md px-2 text-[11px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              active
                ? "bg-white font-semibold text-[#2563eb] shadow-sm"
                : "text-subtle hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
