import { BusinessOwnersSkeleton } from "@/features/history/business-owners-skeleton";

export default function Loading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading interaction history">
      <div className="h-16" />
      <div className="card-surface h-28 rounded-2xl" />
      <section className="card-surface overflow-hidden rounded-2xl">
        <div className="h-14 border-b border-line px-5 sm:px-6" />
        <BusinessOwnersSkeleton />
      </section>
    </div>
  );
}
