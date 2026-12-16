import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import styles from "@/components/product/ProductPage.module.css";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingIndicator } from "@/components/ui/loading-indicator";

export default function ProductLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar />
      <Navbar />
      <main role="status" className="flex-1 pt-20 sm:pt-24">
        <LoadingIndicator label="Loading product…" />
        <div className={styles.section} aria-hidden="true">
          <div className={styles.grid}>
            <div className={styles.gallery}>
              <div className="flex w-full flex-col items-start gap-4 lg:flex-row">
                <div className="hidden w-[76px] shrink-0 flex-col gap-2.5 lg:flex">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="aspect-square rounded-xl" />
                </div>
                <Skeleton className="aspect-[4/5] max-h-[60vh] w-full rounded-2xl border border-zinc-200/80 lg:max-h-[calc(100vh-120px)] lg:flex-1" />
                <div className="flex w-full justify-center gap-2.5 lg:hidden">
                  <Skeleton className="size-14 rounded-xl" />
                  <Skeleton className="size-14 rounded-xl" />
                </div>
              </div>
            </div>
            <div className="space-y-5">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-8 w-4/5" />
              <Skeleton className="h-9 w-32" />
              <div className="space-y-2 border-t border-zinc-200 pt-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-2/3" />
              </div>
              <div className={styles.purchasePolicies}>
                <div className={styles.trustGrid}>
                  {[0, 1, 2].map((item) => <Skeleton key={item} className="h-12 rounded-lg" />)}
                </div>
              </div>
              <div className="flex gap-2.5">
                <Skeleton className="size-20 rounded-xl" />
                <Skeleton className="size-20 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
