import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-5 pt-3 sm:pt-4 lg:pt-6" role="status" aria-label="Loading conversation">
      <Skeleton className="h-4 w-36 bg-[#E3E9F1]" />
      <section className="card-surface rounded-2xl p-5 sm:p-6">
        <Skeleton className="h-5 w-32 bg-[#E3E9F1]" />
        <Skeleton className="mt-4 h-7 w-2/3 bg-[#DFE7F1]" />
        <Skeleton className="mt-3 h-3.5 w-48 bg-[#EDF1F6]" />
      </section>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="card-surface rounded-2xl p-4">
            <Skeleton className="h-3.5 w-24 bg-[#EDF1F6]" />
            <Skeleton className="mt-3 h-4 w-full bg-[#E9EEF5]" />
            <Skeleton className="mt-2 h-4 w-4/5 bg-[#E9EEF5]" />
          </div>
        ))}
      </div>
    </div>
  );
}
