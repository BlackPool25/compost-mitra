"use client";

import { useState } from "react";
import type { Recipe } from "../../lib/types";
import { CardWrapper } from "../ShellHelpers";

export interface TargetInfo {
  npk: [number, number, number];
  phRange: [number, number];
}

function frontVerdict(r: Recipe): string {
  const p = (r.ml_prediction.rf.p_mature + r.ml_prediction.xgb.p_mature) / 2;
  const gi = r.ml_prediction.rf.gi_estimate;
  if (p >= 0.65 && gi >= 80)
    return "Looking ready. The sprout test should confirm it.";
  if (p >= 0.4)
    return "About even odds. Do the 2-day sprout test to be sure.";
  return "Probably not ready yet. Give it more time and turn it weekly.";
}

export function RecipeCard({
  recipe,
  names,
  unit,
  have,
}: {
  recipe: Recipe;
  names: Record<string, string>;
  unit: string;
  have?: Record<string, number>;
  target: TargetInfo;
  index: number;
}) {
  const [flipped, setFlipped] = useState(false);
  const c = recipe.constituents;
  const ml = recipe.ml_prediction;
  const ids = Object.keys(recipe.quantities);
  const maxDelta = Math.max(
    0.0001,
    ...recipe.loo_sensitivities.map((l) => Math.abs(l.delta))
  );

  const gradeBadge = c.heuristic_grade.includes("A")
    ? "bg-good-container text-on-good-container"
    : c.heuristic_grade.includes("B")
      ? "bg-caution-container text-on-caution-container"
      : "bg-warning-container text-on-warning-container";

  return (
    <CardWrapper
      dataRow
      flipped={flipped}
      minHeightClass="min-h-[520px]"
      paddingClass="p-gutter-lg"
      front={
        <>
          <div className="flex flex-col gap-gutter-md min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  data-col="rank"
                  className="rounded-full bg-deep-green text-on-deep-green px-2.5 py-0.5 font-mono text-label-sm shrink-0"
                >
                  #{recipe.rank}
                </span>
                <h3
                  data-col="title"
                  className="font-headline text-headline-sm text-deep-green truncate"
                >
                  {recipe.title}
                </h3>
              </div>
              <span className="text-label-sm text-on-surface-variant shrink-0">
                fits{" "}
                <span
                  data-col="score"
                  className="rounded-full bg-good-container text-on-good-container px-2.5 py-0.5 font-mono font-medium tabular-nums"
                >
                  {recipe.score_pct.toFixed(1)} %
                </span>
              </span>
            </div>

            <div className="flex flex-col gap-2 min-w-0">
              <span className="text-label-md font-medium text-on-surface-variant">
                Mix this
              </span>
              <ul data-list="qty" className="flex flex-col gap-2">
                {ids.map((id) => {
                  const qty = recipe.quantities[id] ?? 0;
                  const share = recipe.weight_percentages[id] ?? 0;
                  const said = have?.[id];
                  return (
                    <li
                      key={id}
                      data-row=""
                      className="rounded-lg bg-surface-container px-3 py-2 flex flex-col gap-1 min-w-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-body-sm">
                        <span
                          data-col="name"
                          className="font-medium text-ink truncate"
                        >
                          {names[id] ?? id}
                        </span>
                        <span className="font-mono text-ink shrink-0 tabular-nums text-label-sm">
                          <span data-col="amount">
                            {qty.toFixed(1)} {unit}
                          </span>{" "}
                          <span className="text-on-surface-variant">
                            (<span data-col="share">{share.toFixed(1)} %</span>)
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-surface-container-high overflow-hidden">
                        <div
                          data-col="share-bar"
                          style={{
                            width: `${Math.min(100, Math.max(0, share))}%`,
                          }}
                          className="h-full rounded-full bg-deep-green"
                        />
                      </div>
                      {said != null && qty > said && (
                        <span
                          data-col="over"
                          className="text-label-sm text-caution"
                        >
                          You said you have {said} {unit}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <p data-col="verdict" className="text-body-sm text-ink">
              {frontVerdict(recipe)}
            </p>

            <dl className="flex flex-col gap-1 text-body-sm border-t border-outline-variant/40 pt-2">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-on-surface-variant">
                  C:N{" "}
                  <span data-col="cn" className="font-mono text-ink">
                    {c.cn_ratio.toFixed(1)} : 1
                  </span>
                </dt>
                <dd
                  data-col="cn-ok"
                  className={c.is_cn_optimal ? "text-good" : "text-caution"}
                >
                  {c.is_cn_optimal
                    ? "✓ in range"
                    : "! outside the 25–35 range"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-on-surface-variant">
                  wetness{" "}
                  <span data-col="moist" className="font-mono text-ink">
                    {c.moisture_pct.toFixed(1)} %
                  </span>
                </dt>
                <dd
                  data-col="moist-ok"
                  className={c.is_moist_optimal ? "text-good" : "text-caution"}
                >
                  {c.is_moist_optimal
                    ? "✓ in range"
                    : c.moisture_pct > 65
                      ? "! A bit wet"
                      : "! A bit dry"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-on-surface-variant">
                  pH{" "}
                  <span data-col="ph" className="font-mono text-ink">
                    {c.ph.toFixed(2)}
                  </span>
                </dt>
                <dd
                  data-col="ph-ok"
                  className={c.is_ph_optimal ? "text-good" : "text-caution"}
                >
                  {c.is_ph_optimal
                    ? "✓ in range"
                    : "! outside the plant's pH range"}
                </dd>
              </div>
            </dl>
          </div>

          <footer className="flex justify-end pt-2 border-t border-outline-variant/40">
            <button
              type="button"
              data-flip=""
              onClick={() => setFlipped(true)}
              aria-label={`Turn over ${recipe.title}`}
              className="rounded-full bg-surface-container text-ink border border-outline-variant px-gutter-md py-1.5 font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              Turn over
            </button>
          </footer>
        </>
      }
      back={
        <>
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-deep-green font-semibold">
                Lab numbers
              </span>
              <span
                data-col="grade"
                className={`rounded-full px-2.5 py-0.5 font-mono text-label-sm ${gradeBadge}`}
              >
                {c.heuristic_grade.replace("GRADE_", "Grade ")}
              </span>
            </div>

            <p className="font-mono text-label-sm text-ink">
              N <span data-col="n">{c.nitrogen_pct.toFixed(2)} %</span> · P{" "}
              <span data-col="p">{c.phosphorus_pct.toFixed(2)} %</span> · K{" "}
              <span data-col="k">{c.potassium_pct.toFixed(2)} %</span> · N-P-K
              match <span data-col="cosine">{recipe.cosine_pct.toFixed(1)} %</span>
            </p>

            <p data-col="why" className="text-body-sm text-on-surface-variant">
              {recipe.why_chosen}
            </p>

            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-label-sm font-medium text-on-surface-variant">
                What matters most
              </span>
              <ul data-list="loo" className="flex flex-col gap-1.5">
                {recipe.loo_sensitivities.map((l) => (
                  <li
                    key={l.ingredient_id}
                    data-row=""
                    className="flex flex-col gap-1 text-label-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span data-col="name" className="text-ink font-medium">
                        {l.ingredient_name}
                      </span>
                      <span className="font-mono text-on-surface-variant">
                        <span data-col="delta">{l.delta.toFixed(2)}</span> ·{" "}
                        <span data-col="meaning">{l.interpretation}</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface-container-high overflow-hidden">
                      <div
                        data-col="delta-bar"
                        style={{
                          width: `${(Math.abs(l.delta) / maxDelta) * 100}%`,
                        }}
                        className="h-full rounded-full bg-terracotta"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-label-sm text-on-surface-variant pt-1">
              Ready by day {ml.inputs.day}? XGBoost{" "}
              <span data-col="xgb" className="font-mono text-ink">
                {(ml.xgb.p_mature * 100).toFixed(0)} %
              </span>{" "}
              · Random forest{" "}
              <span data-col="rf" className="font-mono text-ink">
                {(ml.rf.p_mature * 100).toFixed(0)} %
              </span>{" "}
              · sprout-test estimate{" "}
              <span data-col="gi" className="font-mono text-ink">
                {ml.rf.gi_estimate.toFixed(1)}
              </span>{" "}
              (ready at 80)
            </p>
            <p className="text-label-sm text-on-surface-variant">
              Server note:{" "}
              <span data-col="consensus">{ml.consensus}</span>
            </p>
            <p className="text-label-sm text-on-surface-variant">
              Rough monthly figure:{" "}
              <span data-col="kg-mo" className="font-mono">
                {recipe.benefits.kg_mo.toFixed(0)} kg
              </span>{" "}
              ·{" "}
              <span data-col="rs-mo" className="font-mono">
                ₹{recipe.benefits.rs_mo.toFixed(0)}
              </span>{" "}
              ·{" "}
              <span data-col="co2e" className="font-mono">
                {recipe.benefits.co2e.toFixed(0)} kg
              </span>{" "}
              CO₂e
            </p>
          </div>

          <footer className="flex justify-end pt-2 border-t border-outline-variant/40">
            <button
              type="button"
              data-flip=""
              onClick={() => setFlipped(false)}
              aria-label={`Turn back ${recipe.title}`}
              className="rounded-full bg-surface-container text-ink border border-outline-variant px-gutter-md py-1.5 font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              Turn over
            </button>
          </footer>
        </>
      }
    />
  );
}
