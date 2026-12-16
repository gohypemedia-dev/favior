import { Skeleton } from "@/components/ui/skeleton";
import { LoadingIndicator } from "@/components/ui/loading-indicator";

export default function ProfileLoading() {
  return (
    <div role="status" className="min-h-60">
      <div className="mb-4"><LoadingIndicator label="Loading account…" /></div>
      <div aria-hidden="true" className="space-y-6">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-4 w-48" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[0, 1].map((item) => (
            <div key={item} className="space-y-3 rounded-lg border border-zinc-200 p-5">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
