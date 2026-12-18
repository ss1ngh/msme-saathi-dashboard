import { Skeleton } from "@/components/ui/skeleton";

export function OverviewSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div>
        <Skeleton className="h-4 w-36 bg-[#E3E9F1]" />
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className={`flex min-h-[176px] flex-col rounded-2xl border border-line p-5 shadow-[0_4px_10px_rgba(0,0,0,0.08)] ${
                index % 2 === 0 ? "bg-white" : "bg-[#F8FAFC]"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="size-7 rounded-full bg-[#EFF6FF]" />
                  <Skeleton className="h-3.5 w-28 bg-[#E3EAF3]" />
                </div>
                <Skeleton className="size-5 rounded-full bg-[#F1F5F9]" />
              </div>
              <Skeleton className="mx-auto mt-5 h-8 w-24 bg-[#DFE7F1]" />
              <div className="mt-auto space-y-2.5 pt-5">
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-20 bg-[#E8EEF5]" />
                  <Skeleton className="h-3 w-20 bg-[#E8EEF5]" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full bg-[#E8EEF5]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card-surface rounded-2xl p-5 sm:p-6 lg:col-span-7 xl:col-span-6">
          <Skeleton className="h-4 w-44 bg-[#E3E9F1]" />
          <div className="mt-7 space-y-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-2.5">
                <div className="flex justify-between gap-4">
                  <Skeleton className="h-3.5 w-40 bg-[#EDF1F6]" />
                  <Skeleton className="h-3.5 w-28 bg-[#EDF1F6]" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full bg-[#EDF1F6]" />
              </div>
            ))}
          </div>
        </div>
        <div className="card-surface rounded-2xl p-5 sm:p-6 lg:col-span-5 xl:col-span-6">
          <Skeleton className="h-4 w-40 bg-[#E3E9F1]" />
          <div className="mt-8 flex h-[300px] items-end gap-6 px-4">
            {[62, 54, 50, 42].map((height, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-2">
                <Skeleton className="h-3 w-7 bg-[#EDF1F6]" />
                <Skeleton
                  className="w-full max-w-[44px] rounded-t bg-[#DFE7F2]"
                  style={{ height: `${height}%` }}
                />
                <Skeleton className="h-3 w-14 bg-[#EDF1F6]" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-surface overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between px-5 py-4 sm:px-6">
          <Skeleton className="h-4 w-48 bg-[#E3E9F1]" />
          <Skeleton className="h-3.5 w-24 bg-[#EDF1F6]" />
        </div>
        <div className="space-y-4 border-t border-line px-5 py-5 sm:px-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <Skeleton className="h-4 w-28 bg-[#EDF1F6]" />
              <Skeleton className="h-4 w-32 bg-[#EDF1F6]" />
              <Skeleton className="hidden h-4 flex-1 bg-[#EDF1F6] sm:block" />
              <Skeleton className="h-6 w-20 rounded-full bg-[#EDF1F6]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
