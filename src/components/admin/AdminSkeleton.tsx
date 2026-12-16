import { Skeleton } from "@/components/ui/skeleton";

export function AdminEditorSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]" aria-hidden="true">
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-10" />
        <Skeleton className="h-28" />
      </div>
      <div className="space-y-4 self-start rounded-xl border border-zinc-200 bg-white p-4">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-10" />
      </div>
    </div>
  );
}

export default function AdminSkeleton({ layout = "table" }: { layout?: "table" | "overview" | "editor" }) {
  return (
    <div role="status" className="min-h-screen bg-[#f5f5f5]">
      <span className="sr-only">Loading dashboard</span>
      <div aria-hidden="true">
        <div className="flex h-14 items-center justify-between bg-zinc-950 px-5">
          <Skeleton className="h-5 w-24 bg-zinc-700" />
          <Skeleton className="size-8 rounded-full bg-zinc-700" />
        </div>
        <div className="flex">
          <div className="hidden min-h-[calc(100vh-3.5rem)] w-60 shrink-0 space-y-5 border-r border-zinc-200 bg-[#ebebeb] px-5 pt-6 md:block">
            {["w-24", "w-32", "w-28", "w-24", "w-36", "w-28", "w-32"].map((width, index) => (
              <Skeleton key={index} className={`h-4 ${width} bg-zinc-300/70`} />
            ))}
          </div>
          <div className="mx-auto w-full min-w-0 max-w-6xl space-y-5 p-4 sm:p-6">
            <div className="flex justify-between gap-4">
              <Skeleton className="h-7 w-36" />
              <Skeleton className="h-8 w-24" />
            </div>
            {layout === "overview" && (
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[0, 1, 2, 3].map((card) => <Skeleton key={card} className="h-24 rounded-xl border border-zinc-200 bg-white" />)}
              </div>
            )}
            {layout === "editor" ? <AdminEditorSkeleton /> : (
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
                <div className="border-b border-zinc-200 p-4"><Skeleton className="h-8 w-48 max-w-full" /></div>
                {[0, 1, 2, 3, 4].map((row) => (
                  <div key={row} className="grid grid-cols-[2fr_1fr_1fr] gap-4 border-b border-zinc-100 p-4 last:border-0">
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-3/5" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
