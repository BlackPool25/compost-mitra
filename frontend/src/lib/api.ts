// Typed API client for the CompostMitra FastAPI backend (server.py).
// Base URL comes from NEXT_PUBLIC_API_URL (see .env.example).

import type { Feedstock, Plant } from "./types";

const API_BASE: string =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8420";

// ---------------------------------------------------------------------------
// Request types (mirror server.py Pydantic models)
// ---------------------------------------------------------------------------

export interface BlendRequest {
  weights: Record<string, number>;
}

export interface BalanceWasteRequest {
  waste_masses_kg: Record<string, number>;
  cn_min?: number;
  cn_max?: number;
  moist_min?: number;
  moist_max?: number;
}

export interface SimulationRequest {
  wet_mass_kg?: number;
  moisture_pct?: number;
  duration_days?: number;
  ambient_temp_c?: number;
  insulation?: string;
}

export interface OptimizeRecipesRequest {
  plant_id?: string;
  waste_inventory: Record<string, number>;
  unit?: string;
  k?: number;
  day?: number | null;
  temp?: number | null;
}

export interface MLPredictRequest {
  day?: number;
  temp?: number;
  moist_pct?: number;
  ph?: number;
}

// ---------------------------------------------------------------------------
// Response types (backend returns Dict[str, Any]; keep loose but typed)
// ---------------------------------------------------------------------------

export interface HealthResponse {
  status: string;
  service?: string;
  frontend?: string;
  server?: string;
  offline_ready?: boolean;
  [key: string]: unknown;
}

export interface IngredientsResponse {
  count: number;
  ingredients: Feedstock[] | Record<string, unknown>;
}

export interface PlantsResponse {
  count: number;
  plants: Plant[];
}

export interface BlendResponse {
  success: boolean;
  blend: Record<string, unknown>;
  [key: string]: unknown;
}

export type BalanceWasteResponse = Record<string, unknown>;
export type DigitalTwinResponse = Record<string, unknown>;
export type OptimizeRecipesResponse = Record<string, unknown>;
export type MLMetricsResponse = Record<string, unknown>;
export type MLPredictResponse = Record<string, unknown>;

// ---------------------------------------------------------------------------
// Carbon ledger / ESG / vision / dose endpoints (all live in server.py)
// ---------------------------------------------------------------------------

export interface CarbonLedgerRequest {
  waste_masses_kg?: Record<string, number>;
  /** Alias for waste_masses_kg (browser-fallback compat). */
  ledger?: Record<string, number>;
  month?: string;
}

export interface CarbonLedgerResponse {
  total_waste_mass_kg: number;
  finished_compost_mass_kg: number;
  landfill_baseline_ch4_kg: number;
  landfill_baseline_ghg_kg_co2e: number;
  compost_fugitive_ghg_kg_co2e: number;
  soil_carbon_sequestration_kg_co2e: number;
  fertilizer_offset_kg_co2e: number;
  net_ghg_avoided_kg_co2e: number;
  net_ghg_avoided_tonnes_co2e: number;
  equivalent_car_km_avoided: number;
  equivalent_urban_trees_planted: number;
  feedstock_breakdown: Array<Record<string, unknown>>;
  methodology_citation: string;
  tier_classification: string;
  /** Aliases promised to frontend lanes. */
  landfill_baseline: number;
  compost_fugitive: number;
  soil: number;
  fert: number;
  rupees: number;
  nursery_value_rs: number;
  month?: string | null;
  [key: string]: unknown;
}

export interface EsgCertificateRequest {
  waste_masses_kg?: Record<string, number>;
  ledger?: Record<string, number>;
  organization_name?: string;
  batch_reference?: string;
  month?: string;
}

export interface EsgCertificateResponse {
  certificate_id: string;
  issue_date: string;
  beneficiary: string;
  total_organic_waste_diverted_kg: number;
  finished_compost_produced_kg: number;
  net_ghg_avoided_kg_co2e: number;
  net_ghg_avoided_tonnes_co2e: number;
  environmental_equivalents: Record<string, number>;
  standards_compliance: Record<string, string>;
  [key: string]: unknown;
}

export interface VisionEstimateRequest {
  image_b64?: string;
  /** Ingredient slot id when no photo is available. */
  slot?: string;
  ingredient_id?: string;
  container_volume_liters?: number;
  fill_fraction?: number;
}

export interface VisionEstimateResponse {
  items: Array<Record<string, unknown>>;
  total_estimated_mass_kg: number;
  total_volume_liters: number;
  masses_by_ingredient: Record<string, number>;
  inference_backend: string;
  solve_time_ms: number;
  metadata: Record<string, unknown>;
  bulk_density_note: string;
  [key: string]: unknown;
}

