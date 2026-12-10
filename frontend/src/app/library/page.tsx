"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import { loadIngredients } from "../../lib/data";
import type { Feedstock } from "../../lib/types";
import {
  cnRatio,
  fmtCn,
  isGreen,
  sortFeedstocks,
} from "../../components/library/helpers";
import {
  PageBanner,
  StateError,
  StateLoading,
} from "../../components/ShellHelpers";

type Group = "all" | "green" | "brown";
type Sort = "name" | "cn" | "moist";

function cnLabel(cn: number): string {
  if (!Number.isFinite(cn)) return "no nitrogen";
  if (cn < 25) return "rich in nitrogen";
  if (cn > 35) return "rich in carbon";
  return "balanced";
}

function dphLabel(dph: number): string {
  if (dph > 0.05) return "raises pH";
  if (dph < -0.05) return "lowers pH";
  return "no change";
}

function ScrapsContent() {
  const params = useSearchParams();
  const { data, loading, error, reload } = useAsync(loadIngredients);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<Group>("all");
  const [sort, setSort] = useState<Sort>("name");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items = data ?? [];

  useEffect(() => {
    const add = params.get("add");
    if (add && items.some((f) => f.id === add)) setSelectedId(add);
  }, [params, items]);

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (f) =>
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q) ||
        f.source.toLowerCase().includes(q)
    );
  }, [items, query]);

  const counts = useMemo(
    () => ({
      all: searched.length,
      green: searched.filter(isGreen).length,
      brown: searched.filter((f) => !isGreen(f)).length,
    }),
    [searched]
  );

  const shown = useMemo(() => {
    const g =
      group === "all"
        ? searched
        : searched.filter((f) =>
            group === "green" ? isGreen(f) : !isGreen(f)
          );
    const key =
      sort === "name" ? "name" : sort === "cn" ? "cn-asc" : "moist-desc";
    return sortFeedstocks(g, key);
  }, [searched, group, sort]);

  const selected: Feedstock | null =
    items.find((f) => f.id === selectedId) ?? shown[0] ?? items[0] ?? null;

  const ready = !loading && !error;

  return (
    <div data-page="scraps">
      <PageBanner
        title="Scraps"
        accent="guide."
        lead="What can go in your pile, what each scrap does, and its lab values."
      />

      <main className="max-w-[1200px] mx-auto py-section cm-px flex flex-col gap-gutter-xl">
        {/* Never put in strip */}
        <section className="rounded-xl bg-warning-container border border-warning/30 px-gutter-lg py-gutter-md">
          <p className="text-body-md text-on-warning-container font-medium">
            Never put in: meat, fish, dairy, oil, plastic, glossy paper, pet
            waste.
          </p>
        </section>

        {/* Toolbar */}
        <section
          role="search"
          className="flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <input
              id="lib-search"
              type="search"
              placeholder="Search scraps (banana, chai, leaves…)"
              aria-label="Search scraps"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full sm:w-72 rounded-full bg-surface-container-low border border-outline-variant px-4 py-2 text-body-md text-ink placeholder:text-on-surface-variant focus:border-deep-green focus:outline-none"
            />

            <div
              className="flex items-center gap-2"
              role="group"
              aria-label="Type"
            >
              {(
                [
                  ["all", "All", "lib-n-all", counts.all],
                  ["green", "Greens", "lib-n-green", counts.green],
                  ["brown", "Browns", "lib-n-brown", counts.brown],
                ] as const
              ).map(([g, label, countId, cnt]) => {
                const active = group === g;
                return (
                  <button
                    key={g}
                    type="button"
                    data-group={g}
                    aria-pressed={active}
                    onClick={() => setGroup(g)}
                    className={`rounded-full border border-outline-variant px-4 py-1.5 font-label text-label-md cursor-pointer transition-colors ${
                      active
                        ? "bg-deep-green text-on-deep-green border-deep-green"
                        : "bg-surface-container text-ink hover:bg-surface-container-high"
                    }`}
                  >
                    {label}{" "}
                    <span id={countId} className="font-mono text-label-sm ml-1">
                      {cnt}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-gutter-md">
            <select
              id="lib-sort"
              aria-label="Sort scraps"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="rounded-full bg-surface-container-low border border-outline-variant px-4 py-1.5 text-body-sm text-ink focus:border-deep-green focus:outline-none"
            >
              <option value="name">A–Z</option>
              <option value="cn">Most nitrogen first</option>
              <option value="moist">Wettest first</option>
            </select>
            <span
              id="lib-count"
              role="status"
              aria-live="polite"
              className="font-mono text-body-sm text-on-surface-variant"
            >
              {shown.length} of {items.length} scraps
            </span>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 8 cols: Scraps Table */}
          <section
            id="lib-section"
            aria-label="Scraps"
            className="lg:col-span-8 rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg shadow-sm"
          >
            {loading && (
              <StateLoading id="lib-loading" text="Loading scraps…" inline />
            )}

            {error && (
              <StateError
                id="lib-error"
                msgId="lib-error-msg"
                message={error}
                onRetry={reload}
                compact
              />
            )}

            {ready && (
              <div id="lib-ready">
                {shown.length === 0 ? (
                  <p
                    id="lib-empty"
                    className="py-6 text-center text-body-md text-on-surface-variant"
                  >
                    Nothing by that name. Try &ldquo;peel&rdquo; or
                    &ldquo;leaves&rdquo;.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant text-label-sm text-on-surface-variant whitespace-nowrap">
                          <th className="py-2 pr-2.5">Scrap</th>
                          <th className="py-2 pr-2.5">Type</th>
                          <th className="py-2 pr-2.5">C:N</th>
                          <th className="py-2 pr-2.5">Wetness</th>
                          <th className="py-2 pr-2.5">N %</th>
                          <th className="py-2 pr-2.5">P %</th>
                          <th className="py-2 pr-2.5">K %</th>
                          <th className="py-2">pH shift</th>
                        </tr>
                      </thead>
                      <tbody
                        id="lib-list"
                        className="divide-y divide-outline-variant/40 text-body-sm tabular-nums"
                      >
                        {shown.map((f) => {
                          const cn = cnRatio(f);
                          const green = isGreen(f);
                          const sel = selected?.id === f.id;
                          return (
                            <tr
                              key={f.id}
                              data-row=""
                              aria-selected={sel}
                              tabIndex={0}
                              onClick={() => setSelectedId(f.id)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setSelectedId(f.id);
                                }
                              }}
                              className="hover:bg-surface-container transition-colors cursor-pointer"
                            >
                              <td className="py-3 pr-2.5">
                                <div className="flex flex-col">
                                  <span
                                    data-col="name"
                                    className="font-semibold text-ink"
                                  >
                                    {f.name}
                                  </span>
                                  <span
                                    data-col="source"
                                    className="text-label-sm text-on-surface-variant"
                                  >
                                    {f.source}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 pr-2.5">
                                <span
                                  data-col="group"
                                  className={`rounded-full px-2.5 py-0.5 text-label-sm font-medium ${
                                    green
                                      ? "bg-good-container text-on-good-container"
                                      : "bg-caution-container text-on-caution-container"
                                  }`}
                                >
                                  {green ? "Green" : "Brown"}
                                </span>
                              </td>
                              <td className="py-3 pr-2.5">
                                <div className="flex flex-col">
                                  <span
                                    data-col="cn"
                                    className="font-mono text-ink whitespace-nowrap"
                                  >
                                    {Number.isFinite(cn)
                                      ? `${fmtCn(cn)} : 1`
                                      : "–"}
                                  </span>
                                  <span
                                    data-col="cn-label"
                                    className="text-label-sm text-on-surface-variant whitespace-nowrap"
                                  >
                                    {cnLabel(cn)}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 pr-2.5">
                                <div className="flex items-center gap-1.5 min-w-[78px]">
                                  <div className="w-10 h-1.5 rounded-full bg-surface-container-high overflow-hidden shrink-0">
                                    <div
                                      data-col="moist-bar"
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          Math.max(0, f.moist_pct)
                                        )}%`,
                                      }}
                                      className="h-full rounded-full bg-water"
                                    />
                                  </div>
                                  <span
                                    data-col="moist"
                                    className="font-mono text-ink whitespace-nowrap text-label-sm"
                                  >
                                    {f.moist_pct.toFixed(0)} %
                                  </span>
                                </div>
                              </td>
                              <td
                                data-col="n"
                                className="py-3 pr-2.5 font-mono text-ink text-label-sm"
                              >
                                {f.N_pct.toFixed(2)}
                              </td>
                              <td
                                data-col="p"
                                className="py-3 pr-2.5 font-mono text-ink text-label-sm"
                              >
                                {f.P_pct.toFixed(2)}
                              </td>
                              <td
                                data-col="k"
                                className="py-3 pr-2.5 font-mono text-ink text-label-sm"
                              >
                                {f.K_pct.toFixed(2)}
                              </td>
                              <td
                                data-col="ph-shift"
                                className="py-3 font-mono text-ink text-label-sm whitespace-nowrap"
                              >
                                {f.dph === 0
                                  ? "0"
                                  : f.dph > 0
                                    ? `+${f.dph}`
                                    : `${f.dph}`}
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

          {/* RIGHT 4 cols, sticky: Scrap Detail */}
          <aside
            id="lib-detail"
            aria-label="Scrap detail"
            className="lg:col-span-4 lg:sticky lg:top-24 rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-md flex flex-col gap-gutter-md"
          >
            {selected ? (
              (() => {
                const cn = cnRatio(selected);
                const green = isGreen(selected);
                return (
                  <>
                    <div className="flex items-center gap-gutter-md">
                      <span
                        aria-hidden="true"
                        className="w-24 h-24 shrink-0 rounded-xl bg-surface-container border border-dashed border-outline-variant flex items-center justify-center p-2 text-center font-label text-label-sm text-on-surface-variant"
                      >
                        Photo: scrap
                      </span>
                      <div className="flex flex-col items-start gap-1">
                        <h2
                          id="ld-name"
                          className="font-headline text-headline-sm text-deep-green"
                        >
                          {selected.name}
                        </h2>
                        <span
                          id="ld-group"
                          className={`rounded-full px-2.5 py-0.5 text-label-sm font-medium ${
                            green
                              ? "bg-good-container text-on-good-container"
                              : "bg-caution-container text-on-caution-container"
                          }`}
                        >
                          {green ? "Green" : "Brown"}
                        </span>
                      </div>
                    </div>

                    <p id="ld-role" className="text-body-md text-ink">
                      {green
                        ? "Green: brings nitrogen and moisture. Heats the pile and feeds microbes."
                        : "Brown: brings carbon and air. Soaks up wetness and stops smells."}
                    </p>

                    <dl className="divide-y divide-outline-variant/40 text-body-sm tabular-nums">
                      <div className="py-1.5 flex items-center justify-between gap-4">
                        <dt className="text-on-surface-variant shrink-0">C:N</dt>
                        <dd id="ld-cn" className="font-mono text-ink text-right">
                          {Number.isFinite(cn) ? `${fmtCn(cn)} : 1` : "–"} (
                          {cnLabel(cn)})
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">Carbon</dt>
                        <dd id="ld-c" className="font-mono text-ink">
                          {selected.C.toFixed(1)} %
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">Nitrogen</dt>
                        <dd id="ld-n" className="font-mono text-ink">
                          {selected.N_pct.toFixed(2)} %
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">Phosphorus</dt>
                        <dd id="ld-p" className="font-mono text-ink">
                          {selected.P_pct.toFixed(2)} %
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">Potassium</dt>
                        <dd id="ld-k" className="font-mono text-ink">
                          {selected.K_pct.toFixed(2)} %
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">Wetness</dt>
                        <dd id="ld-moist" className="font-mono text-ink">
                          {selected.moist_pct.toFixed(0)} %
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">pH effect</dt>
                        <dd id="ld-dph" className="font-mono text-ink">
                          {dphLabel(selected.dph)}
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">Values</dt>
                        <dd id="ld-basis" className="font-mono text-ink">
                          {selected.basis || "dry basis"}
                        </dd>
                      </div>
                    </dl>

                    <p className="text-label-sm text-on-surface-variant">
                      Source:{" "}
                      <span id="ld-source">{selected.source}</span>
                    </p>

                    <Link
                      id="ld-add"
                      href={`/studio?add=${encodeURIComponent(selected.id)}`}
                      className="inline-flex items-center justify-center rounded-full bg-deep-green text-on-deep-green px-gutter-lg py-3 font-label text-label-lg hover:opacity-90 transition-opacity"
                    >
                      Put it in my mix →
                    </Link>
                  </>
                );
              })()
            ) : (
              <p className="text-body-md text-on-surface-variant">
                Pick a scrap from the table.
              </p>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function LibraryPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1200px] mx-auto py-section cm-px">
          Loading scraps…
        </div>
      }
    >
      <ScrapsContent />
    </Suspense>
  );
}
