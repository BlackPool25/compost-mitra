"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import { loadPlants } from "../../lib/data";
import type { Plant } from "../../lib/types";
import {
  PageBanner,
  StateError,
  StateLoading,
} from "../../components/ShellHelpers";

const FAMILIES = [
  { id: "all", label: "All" },
  { id: "Solanaceae", label: "Tomato family" },
  { id: "Lamiaceae", label: "Herbs (tulsi, mint)" },
  { id: "Apiaceae", label: "Coriander, carrot" },
  { id: "Rosaceae", label: "Rose" },
  { id: "Malvaceae", label: "Hibiscus" },
  { id: "Asteraceae", label: "Marigold" },
  { id: "Fabaceae", label: "Beans" },
] as const;

const isSensitive = (p: Plant): boolean => p.P_cap <= 0.7;

function range(lo: number, hi: number): string {
  return `${lo.toFixed(2)}–${hi.toFixed(2)}`;
}

export default function PlantsPage() {
  const { data, loading, error, reload } = useAsync(loadPlants);
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const plants = data ?? [];

  const maxHi = useMemo(() => {
    let n = 0,
      p = 0,
      k = 0;
    for (const pl of plants) {
      n = Math.max(n, pl.N_hi);
      p = Math.max(p, pl.P_hi);
      k = Math.max(k, pl.K_hi);
    }
    return { n: n || 1, p: p || 1, k: k || 1 };
  }, [plants]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plants.filter(
      (pl) =>
        (family === "all" || pl.family === family) &&
        (!q ||
          pl.name.toLowerCase().includes(q) ||
          pl.family.toLowerCase().includes(q) ||
          pl.id.toLowerCase().includes(q))
    );
  }, [plants, query, family]);

  const selected: Plant | null =
    plants.find((pl) => pl.id === selectedId) ?? shown[0] ?? plants[0] ?? null;

  const ready = !loading && !error;

  return (
    <div data-page="plants">
      <PageBanner
        title="Everyday"
        accent="plants."
        lead="What 15 balcony plants like, and how to use compost with them."
      />

      <main className="max-w-[1200px] mx-auto py-section cm-px flex flex-col gap-gutter-xl">
        {/* TOOLBAR */}
        <section className="flex flex-col gap-gutter-md" role="search">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <input
              id="plants-search"
              type="search"
              placeholder="Find a plant (tomato, tulsi…)"
              aria-label="Find a plant"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full sm:w-80 rounded-full bg-surface-container-low border border-outline-variant px-4 py-2 text-body-md text-ink placeholder:text-on-surface-variant focus:border-deep-green focus:outline-none"
            />
            <span
              id="plants-count"
              role="status"
              aria-live="polite"
              className="font-mono text-body-sm text-on-surface-variant"
            >
              {shown.length} of {plants.length} plants
            </span>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Family"
          >
            {FAMILIES.map((f) => {
              const active = family === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  data-family={f.id}
                  aria-pressed={active}
                  onClick={() => setFamily(f.id)}
                  className={`rounded-full border border-outline-variant px-4 py-1.5 font-label text-label-md cursor-pointer transition-colors ${
                    active
                      ? "bg-deep-green text-on-deep-green border-deep-green"
                      : "bg-surface-container text-ink hover:bg-surface-container-high"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 8 cols: Plants Table */}
          <section
            id="plants-section"
            aria-label="Plants"
            className="lg:col-span-8 rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg shadow-sm"
          >
            {loading && (
              <StateLoading
                id="plants-loading"
                text="Loading plants…"
                inline
              />
            )}

            {error && (
              <StateError
                id="plants-error"
                msgId="plants-error-msg"
                message={error}
                onRetry={reload}
                compact
              />
            )}

            {ready && (
              <div id="plants-ready">
                {shown.length === 0 ? (
                  <p
                    id="plants-empty"
                    className="py-6 text-center text-body-md text-on-surface-variant"
                  >
                    No plant by that name yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant text-label-md text-on-surface-variant">
                          <th className="py-2 pr-4">Plant</th>
                          <th className="py-2 pr-4">N %</th>
                          <th className="py-2 pr-4">P %</th>
                          <th className="py-2 pr-4">K %</th>
                          <th className="py-2 pr-4">pH</th>
                          <th className="py-2">P cap %</th>
                        </tr>
                      </thead>
                      <tbody
                        id="plants-list"
                        className="divide-y divide-outline-variant/40 text-body-sm"
                      >
                        {shown.map((pl) => {
                          const sel = selected?.id === pl.id;
                          return (
                            <tr
                              key={pl.id}
                              data-row=""
                              aria-selected={sel}
                              tabIndex={0}
                              onClick={() => setSelectedId(pl.id)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setSelectedId(pl.id);
                                }
                              }}
                              className="hover:bg-surface-container transition-colors cursor-pointer"
                            >
                              <td className="py-3 pr-4">
                                <div className="flex flex-col gap-0.5">
                                  <span
                                    data-col="name"
                                    className="font-semibold text-ink"
                                  >
                                    {pl.name}
                                  </span>
                                  <span
                                    data-col="family"
                                    className="text-label-sm text-on-surface-variant"
                                  >
                                    {pl.family}
                                  </span>
                                  {isSensitive(pl) && (
                                    <span
                                      data-col="sensitive"
                                      className="self-start mt-1 rounded-full bg-caution-container text-on-caution-container px-2 py-0.5 text-label-sm"
                                    >
                                      go easy on phosphorus
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 pr-4">
                                <div className="flex flex-col gap-1 min-w-[72px]">
                                  <span
                                    data-col="n"
                                    className="font-mono text-ink"
                                  >
                                    {range(pl.N_lo, pl.N_hi)}
                                  </span>
                                  <div className="h-1 w-full rounded-full bg-surface-container-high overflow-hidden">
                                    <div
                                      data-col="n-bar"
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          (pl.N_hi / maxHi.n) * 100
                                        )}%`,
                                      }}
                                      className="h-full rounded-full bg-good"
                                    />
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 pr-4">
                                <div className="flex flex-col gap-1 min-w-[72px]">
                                  <span
                                    data-col="p"
                                    className="font-mono text-ink"
                                  >
                                    {range(pl.P_lo, pl.P_hi)}
                                  </span>
                                  <div className="h-1 w-full rounded-full bg-surface-container-high overflow-hidden">
                                    <div
                                      data-col="p-bar"
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          (pl.P_hi / maxHi.p) * 100
                                        )}%`,
                                      }}
                                      className="h-full rounded-full bg-caution"
                                    />
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 pr-4">
                                <div className="flex flex-col gap-1 min-w-[72px]">
                                  <span
                                    data-col="k"
                                    className="font-mono text-ink"
                                  >
                                    {range(pl.K_lo, pl.K_hi)}
                                  </span>
                                  <div className="h-1 w-full rounded-full bg-surface-container-high overflow-hidden">
                                    <div
                                      data-col="k-bar"
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          (pl.K_hi / maxHi.k) * 100
                                        )}%`,
                                      }}
                                      className="h-full rounded-full bg-terracotta"
                                    />
                                  </div>
                                </div>
                              </td>
                              <td
                                data-col="ph"
                                className="py-3 pr-4 font-mono text-ink whitespace-nowrap"
                              >
                                {pl.pH_lo.toFixed(1)}–{pl.pH_hi.toFixed(1)}
                              </td>
                              <td
                                data-col="pcap"
                                className="py-3 font-mono text-ink"
                              >
                                {pl.P_cap.toFixed(2)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* RIGHT 4 cols, sticky: Plant Detail */}
          <aside
            id="plant-detail"
            aria-label="Plant detail"
            className="lg:col-span-4 lg:sticky lg:top-24 rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-md flex flex-col gap-gutter-md"
          >
            {selected ? (
              <>
                <div className="flex items-center gap-gutter-md">
                  <span
                    aria-hidden="true"
                    className="w-24 h-24 shrink-0 rounded-full bg-surface-container border border-dashed border-outline-variant flex items-center justify-center p-2 text-center font-label text-label-sm text-on-surface-variant"
                  >
                    Photo: plant
                  </span>
                  <div>
                    <h2
                      id="pd-name"
                      className="font-headline text-headline-sm text-deep-green"
                    >
                      {selected.name}
                    </h2>
                    <p
                      id="pd-family"
                      className="text-body-sm text-on-surface-variant"
                    >
                      {selected.family}
                    </p>
                  </div>
                </div>

                {isSensitive(selected) && (
                  <p
                    id="pd-sensitive"
                    className="rounded-lg bg-caution-container border border-caution/30 px-3 py-2 text-label-sm text-on-caution-container"
                  >
                    Go easy on phosphorus: use smaller, less frequent doses.
                  </p>
                )}

                <p id="pd-note" className="text-body-md text-ink">
                  {selected.stage_note}
                </p>

                <dl className="divide-y divide-outline-variant/40 text-body-sm">
                  <div className="py-1.5 flex items-center justify-between">
                    <dt className="text-on-surface-variant">Nitrogen</dt>
                    <dd id="pd-n" className="font-mono text-ink">
                      {range(selected.N_lo, selected.N_hi)} %
                    </dd>
                  </div>
                  <div className="py-1.5 flex items-center justify-between">
                    <dt className="text-on-surface-variant">Phosphorus</dt>
                    <dd id="pd-p" className="font-mono text-ink">
                      {range(selected.P_lo, selected.P_hi)} %
                    </dd>
                  </div>
                  <div className="py-1.5 flex items-center justify-between">
                    <dt className="text-on-surface-variant">Potassium</dt>
                    <dd id="pd-k" className="font-mono text-ink">
                      {range(selected.K_lo, selected.K_hi)} %
                    </dd>
                  </div>
                  <div className="py-1.5 flex items-center justify-between">
                    <dt className="text-on-surface-variant">Soil pH</dt>
                    <dd id="pd-ph" className="font-mono text-ink">
                      {selected.pH_lo.toFixed(1)}–{selected.pH_hi.toFixed(1)}
                    </dd>
                  </div>
                  <div className="py-1.5 flex items-center justify-between">
                    <dt className="text-on-surface-variant">Phosphorus cap</dt>
                    <dd id="pd-pcap" className="font-mono text-ink">
                      {selected.P_cap.toFixed(2)} %
                    </dd>
                  </div>
                </dl>

                <p className="text-label-sm text-on-surface-variant">
                  Source: <span id="pd-source">{selected.source}</span>
                </p>

                <div className="rounded-lg bg-surface-container border border-outline-variant/60 p-3 text-body-sm text-ink">
                  How to use compost: mix 1–2 handfuls into the top 5 cm of soil
                  of a medium pot once a month (a guide). Water it in.
                </div>

                <Link
                  id="pd-mix-link"
                  href={`/recipes?plant=${encodeURIComponent(selected.id)}`}
                  className="inline-flex items-center justify-center rounded-full bg-deep-green text-on-deep-green px-gutter-lg py-3 font-label text-label-lg hover:opacity-90 transition-opacity"
                >
                  <span>
                    Find a mix for my {selected.name.toLowerCase()}
                  </span>
                </Link>
              </>
            ) : (
              <p className="text-body-md text-on-surface-variant">
                Pick a plant from the table.
              </p>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