export interface DoseRequest {
  plant_id?: string;
  crop_id?: string;
  weights?: Record<string, number>;
  blend?: Record<string, number>;
  dose_fresh_g?: number;
  pots?: number;
}

export interface DoseResponse {
  crop_id: string;
  crop_name: string;
  dose_per_pot_fresh_g: number;
  monthly_dose_per_pot_g: number;
  total_batch_fresh_kg: number;
  pots: number;
  nutrient_delivery: Record<string, unknown>;
  guardrails: Record<string, unknown>;
  honest_assessment: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Fetch helpers with error handling
// ---------------------------------------------------------------------------

export class ApiError extends Error {
  status: number;
  body: string;
  constructor(message: string, status: number, body: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch (err) {
    throw new Error(
      `Network error calling ${path}: ${err instanceof Error ? err.message : String(err)}`
    );
  }
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ApiError(`API ${path} failed with ${res.status}`, res.status, body);
  }
  return (await res.json()) as T;
}

function post<T, B>(path: string, body: B): Promise<T> {
  return request<T>(path, { method: "POST", body: JSON.stringify(body) });
}

// ---------------------------------------------------------------------------
// Live endpoint wrappers (all endpoints in server.py)
// ---------------------------------------------------------------------------

export function getHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/api/health");
}

export function getIngredients(): Promise<IngredientsResponse> {
  return request<IngredientsResponse>("/api/ingredients");
}

export function getPlants(): Promise<PlantsResponse> {
  return request<PlantsResponse>("/api/plants");
}

export function postBlend(body: BlendRequest): Promise<BlendResponse> {
  return post<BlendResponse, BlendRequest>("/api/blend", body);
}

export function postBalanceWaste(body: BalanceWasteRequest): Promise<BalanceWasteResponse> {
  return post<BalanceWasteResponse, BalanceWasteRequest>("/api/balance-waste", body);
}

export function postDigitalTwin(body: SimulationRequest): Promise<DigitalTwinResponse> {
  return post<DigitalTwinResponse, SimulationRequest>("/api/digital-twin", body);
}

export function postOptimizeRecipes(
  body: OptimizeRecipesRequest
): Promise<OptimizeRecipesResponse> {
  return post<OptimizeRecipesResponse, OptimizeRecipesRequest>(
    "/api/optimize-recipes",
    body
  );
}

export function getMlMetrics(): Promise<MLMetricsResponse> {
  return request<MLMetricsResponse>("/api/ml/metrics");
}

export function postMlPredict(body: MLPredictRequest): Promise<MLPredictResponse> {
  return post<MLPredictResponse, MLPredictRequest>("/api/ml/predict", body);
}

// ---------------------------------------------------------------------------
// Carbon ledger / ESG / vision / dose wrappers (all live in server.py)
// ---------------------------------------------------------------------------

export function postCarbonLedger(body: CarbonLedgerRequest): Promise<CarbonLedgerResponse> {
  return post<CarbonLedgerResponse, CarbonLedgerRequest>("/api/carbon-ledger", body);
}

export function postEsgCertificate(body: EsgCertificateRequest): Promise<EsgCertificateResponse> {
  return post<EsgCertificateResponse, EsgCertificateRequest>("/api/esg-certificate", body);
}

export function getEsgCertificate(query?: {
  organization_name?: string;
  batch_reference?: string;
  waste_kg?: number;
  ingredient_id?: string;
}): Promise<EsgCertificateResponse> {
  const q = new URLSearchParams();
  if (query?.organization_name) q.set("organization_name", query.organization_name);
  if (query?.batch_reference) q.set("batch_reference", query.batch_reference);
  if (query?.waste_kg !== undefined) q.set("waste_kg", String(query.waste_kg));
  if (query?.ingredient_id) q.set("ingredient_id", query.ingredient_id);
  const suffix = q.toString() ? `?${q.toString()}` : "";
  return request<EsgCertificateResponse>(`/api/esg-certificate${suffix}`);
}

export function postVisionEstimate(body: VisionEstimateRequest): Promise<VisionEstimateResponse> {
  return post<VisionEstimateResponse, VisionEstimateRequest>("/api/vision/estimate", body);
}

export function postDose(body: DoseRequest): Promise<DoseResponse> {
  return post<DoseResponse, DoseRequest>("/api/dose", body);
}

export function getApiBase(): string {
  return API_BASE;
}
