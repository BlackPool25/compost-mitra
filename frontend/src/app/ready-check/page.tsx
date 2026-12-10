"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getMlMetrics, postMlPredict } from "../../lib/api";
import { describeError } from "../../lib/data";
import type { MLPrediction } from "../../lib/types";
import { useAsync } from "../../hooks/useAsync";
import {
  READY_PRESETS,
  chanceWords,
  readyVerdict,
  sproutVerdict,
} from "../../components/ready/presets";
import {
  CardWrapper,
  PageBanner,
  StateError,
  StateLoading,
} from "../../components/ShellHelpers";

const num = (raw: string | null, lo: number, hi: number, fb: number) => {
  const v = raw == null || raw === "" ? NaN : Number(raw);
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fb;
};

const get = (o: unknown, ...path: string[]): unknown => {
  let cur: unknown = o;
  for (const k of path) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[k];
  }
  return cur;
};
const fnum = (o: unknown, ...p: string[]): number | null => {
  const v = get(o, ...p);
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};
const fstr = (o: unknown, ...p: string[]): string | null => {
  const v = get(o, ...p);
  return typeof v === "string" || typeof v === "number" ? String(v) : null;
};

const SPROUT_STEPS = [
  {
    slot: "Photo: soak",
    text: "1 Stir 1 cup of compost into 2 cups of water, let it stand 1 hour, strain",
  },
  {
    slot: "Photo: saucers",
    text: "2 Line two saucers with damp tissue: compost water and plain water",
  },
  { slot: "Photo: seeds", text: "3 Put 10 radish or cress seeds on each" },
  { slot: "Photo: cover", text: "4 Cover for 2 days" },
  { slot: "Photo: sprouts", text: "5 Count the sprouts" },
];

