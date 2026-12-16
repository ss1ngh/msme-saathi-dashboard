import { Skeleton } from "@/components/ui/skeleton";

export function BusinessOwnersSkeleton() {
  return (
    <div role="status" aria-label="Loading business owners">
      <div className="hidden lg:block">
        <div className="flex items-center gap-4 border-y border-line bg-[#F8FAFC] px-5 py-3.5 sm:px-6">
          {[150, 120, 100, 130, 100, 90, 100, 86, 50].map((width, index) => (
            <Skeleton
              key={index}
              className="h-3 shrink-0 rounded bg-[#E6ECF4]"
              style={{ width }}
            />
          ))}
        </div>
        {Array.from({ length: 8 }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex items-center gap-4 border-b border-line/80 px-5 py-3.5 last:border-b-0 sm:px-6"
          >
            <div className="flex w-[150px] shrink-0 items-center gap-2.5">
              <Skeleton className="size-8 rounded-full bg-[#E6ECF4]" />
              <Skeleton className="h-3.5 w-24 bg-[#E9EEF5]" />
            </div>
            <Skeleton className="h-3.5 w-[96px] shrink-0 bg-[#EDF1F6]" />
            <Skeleton className="h-3.5 w-[84px] shrink-0 bg-[#EDF1F6]" />
            <Skeleton className="h-3.5 w-[104px] shrink-0 bg-[#EDF1F6]" />
            <Skeleton className="h-3.5 w-[80px] shrink-0 bg-[#EDF1F6]" />
            <Skeleton className="h-6 w-7 shrink-0 rounded-md bg-[#E9EEF5]" />
            <Skeleton className="h-7 w-[74px] shrink-0 bg-[#EDF1F6]" />
            <Skeleton className="h-6 w-[84px] shrink-0 rounded-full bg-[#E9EEF5]" />
            <Skeleton className="ml-auto h-8 w-[62px] shrink-0 rounded-lg bg-[#E6ECF4]" />
          </div>
        ))}
      </div>

      <ul className="grid gap-3 px-4 py-4 md:grid-cols-2 lg:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <li key={index} className="rounded-xl border border-line bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-8 rounded-full bg-[#E6ECF4]" />
                <Skeleton className="h-4 w-28 bg-[#E9EEF5]" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full bg-[#E9EEF5]" />
            </div>
            <Skeleton className="mt-3 ml-[42px] h-3 w-32 bg-[#EDF1F6]" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Skeleton className="h-3.5 w-full bg-[#EDF1F6]" />
              <Skeleton className="h-3.5 w-full bg-[#EDF1F6]" />
              <Skeleton className="h-3.5 w-3/4 bg-[#EDF1F6]" />
              <Skeleton className="h-3.5 w-3/4 bg-[#EDF1F6]" />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
              <Skeleton className="h-3.5 w-24 bg-[#EDF1F6]" />
              <Skeleton className="h-8 w-36 rounded-lg bg-[#E6ECF4]" />
            </div>
          </li>
        ))}
      </ul>
      <span className="sr-only">Loading business owners…</span>
    </div>
  );
}
