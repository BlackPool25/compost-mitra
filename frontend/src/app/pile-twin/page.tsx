"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { postDigitalTwin } from "../../lib/api";
import { describeError } from "../../lib/data";
import type { TwinResult } from "../../lib/types";
import { TwinChart } from "../../components/twin/TwinChart";
import {
  CardWrapper,
  PageBanner,
  StateError,
  StateLoading,
  readSavedPile,
} from "../../components/ShellHelpers";

const num = (raw: string | null, lo: number, hi: number, fb: number) => {
  const v = raw == null || raw === "" ? NaN : Number(raw);
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fb;
};

function TwinPage() {
  const params = useSearchParams();
  const [mass, setMass] = useState(() => num(params.get("mass"), 5, 200, 20));
  const [moist, setMoist] = useState(() =>
    num(params.get("moisture") ?? params.get("moist"), 30, 80, 58)
  );
  const [ambient, setAmbient] = useState(26);
  const [insulation, setInsulation] = useState("moderate");
  const [days, setDays] = useState(() => num(params.get("days"), 10, 90, 45));

  const [data, setData] = useState<TwinResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [scrub, setScrub] = useState(10);
  const [flipped, setFlipped] = useState(false);
  const reqId = useRef(0);
  const first = useRef(true);
  const hydratedFromPile = useRef(false);

  // If no query overrides are provided, seed mass/moisture from any saved pile once.
  useEffect(() => {
    if (hydratedFromPile.current) return;
    hydratedFromPile.current = true;
    if (params.get("mass") || params.get("moisture") || params.get("moist"))
      return;
    const saved = readSavedPile();
    if (saved?.totalKg && saved.totalKg >= 5 && saved.totalKg <= 200) {
      setMass(Math.round(saved.totalKg));
    }
    if (saved?.moisture && saved.moisture >= 30 && saved.moisture <= 80) {
      setMoist(Math.round(saved.moisture));
    }
  }, [params]);

  useEffect(() => {
    const id = ++reqId.current;
    const run = () => {
      setLoading(true);
      postDigitalTwin({
        wet_mass_kg: mass,
        moisture_pct: moist,
        duration_days: days,
        ambient_temp_c: ambient,
        insulation,
      })
        .then((r) => {
          if (id !== reqId.current) return;
          const res = r as unknown as TwinResult;
          if (!res || !Array.isArray(res.trajectory) || res.trajectory.length < 2)
            throw new Error("The simulation returned no trajectory.");
          setData(res);
          setError(null);
          setScrub((s) => Math.max(0, Math.min(days, s)));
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
  }, [mass, moist, ambient, insulation, days, retry]);

  const turns = useMemo(() => {
    if (!data) return [];
    const dur = data.trajectory[data.trajectory.length - 1]?.day ?? days;
    return [...data.metadata.turning_days]
      .filter((d) => d > 0 && d <= dur)
      .sort((a, b) => a - b);
  }, [data, days]);

  const scrubPoint = useMemo(() => {
    if (!data) return null;
    let best = data.trajectory[0];
    for (const p of data.trajectory)
      if (Math.abs(p.day - scrub) < Math.abs(best.day - scrub)) best = p;
    return best;
  }, [data, scrub]);

  const todo = useMemo(() => {
    if (!data) return [];
    const dur = data.trajectory[data.trajectory.length - 1]?.day ?? days;
    const items: { day: number; text: string }[] = [
      {
        day: 0,
        text: "Build the pile: mix greens and browns, water to damp like a wrung-out sponge.",
      },
    ];
    for (const d of turns) items.push({ day: d, text: "Turn it. Check wetness." });
    if (data.pfrp_compliant)
      items.push({
        day: Math.max(0, Math.round(dur / 3)),
        text: "Germ-kill stretch: pile holds above 55 °C — leave it shut.",
      });
    items.push({
      day: Math.round(data.stabilization_day),
      text: "Settles: heat falls back near the air. Turn less, keep damp.",
    });
    items.push({
      day: Math.round(dur),
      text: "Check with the sprout test before planting.",
    });
    return items
      .filter(
        (it, i, a) =>
          a.findIndex((x) => x.day === it.day && x.text === it.text) === i
      )
      .sort((a, b) => a.day - b.day);
  }, [data, turns, days]);

  const verdict = data
    ? data.pfrp_compliant
      ? `Hot enough to kill germs: ${data.consecutive_days_above_55c.toFixed(
          1
        )} days in a row above 55 °C.`
      : `Not hot enough yet: longest run ${data.consecutive_days_above_55c.toFixed(
          1
        )} day(s) above 55 °C (needs 3 in a row).`
    : "Hot enough to kill germs: 4 days in a row above 55 °C.";

  const wetNote = data
    ? data.final_moisture_pct > 60
      ? "Too wet: add dry browns when you turn it."
      : data.final_moisture_pct < 40
        ? "A bit dry: sprinkle water when you turn it."
        : "Wetness looks fine for microbes."
    : "Too wet: add dry browns when you turn it.";

  return (
    <div data-page="twin">
      <PageBanner
        title="Watch your"
        accent="pile."
        lead="A model of your pile, day by day: when it heats, when to turn it, when it settles."
      />

      <main className="max-w-[1200px] mx-auto py-section cm-px flex flex-col gap-gutter-xl">
        {/* TOP: Sentence Form */}
        <section
          id="twin-settings"
          aria-label="Pile settings"
          className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="font-headline text-headline-sm text-ink leading-relaxed flex flex-wrap items-center gap-y-2">
            <span>A</span>
            <input
              id="twin-mass"
              type="number"
              min={5}
              max={200}
              value={mass}
              onChange={(e) => setMass(num(e.target.value, 5, 200, 20))}
              aria-label="Mass in kg"
              className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
            />
            <span>kg pile,</span>
            <input
              id="twin-moist"
              type="number"
              min={30}
              max={80}
              value={moist}
              onChange={(e) => setMoist(num(e.target.value, 30, 80, 58))}
              aria-label="Wetness percent"
              className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
            />
            <span>% wet, in</span>
            <input
              id="twin-ambient"
              type="number"
              min={0}
              max={45}
              value={ambient}
              onChange={(e) => setAmbient(num(e.target.value, 0, 45, 26))}
              aria-label="Outside temperature °C"
              className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
            />
            <span>°C weather,</span>
            <select
              id="twin-insulation"
              value={insulation}
              onChange={(e) => setInsulation(e.target.value)}
              aria-label="Insulation"
              className="mx-2 rounded-full bg-surface-container border border-outline-variant px-4 py-1 text-body-md text-deep-green font-medium focus:border-deep-green focus:outline-none"
            >
              <option value="low">open (low cover)</option>
              <option value="moderate">half-covered</option>
              <option value="high">well covered</option>
            </select>
            <span>, for</span>
            <input
              id="twin-days"
              type="number"
              min={10}
              max={90}
              value={days}
              onChange={(e) => setDays(num(e.target.value, 10, 90, 45))}
              aria-label="Days"
              className="mx-2 w-20 rounded-full bg-surface-container border border-outline-variant px-3 py-1 text-center font-mono text-body-md text-ink focus:border-deep-green focus:outline-none"
            />
            <span>days.</span>
          </div>
          <button
            id="twin-reset"
            type="button"
            onClick={() => {
              setMass(20);
              setMoist(58);
              setAmbient(26);
              setInsulation("moderate");
              setDays(45);
            }}
            className="font-label text-label-md text-terracotta hover:underline cursor-pointer"
          >
            Reset
          </button>
        </section>

        {/* RESULT */}
        <section
          id="twin-result"
          aria-live="polite"
          className="flex flex-col gap-gutter-xl"
        >
          {loading && !data && (
            <StateLoading id="twin-loading" text={`Running ${days} days…`} />
          )}

          {error && !data && (
            <StateError
              id="twin-error"
              msgId="twin-error-msg"
              message={error}
              onRetry={() => setRetry((n) => n + 1)}
            />
          )}

          {data && (
            <div id="twin-ready" className="flex flex-col gap-gutter-xl">
              {/* Verdict Headline */}
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 font-label text-label-md font-medium ${
                    data.pfrp_compliant
                      ? "bg-good-container text-on-good-container"
                      : "bg-caution-container text-on-caution-container"
                  }`}
                >
                  {data.pfrp_compliant ? "✓ Germ kill" : "! Needs heat"}
                </span>
                <h2
                  id="twin-verdict"
                  className="font-headline text-headline-md text-deep-green"
                >
                  {verdict}
                </h2>
              </div>

              {/* Chart Panel + Scrubber */}
              <div className="flex flex-col gap-gutter-sm">
                <div
                  id="twin-chart"
                  role="img"
                  aria-label="Temperature by day"
                  className="h-[320px] rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg shadow-sm flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-label-sm">
                    <span className="font-label text-label-md text-on-surface-variant">
                      Temperature by day
                    </span>
                    <div className="flex items-center gap-4 text-on-surface-variant">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-0.5 bg-heat inline-block" /> Temp °C
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-0.5 border-t-2 border-dashed border-water inline-block" />{" "}
                        Wetness %
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 min-h-0">
                    <TwinChart
                      points={data.trajectory}
                      days={days}
                      turns={turns}
                      scrubDay={scrub}
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                  <input
                    id="twin-scrub"
                    type="range"
                    min={0}
                    max={days}
                    value={Math.min(scrub, days)}
                    onChange={(e) => setScrub(Number(e.target.value))}
                    aria-label="Scrub day"
                    className="w-full sm:w-2/3 accent-deep-green cursor-pointer"
                  />
                  <span
                    id="twin-scrub-label"
                    className="font-mono text-body-sm text-ink"
                  >
                    Day {scrubPoint ? Math.round(scrubPoint.day) : scrub} ·{" "}
                    {scrubPoint ? scrubPoint.temp_c.toFixed(1) : "–"} °C ·
                    wetness {scrubPoint ? scrubPoint.moist_pct.toFixed(0) : "–"}{" "}
                    %
                  </span>
                </div>
              </div>

              {/* 3x2 Grid of Plain Readings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span
                    id="twin-peak"
                    className="self-start inline-flex items-center rounded-full bg-heat-container text-on-heat-container border border-heat/40 px-3 py-0.5 font-headline text-headline-md"
                  >
                    {data.max_temperature_c.toFixed(1)} °C
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    Peak
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span
                    id="twin-days55"
                    className="font-headline text-headline-md text-deep-green"
                  >
                    {data.days_above_55c.toFixed(0)}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    days at 55 °C or more · longest run{" "}
                    <span id="twin-run55" className="font-mono text-ink">
                      {data.consecutive_days_above_55c.toFixed(1)} days
                    </span>
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span
                    id="twin-pfrp"
                    className={`font-headline text-headline-md ${
                      data.pfrp_compliant ? "text-good" : "text-caution"
                    }`}
                  >
                    {data.pfrp_compliant ? "Yes" : "No"}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    Hot enough to kill germs (3+ days in a row)
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span
                    id="twin-settle"
                    className="font-headline text-headline-md text-deep-green"
                  >
                    Day {Math.round(data.stabilization_day)}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    Settles
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span
                    id="twin-bvs"
                    className="font-headline text-headline-md text-deep-green"
                  >
                    {data.total_bvs_degraded_pct.toFixed(1)} %
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    Broken down
                  </span>
                </div>
                <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span
                    id="twin-final-moist"
                    className="font-headline text-headline-md text-water"
                  >
                    {data.final_moisture_pct.toFixed(1)} %
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    Wetness at the end ·{" "}
                    <span id="twin-wet-note" className="text-caution">
                      {wetNote}
                    </span>
                  </span>
                </div>
              </div>

              {/* Timeline + Flip Card */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
                <div className="lg:col-span-7 rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
                  <h3 className="font-headline text-headline-sm text-deep-green">
                    What to do, day by day
                  </h3>
                  <ol
                    id="twin-todo"
                    className="border-l-2 border-outline-variant pl-4 flex flex-col gap-3"
                  >
                    {todo.map((it) => (
                      <li
                        key={`${it.day}-${it.text}`}
                        data-row=""
                        className="flex items-baseline gap-3"
                      >
                        <span
                          data-col="day"
                          className="font-label text-label-lg font-semibold text-terracotta shrink-0"
                        >
                          Day {it.day}
                        </span>
                        <span data-col="text" className="text-body-md text-ink">
                          {it.text}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="lg:col-span-5">
                  <CardWrapper
                    id="twin-card"
                    flipped={flipped}
                    minHeightClass="min-h-[220px]"
                    front={
                      <>
                        <div className="flex flex-col gap-2">
                          <span className="text-label-md text-on-surface-variant">
                            Turning days
                          </span>
                          <p
                            id="twin-turns"
                            className="font-headline text-headline-md text-deep-green"
                          >
                            {turns.length ? turns.join(", ") : "—"}
                          </p>
                        </div>
                        <footer className="flex justify-end pt-2 border-t border-outline-variant/40">
                          <button
                            type="button"
                            data-flip="twin-card"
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
                        <div className="flex flex-col gap-2 text-body-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-on-surface-variant">
                              Final temperature
                            </span>
                            <span
                              id="twin-final-temp"
                              className="font-mono text-ink"
                            >
                              {data.final_temperature_c.toFixed(1)} °C
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-on-surface-variant">
                              CO₂ released
                            </span>
                            <span id="twin-co2" className="font-mono text-ink">
                              {data.cumulative_co2_kg.toFixed(1)} kg
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-on-surface-variant">
                              Pathogen log reduction
                            </span>
                            <span
                              id="twin-logred"
                              className="font-mono text-ink"
                            >
                              {Number(data.pathogen_log_reduction).toFixed(1)}{" "}
                              log₁₀ kill potential (capped)
                            </span>
                          </div>
                          <p className="text-label-sm text-on-surface-variant pt-1">
                            Kinetic model of a typical pile, not a measurement
                            of yours.
                          </p>
                        </div>
                        <footer className="flex justify-end pt-2 border-t border-outline-variant/40">
                          <button
                            type="button"
                            data-flip="twin-card"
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
              </div>

              {/* Collapsed Every day table */}
              <details className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg">
                <summary className="font-label text-label-lg text-deep-green cursor-pointer">
                  Every day
                </summary>
                <div className="pt-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant text-label-md text-on-surface-variant">
                        <th className="py-2 pr-4">Day</th>
                        <th className="py-2 pr-4">°C</th>
                        <th className="py-2">Wetness %</th>
                      </tr>
                    </thead>
                    <tbody
                      id="twin-table"
                      className="font-mono text-body-sm text-ink divide-y divide-outline-variant/40"
                    >
                      {data.trajectory.map((p) => (
                        <tr key={p.day} data-row="">
                          <td data-col="day" className="py-2 pr-4">
                            {Math.round(p.day)}
                          </td>
                          <td data-col="temp" className="py-2 pr-4">
                            {p.temp_c.toFixed(1)}
                          </td>
                          <td data-col="moist" className="py-2">
                            {p.moist_pct.toFixed(1)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>

              <div>
                <Link
                  href={`/ready-check?day=${encodeURIComponent(String(days))}`}
                  className="font-label text-label-lg text-terracotta hover:underline"
                >
                  Day {days}: is it ready? →
                </Link>
              </div>
            </div>
          )}

          {error && data && (
            <p role="alert" className="text-body-sm text-warning">
              Could not update: {error}. Showing the last successful run.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

export default function PileTwinPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1200px] mx-auto py-section cm-px">
          Loading…
        </div>
      }
    >
      <TwinPage />
    </Suspense>
  );
}
