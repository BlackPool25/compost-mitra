"use client";

import { useCallback, useId, useMemo, useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import { loadIngredients } from "../../lib/data";
import type { Feedstock } from "../../lib/types";
import { Reveal } from "../Reveal";
import { Disclaimer, EmptyState, ErrorState, PageHeader } from "../ui";
import { DetailModal } from "./DetailModal";
import { FeedstockCard } from "./FeedstockCard";
import { CN_HI, CN_LO, SORT_OPTIONS, cnPosition, cnRatio, fmtCn, isGreen, sortFeedstocks, type SortKey } from "./helpers";
import styles from "./library.module.css";

type GroupFilter = "All" | "Green" | "Brown";
type View = "grid" | "table";

export default function LibraryView() {
  const { data, error, loading, reload } = useAsync(() => loadIngredients(), []);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<GroupFilter>("All");
  const [sort, setSort] = useState<SortKey>("name");
  const [view, setView] = useState<View>("grid");
  const [open, setOpen] = useState<{ item: Feedstock; opener: HTMLElement | null } | null>(null);
  const searchId = useId();
  const sortId = useId();

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter((f) => !q || f.name.toLowerCase().includes(q) || f.id.toLowerCase().includes(q) || f.source.toLowerCase().includes(q));
  }, [data, query]);

  const counts = useMemo(
    () => ({
      All: searched.length,
      Green: searched.filter(isGreen).length,
      Brown: searched.filter((f) => !isGreen(f)).length,
    }),
    [searched]
  );

  const shown = useMemo(() => {
    const g = group === "All" ? searched : searched.filter((f) => (group === "Green" ? isGreen(f) : !isGreen(f)));
    return sortFeedstocks(g, sort);
  }, [searched, group, sort]);

  const onOpen = useCallback((item: Feedstock, el: HTMLElement | null) => setOpen({ item, opener: el }), []);
  const onClose = useCallback(() => setOpen(null), []);
  const reset = () => {
    setQuery("");
    setGroup("All");
  };

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Feedstock library"
        title="What goes into the pile"
        lead="Carbon, nitrogen, NPK and moisture for every feedstock in the data. Search, compare and send any of them to the Studio."
      />

      <div className="container section-sm">
        <Reveal>
          <details className={styles.explainer} open>
            <summary>Greens vs browns, in one minute</summary>
            <div className={styles.explainerGrid}>
              <div className={styles.expGreen}>
                <h3>Greens</h3>
                <p>Wet, nitrogen-rich scraps such as vegetable waste, grass and coffee grounds. They heat the pile and feed microbes.</p>
              </div>
              <div className={styles.expBrown}>
                <h3>Browns</h3>
                <p>Dry, carbon-rich matter such as leaves, straw and cardboard. They add energy, absorb water and keep air flowing.</p>
              </div>
              <div className={styles.expGoal}>
                <h3>The goal</h3>
                <p>
                  Blend them to a C:N ratio of <b>{CN_LO} to {CN_HI}</b> (Cornell guidance). C:N here is carbon % divided by nitrogen %.
                </p>
              </div>
            </div>
          </details>
        </Reveal>

        {loading && (
          <div className={styles.grid} role="status" aria-live="polite" aria-label="Loading feedstocks">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 270, borderRadius: 14 }} aria-hidden="true" />
            ))}
          </div>
        )}

        {!loading && error && (
          <div style={{ marginTop: 28 }}>
            <ErrorState message={error} onRetry={reload} />
          </div>
        )}

        {!loading && !error && data && (
          <>
            <div className={styles.toolbar} role="search">
              <div className={styles.searchBox}>
                <label htmlFor={searchId} className="field-label">Search feedstocks</label>
                <input
                  id={searchId}
                  type="search"
                  value={query}
                  placeholder="Try “peel”, “straw” or “Cornell”"
                  onChange={(e) => setQuery(e.target.value)}
                  autoComplete="off"
                />
              </div>
              <div className={styles.sortBox}>
                <label htmlFor={sortId} className="field-label">Sort by</label>
                <select id={sortId} value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div className={styles.viewToggle} role="group" aria-label="Layout">
                <button type="button" className="chip" aria-pressed={view === "grid"} onClick={() => setView("grid")}>Cards</button>
                <button type="button" className="chip" aria-pressed={view === "table"} onClick={() => setView("table")}>Table</button>
              </div>
            </div>

            <div className={styles.filterRow}>
              <div className={styles.chips} role="group" aria-label="Filter by group">
                {(["All", "Green", "Brown"] as const).map((g) => (
                  <button key={g} type="button" className="chip" aria-pressed={group === g} onClick={() => setGroup(g)}>
                    {g}
                    <span className={styles.count}>{counts[g]}</span>
                  </button>
                ))}
              </div>
              <p className="small muted" style={{ margin: 0 }} role="status" aria-live="polite">
                Showing <b className="num">{shown.length}</b> of <b className="num">{data.length}</b> feedstocks
              </p>
            </div>

            {shown.length === 0 ? (
              <div style={{ marginTop: 24 }}>
                <EmptyState title="No feedstock matches" hint="Check the spelling or clear the filters to see everything." />
                <div className="center" style={{ marginTop: 14 }}>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={reset}>Clear search and filters</button>
                </div>
              </div>
            ) : view === "grid" ? (
              <ul className={styles.grid}>
                {shown.map((f, i) => (
                  <FeedstockCard key={f.id} item={f} index={i} onOpen={onOpen} />
                ))}
              </ul>
            ) : (
              <div className={`table-wrap ${styles.tableWrap}`}>
                <table className="table">
                  <caption className="sr-only" style={{ position: "absolute", left: -9999 }}>Feedstock composition</caption>
                  <thead>
                    <tr>
                      <th scope="col">Feedstock</th>
                      <th scope="col">Group</th>
                      <th scope="col">C:N</th>
                      <th scope="col">C %</th>
                      <th scope="col">N %</th>
                      <th scope="col">P %</th>
                      <th scope="col">K %</th>
                      <th scope="col">Moisture %</th>
                      <th scope="col">Basis</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((f) => {
                      const cn = cnRatio(f);
                      return (
                        <tr key={f.id}>
                          <th scope="row" className={styles.rowHead}>
                            <button type="button" className={styles.linkBtn} onClick={(e) => onOpen(f, e.currentTarget)} aria-haspopup="dialog">
                              {f.name}
                            </button>
                          </th>
                          <td><span className={`badge ${isGreen(f) ? "badge-green" : "badge-brown"}`}>{f.group}</span></td>
                          <td className={`num ${styles[`cn_${cnPosition(cn)}`]}`}>{fmtCn(cn)}</td>
                          <td className="num">{f.C.toFixed(1)}</td>
                          <td className="num">{f.N_pct.toFixed(2)}</td>
                          <td className="num">{f.P_pct.toFixed(2)}</td>
                          <td className="num">{f.K_pct.toFixed(2)}</td>
                          <td className="num">{f.moist_pct.toFixed(0)}</td>
                          <td>{f.basis}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div style={{ marginTop: 32 }}>
              <Disclaimer>
                Values are published or reference figures, not a lab test of your own scraps. Compost supplements nutrients and
                builds soil. It does not replace fertilizer.
              </Disclaimer>
            </div>
          </>
        )}
      </div>

      {open && <DetailModal item={open.item} opener={open.opener} onClose={onClose} />}
    </div>
  );
}
