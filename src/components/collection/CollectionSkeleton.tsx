import { Skeleton } from "@/components/ui/skeleton";
import { LoadingIndicator } from "@/components/ui/loading-indicator";

export default function CollectionSkeleton() {
  return (
    <div role="status" className="w-full flex-1">
      <div className="pt-6"><LoadingIndicator label="Loading products…" /></div>
      <div aria-hidden="true">
        <div className="flex flex-col items-center px-6 pt-10 pb-7">
          <Skeleton className="h-[26px] w-52 sm:h-8 md:h-[42px]" />
          <Skeleton className="mt-[18px] h-4 w-full max-w-96" />
        </div>
        <div className="border-y border-zinc-100 px-5 py-4 md:py-6">
          <div className="mx-auto flex max-w-[1240px] gap-4 overflow-hidden sm:gap-6 md:justify-center">
            {[0, 1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-4 w-20 shrink-0" />)}
          </div>
        </div>
        <div className="mb-6 border-b border-zinc-200 bg-[#f4f4f4] px-5 py-3.5 md:mb-7 md:px-8 md:py-4">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-3 md:flex-row md:justify-between">
            <div className="flex gap-2">
              <Skeleton className="h-8 w-24 bg-zinc-200/70" />
              <Skeleton className="h-8 w-28 bg-zinc-200/70" />
            </div>
            <Skeleton className="h-8 w-36 bg-zinc-200/70" />
          </div>
        </div>
        <div className="mx-auto grid w-full max-w-[1400px] grid-cols-2 gap-5 px-6 pt-6 pb-16 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-8">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <Skeleton className="aspect-[3/4] w-full rounded-2xl border border-zinc-200/80 sm:aspect-[4/5] sm:rounded-[20px] lg:aspect-[2/3]" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