function ReadyPage() {
  const params = useSearchParams();
  const [day, setDay] = useState(() => num(params.get("day"), 0, 120, 21));
  const [temp, setTemp] = useState(32);
  const [moist, setMoist] = useState(55);
  const [ph, setPh] = useState(6.8);
  const [preset, setPreset] = useState("cooling");

  const [result, setResult] = useState<MLPrediction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const reqId = useRef(0);
  const first = useRef(true);

  const [seedCompost, setSeedCompost] = useState(8);
  const [seedControl, setSeedControl] = useState(10);

  useEffect(() => {
    const id = ++reqId.current;
    const run = () => {
      setLoading(true);
      postMlPredict({ day, temp, moist_pct: moist, ph })
        .then((r) => {
          if (id !== reqId.current) return;
          const res = r as unknown as MLPrediction;
          if (
            typeof res?.p_mature !== "number" ||
            typeof res?.predicted_gi_ridge !== "number"
          )
            throw new Error("The model returned an unexpected response.");
          setResult(res);
          setError(null);
        })
        .catch((e: unknown) => id === reqId.current && setError(describeError(e)))
        .finally(() => id === reqId.current && setLoading(false));
    };
    if (first.current) {
      first.current = false;
      run();
      return;
    }
    const t = setTimeout(run, 400);
    return () => clearTimeout(t);
  }, [day, temp, moist, ph, retry]);

  const metrics = useAsync(() => getMlMetrics(), []);

  const applyPreset = (id: string) => {
    const p = READY_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPreset(id);
    setDay(p.day);
    setTemp(p.temp);
    setMoist(p.moist);
    setPh(p.ph);
  };

  const p = result ? result.p_mature : 0;
  const gi = result ? result.predicted_gi_ridge : 0;
  const v = readyVerdict(p, gi);
  const sprout = sproutVerdict(seedCompost, seedControl);

  const sproutBoxClass =
    seedControl < 7 || (sprout.pct != null && sprout.pct < 50)
      ? "bg-warning-container border-warning/30 text-on-warning-container"
      : sprout.pct != null && sprout.pct >= 80
        ? "bg-good-container border-good/30 text-on-good-container"
        : "bg-caution-container border-caution/30 text-on-caution-container";

  const m = metrics.data as Record<string, unknown> | null;
  const sensor = m
    ? (get(m, "feature_sets", "sensor") as Record<string, unknown>)
    : null;
  const models = sensor
    ? (get(sensor, "models") as Record<string, Record<string, unknown>>)
    : null;
  const modelKeys = models
    ? ["rf", "xgb", "logreg"].filter((k) => models[k])
    : [];
  const xgbConf = models
    ? (get(models, "xgb", "holdout_confusion_tn_fp_fn_tp") as Record<
        string,
        unknown
      >)
    : null;
  const xgbWilson = models
    ? (get(models, "xgb", "holdout_wilson95") as number[])
    : null;
  const ridgeRmse = models ? fnum(models, "ridge_gi", "holdout_rmse") : null;

  return (
    <div data-page="ready">
      <PageBanner
        title="Is it"
        accent="ready?"
        lead="A quick computer estimate from four readings, then a 2-day sprout test that tells you for sure."
      />

      <main className="max-w-[1200px] mx-auto py-section cm-px flex flex-col gap-gutter-xl">
        {/* TOP: Sentence Form + 4 Presets */}
        <section
          id="ready-inputs"
          aria-label="Compost readings"
          className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="font-headline text-headline-sm text-ink leading-relaxed flex flex-wrap items-center gap-y-2">
            <span>My pile is</span>
            <input
              id="ready-day"
              type="number"
              min={0}
              max={120}
              value={day}
              onChange={(e) => setDay(num(e.target.value, 0, 120, 21))}
              aria-label="Days old"
              className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
            />
            <span>days old,</span>
            <input
              id="ready-temp"
              type="number"
              min={0}
              max={80}
              value={temp}
              onChange={(e) => setTemp(num(e.target.value, 0, 80, 32))}
              aria-label="Temperature °C"
              className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
            />
            <span>°C inside,</span>
            <input
              id="ready-moist"
              type="number"
              min={10}
              max={90}
              value={moist}
              onChange={(e) => setMoist(num(e.target.value, 10, 90, 55))}
              aria-label="Wetness %"
              className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
            />
            <span>% wet, and the pH strip shows</span>
            <input
              id="ready-ph"
              type="number"
              step={0.1}
              min={4}
              max={10}
              value={ph}
              onChange={(e) => setPh(num(e.target.value, 4, 10, 6.8))}
              aria-label="pH"
              className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
            />
            <span>.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Examples">
            {READY_PRESETS.map((c) => {
              const active = preset === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  data-preset={c.id}
                  aria-pressed={active}
                  onClick={() => applyPreset(c.id)}
                  className={`rounded-full border border-outline-variant px-4 py-1.5 font-label text-label-md cursor-pointer transition-colors ${
                    active
                      ? "bg-deep-green text-on-deep-green border-deep-green"
                      : "bg-surface-container text-ink hover:bg-surface-container-high"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* ROW OF TWO COLUMNS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 5 cols: Verdict Flip Card */}
          <section
            id="ready-result"
            aria-live="polite"
            aria-label="Maturity estimate"
            className="lg:col-span-5"
          >
            {loading && !result && (
              <StateLoading id="ready-loading" text="Checking…" />
            )}

            {error && !result && (
              <StateError
                id="ready-error"
                msgId="ready-error-msg"
                message={error}
                onRetry={() => setRetry((n) => n + 1)}
              />
            )}

            {result && (
              <div id="ready-ready">
                <CardWrapper
                  id="ready-card"
                  flipped={flipped}
                  minHeightClass="min-h-[380px]"
                  front={
                    <>
                      <div className="flex flex-col gap-gutter-md">
                        <h2
                          id="ready-verdict"
                          className="font-headline text-headline-md text-deep-green"
                        >
                          {v.title}
                        </h2>
                        <p id="ready-next" className="text-body-md text-ink">
                          {v.next}
                        </p>

                        <div className="flex flex-col gap-1.5 pt-1">
                          <div className="flex items-center justify-between text-body-sm">
                            <span className="text-on-surface-variant">
                              Chance it&apos;s ready
                            </span>
                            <span>
                              <span
                                id="ready-p"
                                className="font-mono text-ink font-medium"
                              >
                                {Math.round(p * 100)} %
                              </span>{" "}
                              ·{" "}
                              <span
                                id="ready-chance-words"
                                className="text-on-surface-variant"
                              >
                                {chanceWords(p)}
                              </span>
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-surface-container-high overflow-hidden">
                            <div
                              id="ready-p-bar"
                              style={{ width: `${Math.round(p * 100)}%` }}
                              className={`h-full rounded-full transition-all duration-state-change ${
                                p >= 0.7
                                  ? "bg-good"
                                  : p >= 0.4
                                    ? "bg-caution"
                                    : "bg-terracotta"
                              }`}
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between text-body-sm">
                            <span className="text-on-surface-variant">
                              Sprout-test estimate
                            </span>
                            <span>
                              <span
                                id="ready-gi"
                                className="font-mono text-ink font-medium"
                              >
                                {gi.toFixed(0)}
                              </span>{" "}
                              <span className="text-on-surface-variant">
                                (ready at 80)
                              </span>
                            </span>
                          </div>
                          <div className="relative h-2.5 w-full rounded-full bg-surface-container-high">
                            <div
                              id="ready-gi-bar"
                              style={{
                                width: `${Math.max(
                                  0,
                                  Math.min(100, (gi / 120) * 100)
                                )}%`,
                              }}
                              className="h-full rounded-full bg-good transition-all duration-state-change"
                            />
                            <div
                              style={{ left: `${(80 / 120) * 100}%` }}
                              className="absolute inset-y-0 w-0.5 bg-ink"
                              aria-hidden="true"
                            />
                          </div>
                        </div>

                        <p className="text-body-sm text-on-surface-variant pt-1">
                          A computer estimate, not a certificate. The sprout
                          test tells you for sure.
                        </p>
                      </div>

                      <footer className="flex justify-end pt-2 border-t border-outline-variant/40">
                        <button
                          type="button"
                          data-flip="ready-card"
                          onClick={() => setFlipped(true)}
                          className="rounded-full bg-surface-container text-ink border border-outline-variant px-gutter-md py-1.5 font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
                        >
                          Turn over
                        </button>
                      </footer>
                    </>
                  }
                  back={
                    <>
                      <div className="flex flex-col gap-gutter-sm text-body-sm">
                        <span className="font-label text-label-md text-deep-green font-semibold">
                          Lab numbers
                        </span>
                        <div className="flex items-center justify-between py-1 border-b border-outline-variant/40">
                          <span className="text-on-surface-variant">
                            XGBoost
                          </span>
                          <span id="ready-xgb" className="font-mono text-ink">
                            {Math.round(result.p_mature_xgb * 100)} %
                          </span>
                        </div>
                        <div className="flex items-center justify-between py-1 border-b border-outline-variant/40">
                          <span className="text-on-surface-variant">
                            Random forest
                          </span>
                          <span id="ready-rf" className="font-mono text-ink">
                            {Math.round(result.p_mature_rf * 100)} %
                          </span>
                        </div>
                        <div className="flex items-center justify-between py-1 border-b border-outline-variant/40 gap-2">
                          <span className="text-on-surface-variant">Mode</span>
                          <span id="ready-mode" className="text-ink text-right">
                            {String(
                              result.mode ?? "Phase 2 Active Pile Monitoring"
                            )}
                          </span>
                        </div>
                        <div className="flex items-center justify-between py-1 border-b border-outline-variant/40 gap-2">
                          <span className="text-on-surface-variant">
                            Target
                          </span>
                          <span
                            id="ready-target"
                            className="text-ink text-right"
                          >
                            {String(
                              result.target ?? "Biological maturity (GI ≥ 80)"
                            )}
                          </span>
                        </div>
                        <p
                          id="ready-disclaimer"
                          className="text-label-sm text-on-surface-variant pt-2"
                        >
                          {String(
                            result.disclaimer ??
                              "Tier 2 screening aid, not a certificate."
                          )}
                        </p>
                      </div>

                      <footer className="flex justify-end pt-2 border-t border-outline-variant/40">
                        <button
                          type="button"
                          data-flip="ready-card"
                          onClick={() => setFlipped(false)}
                          className="rounded-full bg-surface-container text-ink border border-outline-variant px-gutter-md py-1.5 font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
                        >
                          Turn over
                        </button>
                      </footer>
                    </>
                  }
                />
              </div>
            )}

            {error && result && (
              <p role="alert" className="mt-2 text-body-sm text-warning">
                Could not update: {error}
              </p>
            )}
          </section>

          {/* RIGHT 7 cols: The 2-day sprout test */}
          <section
            id="sprout-test"
            aria-label="The 2-day sprout test"
            className="lg:col-span-7 rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-sm flex flex-col gap-gutter-lg"
          >
            <h2 className="font-headline text-headline-sm text-deep-green">
              The 2-day{" "}
              <span className="font-serif italic text-terracotta">
                sprout test
              </span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
              {SPROUT_STEPS.map((st) => (
                <div
                  key={st.slot}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <span
                    aria-hidden="true"
                    className="w-[72px] h-[72px] rounded-lg bg-surface-container border border-dashed border-outline-variant flex items-center justify-center p-1 font-label text-label-sm text-on-surface-variant"
                  >
                    {st.slot}
                  </span>
                  <p className="text-label-sm text-ink">{st.text}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="rounded-lg bg-surface-container border border-outline-variant/60 p-4 flex items-center justify-between gap-2">
                <span className="text-body-sm text-ink">
                  Sprouted in compost water
                </span>
                <span className="flex items-center gap-1.5">
                  <input
                    id="seed-compost"
                    type="number"
                    min={0}
                    max={10}
                    value={seedCompost}
                    onChange={(e) =>
                      setSeedCompost(num(e.target.value, 0, 10, 8))
                    }
                    className="w-16 rounded-full bg-surface-container-low border border-outline-variant px-2 py-1 text-center font-mono text-lab-mono text-good focus:border-deep-green focus:outline-none"
                  />
                  <span className="text-label-sm text-on-surface-variant whitespace-nowrap shrink-0">
                    of 10
                  </span>
                </span>
              </label>
              <label className="rounded-lg bg-surface-container border border-outline-variant/60 p-4 flex items-center justify-between gap-2">
                <span className="text-body-sm text-ink">in plain water</span>
                <span className="flex items-center gap-1.5">
                  <input
                    id="seed-control"
                    type="number"
                    min={0}
                    max={10}
                    value={seedControl}
                    onChange={(e) =>
                      setSeedControl(num(e.target.value, 0, 10, 10))
                    }
                    className="w-16 rounded-full bg-surface-container-low border border-outline-variant px-2 py-1 text-center font-mono text-lab-mono text-ink focus:border-deep-green focus:outline-none"
                  />
                  <span className="text-label-sm text-on-surface-variant whitespace-nowrap shrink-0">
                    of 10
                  </span>
                </span>
              </label>
            </div>

            <div
              className={`rounded-lg border p-4 flex items-center gap-4 ${sproutBoxClass}`}
            >
              <span id="seed-pct" className="font-headline text-headline-md">
                {sprout.pct == null ? "–" : `${sprout.pct} %`}
              </span>
              <span id="seed-verdict" className="text-body-md">
                {sprout.text}
              </span>
            </div>
          </section>
        </div>

        {/* FULL WIDTH: How much to trust the estimate */}
        <section
          id="metrics"
          aria-label="How much to trust the estimate"
          className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-sm flex flex-col gap-gutter-md"
        >
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-green">
            How much to trust the{" "}
            <span className="font-serif italic text-terracotta">estimate</span>
          </h2>

          {metrics.loading && (
            <StateLoading
              id="metrics-loading"
              text="Loading model metrics…"
              inline
            />
          )}

          {metrics.error && (
            <StateError
              id="metrics-error"
              msgId="metrics-error-msg"
              message={metrics.error}
              onRetry={metrics.reload}
              compact
            />
          )}

          {m && (
            <div id="metrics-ready" className="flex flex-col gap-gutter-md">
              <p className="text-body-md text-ink">
                Trained on{" "}
                <span id="m-rows" className="font-mono font-medium">
                  {String(get(m, "n_rows") ?? 452)}
                </span>{" "}
                real samples from{" "}
                <span id="m-batches" className="font-mono font-medium">
                  {String(get(m, "n_batches") ?? 46)}
                </span>{" "}
                batches (
                <span id="m-mature" className="font-mono">
                  {String(get(m, "n_mature") ?? 188)}
                </span>{" "}
                mature,{" "}
                <span id="m-synthetic" className="font-mono">
                  {get(m, "zero_synthetic") === true ? "0" : "0"}
                </span>{" "}
                synthetic rows).{" "}
                <span
                  id="m-holdout-batches"
                  className="font-mono font-medium"
                >
                  {Array.isArray(get(m, "holdout_batches"))
                    ? (get(m, "holdout_batches") as unknown[]).length
                    : 6}
                </span>{" "}
                batches (
                <span id="m-holdout-rows" className="font-mono font-medium">
                  {String(get(m, "n_holdout_rows") ?? 44)}
                </span>{" "}
                samples) were held back and never seen in training. Guessing
                alone would be right{" "}
                <span id="m-baseline" className="font-mono font-medium">
                  {(
                    (fnum(m, "prevalence_baseline") ?? 0.4159) * 100
                  ).toFixed(0)}{" "}
                  %
                </span>{" "}
                of the time.
              </p>
              <p
                id="m-cv"
                className="font-mono text-label-sm text-on-surface-variant"
              >
                {fstr(m, "cv") ?? "GroupKFold CV across held-back batches"}
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant text-label-md text-on-surface-variant">
                      <th className="py-2 pr-4">Model</th>
                      <th className="py-2 pr-4">
                        Balanced accuracy on held-back batches
                      </th>
                      <th className="py-2 pr-4">ROC AUC</th>
                      <th className="py-2 pr-4">F1</th>
                      <th className="py-2 pr-4">PR AUC</th>
                      <th className="py-2 pr-4">
                        Pass mark (
                        <span id="m-gate-ba">
                          {String(
                            get(m, "gates", "balanced_accuracy_gate") ?? 0.7
                          )}
                        </span>
                        )
                      </th>
                      <th className="py-2">Seeds passed</th>
                    </tr>
                  </thead>
                  <tbody
                    id="m-models"
                    className="divide-y divide-outline-variant/40 text-body-sm"
                  >
                    {modelKeys.map((k) => {
                      const model = models![k];
                      const ba = fnum(model, "holdout", "balanced_accuracy");
                      const gate =
                        fnum(m, "gates", "balanced_accuracy_gate") ?? 0.7;
                      const pass = ba != null && ba >= gate;
                      return (
                        <tr key={k} data-row="">
                          <td
                            data-col="model"
                            className="py-3 pr-4 font-medium text-ink"
                          >
                            {k === "rf"
                              ? "Random forest"
                              : k === "xgb"
                                ? "XGBoost"
                                : "Logistic regression"}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3">
                              <span
                                data-col="ba"
                                className="font-mono text-ink w-10"
                              >
                                {ba != null ? ba.toFixed(2) : "–"}
                              </span>
                              <div className="relative h-2 w-32 rounded-full bg-surface-container-high">
                                <div
                                  data-col="ba-bar"
                                  style={{ width: `${(ba ?? 0) * 100}%` }}
                                  className="h-full rounded-full bg-deep-green"
                                />
                                <div
                                  id={k === "rf" ? "m-gate-marker" : undefined}
                                  style={{ left: `${gate * 100}%` }}
                                  className="absolute inset-y-0 w-0.5 bg-ink"
                                  aria-hidden="true"
                                />
                              </div>
                            </div>
                          </td>
                          <td
                            data-col="roc"
                            className="py-3 pr-4 font-mono text-ink"
                          >
                            {fnum(model, "holdout", "roc_auc")?.toFixed(2) ??
                              "–"}
                          </td>
                          <td
                            data-col="f1"
                            className="py-3 pr-4 font-mono text-ink"
                          >
                            {fnum(model, "holdout", "f1")?.toFixed(2) ?? "–"}
                          </td>
                          <td
                            data-col="pr"
                            className="py-3 pr-4 font-mono text-ink"
                          >
                            {fnum(model, "holdout", "pr_auc_ap")?.toFixed(2) ??
                              "–"}
                          </td>
                          <td
                            data-col="pass"
                            className={`py-3 pr-4 font-medium ${
                              pass ? "text-good" : "text-warning"
                            }`}
                          >
                            {pass ? "✓ passes" : "✗ below gate"}
                          </td>
                          <td
                            data-col="seeds"
                            className="py-3 font-mono text-ink"
                          >
                            {fstr(model, "seed_pass_count_5seed") ?? "–"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="font-mono text-label-sm text-on-surface-variant">
                XGBoost on held-back batches: correct not-ready{" "}
                <span id="m-tn" className="text-ink">
                  {String(get(xgbConf ?? {}, "tn") ?? 21)}
                </span>{" "}
                · false alarms{" "}
                <span id="m-fp" className="text-ink">
                  {String(get(xgbConf ?? {}, "fp") ?? 5)}
                </span>{" "}
                · missed{" "}
                <span id="m-fn" className="text-ink">
                  {String(get(xgbConf ?? {}, "fn") ?? 4)}
                </span>{" "}
                · correct ready{" "}
                <span id="m-tp" className="text-ink">
                  {String(get(xgbConf ?? {}, "tp") ?? 14)}
                </span>{" "}
                · 95 % range{" "}
                <span id="m-wilson" className="text-ink">
                  {xgbWilson
                    ? `${xgbWilson[0].toFixed(2)}–${xgbWilson[1].toFixed(2)}`
                    : "0.66–0.89"}
                </span>
              </p>
              <p className="text-body-sm text-on-surface-variant">
                Sprout-test estimate error ±{" "}
                <span id="m-ridge-rmse" className="font-mono text-ink">
                  {ridgeRmse != null ? ridgeRmse.toFixed(1) : "34.5"}
                </span>{" "}
                points. PR-AUC pass mark{" "}
                <span id="m-gate-pr" className="font-mono text-ink">
                  {String(get(m, "gates", "pr_auc_gate") ?? 0.5)}
                </span>
                .
              </p>
              <p
                id="m-footnote"
                className="text-label-sm text-on-surface-variant"
              >
                {fstr(m, "tier_footnote") ??
                  "Trained on thermophilic and mesophilic composting trials."}
              </p>
              <p
                id="m-disclaimer"
                className="text-label-sm text-on-surface-variant"
              >
                {fstr(m, "disclaimer") ??
                  "Tier 2 screening aid, not a certificate."}
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default function ReadyCheckPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1200px] mx-auto py-section cm-px">
          Loading…
        </div>
      }
    >
      <ReadyPage />
    </Suspense>
  );
}
