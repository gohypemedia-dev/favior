export default function ProductLoading() {
  return (
    <div role="status" className="mx-auto grid w-full max-w-7xl gap-6 px-5 pt-24 lg:grid-cols-2">
      <span className="sr-only">Loading product</span>
      <div aria-hidden="true" className="aspect-square max-h-[60vh] rounded-2xl bg-zinc-100" />
      <div aria-hidden="true" className="grid content-start gap-5">
        <div className="h-8 w-3/4 rounded bg-zinc-100" />
        <div className="h-5 w-1/3 rounded bg-zinc-100" />
        <div className="h-12 rounded bg-zinc-100" />
      </div>
    </div>
  );
}
