export default function ProfileLoading() {
  return (
    <div role="status" className="min-h-60">
      <span className="sr-only">Loading account section</span>
      <div aria-hidden="true" className="space-y-6 motion-safe:animate-pulse">
        <div className="h-6 w-36 rounded bg-zinc-100" />
        <div className="h-4 w-48 rounded bg-zinc-100" />
        <div className="space-y-3 border border-zinc-200 p-5">
          <div className="h-4 w-2/5 rounded bg-zinc-100" />
          <div className="h-4 w-3/5 rounded bg-zinc-100" />
          <div className="h-4 w-1/3 rounded bg-zinc-100" />
        </div>
      </div>
    </div>
  );
}
