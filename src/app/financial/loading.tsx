import { Skeleton } from "@/components/ui/skeleton";

export default function FinancialLoading() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Financial Advisory">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-10 w-44 rounded-xl" />
      </div>
      <Skeleton className="h-4 w-full max-w-2xl" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-24 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-20 rounded-2xl" />
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  );
}
