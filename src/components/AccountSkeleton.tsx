import { Skeleton } from "@/components/ui/skeleton";
import styles from "@/app/profile/account.module.css";

export default function AccountSkeleton({ layout = "list" }: { layout?: "list" | "form" | "grid" }) {
  return (
    <div role="status" className="min-h-60">
      <span className="sr-only">Loading account page</span>
      <div aria-hidden="true" className="space-y-5">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-4 w-56 max-w-full" />
        {layout === "form" ? (
          <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((field) => (
              <div key={field} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-11 w-full" />
              </div>
            ))}
            <Skeleton className="mt-2 h-10 w-24 rounded-full" />
          </div>
        ) : (
          <div className={layout === "grid" ? "grid grid-cols-2 gap-4 md:grid-cols-3" : "space-y-3"}>
            {[0, 1, 2].map((row) => (
              <div key={row} className="space-y-3 rounded-lg border border-zinc-200 p-4">
                {layout === "grid" && <Skeleton className="aspect-square w-full" />}
                <Skeleton className="h-4 w-3/5" />
                <Skeleton className="h-4 w-2/5" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AccountOverviewSkeleton() {
  return (
    <div role="status" className="min-h-60">
      <span className="sr-only">Loading account overview</span>
      <div aria-hidden="true">
        <div className={`${styles.welcome} space-y-3`}>
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-9 w-32 rounded-full" />
        </div>
        <div className={styles.shortcuts}>
          {[0, 1, 2].map((group) => (
            <div key={group} className={`${styles.group} space-y-3`}>
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
