"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { postBalanceWaste, postBlend } from "../../lib/api";
import { fmt, gradeLabel, loadIngredients } from "../../lib/data";
import type { BalanceResult, BlendProps, Feedstock } from "../../lib/types";
import { useAsync } from "../../hooks/useAsync";
import { ID_ALIASES, apiMessage } from "../../components/studio/helpers";
import {
  CardWrapper,
  PageBanner,
  StateError,
  StateLoading,
  savePile,
} from "../../components/ShellHelpers";

type Amounts = Record<string, number>;

const CN_LO = 25;
const CN_HI = 35;
const MOIST_LO = 50;
const MOIST_HI = 65;

function cnOf(f: Feedstock): number {
  const n = f.N || f.N_pct || 0;
  return n > 0 ? f.C / n : 0;
}

function verdictFor(b: BlendProps): string {
  const parts: string[] = [];
  if (b.cn < CN_LO)
    parts.push(
      "Too much green, so it may turn smelly. Mix in dry leaves or cardboard."
    );
  else if (b.cn > CN_HI)
    parts.push("Slightly too much brown, so it will be slow. Add some greens.");
  else parts.push("Greens and browns look balanced.");
  if (b.moist_pct > MOIST_HI) parts.push("A bit wet: mix in dry leaves.");
  else if (b.moist_pct < MOIST_LO)
    parts.push("A bit dry: sprinkle water as you build.");
  return parts.join(" ");
}

function squeezeStep(moist: number): string {
  if (moist < MOIST_LO) return "crumbles";
  if (moist < 62) return "drops";
  if (moist <= 72) return "drips";
  return "stream";
}

function gradeBadgeClass(grade: string): string {
  if (grade.includes("A")) return "bg-good-container text-on-good-container";
  if (grade.includes("B")) return "bg-caution-container text-on-caution-container";
  return "bg-warning-container text-on-warning-container";
}

