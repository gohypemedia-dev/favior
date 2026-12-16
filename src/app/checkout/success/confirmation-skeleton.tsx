import { Skeleton } from "@/components/ui/skeleton";

export default function ConfirmationSkeleton() {
  return (
    <div role="status" className="w-full max-w-xl">
      <span className="sr-only">Loading order confirmation</span>
      <div aria-hidden="true" className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
        <Skeleton className="mx-auto size-12 rounded-full" />
        <Skeleton className="mx-auto h-7 w-3/5" />
        <Skeleton className="mx-auto h-4 w-4/5" />
        <div className="space-y-3 border-t border-zinc-200 pt-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    </div>
  );
}
