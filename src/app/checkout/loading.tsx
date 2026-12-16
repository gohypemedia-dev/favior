import Navbar from "@/components/Navbar";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingIndicator } from "@/components/ui/loading-indicator";

export default function CheckoutLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa]">
      <Navbar />
      <main role="status" className="mx-auto mt-12 w-full max-w-[1152px] px-4 pt-2 pb-6 md:mt-16 md:px-6 md:py-12">
        <div className="mb-4"><LoadingIndicator label="Loading checkout…" /></div>
        <div aria-hidden="true" className="grid gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="space-y-6">
            <div className="space-y-3">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-11 w-56 rounded-lg" />
            <div className="grid grid-cols-2 gap-4">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <div key={item} className={item === 2 ? "col-span-2 space-y-2" : "space-y-2"}>
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-12 rounded-none border border-zinc-200 bg-white" />
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-5 self-start border border-zinc-200 bg-white p-5 sm:p-6">
            <Skeleton className="h-5 w-36" />
            {[0, 1].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <Skeleton className="size-14 shrink-0" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))}
            <div className="space-y-3 border-t border-zinc-200 pt-5">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
