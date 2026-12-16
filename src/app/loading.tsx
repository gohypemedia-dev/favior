import { Skeleton } from "@/components/ui/skeleton";
import { LoadingIndicator } from "@/components/ui/loading-indicator";

export default function Loading() {
  return (
    <div role="status" className="min-h-80 flex-1">
      <div className="pt-16 sm:pt-20"><LoadingIndicator /></div>
      <div aria-hidden="true" className="mx-auto max-w-3xl space-y-8 px-6 py-14">
        <div className="space-y-3">
          <Skeleton className="h-8 w-3/5 max-w-64" />
          <Skeleton className="h-4 w-4/5" />
        </div>
        <div className="space-y-3 rounded-xl border border-zinc-200 p-5 sm:p-8">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    </div>
  );
}
