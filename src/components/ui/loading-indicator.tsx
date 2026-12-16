export function LoadingIndicator({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 text-sm font-medium text-zinc-700">
      <span
        aria-hidden="true"
        className="size-4 rounded-full border-2 border-zinc-300 border-t-zinc-800 motion-safe:animate-spin"
      />
      {label}
    </div>
  );
}
