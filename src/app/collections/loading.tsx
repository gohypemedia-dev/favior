export default function CollectionsLoading() {
  return (
    <div role="status" className="mx-auto w-full max-w-7xl px-5 pt-24">
      <span className="sr-only">Loading collection</span>
      <div aria-hidden="true" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="aspect-[4/5] rounded-2xl bg-zinc-100" />
        ))}
      </div>
    </div>
  );
}
