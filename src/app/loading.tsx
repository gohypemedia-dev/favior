export default function Loading() {
  return (
    <div role="status" className="grid min-h-64 flex-1 place-items-center">
      <span className="sr-only">Loading page</span>
      <span
        aria-hidden="true"
        className="size-8 rounded-full border-2 border-zinc-200 border-t-red-600 motion-safe:animate-spin"
      />
    </div>
  );
}
