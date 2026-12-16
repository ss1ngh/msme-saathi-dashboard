import { Skeleton } from "@/components/ui/skeleton";

export function OverviewSkeleton() {
  return (
    <div className="space-y-5" aria-hidden>
      <div>
        <Skeleton className="h-4 w-32 bg-[#E6ECF4]" />
        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="card-surface flex min-h-[192px] flex-col rounded-xl p-5"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="size-8 rounded-lg bg-[#E6ECF4]" />
                  <Skeleton className="h-3.5 w-28 bg-[#E6ECF4]" />
                </div>
                <Skeleton className="size-5 rounded-full bg-[#EDF1F6]" />
              </div>
              <Skeleton className="mt-6 h-9 w-24 bg-[#E0E7F1]" />
              <div className="mt-auto space-y-2 pt-6">
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-20 bg-[#EDF1F6]" />
                  <Skeleton className="h-3 w-24 bg-[#EDF1F6]" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full bg-[#EDF1F6]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card-surface rounded-xl p-5 sm:p-6 lg:col-span-7">
          <Skeleton className="h-4 w-52 bg-[#E6ECF4]" />
          <Skeleton className="mt-2 h-3 w-72 max-w-full bg-[#EDF1F6]" />
          <div className="mt-7 space-y-6">
            {Array.from({ length: 5 }).map((_, index) => (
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
        <div className="card-surface rounded-xl p-5 sm:p-6 lg:col-span-5">
          <Skeleton className="h-4 w-40 bg-[#E6ECF4]" />
          <Skeleton className="mt-2 h-3 w-56 max-w-full bg-[#EDF1F6]" />
          <div className="mt-8 flex h-[250px] items-end gap-6 px-4">
            {[72, 60, 53, 44].map((height, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-2">
                <Skeleton className="h-3 w-7 bg-[#EDF1F6]" />
                <Skeleton
                  className="w-full max-w-[46px] rounded-t-md bg-[#DFE7F2]"
                  style={{ height: `${height}%` }}
                />
                <Skeleton className="h-3 w-14 bg-[#EDF1F6]" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-surface rounded-xl p-5 sm:p-6">
        <Skeleton className="h-4 w-48 bg-[#E6ECF4]" />
        <Skeleton className="mt-2 h-3 w-64 max-w-full bg-[#EDF1F6]" />
        <div className="mt-6 space-y-4">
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
