"use client";

import { useState } from "react";
import type { Recipe, RecipeContribution } from "../../lib/types";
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

const SHARE_COLORS = [
  "#2D6A4F",
  "#D55E00",
  "#C9A227",
  "#2D5F7A",
  "#8C3B2E",
  "#6B8F71",
  "#7A5C3E",
  "#4C6A92",
];

function SourceBar({
  label,
  rows,
  field,
  greenPct,
  brownPct,
}: {
  label: string;
  rows: RecipeContribution[];
  field: "carbon_share_pct" | "nitrogen_share_pct";
  greenPct: number;
  brownPct: number;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 text-label-sm">
        <span className="text-ink font-medium">{label}</span>
        <span className="font-mono text-on-surface-variant">
          {brownPct.toFixed(0)} % browns · {greenPct.toFixed(0)} % greens
        </span>
      </div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-container-high">
        {rows.map((row, i) =>
          row[field] > 0 ? (
            <span
              key={row.ingredient_id}
              data-col={field === "carbon_share_pct" ? "c-seg" : "n-seg"}
              title={`${row.ingredient_name}: ${row[field].toFixed(1)} % of ${label.toLowerCase()}`}
              style={{
                width: `${row[field]}%`,
                backgroundColor: SHARE_COLORS[i % SHARE_COLORS.length],
              }}
            />
          ) : null
        )}
      </div>
    </div>
  );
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
  const sources = recipe.contributions?.by_ingredient ?? [];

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

            <div className="flex flex-col gap-2 pt-1" data-block="contributions">
              <span className="text-label-sm font-medium text-on-surface-variant">
                Where the carbon and nitrogen come from
              </span>
              <SourceBar
                label="Carbon"
                rows={sources}
                field="carbon_share_pct"
                greenPct={recipe.contributions.carbon_green_pct}
                brownPct={recipe.contributions.carbon_brown_pct}
              />
              <SourceBar
                label="Nitrogen"
                rows={sources}
                field="nitrogen_share_pct"
                greenPct={recipe.contributions.nitrogen_green_pct}
                brownPct={recipe.contributions.nitrogen_brown_pct}
              />
              <ul className="flex flex-col gap-1 text-label-sm">
                {sources.slice(0, 6).map((row, i) => (
                  <li
                    key={row.ingredient_id}
                    data-row="source"
                    className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-2"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor: SHARE_COLORS[i % SHARE_COLORS.length],
                        }}
                      />
                      <span data-col="source-name" className="truncate">
                        {row.ingredient_name}
                      </span>
                    </span>
                    <span className="font-mono text-on-surface-variant">
                      {row.wet_share_pct.toFixed(0)} % mix
                    </span>
                    <span className="font-mono text-ink">
                      <span data-col="source-c">{row.carbon_share_pct.toFixed(1)}</span> % C
                    </span>
                    <span className="font-mono text-ink">
                      <span data-col="source-n">{row.nitrogen_share_pct.toFixed(1)}</span> % N
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-label-sm text-on-surface-variant">
                Shares are of dry carbon and dry nitrogen, from the same mass
                balance as the C/N ratio.
              </p>
            </div>

            <div className="flex flex-col gap-1.5 pt-1" data-block="leave-one-out">
              <span className="text-label-sm font-medium text-on-surface-variant">
                Leave-one-out: remove one scrap
              </span>
              <p className="text-label-sm text-on-surface-variant">
                A positive change means the blend scores worse without that scrap.
              </p>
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
            {(unit === "handfuls" || unit === "cups") && (
              <p className="text-label-sm text-on-surface-variant">
                Assuming 1 {unit === "handfuls" ? "handful" : "cup"} ≈{" "}
                {unit === "handfuls" ? "50 g" : "150 g"} of scraps.
              </p>
            )}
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
