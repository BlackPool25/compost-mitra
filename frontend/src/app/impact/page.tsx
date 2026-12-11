"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import { ApiError, getApiBase, postBalanceWaste } from "../../lib/api";
import { describeError, fmt, gradeLabel, loadIngredients } from "../../lib/data";
import type { BalanceResult } from "../../lib/types";
import { estimate } from "../../components/impact/estimate";
import {
  CardWrapper,
  PageBanner,
  StateError,
  StateLoading,
} from "../../components/ShellHelpers";

const DEBOUNCE_MS = 450;

const PRESETS: { id: string; label: string; masses: Record<string, number> }[] =
  [
    {
      id: "family",
      label: "Family of 4",
      masses: {
        vegetable_scraps: 12,
        banana_peel: 3,
        tea_waste: 3,
        cooked_rice: 4,
        coffee_grounds: 2,
        eggshell: 2,
      },
    },
    {
      id: "hostel",
      label: "Hostel floor",
      masses: {
        vegetable_scraps: 40,
        cooked_rice: 15,
        tea_waste: 8,
        dry_leaves: 10,
      },
    },
    {
      id: "eatery",
      label: "Small eatery",
      masses: {
        vegetable_scraps: 120,
        cooked_rice: 30,
        onion_peels: 10,
        banana_peel: 10,
      },
    },
  ];

interface Carbon {
  landfill: number;
  composting: number;
  soil: number;
  fert: number;
  compost?: number;
  rupees?: number;
  server: boolean;
}

function apiMessage(e: unknown): string {
  if (e instanceof ApiError) {
    let detail = "";
    try {
      const j = JSON.parse(e.body) as { detail?: unknown };
      detail =
        typeof j.detail === "string"
          ? j.detail
          : j.detail
            ? JSON.stringify(j.detail)
            : "";
    } catch {
      detail = e.body.slice(0, 200);
    }
    if (e.status === 400 || e.status === 422) {
      return `The balancer rejected this mix${
        detail ? `: ${detail}` : "."
      } Try adjusting the amounts or adding different items.`;
    }
    return `${describeError(e)}${detail ? `: ${detail}` : ""}`;
  }
  return describeError(e);
}

