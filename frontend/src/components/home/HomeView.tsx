"use client";

import { useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import {
  getIngredients,
  getMlMetrics,
  getPlants,
  postDigitalTwin,
} from "../../lib/api";
import type { TwinResult } from "../../lib/types";
import { Hero } from "./Hero";
import { HomeCounts } from "./HomeCounts";
import { HomeTwin, type HomeTwinData } from "./HomeTwin";
import { Journey } from "./Journey";
import { SymptomDoctor } from "./SymptomDoctor";

const asNum = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

function toTwinData(r: TwinResult): HomeTwinData {
  return {
    peak: r.max_temperature_c,
    days55: r.days_above_55c,
    settle: r.stabilization_day,
    trajectory: r.trajectory,
  };
}

export default function HomeView() {
  const [symptom, setSymptom] = useState("wet");

  const ingredients = useAsync(() => getIngredients(), []);
  const plants = useAsync(() => getPlants(), []);
  const metrics = useAsync(() => getMlMetrics(), []);
  const twin = useAsync(
    () =>
      postDigitalTwin({
        wet_mass_kg: 20,
        moisture_pct: 58,
        duration_days: 45,
        ambient_temp_c: 26,
        insulation: "moderate",
      }).then((r) => r as unknown as TwinResult),
    []
  );

  const countsLoading =
    ingredients.loading || plants.loading || metrics.loading;
  const countsErrMsg: string | null = countsLoading
    ? null
    : ingredients.error ?? plants.error ?? metrics.error;

  const m = metrics.data as unknown as Record<string, unknown> | null;
  const countsData = {
    ingredients: ingredients.data
      ? typeof ingredients.data.count === "number"
        ? ingredients.data.count
        : null
      : null,
    plants: plants.data
      ? typeof plants.data.count === "number"
        ? plants.data.count
        : null
      : null,
    rows: m ? asNum(m.n_rows) : null,
    batches: m ? asNum(m.n_batches) : null,
  };

  const twinData: HomeTwinData | null = twin.data
    ? toTwinData(twin.data)
    : null;

  const fixPile = (v: string) => {
    setSymptom(v);
    requestAnimationFrame(() => {
      document
        .getElementById("symptom-doctor")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <main data-page="home">
      <Hero
        symptom={symptom}
        onSymptomChange={setSymptom}
        onFixPile={fixPile}
      />
      <HomeCounts
        data={countsData}
        loading={countsLoading}
        error={countsErrMsg}
        onRetry={() => {
          ingredients.reload();
          plants.reload();
          metrics.reload();
        }}
      />
      <Journey />
      <HomeTwin
        data={twinData}
        loading={twin.loading}
        error={twin.error}
        onRetry={twin.reload}
      />
      <SymptomDoctor value={symptom} onChange={setSymptom} />
    </main>
  );
}
