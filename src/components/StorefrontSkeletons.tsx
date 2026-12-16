import type { ReactNode } from "react";
import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import { Skeleton } from "@/components/ui/skeleton";
import recovery from "./PasswordRecoveryForm.module.css";
import policy from "./StorePolicyPage.module.css";

function StorefrontShell({ children, announcement = false }: { children: ReactNode; announcement?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {announcement && <AnnouncementBar />}
      <Navbar />
      {children}
    </div>
  );
}

export function LoginFormSkeleton() {
  return (
    <div role="status" className="grid w-full lg:min-h-[calc(100svh-7.5rem)] lg:grid-cols-2">
      <span className="sr-only">Loading sign-in form</span>
      <div aria-hidden="true" className="order-1 grid content-center justify-items-center gap-4 px-5 pb-10 lg:order-0">
        <Skeleton className="h-[clamp(15rem,56vh,39rem)] w-full max-w-[42rem] rounded-none" />
        <Skeleton className="h-11 w-32 rounded-full" />
      </div>
      <div aria-hidden="true" className="mx-auto flex w-full max-w-[508px] flex-col justify-center gap-6 px-6 py-8 lg:py-12">
        <div className="flex min-h-11 items-center justify-between gap-4">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-4 w-4/5" />
        {[0, 1].map((field) => (
          <div key={field} className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-11 w-full rounded-none" />
          </div>
        ))}
        <Skeleton className="h-4 w-48" />
        <Skeleton className="mt-4 h-24 w-full rounded-none" />
      </div>
    </div>
  );
}

export function LoginSkeleton() {
  return <StorefrontShell><main className="flex-1 pt-14"><LoginFormSkeleton /></main></StorefrontShell>;
}

export function PasswordSkeleton() {
  return (
    <StorefrontShell>
      <main role="status" className={recovery.main}>
        <span className="sr-only">Loading password form</span>
        <div aria-hidden="true" className={recovery.panel}>
          <div className={`${recovery.content} space-y-5`}>
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="mt-5 h-12 w-full rounded-none" />
            <Skeleton className="h-12 w-full rounded-none" />
          </div>
        </div>
      </main>
    </StorefrontShell>
  );
}

export function PolicySkeleton() {
  return (
    <StorefrontShell>
      <main role="status" className={policy.main}>
        <span className="sr-only">Loading store policy</span>
        <div aria-hidden="true">
          <div className={policy.heading}>
            <Skeleton className="mx-auto h-10 w-4/5 max-w-96 bg-zinc-200/70 sm:h-14" />
            <Skeleton className="mx-auto mt-4 h-5 w-full max-w-[37rem] bg-zinc-200/70" />
          </div>
          <div className={`${policy.content} space-y-8`}>
            {[0, 1, 2].map((section) => (
              <div key={section} className="space-y-3">
                <Skeleton className="h-6 w-2/5" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </StorefrontShell>
  );
}

export function InformationSkeleton({ layout = "columns" }: { layout?: "columns" | "hero" | "faq" }) {
  return (
    <StorefrontShell announcement={layout === "faq"}>
      <main role="status" className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-16 sm:pt-24">
        <span className="sr-only">Loading page</span>
        <div aria-hidden="true" className={layout === "columns" ? "grid gap-12 md:grid-cols-2" : "space-y-10"}>
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4 max-w-96 sm:h-14" />
            <Skeleton className="h-4 w-full max-w-lg" />
            <Skeleton className="h-4 w-3/4 max-w-sm" />
          </div>
          {layout === "hero" ? <Skeleton className="aspect-video w-full rounded-none" /> : (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((row) => <Skeleton key={row} className="h-14 w-full" />)}
            </div>
          )}
        </div>
      </main>
    </StorefrontShell>
  );
}

export function CartSkeleton() {
  return (
    <StorefrontShell announcement>
      <main role="status" className="flex flex-1 justify-center px-6 pb-16 pt-24 sm:pt-32">
        <span className="sr-only">Loading cart</span>
        <div aria-hidden="true" className="flex w-full max-w-md flex-col items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-4 w-4/5" />
          <div className="mt-4 grid w-full gap-4 sm:grid-cols-2">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        </div>
      </main>
    </StorefrontShell>
  );
}
