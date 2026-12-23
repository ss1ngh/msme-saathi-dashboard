import { OverviewSkeleton } from "@/features/dashboard/overview-skeleton";

export default function Loading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading programme overview">
      <div className="h-[76px]" />
      <OverviewSkeleton />
    </div>
  );
}
