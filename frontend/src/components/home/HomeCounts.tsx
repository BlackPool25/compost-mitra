"use client";

export interface HomeCountsData {
  ingredients: number | null;
  plants: number | null;
  rows: number | null;
  batches: number | null;
}

/** Single centred line of live counts (no stat boxes). */
export function HomeCounts({
  data,
  loading,
  error,
  onRetry,
}: {
  data: HomeCountsData;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const ready =
    !loading &&
    !error &&
    data.ingredients != null &&
    data.plants != null &&
    data.rows != null &&
    data.batches != null;

  return (
    <section
      id="home-counts"
      aria-label="Built on real data"
      className="max-w-[1200px] mx-auto py-gutter-xl cm-px text-center border-b border-outline-variant/40"
    >
      {loading && (
        <div
          id="home-counts-loading"
          role="status"
          className="text-body-md text-on-surface-variant"
        >
          Loading data counts…
        </div>
      )}
      {!loading && (error || !ready) && (
        <div
          id="home-counts-error"
          role="alert"
          className="rounded-xl bg-warning-container border border-warning/30 p-4 inline-flex flex-wrap items-center gap-4 text-on-warning-container"
        >
          <span id="home-counts-error-msg" className="text-body-md">
            {error ?? "Couldn't reach the server."}
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-full bg-warning text-on-warning px-4 py-1.5 font-label text-label-md cursor-pointer hover:opacity-90 transition-opacity"
          >
            Try again
          </button>
        </div>
      )}
      {!loading && !error && ready && (
        <p id="home-counts-ready" className="text-body-lg text-ink text-balance tabular-nums">
          Built on{" "}
          <span
            id="home-n-ingredients"
            className="font-headline text-headline-sm text-deep-green font-normal"
          >
            {data.ingredients}
          </span>{" "}
          scraps with lab values,{" "}
          <span
            id="home-n-plants"
            className="font-headline text-headline-sm text-deep-green font-normal"
          >
            {data.plants}
          </span>{" "}
          balcony plants, and{" "}
          <span
            id="home-n-rows"
            className="font-headline text-headline-sm text-deep-green font-normal"
          >
            {data.rows}
          </span>{" "}
          real compost samples from{" "}
          <span
            id="home-n-batches"
            className="font-headline text-headline-sm text-deep-green font-normal"
          >
            {data.batches}
          </span>{" "}
          batches.
        </p>
      )}
    </section>
  );
}