function ImpactContent() {
  const ing = useAsync(loadIngredients);
  const [masses, setMasses] = useState<Record<string, number>>({});
  const [preset, setPreset] = useState<string>("family");
  const [result, setResult] = useState<BalanceResult | null>(null);
  const [carbon, setCarbon] = useState<Carbon | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [retry, setRetry] = useState(0);
  const seeded = useRef(false);
  const reqId = useRef(0);

  useEffect(() => {
    if (!ing.data || seeded.current) return;
    seeded.current = true;
    const ids = new Set(ing.data.map((i) => i.id));
    const seed: Record<string, number> = {};
    for (const [k, v] of Object.entries(PRESETS[0].masses))
      if (ids.has(k)) seed[k] = v;
    setMasses(seed);
  }, [ing.data]);

  const clean = useMemo(() => {
    const o: Record<string, number> = {};
    for (const [k, v] of Object.entries(masses)) if (v > 0) o[k] = v;
    return o;
  }, [masses]);
  const key = JSON.stringify(clean);
  const wasteKg = Object.values(clean).reduce((a, b) => a + b, 0);

  useEffect(() => {
    const id = ++reqId.current;
    const payload = JSON.parse(key) as Record<string, number>;
    if (Object.keys(payload).length === 0) {
      setResult(null);
      setCarbon(null);
      setError(null);
      setBusy(false);
      return;
    }
    setBusy(true);
    const t = setTimeout(() => {
      postBalanceWaste({ waste_masses_kg: payload })
        .then((res) => {
          if (id !== reqId.current) return;
          const r = res as unknown as BalanceResult;
          if (r.success === false) {
            setResult(null);
            setCarbon(null);
            setError(
              r.status_message ||
                "The balancer could not find a recipe for this mix."
            );
            return;
          }
          setResult(r);
          setError(null);
          const est = estimate(payload);
          fetch(`${getApiBase()}/api/carbon-ledger`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ waste_masses_kg: payload }),
          })
            .then((resp) => {
              if (id !== reqId.current) return;
              if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
              return resp.json();
            })
            .then((j: unknown) => {
              if (id !== reqId.current) return;
              const o = (j ?? {}) as Record<string, unknown>;
              const asN = (v: unknown) =>
                typeof v === "number" && Number.isFinite(v) ? v : NaN;
              const pick = (...keys: string[]) => {
                for (const k of keys) {
                  const n = asN(o[k]);
                  if (Number.isFinite(n)) return n;
                }
                return NaN;
              };
              const landfill = pick(
                "landfill_baseline_ghg_kg_co2e",
                "landfill_co2e",
                "landfill",
                "landfillCo2eMo"
              );
              const composting = pick(
                "compost_fugitive_ghg_kg_co2e",
                "composting_co2e",
                "composting",
                "fugitive",
                "fugitiveCo2eMo"
              );
              const soil = pick(
                "soil_carbon_sequestration_kg_co2e",
                "soil_carbon_credit",
                "soil",
                "soilCreditMo"
              );
              const fert = pick(
                "fertilizer_offset_kg_co2e",
                "fert_offset",
                "fert",
                "fertOffsetMo"
              );
              const compost = pick("finished_compost_mass_kg");
              const rupees = pick("rupees", "nursery_value_rs");
              if (
                [landfill, composting, soil, fert].some(
                  (n) => !Number.isFinite(n)
                )
              ) {
                setCarbon({
                  landfill: est.landfillCo2eMo,
                  composting: est.fugitiveCo2eMo,
                  soil: est.soilCreditMo,
                  fert: est.fertOffsetMo,
                  server: false,
                });
              } else {
                setCarbon({
                  landfill,
                  composting,
                  soil,
                  fert,
                  compost: Number.isFinite(compost) ? compost : undefined,
                  rupees: Number.isFinite(rupees) ? rupees : undefined,
                  server: true,
                });
              }
            })
            .catch(() => {
              if (id !== reqId.current) return;
              setCarbon({
                landfill: est.landfillCo2eMo,
                composting: est.fugitiveCo2eMo,
                soil: est.soilCreditMo,
                fert: est.fertOffsetMo,
                server: false,
              });
            });
        })
        .catch((e: unknown) => {
          if (id !== reqId.current) return;
          setResult(null);
          setCarbon(null);
          setError(apiMessage(e));
        })
        .finally(() => {
          if (id === reqId.current) setBusy(false);
        });
    }, DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [key, retry]);

  const names = useMemo(
    () => new Map((ing.data ?? []).map((i) => [i.id, i.name])),
    [ing.data]
  );

  const ledgerIds = Object.keys(clean);
  const addOptions = useMemo(
    () =>
      (ing.data ?? [])
        .filter((i) => !(i.id in clean))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [ing.data, clean]
  );
  const [addId, setAddId] = useState<string>("");

  const recs: string[] = useMemo(() => {
    if (!result) return [];
    const list = Array.isArray(result.recommendations)
      ? result.recommendations.filter(Boolean)
      : [];
    if (list.length > 0) return list.map(String);
    return result.status_message ? [result.status_message] : [];
  }, [result]);

  const props = (result?.blend_properties ?? {}) as {
    cn?: number;
    moist_pct?: number;
    heuristic_grade?: string;
  };
  const total =
    typeof result?.total_mass_kg === "number" ? result.total_mass_kg : wasteKg;
  const cn = typeof props.cn === "number" ? props.cn : NaN;
  const moist = typeof props.moist_pct === "number" ? props.moist_pct : NaN;
  const grade =
    typeof props.heuristic_grade === "string"
      ? gradeLabel(props.heuristic_grade)
      : "–";

  const compostKg = carbon?.compost ?? wasteKg * 0.5;
  const rupees = carbon?.rupees ?? compostKg * 22.5;
  const net = carbon
    ? carbon.landfill - carbon.composting + carbon.soil + carbon.fert
    : NaN;
  const km = net / 0.192;
  const trees = net / 60;
  const maxBar = Math.max(carbon?.landfill ?? 0, carbon?.composting ?? 0, 0.001);

  const summary = `This month our household composted ${fmt(
    wasteKg,
    0
  )} kg of kitchen scraps, making about ${fmt(
    compostKg,
    1
  )} kg of compost (worth ₹${fmt(rupees, 0)}) and avoiding ${fmt(
    net,
    1
  )} kg CO₂e.`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = summary;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p || !ing.data) return;
    const ids = new Set(ing.data.map((i) => i.id));
    const next: Record<string, number> = {};
    for (const [k, v] of Object.entries(p.masses)) if (ids.has(k)) next[k] = v;
    setPreset(id);
    setMasses(next);
  };

  const hasWaste = wasteKg > 0;
  const showReady = hasWaste && !busy && !error && result;
  const methodSource = carbon
    ? carbon.server
      ? "Calculated by the CompostMitra server using IPCC 2006 + US EPA WARM factors."
      : "Calculated in browser using IPCC 2006 + US EPA WARM factors."
    : "";

  return (
    <div data-page="impact">
      <PageBanner
        title="Your"
        accent="impact."
        lead="What a month of composting adds up to: rubbish kept out, compost made, climate gas avoided."
      />

      <main className="max-w-[1200px] mx-auto py-section cm-px grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* LEFT 5 cols: Setup Section */}
        <section
          id="imp-setup-section"
          aria-label="Monthly waste"
          className="lg:col-span-5 rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-sm"
        >
          {ing.loading && (
            <StateLoading
              id="imp-setup-loading"
              text="Loading scraps…"
              inline
            />
          )}

          {ing.error && (
            <StateError
              id="imp-setup-error"
              msgId="imp-setup-error-msg"
              message={ing.error}
              onRetry={ing.reload}
              compact
            />
          )}

          {ing.data && (
            <div id="imp-setup-ready" className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-sm text-deep-green">
                In a month, we throw out
              </h2>

              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Examples"
              >
                {PRESETS.map((p) => {
                  const active = preset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      data-preset={p.id}
                      aria-pressed={active}
                      onClick={() => applyPreset(p.id)}
                      className={`rounded-full border border-outline-variant px-3.5 py-1.5 font-label text-label-md cursor-pointer transition-colors ${
                        active
                          ? "bg-deep-green text-on-deep-green border-deep-green"
                          : "bg-surface-container text-ink hover:bg-surface-container-high"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <ul id="imp-ledger" className="flex flex-col gap-2 pt-1 list-none m-0 p-0">
                {ledgerIds.map((id) => (
                  <li
                    key={id}
                    data-row=""
                    className="flex items-center justify-between gap-3 rounded-lg bg-surface-container border border-outline-variant/60 px-4 py-2.5"
                  >
                    <span
                      data-col="name"
                      className="text-body-md font-medium text-ink"
                    >
                      {names.get(id) ?? id}
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        data-col="qty"
                        type="number"
                        step={0.5}
                        min={0}
                        value={clean[id] ?? 0}
                        aria-label={`${names.get(id) ?? id} monthly weight in kg`}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          setPreset("");
                          setMasses((m) => ({
                            ...m,
                            [id]: Number.isFinite(v) && v > 0 ? v : 0,
                          }));
                        }}
                        className="w-20 rounded-full bg-surface-container-low border border-outline-variant px-3 py-1 text-center font-mono text-lab-mono text-ink focus:border-deep-green focus:outline-none"
                      />
                      <span className="font-mono text-label-sm text-on-surface-variant">
                        kg
                      </span>
                      <button
                        data-col="remove"
                        type="button"
                        aria-label={`Remove ${names.get(id) ?? id}`}
                        onClick={() => {
                          setPreset("");
                          setMasses((m) => {
                            const n = { ...m };
                            delete n[id];
                            return n;
                          });
                        }}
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
                  id="imp-add"
                  aria-label="Add a scrap"
                  value={addId}
                  onChange={(e) => setAddId(e.target.value)}
                  className="rounded-full bg-surface-container border border-outline-variant px-4 py-1.5 text-body-md text-ink focus:border-deep-green focus:outline-none"
                >
                  <option value="">Choose…</option>
                  {(addOptions.length > 0 ? addOptions : ing.data).map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                    </option>
                  ))}
                </select>
                <button
                  id="imp-add-btn"
                  type="button"
                  disabled={!addId}
                  onClick={() => {
                    if (!addId) return;
                    setPreset("");
                    setMasses((m) => ({
                      ...m,
                      [addId]: (m[addId] ?? 0) + 1,
                    }));
                    setAddId("");
                  }}
                  className="rounded-full bg-surface-container text-deep-green border border-outline-variant px-4 py-1.5 font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer disabled:opacity-50"
                >
                  + Add
                </button>
              </div>

              <p className="pt-2 border-t border-outline-variant/40 text-body-md text-on-surface-variant">
                Total{" "}
                <span id="imp-total" className="font-mono text-ink font-semibold">
                  {fmt(wasteKg, 1)} kg a month
                </span>
              </p>
            </div>
          )}
        </section>

        {/* RIGHT 7 cols: Impact Results */}
        <section
          id="imp-results"
          aria-label="Results"
          className="lg:col-span-7 flex flex-col gap-gutter-lg"
        >
          {!hasWaste && (
            <div
              id="imp-empty"
              className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl text-body-md text-on-surface-variant"
            >
              Add what your home throws out in a month.
            </div>
          )}

          {hasWaste && busy && (
            <StateLoading id="imp-loading" text="Adding it up…" />
          )}

          {hasWaste && error && !busy && (
            <StateError
              id="imp-error"
              msgId="imp-error-msg"
              message={error}
              onRetry={() => setRetry((n) => n + 1)}
            />
          )}

          {showReady && carbon && (
            <div id="imp-ready" className="flex flex-col gap-gutter-lg">
              {/* To compost it well */}
              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
                <h2 className="font-headline text-headline-sm text-deep-green">
                  To compost it well
                </h2>
                <ul
                  id="imp-recs"
                  className="list-disc pl-5 text-body-md text-ink flex flex-col gap-1"
                >
                  {recs.map((r, i) => (
                    <li key={i} data-row="">
                      <span data-col="text">{r}</span>
                    </li>
                  ))}
                </ul>
                <p className="font-mono text-label-sm text-on-surface-variant pt-1">
                  Monthly pile{" "}
                  <span id="imp-balanced-total" className="text-ink">
                    {fmt(total, 1)} kg
                  </span>{" "}
                  · C:N{" "}
                  <span id="imp-cn" className="text-ink">
                    {Number.isFinite(cn) ? `${fmt(cn, 1)} : 1` : "–"}
                  </span>{" "}
                  · wetness{" "}
                  <span id="imp-moist" className="text-ink">
                    {Number.isFinite(moist) ? `${fmt(moist, 1)} %` : "–"}
                  </span>{" "}
                  ·{" "}
                  <span id="imp-grade" className="text-ink">
                    {grade}
                  </span>
                </p>
              </div>

              {/* Estimate for one month */}
              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
                <h2 className="font-label text-label-lg text-on-surface-variant">
                  Estimate for one month
                </h2>
                <p className="font-headline text-headline-sm md:text-headline-md text-deep-green text-pretty">
                  <span
                    id="imp-diverted"
                    className="text-display-md-mobile md:text-display-md text-deep-green font-light"
                  >
                    {fmt(wasteKg, 0)} kg
                  </span>{" "}
                  kept out of the landfill (
                  <span
                    id="imp-diverted-year"
                    className="font-mono text-body-lg text-ink"
                  >
                    {fmt(wasteKg * 12, 0)} kg
                  </span>{" "}
                  a year)
                </p>
                <p className="font-headline text-headline-sm md:text-headline-md text-ink text-pretty">
                  About{" "}
                  <span
                    id="imp-compost"
                    className="text-display-md-mobile md:text-display-md text-good font-light"
                  >
                    {fmt(compostKg, 1)} kg
                  </span>{" "}
                  of compost, worth about{" "}
                  <span
                    id="imp-rupees"
                    className="font-semibold text-deep-green"
                  >
                    ₹{fmt(rupees, 0)}
                  </span>{" "}
                  at ₹22.5 a kg
                </p>
                <p className="font-headline text-headline-sm md:text-headline-md text-ink text-pretty">
                  About{" "}
                  <span
                    id="imp-net"
                    className="text-display-md-mobile md:text-display-md text-terracotta font-light"
                  >
                    {fmt(net, 1)} kg CO₂e
                  </span>{" "}
                  of climate gas avoided, like not driving{" "}
                  <span id="imp-km" className="font-semibold">
                    {fmt(km, 0)} km
                  </span>{" "}
                  (≈{" "}
                  <span id="imp-trees" className="font-mono text-body-lg">
                    {fmt(trees, 2)}
                  </span>{" "}
                  urban trees for a year)
                </p>
              </div>

              {/* Flip card */}
              <CardWrapper
                id="imp-card"
                flipped={flipped}
                minHeightClass="min-h-[280px]"
                front={
                  <>
                    <div className="flex flex-col gap-gutter-md">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-body-md">
                          <span className="text-ink">
                            If it went to landfill
                          </span>
                          <span
                            id="imp-landfill"
                            className="font-mono text-warning font-medium"
                          >
                            {fmt(carbon.landfill, 1)} kg CO₂e
                          </span>
                        </div>
                        <div className="h-3 w-full rounded-full bg-surface-container-high overflow-hidden">
                          <div
                            id="imp-landfill-bar"
                            style={{
                              width: `${(carbon.landfill / maxBar) * 100}%`,
                            }}
                            className="h-full rounded-full bg-warning"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-body-md">
                          <span className="text-ink">Composting it</span>
                          <span
                            id="imp-compost-ghg"
                            className="font-mono text-good font-medium"
                          >
                            {fmt(carbon.composting, 1)} kg CO₂e
                          </span>
                        </div>
                        <div className="h-3 w-full rounded-full bg-surface-container-high overflow-hidden">
                          <div
                            id="imp-compost-bar"
                            style={{
                              width: `${(carbon.composting / maxBar) * 100}%`,
                            }}
                            className="h-full rounded-full bg-good"
                          />
                        </div>
                      </div>

                      <p className="text-body-sm text-on-surface-variant">
                        Composting still gives off a little gas, far less than a
                        landfill.
                      </p>
                    </div>

                    <footer className="flex justify-end pt-2 border-t border-outline-variant/40">
                      <button
                        type="button"
                        data-flip="imp-card"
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
                    <div className="flex flex-col gap-gutter-sm">
                      <p className="font-mono text-body-sm text-ink">
                        Soil carbon credit{" "}
                        <span id="imp-soil" className="font-semibold">
                          {fmt(carbon.soil, 1)} kg CO₂e
                        </span>{" "}
                        · fertiliser offset{" "}
                        <span id="imp-fert" className="font-semibold">
                          {fmt(carbon.fert, 2)} kg CO₂e
                        </span>
                      </p>
                      <p className="text-label-sm text-on-surface-variant leading-relaxed">
                        IPCC 2006 first-order decay, MCF 0.8, DOCf 0.5, methane
                        fraction 0.5, 10 % surface oxidation, methane counted
                        28×, minus composting&apos;s own methane and nitrous
                        oxide, plus EPA WARM soil-carbon and fertiliser credits;
                        finished compost = half the input; car factor 0.192 kg
                        CO₂e per km.
                      </p>
                      <p
                        id="imp-method-source"
                        className="text-label-sm text-on-surface-variant"
                      >
                        {methodSource}
                      </p>
                    </div>

                    <footer className="flex justify-end pt-2 border-t border-outline-variant/40">
                      <button
                        type="button"
                        data-flip="imp-card"
                        onClick={() => setFlipped(false)}
                        className="rounded-full bg-surface-container text-ink border border-outline-variant px-gutter-md py-1.5 font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
                      >
                        Turn over
                      </button>
                    </footer>
                  </>
                }
              />

              {/* Share it */}
              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-deep-green font-semibold">
                  Share it
                </span>
                <p
                  id="imp-summary-text"
                  className="rounded-lg bg-surface-container border border-outline-variant/60 p-3 text-body-sm text-ink"
                >
                  {summary}
                </p>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-label-sm text-on-surface-variant">
                    Planning estimates, not carbon credits.
                  </span>
                  <button
                    id="imp-copy"
                    type="button"
                    onClick={copy}
                    className="rounded-full bg-deep-green text-on-deep-green px-gutter-md py-2 font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <span>{copied ? "Copied ✓" : "Copy summary"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default function ImpactPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1200px] mx-auto py-section cm-px">
          Adding it up…
        </div>
      }
    >
      <ImpactContent />
    </Suspense>
  );
}
