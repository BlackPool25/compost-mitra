// Normalised data loaders. The backend returns loosely-shaped JSON (dict-keyed ingredients,
// CSV-string plant numbers); pages should use these helpers instead of raw api.ts calls.
import { getIngredients, getPlants } from "./api";
import type { Feedstock, Plant } from "./types";

let ingredientCache: Promise<Feedstock[]> | null = null;
let plantCache: Promise<Plant[]> | null = null;

const num = (v: unknown, fallback = 0): number => {
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : fallback;
};

export function loadIngredients(): Promise<Feedstock[]> {
  if (!ingredientCache) {
    ingredientCache = getIngredients()
      .then((res) => {
        const raw = res.ingredients as unknown;
        const rows: Record<string, unknown>[] = Array.isArray(raw)
          ? (raw as Record<string, unknown>[])
          : Object.entries(raw as Record<string, Record<string, unknown>>)
              // The API repeats some entries under alias keys (grass, veg_scraps) whose payload
              // carries the canonical id. Keep only the canonical key.
              .filter(([key, v]) => v.id === undefined || v.id === key)
              .map(([id, v]) => ({ ...v, id }));
        return rows.map((r) => ({
          id: String(r.id),
          name: String(r.name ?? r.id),
          group: String(r.group ?? ""),
          C: num(r.C),
          N: num(r.N),
          N_pct: num(r.N_pct),
          P_pct: num(r.P_pct),
          K_pct: num(r.K_pct),
          moist_pct: num(r.moist_pct),
          dph: num(r.dph),
          source: String(r.source ?? ""),
          basis: String(r.basis ?? ""),
        }));
      })
      .catch((e) => {
        ingredientCache = null; // allow retry
        throw e;
      });
  }
  return ingredientCache;
}

export function loadPlants(): Promise<Plant[]> {
  if (!plantCache) {
    plantCache = getPlants()
      .then((res) =>
        (res.plants as unknown as Record<string, unknown>[]).map((r) => ({
          id: String(r.id ?? r.plant_id),
          name: String(r.name),
          family: String(r.family ?? ""),
          N_lo: num(r.N_lo),
          N_hi: num(r.N_hi),
          P_lo: num(r.P_lo),
          P_hi: num(r.P_hi),
          K_lo: num(r.K_lo),
          K_hi: num(r.K_hi),
          pH_lo: num(r.pH_lo),
          pH_hi: num(r.pH_hi),
          stage_note: String(r.stage_note ?? ""),
          P_cap: num(r.P_cap),
          source: String(r.source ?? ""),
        }))
      )
      .catch((e) => {
        plantCache = null;
        throw e;
      });
  }
  return plantCache;
}

/** Friendly message for any thrown API error. */
export function describeError(e: unknown): string {
  if (e instanceof Error) {
    if (e.message.startsWith("Network error")) {
      return "Can't reach the CompostMitra server. Check that the backend is running on port 8000.";
    }
    return e.message;
  }
  return String(e);
}

/** Display helpers */
export const fmt = (n: number, digits = 1): string =>
  Number.isFinite(n) ? n.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits }) : "–";

export const gradeLabel = (g: string): string => g.replace("GRADE_", "Grade ");
