"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { postDose, postOptimizeRecipes } from "../../lib/api";
import { describeError, loadIngredients, loadPlants } from "../../lib/data";
import type { DoseResult, Plant, RecipesResult } from "../../lib/types";
import { useAsync } from "../../hooks/useAsync";
import { ID_ALIASES, apiMessage } from "../../components/studio/helpers";
import { RecipeCard } from "../../components/recipes/RecipeCard";
import {
  PageBanner,
  StateError,
  StateLoading,
} from "../../components/ShellHelpers";

const UNITS = ["handfuls", "cups", "grams", "kg"] as const;
type Unit = (typeof UNITS)[number];

const STARTER: Record<string, number> = {
  vegetable_scraps: 4,
  dry_leaves: 6,
  grass_clippings: 3,
  coffee_grounds: 2,
};

function FeedInner() {
  const search = useSearchParams();
  const plantParam = search.get("plant");
  const plants = useAsync(loadPlants);
  const ings = useAsync(loadIngredients);

  const [plantId, setPlantId] = useState<string>("");
  const [inv, setInv] = useState<Record<string, number>>({});
  const [unit, setUnit] = useState<Unit>("handfuls");
  const [day, setDay] = useState(35);
  const [temp, setTemp] = useState(28);
  const [pick, setPick] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<RecipesResult | null>(null);
  const [usedUnit, setUsedUnit] = useState<Unit>("handfuls");
  const [doseGrams, setDoseGrams] = useState(500);
  const [dose, setDose] = useState<DoseResult | null>(null);
  const [doseErr, setDoseErr] = useState<string | null>(null);
  const req = useRef(0);
  const inited = useRef(false);

  useEffect(() => {
    if (!result || !result.top_recipes.length) return;
    const top = result.top_recipes[0];
    // Rounding to 4 dp can break the blender's sum(w)=1 precondition.
    const total = Object.values(top.weights).reduce((a, b) => a + b, 0) || 1;
    const weights = Object.fromEntries(
      Object.entries(top.weights).map(([k, v]) => [k, v / total])
    );
    let alive = true;
    const timer = setTimeout(() => {
      postDose({
        plant_id: result.plant.id,
        weights,
        dose_fresh_g: doseGrams,
        pots: 1,
      })
        .then((r) => {
          if (!alive) return;
          setDose(r as unknown as DoseResult);
          setDoseErr(null);
        })
        .catch((e: unknown) => {
          if (alive) setDoseErr(describeError(e));
        });
    }, 300);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [result, doseGrams]);

  const list = useMemo(
    () => (ings.data ?? []).filter((f) => !(f.id in ID_ALIASES)),
    [ings.data]
  );
  const names = useMemo(
    () => Object.fromEntries((ings.data ?? []).map((f) => [f.id, f.name])),
    [ings.data]
  );

  useEffect(() => {
    if (inited.current || !plants.data || !ings.data) return;
    inited.current = true;
    const found = plants.data.find((p) => p.id === plantParam);
    setPlantId(
      found?.id ??
        plants.data.find((p) => p.id === "tomato")?.id ??
        plants.data[0]?.id ??
        ""
    );
    const next: Record<string, number> = {};
    for (const [k, v] of Object.entries(STARTER))
      if (ings.data.some((f) => f.id === k)) next[k] = v;
    setInv(next);
  }, [plants.data, ings.data, plantParam]);

  const plant: Plant | null =
    plants.data?.find((p) => p.id === plantId) ?? null;
  const available = list.filter((f) => !(f.id in inv));

  const setQty = (id: string, v: number) =>
    setInv((a) => ({
      ...a,
      [id]: Number.isFinite(v) ? Math.max(0, v) : 0,
    }));
  const removeItem = (id: string) =>
    setInv((a) => {
      const n = { ...a };
      delete n[id];
      return n;
    });
  const addPicked = () => {
    if (!pick) return;
    setInv((a) => ({
      ...a,
      [pick]:
        a[pick] ?? (unit === "grams" ? 500 : unit === "kg" ? 1 : 2),
    }));
    setPick("");
  };

  const goLabel = plant
    ? `Find a mix for my ${plant.name.toLowerCase()}`
    : "Find a mix";

  const runOptimize = () => {
    if (!plantId) {
      setErr("Choose the plant you want to feed first.");
      return;
    }
    const waste = Object.fromEntries(
      Object.entries(inv).filter(([, v]) => v > 0)
    );
    if (Object.keys(waste).length === 0) {
      setErr("Add at least one scrap with an amount above 0.");
      return;
    }
    const id = ++req.current;
    setBusy(true);
    setErr(null);
    setResult(null);
    postOptimizeRecipes({
      plant_id: plantId,
      waste_inventory: waste,
      unit,
      k: 3,
      day,
      temp,
    })
      .then((res) => {
        if (id !== req.current) return;
        setResult(res as unknown as RecipesResult);
        setUsedUnit(unit);
      })
      .catch((e2) => id === req.current && setErr(apiMessage(e2)))
      .finally(() => id === req.current && setBusy(false));
  };

  const ready =
    !plants.loading &&
    !ings.loading &&
    !plants.error &&
    !ings.error &&
    plantId !== "";
  const hasWaste = Object.values(inv).some((v) => v > 0);
  const tops = result?.top_recipes ?? [];
  const near =
    tops.length > 1 &&
    Math.max(...tops.map((r) => r.score_pct)) -
      Math.min(...tops.map((r) => r.score_pct)) <
      1;

  return (
    <div data-page="feed">
      <PageBanner
        title="Feed a"
        accent="plant."
        lead="Pick your plant and what you have. We try about 1,500 mixes and show the best three."
      />

      <main className="max-w-[1200px] mx-auto py-section cm-px flex flex-col gap-gutter-xl">
        {/* TOP: Setup Section */}
        <section
          id="rec-setup-section"
          aria-label="Setup"
          className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-sm"
        >
          {!ready && !plants.error && !ings.error && (
            <StateLoading
              id="rec-setup-loading"
              text="Loading plants and scraps…"
              inline
            />
          )}

          {(plants.error || ings.error) && (
            <StateError
              id="rec-setup-error"
              msgId="rec-setup-error-msg"
              message={plants.error ?? ings.error ?? "Couldn't reach the server."}
              onRetry={() => {
                plants.reload();
                ings.reload();
              }}
              compact
            />
          )}

          {ready && (
            <div
              id="rec-setup-ready"
              className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
            >
              {/* FORM (8 cols) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runOptimize();
                }}
                noValidate
                aria-label="Feed a plant setup"
                className="lg:col-span-8 flex flex-col gap-gutter-lg"
              >
                <div className="font-headline text-headline-sm md:text-headline-md text-ink leading-relaxed">
                  I&apos;m feeding my{" "}
                  <select
                    id="rec-plant"
                    aria-label="Plant"
                    value={plantId}
                    onChange={(e) => setPlantId(e.target.value)}
                    className="inline-block mx-1 rounded-full bg-surface-container border border-outline-variant px-4 py-1 text-body-lg text-deep-green font-medium focus:border-deep-green focus:outline-none"
                  >
                    {(plants.data ?? []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  .
                </div>

                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-lg text-deep-green">
                    What I have
                  </span>
                  <ul id="rec-inventory" className="flex flex-col gap-2 list-none m-0 p-0">
                    {Object.entries(inv).map(([id, q]) => (
                      <li
                        key={id}
                        data-row=""
                        className="flex items-center justify-between gap-3 rounded-lg bg-surface-container border border-outline-variant/60 px-4 py-2.5"
                      >
                        <span
                          data-col="name"
                          className="text-body-md font-medium text-ink"
                        >
                          {names[id] ?? id}
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            data-col="qty"
                            type="number"
                            min={0}
                            step={0.5}
                            value={q}
                            onChange={(e) =>
                              setQty(id, parseFloat(e.target.value))
                            }
                            aria-label={`${names[id] ?? id} amount`}
                            className="w-20 rounded-full bg-surface-container-low border border-outline-variant px-3 py-1 text-center font-mono text-lab-mono text-ink focus:border-deep-green focus:outline-none"
                          />
                          <button
                            data-col="remove"
                            type="button"
                            onClick={() => removeItem(id)}
                            aria-label={`Remove ${names[id] ?? id}`}
                            className="w-7 h-7 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-warning hover:border-warning inline-flex items-center justify-center text-body-md cursor-pointer transition-colors"
                          >
                            ×
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <select
                      id="rec-add"
                      aria-label="Add a scrap"
                      value={pick}
                      onChange={(e) => setPick(e.target.value)}
                      className="rounded-full bg-surface-container border border-outline-variant px-4 py-1.5 text-body-md text-ink focus:border-deep-green focus:outline-none"
                    >
                      <option value="">Choose…</option>
                      {available.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                    <button
                      id="rec-add-btn"
                      type="button"
                      onClick={addPicked}
                      disabled={!pick}
                      className="rounded-full bg-surface-container text-deep-green border border-outline-variant px-4 py-1.5 font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer disabled:opacity-50"
                    >
                      + Add
                    </button>
                  </div>
                </div>

                <div className="font-headline text-headline-sm md:text-headline-md text-ink leading-relaxed flex flex-wrap items-center gap-y-2">
                  <span>Measured in</span>
                  <select
                    id="rec-unit"
                    aria-label="Unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as Unit)}
                    className="mx-2 rounded-full bg-surface-container border border-outline-variant px-4 py-1 text-body-lg text-deep-green font-medium focus:border-deep-green focus:outline-none"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <span>. My pile is about</span>
                  <input
                    id="rec-day"
                    type="number"
                    min={0}
                    max={120}
                    value={day}
                    onChange={(e) =>
                      setDay(Math.max(0, parseFloat(e.target.value) || 0))
                    }
                    aria-label="Pile age in days"
                    className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
                  />
                  <span>days old and</span>
                  <input
                    id="rec-temp"
                    type="number"
                    min={0}
                    max={80}
                    value={temp}
                    onChange={(e) => setTemp(parseFloat(e.target.value) || 0)}
                    aria-label="Pile temperature in °C"
                    className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
                  />
                  <span>°C inside (optional).</span>
                </div>

                <div>
                  <button
                    id="rec-go"
                    type="submit"
                    disabled={busy}
                    className="rounded-full bg-deep-green text-on-deep-green px-gutter-lg py-3 font-label text-label-lg shadow-sm hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                  >
                    <span id="rec-go-label">
                      {busy ? "Trying mixes…" : goLabel}
                    </span>
                  </button>
                </div>
              </form>

              {/* SIDE PANEL (4 cols): What it likes */}
              <aside
                id="rec-plant-panel"
                aria-label="What it likes"
                className="lg:col-span-4 rounded-xl bg-surface-container border border-outline-variant/70 p-gutter-lg flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-headline-sm text-deep-green">
                    What it likes
                  </h2>
                  <span
                    id="rec-plant-family"
                    className="rounded-full bg-surface-container-low border border-outline-variant px-3 py-0.5 text-label-sm text-on-surface-variant"
                  >
                    {plant?.family || "–"}
                  </span>
                </div>
                {plant ? (
                  <>
                    <dl className="divide-y divide-outline-variant/40 text-body-sm">
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">N</dt>
                        <dd id="rec-plant-n" className="font-mono text-ink">
                          {plant.N_lo.toFixed(2)}–{plant.N_hi.toFixed(2)} %
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">P</dt>
                        <dd id="rec-plant-p" className="font-mono text-ink">
                          {plant.P_lo.toFixed(2)}–{plant.P_hi.toFixed(2)} %
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">K</dt>
                        <dd id="rec-plant-k" className="font-mono text-ink">
                          {plant.K_lo.toFixed(2)}–{plant.K_hi.toFixed(2)} %
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">pH</dt>
                        <dd id="rec-plant-ph" className="font-mono text-ink">
                          {plant.pH_lo.toFixed(1)}–{plant.pH_hi.toFixed(1)}
                        </dd>
                      </div>
                      <div className="py-1.5 flex items-center justify-between">
                        <dt className="text-on-surface-variant">
                          Phosphorus cap
                        </dt>
                        <dd id="rec-plant-pcap" className="font-mono text-ink">
                          {plant.P_cap.toFixed(2)} %
                        </dd>
                      </div>
                    </dl>
                    <p
                      id="rec-plant-note"
                      className="text-body-sm text-on-surface-variant pt-1"
                    >
                      {plant.stage_note || "–"}
                    </p>
                  </>
                ) : (
                  <p className="text-body-sm text-on-surface-variant">
                    Pick a plant to see what it likes.
                  </p>
                )}
              </aside>
            </div>
          )}
        </section>

        {/* RESULTS */}
        <section
          id="rec-results"
          aria-label="Results"
          className="flex flex-col gap-gutter-lg"
        >
          {!hasWaste && (
            <div
              id="rec-empty"
              className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl text-body-md text-on-surface-variant"
            >
              Add at least one scrap with an amount above 0.
            </div>
          )}

          {busy && (
            <StateLoading id="rec-loading" text="Trying about 1,500 mixes…" />
          )}

          {err && !busy && (
            <StateError
              id="rec-error"
              msgId="rec-error-msg"
              message={err}
              onRetry={runOptimize}
            />
          )}

          {result && !busy && (
            <div id="rec-ready" className="flex flex-col gap-gutter-lg">
              <p className="font-mono text-body-sm text-on-surface-variant">
                <span
                  id="rec-considered"
                  className="text-ink font-medium"
                >
                  {result.recipes_considered.toLocaleString("en-IN")}
                </span>{" "}
                mixes tried ·{" "}
                <span id="rec-found" className="text-ink font-medium">
                  {result.recipes_found}
                </span>{" "}
                best shown · plant target N/P/K{" "}
                <span id="rec-target-npk" className="text-ink">
                  {result.plant.target_npk.map((v) => v.toFixed(2)).join(" / ")}{" "}
                  %
                </span>{" "}
                · pH{" "}
                <span id="rec-target-ph" className="text-ink">
                  {result.plant.ph_range[0].toFixed(1)}–
                  {result.plant.ph_range[1].toFixed(1)}
                </span>{" "}
                · P cap{" "}
                <span id="rec-target-pcap" className="text-ink">
                  {result.plant.p_cap.toFixed(2)} %
                </span>
              </p>

              {near && (
                <p
                  id="rec-same"
                  className="rounded-xl bg-caution-container border border-caution/30 px-4 py-3 text-body-sm text-on-caution-container"
                >
                  These three mixes are almost the same. The best blend has a
                  few close variations.
                </p>
              )}

              <div
                id="rec-list"
                className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg"
              >
                {tops.map((r, i) => (
                  <RecipeCard
                    key={r.rank}
                    recipe={r}
                    names={names}
                    unit={usedUnit}
                    have={inv}
                    target={{
                      npk: result.plant.target_npk,
                      phRange: result.plant.ph_range,
                    }}
                    index={i}
                  />
                ))}
              </div>

              {(dose || doseErr) && (
                <section
                  id="rec-dose"
                  className="rounded-2xl border border-outline-variant bg-surface-container-low p-gutter-lg flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="font-headline text-title-lg text-ink">
                        How much to use
                      </h2>
                      <p className="text-body-sm text-on-surface-variant">
                        Per pot of {dose?.crop_name ?? result.plant.id}, for one
                        season. Compost is a soil conditioner, not a fertilizer
                        replacement.
                      </p>
                    </div>
                    <label className="flex items-center gap-2 text-label-md text-on-surface-variant">
                      Compost per pot (g)
                      <input
                        id="rec-dose-grams"
                        type="number"
                        min={50}
                        max={2500}
                        step={50}
                        value={doseGrams}
                        onChange={(e) =>
                          setDoseGrams(
                            Math.max(50, Math.min(2500, Number(e.target.value) || 50))
                          )
                        }
                        className="w-24 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 font-mono text-ink"
                      />
                    </label>
                  </div>

                  {doseErr && (
                    <p className="text-body-sm text-caution">{doseErr}</p>
                  )}

                  {dose && (
                    <>
                      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        <div className="rounded-xl bg-surface p-3">
                          <dt className="text-label-sm text-on-surface-variant">
                            Fresh compost
                          </dt>
                          <dd className="font-mono text-title-md text-ink">
                            <span data-col="dose-fresh">
                              {dose.dose_per_pot_fresh_g.toFixed(0)}
                            </span>{" "}
                            g
                          </dd>
                        </div>
                        <div className="rounded-xl bg-surface p-3">
                          <dt className="text-label-sm text-on-surface-variant">
                            Monthly
                          </dt>
                          <dd className="font-mono text-title-md text-ink">
                            <span data-col="dose-monthly">
                              {dose.monthly_dose_per_pot_g.toFixed(0)}
                            </span>{" "}
                            g
                          </dd>
                        </div>
                        <div className="rounded-xl bg-surface p-3">
                          <dt className="text-label-sm text-on-surface-variant">
                            Nitrogen covered
                          </dt>
                          <dd className="font-mono text-title-md text-ink">
                            <span data-col="dose-n">
                              {dose.nutrient_delivery.n_demand_coverage_range_pct[0].toFixed(0)}–
                              {dose.nutrient_delivery.n_demand_coverage_range_pct[1].toFixed(0)}
                            </span>{" "}
                            %
                          </dd>
                        </div>
                        <div className="rounded-xl bg-surface p-3">
                          <dt className="text-label-sm text-on-surface-variant">
                            P / K covered
                          </dt>
                          <dd className="font-mono text-title-md text-ink">
                            <span data-col="dose-p">
                              {dose.nutrient_delivery.p_demand_coverage_pct.toFixed(0)}
                            </span>{" "}
                            /{" "}
                            <span data-col="dose-k">
                              {dose.nutrient_delivery.k_demand_coverage_pct.toFixed(0)}
                            </span>{" "}
                            %
                          </dd>
                        </div>
                      </dl>

                      <div className="flex flex-wrap gap-2 text-label-sm">
                        <span
                          data-col="dose-p-status"
                          className={`rounded-full px-3 py-1 font-mono ${
                            dose.guardrails.p_loading_status === "PASS"
                              ? "bg-good-container text-on-good-container"
                              : "bg-warning-container text-on-warning-container"
                          }`}
                        >
                          P {dose.guardrails.p_seasonal_loading_g} /{" "}
                          {dose.guardrails.p_ceiling_g} g
                        </span>
                        <span
                          data-col="dose-v-status"
                          className={`rounded-full px-3 py-1 font-mono ${
                            dose.guardrails.volume_status === "PASS"
                              ? "bg-good-container text-on-good-container"
                              : "bg-warning-container text-on-warning-container"
                          }`}
                        >
                          Volume {dose.guardrails.volume_fraction_pct}% of{" "}
                          {dose.guardrails.volume_ceiling_pct}% limit
                        </span>
                      </div>

                      <p className="text-body-sm text-on-surface-variant">
                        {dose.honest_assessment}
                      </p>
                    </>
                  )}
                </section>
              )}

              <p className="text-body-sm text-on-surface-variant">
                A computer estimate, not a certificate.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default function RecipesPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1200px] mx-auto py-section cm-px">
          Loading…
        </div>
      }
    >
      <FeedInner />
    </Suspense>
  );
}
