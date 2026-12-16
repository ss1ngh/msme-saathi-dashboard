import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      role="img"
      aria-label="MSME Saathi"
      className={cn("size-9 shrink-0", className)}
    >
      <rect width="36" height="36" rx="10" fill="#2563EB" />
      <path
        d="M9.5 24.5v-6.2M15.2 24.5V13.2M20.9 24.5v-8.8"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="27" cy="11.8" r="2.7" fill="#BFD5FF" />
    </svg>
  );
}