function MixInner() {
  const search = useSearchParams();
  const addParam = search.get("add");
  const ing = useAsync(loadIngredients);
  const [amounts, setAmounts] = useState<Amounts>({});
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "green" | "brown">("all");
  const [flipped, setFlipped] = useState(false);
  const [blend, setBlend] = useState<BlendProps | null>(null);
  const [blendErr, setBlendErr] = useState<string | null>(null);
  const [blending, setBlending] = useState(false);
  const [fix, setFix] = useState<BalanceResult | null>(null);
  const [fixErr, setFixErr] = useState<string | null>(null);
  const [fixing, setFixing] = useState(false);
  const [startNote, setStartNote] = useState("");
  const seeded = useRef(false);
  const blendReq = useRef(0);

  const list: Feedstock[] = useMemo(
    () => (ing.data ?? []).filter((f) => !(f.id in ID_ALIASES)),
    [ing.data]
  );
  const byId = useMemo(() => new Map(list.map((f) => [f.id, f])), [list]);

  useEffect(() => {
    if (seeded.current || !ing.data) return;
    seeded.current = true;
    if (addParam) {
      const id = ID_ALIASES[addParam] ?? addParam;
      if (ing.data.some((f) => f.id === id)) {
        setAmounts({ [id]: 2 });
        return;
      }
    }
    const defaults: Amounts = {};
    if (ing.data.some((f) => f.id === "vegetable_scraps"))
      defaults.vegetable_scraps = 2;
    if (ing.data.some((f) => f.id === "dry_leaves")) defaults.dry_leaves = 2;
    if (Object.keys(defaults).length > 0) setAmounts(defaults);
  }, [ing.data, addParam]);

  const active = useMemo(
    () => Object.entries(amounts).filter(([, v]) => v > 0),
    [amounts]
  );
  const total = active.reduce((a, [, v]) => a + v, 0);
  const key = JSON.stringify(active);

  useEffect(() => {
    if (total <= 0) {
      blendReq.current++;
      setBlend(null);
      setBlendErr(null);
      setBlending(false);
      return;
    }
    const id = ++blendReq.current;
    setBlending(true);
    const t = setTimeout(() => {
      const weights: Record<string, number> = {};
      for (const [k, v] of active) weights[k] = v / total;
      postBlend({ weights })
        .then((res) => {
          if (id !== blendReq.current) return;
          setBlend(res.blend as unknown as BlendProps);
          setBlendErr(null);
        })
        .catch((e) => {
          if (id !== blendReq.current) return;
          setBlendErr(apiMessage(e));
        })
        .finally(() => {
          if (id === blendReq.current) setBlending(false);
        });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const setAmount = (id: string, kg: number) => {
    const v = Number.isFinite(kg) ? Math.max(0, Math.min(1000, kg)) : 0;
    setAmounts((a) => ({ ...a, [id]: v }));
    setFix(null);
    setFixErr(null);
    setStartNote("");
  };

  const q = query.trim().toLowerCase();
  const visible = list.filter((f) => {
    if (filter === "green" && f.group.toLowerCase() !== "green") return false;
    if (filter === "brown" && f.group.toLowerCase() === "green") return false;
    return !q || f.name.toLowerCase().includes(q) || f.id.includes(q);
  });

  const doFix = () => {
    const waste: Record<string, number> = {};
    for (const [k, v] of active) waste[k] = v;
    setFixing(true);
    setFixErr(null);
    postBalanceWaste({ waste_masses_kg: waste })
      .then((res) => {
        const r = res as unknown as BalanceResult;
        if (r.success === false)
          setFixErr(r.status_message || "No balanced recipe could be found.");
        setFix(r);
      })
      .catch((e) => setFixErr(apiMessage(e)))
      .finally(() => setFixing(false));
  };

  const applyFix = () => {
    if (!fix) return;
    const next: Amounts = {};
    for (const [k, v] of Object.entries(fix.masses_kg))
      next[k] = Math.round(v * 100) / 100;
    setAmounts(next);
    setFix(null);
  };

  const startPile = () => {
    if (!blend || total <= 0) return;
    const waste: Record<string, number> = {};
    for (const [k, v] of active) waste[k] = v;
    savePile({
      masses: waste,
      totalKg: Math.round(total * 10) / 10,
      moisture: Math.round(blend.moist_pct),
      savedAt: Date.now(),
      label: "Pile No. 1 · Day 1 of 45",
    });
    setStartNote("Saved. Watch it on the Watch your pile page.");
  };

  const cnPct = blend ? Math.max(0, Math.min(100, (blend.cn / 60) * 100)) : 0;
  const moistPct = blend ? Math.max(0, Math.min(100, blend.moist_pct)) : 0;
  const step = blend ? squeezeStep(blend.moist_pct) : "";
  const fixEntries = fix ? Object.entries(fix.masses_kg) : [];

  return (
    <div data-page="mix">
      <PageBanner
        title="Balance your"
        accent="mix."
        lead="Enter what's in your bucket. We check greens against browns and how wet it is."
      />

      <main className="max-w-[1200px] mx-auto py-section cm-px flex flex-col gap-gutter-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 5 cols: In your bucket */}
          <section
            id="mix-picker-section"
            aria-label="In your bucket"
            className="lg:col-span-5 rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-deep-green">
                In your bucket
              </h2>
              <div className="flex items-center gap-3">
                <span className="font-body text-body-md text-on-surface-variant">
                  Total{" "}
                  <span
                    id="mix-total-kg"
                    className="font-mono text-ink font-medium"
                  >
                    {total.toFixed(1)} kg
                  </span>
                </span>
                {total > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setAmounts({});
                      setFix(null);
                      setFixErr(null);
                      setStartNote("");
                    }}
                    className="text-label-sm text-terracotta hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <input
              id="mix-search"
              type="search"
              placeholder="Search scraps (banana, chai, leaves…)"
              aria-label="Search scraps"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-full bg-surface-container border border-outline-variant px-4 py-2 text-body-md text-ink placeholder:text-on-surface-variant focus:border-deep-green focus:ring-1 focus:ring-deep-green focus:outline-none"
            />

            <div
              className="inline-flex rounded-full bg-surface-container border border-outline-variant p-1 self-start"
              role="group"
              aria-label="Filter scraps"
            >
              {(["all", "green", "brown"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  data-filter={f}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-4 py-1.5 font-label text-label-md transition-colors cursor-pointer ${
                    filter === f
                      ? "bg-deep-green text-on-deep-green"
                      : "text-on-surface-variant hover:text-ink"
                  }`}
                >
                  {f === "all" ? "All" : f === "green" ? "Greens" : "Browns"}
                </button>
              ))}
            </div>

            {ing.loading && (
              <StateLoading id="mix-ing-loading" text="Loading scraps…" inline />
            )}
            {ing.error && (
              <StateError
                id="mix-ing-error"
                msgId="mix-ing-error-msg"
                message={ing.error}
                onRetry={ing.reload}
                compact
              />
            )}

            {ing.data && (
              <ul
                id="mix-picker"
                className="max-h-[560px] overflow-y-auto flex flex-col gap-2 pr-1"
              >
                {visible.map((f) => {
                  const green = f.group.toLowerCase() === "green";
                  const qty = amounts[f.id] ?? 0;
                  const on = qty > 0;
                  return (
                    <li
                      key={f.id}
                      data-row=""
                      aria-selected={on || undefined}
                      className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
                        on
                          ? "bg-surface-container border-deep-green/50"
                          : "bg-surface-container border-outline-variant/60"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            green ? "bg-good" : "bg-[#8B5E3C]"
                          }`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              data-col="name"
                              className="text-body-md font-medium text-ink"
                            >
                              {f.name}
                            </span>
                            <span
                              data-col="group"
                              className="text-label-sm text-on-surface-variant bg-surface-container-low border border-outline-variant/60 rounded-full px-2 py-0.5"
                            >
                              {green ? "Green" : "Brown"}
                            </span>
                          </div>
                          <p className="text-label-sm text-on-surface-variant font-mono mt-0.5">
                            C:N{" "}
                            <span data-col="cn">{cnOf(f).toFixed(0)} : 1</span>{" "}
                            · wet{" "}
                            <span data-col="moist">
                              {f.moist_pct.toFixed(0)} %
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          data-col="qty"
                          type="number"
                          step="0.1"
                          min="0"
                          value={Number.isFinite(qty) ? qty : 0}
                          onChange={(e) =>
                            setAmount(f.id, parseFloat(e.target.value))
                          }
                          aria-label={`${f.name} quantity in kg`}
                          className="w-[72px] rounded-full bg-surface-container-low border border-outline-variant px-2.5 py-1 text-center font-mono text-lab-mono text-ink focus:border-deep-green focus:outline-none"
                        />
                        <span className="font-mono text-label-sm text-on-surface-variant">
                          kg
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* RIGHT 7 cols, sticky: Mix Result */}
          <section
            id="mix-result"
            aria-label="Your mix result"
            className="lg:col-span-7 lg:sticky lg:top-24 flex flex-col gap-gutter-md"
          >
            {total <= 0 && (
              <div
                id="mix-empty"
                className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl text-body-md text-on-surface-variant"
              >
                Your bucket is empty. Enter a weight next to any scrap.
              </div>
            )}

            {total > 0 && (blending || (!blend && !blendErr)) && (
              <StateLoading id="mix-loading" text="Checking your mix…" />
            )}

            {total > 0 && blendErr && !blending && (
              <StateError
                id="mix-error"
                msgId="mix-error-msg"
                message={blendErr}
                onRetry={() => {
                  setBlendErr(null);
                  setAmounts((a) => ({ ...a }));
                }}
              />
            )}

            {total > 0 && blend && !blendErr && (
              <div id="mix-ready" className="flex flex-col gap-gutter-md">
                <CardWrapper
                  id="mix-card"
                  flipped={flipped}
                  minHeightClass="min-h-[420px]"
                  front={
                    <>
                      <div className="flex flex-col gap-gutter-lg">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-headline text-headline-sm text-deep-green">
                            Your mix
                          </h2>
                          <span className="inline-flex items-center gap-1.5 text-label-md text-on-surface-variant">
                            Quality
                            <span
                              id="mix-grade"
                              className={`inline-flex items-center rounded-full px-3 py-0.5 font-mono text-label-sm font-medium ${gradeBadgeClass(
                                blend.heuristic_grade
                              )}`}
                            >
                              {gradeLabel(blend.heuristic_grade)}
                            </span>
                          </span>
                        </div>

                        <p
                          id="mix-verdict"
                          className="text-body-lg text-ink text-pretty"
                        >
                          {verdictFor(blend)}
                        </p>

                        {/* Bar 1: Greens vs browns */}
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between text-label-md">
                            <span className="text-on-surface-variant font-medium">
                              Greens vs browns
                            </span>
                            <span className="font-mono text-ink">
                              <span id="mix-cn">{blend.cn.toFixed(1)} : 1</span>{" "}
                              <span className="text-on-surface-variant">
                                (aim 25–35)
                              </span>
                            </span>
                          </div>
                          <div className="relative h-2.5 rounded-full bg-surface-container-high">
                            <div
                              className="absolute inset-y-0 bg-good-container rounded-full"
                              style={{
                                left: `${(CN_LO / 60) * 100}%`,
                                width: `${((CN_HI - CN_LO) / 60) * 100}%`,
                              }}
                            />
                            <div
                              id="mix-cn-marker"
                              style={{ left: `${cnPct}%` }}
                              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-caution border-2 border-surface-container-low shadow transition-all duration-state-change"
                            />
                          </div>
                          <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
                            <span>← smelly</span>
                            <span className="text-good font-medium">
                              balanced
                            </span>
                            <span>slow →</span>
                          </div>
                        </div>

                        {/* Bar 2: Squeeze test */}
                        <div className="flex flex-col gap-2.5">
                          <div className="flex items-center justify-between text-label-md">
                            <span className="text-on-surface-variant font-medium">
                              Squeeze test
                            </span>
                            <span className="font-mono text-ink">
                              <span id="mix-moist">
                                {blend.moist_pct.toFixed(1)} %
                              </span>{" "}
                              <span className="text-on-surface-variant">
                                (aim 50–65)
                              </span>
                            </span>
                          </div>
                          <div className="relative h-2.5 rounded-full bg-surface-container-high">
                            <div
                              className="absolute inset-y-0 bg-water-container rounded-full"
                              style={{
                                left: `${MOIST_LO}%`,
                                width: `${MOIST_HI - MOIST_LO}%`,
                              }}
                            />
                            <div
                              id="mix-moist-marker"
                              style={{ left: `${moistPct}%` }}
                              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-water border-2 border-surface-container-low shadow transition-all duration-state-change"
                            />
                          </div>
                          <ol
                            id="mix-squeeze"
                            className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1"
                          >
                            {(
                              [
                                ["crumbles", "Crumbles"],
                                ["drops", "A few drops"],
                                ["drips", "Drips"],
                                ["stream", "A stream"],
                              ] as const
                            ).map(([s, label]) => (
                              <li
                                key={s}
                                data-step={s}
                                aria-current={step === s || undefined}
                                className={
                                  step === s
                                    ? "is-active rounded-full bg-caution text-on-caution py-1.5 px-2 text-label-md font-medium"
                                    : "rounded-full bg-surface-container border border-outline-variant/50 py-1.5 px-2 text-label-md text-on-surface-variant"
                                }
                              >
                                {label}
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>

                      <footer className="flex items-center justify-end pt-gutter-sm border-t border-outline-variant/40">
                        <button
                          type="button"
                          data-flip="mix-card"
                          onClick={() => setFlipped(true)}
                          className="inline-flex items-center gap-gutter-sm rounded-full bg-surface-container text-ink border border-outline-variant px-gutter-md py-2 font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
                        >
                          Turn over
                        </button>
                      </footer>
                    </>
                  }
                  back={
                    <>
                      <div className="flex flex-col gap-gutter-lg">
                        <h2 className="font-headline text-headline-sm text-deep-green">
                          Lab numbers
                        </h2>
                        <dl className="grid grid-cols-2 gap-gutter-md">
                          <div className="rounded-lg bg-surface-container p-4 flex flex-col gap-1">
                            <dt className="text-label-md text-on-surface-variant">
                              N
                            </dt>
                            <dd
                              id="mix-n"
                              className="font-mono text-headline-sm text-ink"
                            >
                              {blend.n.toFixed(2)} %
                            </dd>
                          </div>
                          <div className="rounded-lg bg-surface-container p-4 flex flex-col gap-1">
                            <dt className="text-label-md text-on-surface-variant">
                              P
                            </dt>
                            <dd
                              id="mix-p"
                              className="font-mono text-headline-sm text-ink"
                            >
                              {blend.p.toFixed(2)} %
                            </dd>
                          </div>
                          <div className="rounded-lg bg-surface-container p-4 flex flex-col gap-1">
                            <dt className="text-label-md text-on-surface-variant">
                              K
                            </dt>
                            <dd
                              id="mix-k"
                              className="font-mono text-headline-sm text-ink"
                            >
                              {blend.k.toFixed(2)} %
                            </dd>
                          </div>
                          <div className="rounded-lg bg-surface-container p-4 flex flex-col gap-1">
                            <dt className="text-label-md text-on-surface-variant">
                              pH
                            </dt>
                            <dd
                              id="mix-ph"
                              className="font-mono text-headline-sm text-ink"
                            >
                              {blend.ph.toFixed(2)}
                            </dd>
                          </div>
                        </dl>
                        <p className="text-body-sm text-on-surface-variant">
                          Cornell mass balance on dry-basis lab values
                        </p>
                      </div>

                      <footer className="flex items-center justify-end pt-gutter-sm border-t border-outline-variant/40">
                        <button
                          type="button"
                          data-flip="mix-card"
                          onClick={() => setFlipped(false)}
                          className="inline-flex items-center gap-gutter-sm rounded-full bg-surface-container text-ink border border-outline-variant px-gutter-md py-2 font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
                        >
                          Turn over
                        </button>
                      </footer>
                    </>
                  }
                />

                <div className="flex flex-wrap items-center gap-gutter-md">
                  <button
                    id="mix-fix-btn"
                    type="button"
                    onClick={doFix}
                    disabled={fixing || total <= 0}
                    className="rounded-full bg-deep-green text-on-deep-green px-gutter-lg py-3 font-label text-label-lg shadow-sm hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                  >
                    {fixing ? "Finding…" : "Fix it for me"}
                  </button>
                  <button
                    id="mix-start-btn"
                    type="button"
                    onClick={startPile}
                    disabled={total <= 0 || !blend}
                    className="rounded-full bg-surface-container-low text-deep-green border border-outline-variant px-gutter-lg py-3 font-label text-label-lg hover:bg-surface-container transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Start this pile
                  </button>
                  <span
                    id="mix-start-note"
                    className="text-body-sm text-on-surface-variant"
                  >
                    {startNote}
                  </span>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* FULL WIDTH BELOW: What to add */}
        {(fixing || fixErr || (fix && fix.success !== false)) && (
          <section
            id="mix-fix-result"
            aria-label="What to add"
            className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-sm flex flex-col gap-gutter-lg"
          >
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-green">
              What to{" "}
              <span className="font-serif italic text-terracotta">add</span>
            </h2>

            {fixing && (
              <StateLoading
                id="mix-fix-loading"
                text="Finding the smallest fix…"
                inline
              />
            )}

            {fixErr && !fixing && (
              <StateError
                id="mix-fix-error"
                msgId="mix-fix-error-msg"
                message={fixErr}
                onRetry={doFix}
                compact
              />
            )}

            {fix && fix.success !== false && !fixing && (
              <div id="mix-fix-ready" className="flex flex-col gap-gutter-lg">
                <ul
                  id="mix-fix-recs"
                  className="flex flex-col gap-2 list-disc pl-5 text-body-md text-ink"
                >
                  {(fix.recommendations.length > 0
                    ? fix.recommendations
                    : ["Your mix is already balanced."]
                  ).map((r) => (
                    <li key={r} data-row="">
                      <span data-col="text">{r}</span>
                    </li>
                  ))}
                </ul>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant text-label-md text-on-surface-variant">
                        <th className="py-2 pr-4">Scrap</th>
                        <th className="py-2 pr-4">You have</th>
                        <th className="py-2 pr-4">After the fix</th>
                        <th className="py-2">Add</th>
                      </tr>
                    </thead>
                    <tbody
                      id="mix-fix-table"
                      className="divide-y divide-outline-variant/40 text-body-md"
                    >
                      {fixEntries.map(([id, after]) => {
                        const before = amounts[id] ?? 0;
                        const added = (after as number) - before;
                        return (
                          <tr key={id} data-row="">
                            <td
                              data-col="name"
                              className="py-2.5 pr-4 font-medium text-ink"
                            >
                              {byId.get(id)?.name ?? id}
                            </td>
                            <td
                              data-col="before"
                              className="py-2.5 pr-4 font-mono text-on-surface-variant"
                            >
                              {before.toFixed(2)} kg
                            </td>
                            <td
                              data-col="after"
                              className="py-2.5 pr-4 font-mono text-ink"
                            >
                              {(after as number).toFixed(2)} kg
                            </td>
                            <td
                              data-col="added"
                              className="py-2.5 font-mono text-good font-medium"
                            >
                              + {(added > 0 ? added : 0).toFixed(2)} kg
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <p className="font-mono text-body-sm text-on-surface-variant">
                  After the fix: C:N{" "}
                  <span id="mix-fix-cn" className="text-ink">
                    {fix.blend_properties.cn.toFixed(1)} : 1
                  </span>{" "}
                  · moisture{" "}
                  <span id="mix-fix-moist" className="text-ink">
                    {fix.blend_properties.moist_pct.toFixed(1)} %
                  </span>{" "}
                  ·{" "}
                  <span id="mix-fix-grade" className="text-ink">
                    {gradeLabel(fix.blend_properties.heuristic_grade)}
                  </span>{" "}
                  · total{" "}
                  <span id="mix-fix-total" className="text-ink">
                    {fmt(fix.total_mass_kg)} kg
                  </span>
                </p>

                <details className="rounded-lg bg-surface-container border border-outline-variant/60 p-4">
                  <summary className="font-label text-label-md text-deep-green cursor-pointer">
                    How much room is left
                  </summary>
                  <div className="pt-3 flex flex-col gap-3">
                    <dl
                      id="mix-fix-slack"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-body-sm"
                    >
                      {Object.entries(fix.slack_analysis).map(([k, v]) => (
                        <div
                          key={k}
                          data-row=""
                          className="flex items-center justify-between gap-2 bg-surface-container-low rounded-lg px-3 py-2"
                        >
                          <dt
                            data-col="label"
                            className="text-on-surface-variant"
                          >
                            {k}
                          </dt>
                          <dd data-col="value" className="font-mono text-ink">
                            {(v as number).toFixed(1)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <p className="text-label-sm font-mono text-on-surface-variant">
                      <span id="mix-fix-status">
                        {fix.status_message || "optimal"}
                      </span>{" "}
                      · solved in{" "}
                      <span id="mix-fix-time">
                        {fix.solve_time_ms.toFixed(1)} ms
                      </span>
                    </p>
                  </div>
                </details>

                <div className="flex flex-wrap items-center gap-gutter-md">
                  <button
                    id="mix-apply-btn"
                    type="button"
                    onClick={applyFix}
                    className="rounded-full bg-deep-green text-on-deep-green px-gutter-lg py-2.5 font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Use this mix
                  </button>
                  <Link
                    href={`/pile-twin?mass=${encodeURIComponent(String(Math.round(fix.total_mass_kg)))}&moisture=${encodeURIComponent(String(Math.round(fix.blend_properties.moist_pct)))}`}
                    className="font-label text-label-md text-terracotta hover:underline"
                  >
                    Watch this pile for 45 days →
                  </Link>
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1200px] mx-auto py-section cm-px">
          Loading…
        </div>
      }
    >
      <MixInner />
    </Suspense>
  );
}
