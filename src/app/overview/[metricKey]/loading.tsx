import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading metric details">
      <Skeleton className="h-4 w-36 bg-[#E3E9F1]" />
      <div className="card-surface rounded-2xl p-5 sm:p-6">
        <Skeleton className="h-6 w-64 bg-[#DFE7F1]" />
        <Skeleton className="mt-3 h-4 w-full max-w-xl bg-[#EDF1F6]" />
      </div>
      <section className="card-surface overflow-hidden rounded-2xl">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-line/70 px-5 py-4 last:border-0 sm:px-6">
            <Skeleton className="h-4 w-40 bg-[#EDF1F6]" />
            <Skeleton className="h-4 w-56 bg-[#EDF1F6]" />
            <Skeleton className="ml-auto h-6 w-20 rounded-full bg-[#E9EEF5]" />
          </div>
        ))}
      </section>
    </div>
  );
}
