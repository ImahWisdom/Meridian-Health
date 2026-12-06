"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="container-x py-28 text-center">
      <h1 className="font-display text-3xl font-semibold">Something went wrong</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">Please try again. If it keeps happening, come back in a few minutes.</p>
      <button onClick={reset} className="btn btn-primary mt-8">Try again</button>
    </div>
  );
}
