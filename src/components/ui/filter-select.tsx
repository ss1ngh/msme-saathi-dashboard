"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type FilterOption = { value: string; label: string };

export function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = "Select",
  className,
  triggerClassName,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-medium text-subtle"
      >
        {label}
      </label>
      <Select
        value={value}
        onValueChange={(next) => {
          if (typeof next === "string") onChange(next);
        }}
      >
        <SelectTrigger
          id={id}
          className={cn(
            "h-9 w-full rounded-lg border-line bg-white px-3 text-[12.5px] font-medium text-ink shadow-none transition-colors duration-150 hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 data-[size=default]:h-9",
            triggerClassName,
          )}
        >
          <SelectValue>
            {(current) =>
              options.find((option) => option.value === current)?.label ?? placeholder
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          sideOffset={6}
          className="rounded-lg border border-line bg-white p-1 shadow-[0_12px_32px_-12px_rgba(11,31,70,0.25)] ring-0"
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="rounded-md py-1.5 pr-8 pl-2.5 text-[12.5px] focus:bg-accent focus:text-accent-foreground"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
