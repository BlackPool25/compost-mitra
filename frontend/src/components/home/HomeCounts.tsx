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
      className="max-w-[1200px] mx-auto py-gutter-xl cm-px text-center border-b border-outline-variant/40 flex flex-col gap-gutter-sm"
    >
      <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-green">
        Built on real{" "}
        <span className="font-serif italic text-terracotta">data</span>
      </h2>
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
        <p id="home-counts-ready" className="text-body-lg text-ink text-balance">
          Built on{" "}
          <span
            id="home-n-ingredients"
            className="font-headline text-headline-sm text-deep-green font-normal"
          >
            {data.ingredients}
          </span>{" "}
          kitchen and garden scraps with lab values,{" "}
          <span
            id="home-n-plants"
            className="font-headline text-headline-sm text-deep-green font-normal"
          >
            {data.plants}
          </span>{" "}
          balcony plants with nutrient targets, and{" "}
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
