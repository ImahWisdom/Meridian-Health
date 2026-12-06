export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <div className="container-x animate-pulse py-16">
        <div className="h-10 w-2/3 max-w-xl rounded-lg bg-sage-100" />
        <div className="mt-5 h-5 w-full max-w-lg rounded bg-sage-100" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-40 rounded-xl bg-sage-100" />)}</div>
      </div>
    </div>
  );
}
