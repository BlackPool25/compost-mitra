// Shared domain types for CompostMitra frontend.
// Shapes mirror the real responses of server.py (verified against the running API).

/** One row of GET /api/ingredients (the API returns a dict keyed by id; see lib/data.ts). */
export interface Feedstock {
  id: string;
  name: string;
  /** "Green" (nitrogen-rich) or "Brown" (carbon-rich) */
  group: "Green" | "Brown" | string;
  /** Carbon % (dry basis) */
  C: number;
  N: number;
  N_pct: number;
  P_pct: number;
  K_pct: number;
  moist_pct: number;
  /** pH shift contribution */
  dph: number;
  source: string;
  basis: string;
}

/** One row of GET /api/plants. Numeric fields are parsed from CSV strings in lib/data.ts. */
export interface Plant {
  id: string;
  name: string;
  family: string;
  N_lo: number;
  N_hi: number;
  P_lo: number;
  P_hi: number;
  K_lo: number;
  K_hi: number;
  pH_lo: number;
  pH_hi: number;
  stage_note: string;
  P_cap: number;
  source: string;
}

export interface BlendProps {
  cn: number;
  n: number;
  p: number;
  k: number;
  moist_pct: number;
  ph: number;
  heuristic_grade: string; // GRADE_A | GRADE_B | GRADE_C ...
}

export interface TwinPoint {
  day: number;
  temp_c: number;
  moist_pct: number;
  pathogen_reduction: number;
}

export interface TwinResult {
  max_temperature_c: number;
  days_above_55c: number;
  consecutive_days_above_55c: number;
  pfrp_compliant: boolean;
  stabilization_day: number;
  final_temperature_c: number;
  final_moisture_pct: number;
  total_bvs_degraded_pct: number;
  cumulative_co2_kg: number;
  pathogen_log_reduction: number;
  metadata: {
    initial_wet_mass_kg: number;
    ambient_temp_c: number;
    insulation_level: string;
    turning_days: number[];
  };
  trajectory: TwinPoint[];
}

export interface RecipeLoo {
  ingredient_id: string;
  ingredient_name: string;
  delta: number;
  interpretation: string;
}

export interface RecipeContribution {
  ingredient_id: string;
  ingredient_name: string;
  group: string;
  wet_share_pct: number;
  dry_share_pct: number;
  c_pct_dry: number;
  n_pct_dry: number;
  cn: number;
  carbon_share_pct: number;
  nitrogen_share_pct: number;
}

export interface RecipeContributions {
  by_ingredient: RecipeContribution[];
  carbon_green_pct: number;
  carbon_brown_pct: number;
  nitrogen_green_pct: number;
  nitrogen_brown_pct: number;
}

export interface Recipe {
  rank: number;
  title: string;
  why_chosen: string;
  score: number;
  score_pct: number;
  cosine_similarity: number;
  cosine_pct: number;
  constituents: {
    cn_ratio: number;
    is_cn_optimal: boolean;
    moisture_pct: number;
    is_moist_optimal: boolean;
    ph: number;
    is_ph_optimal: boolean;
    nitrogen_pct: number;
    phosphorus_pct: number;
    potassium_pct: number;
    heuristic_grade: string;
  };
  weights: Record<string, number>;
  weight_percentages: Record<string, number>;
  quantities: Record<string, number>;
  loo_sensitivities: RecipeLoo[];
  contributions: RecipeContributions;
  ml_prediction: {
    inputs: { day: number; temp: number; moist_pct: number; ph: number };
    mode?: string;
    rf: { p_mature: number; is_mature: boolean; gi_estimate: number };
    xgb: { p_mature: number; is_mature: boolean };
    consensus: string;
  };
  benefits: { kg_mo: number; rs_mo: number; co2e: number };
}

export interface RecipesResult {
  plant: { id: string; target_npk: [number, number, number]; p_cap: number; ph_range: [number, number] };
  recipes_considered: number;
  recipes_found: number;
  top_recipes: Recipe[];
}

export interface BalanceResult {
  success: boolean;
  status_message: string;
  weights: Record<string, number>;
  masses_kg: Record<string, number>;
  total_mass_kg: number;
  blend_properties: BlendProps;
  slack_analysis: Record<string, number>;
  solve_time_ms: number;
  recommendations: string[];
}

export interface MLPrediction {
  inputs: { day: number; temp: number; moist_pct: number; ph: number };
  mode: string;
  target: string;
  disclaimer: string;
  p_mature_rf: number;
  predicted_gi_ridge: number;
  p_mature_xgb: number;
  p_mature: number;
  [key: string]: unknown;
}

/** POST /api/carbon-ledger — thin wrapper over scripts/carbon_ledger.py. */
export interface CarbonLedger {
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
  /** Frontend-lane aliases. */
  landfill_baseline: number;
  compost_fugitive: number;
  soil: number;
  fert: number;
  rupees: number;
}

/** GET/POST /api/esg-certificate — wraps scripts/carbon_ledger.generate_esg_certificate. */
export interface EsgCertificate {
  certificate_id: string;
  issue_date: string;
  beneficiary: string;
  total_organic_waste_diverted_kg: number;
  finished_compost_produced_kg: number;
  net_ghg_avoided_kg_co2e: number;
  net_ghg_avoided_tonnes_co2e: number;
  environmental_equivalents: Record<string, number>;
  standards_compliance: Record<string, string>;
}

/** POST /api/vision/estimate — wraps scripts/vision_pipeline.estimate_waste_from_image. */
export interface VisionEstimate {
  items: Array<Record<string, unknown>>;
  total_estimated_mass_kg: number;
  total_volume_liters: number;
  masses_by_ingredient: Record<string, number>;
  inference_backend: string;
  solve_time_ms: number;
  metadata: Record<string, unknown>;
  bulk_density_note: string;
}

/** POST /api/dose — wraps scripts/dose_calculator per-plant g/pot/season + caps. */
export interface DoseResult {
  crop_id: string;
  crop_name: string;
  dose_per_pot_fresh_g: number;
  monthly_dose_per_pot_g: number;
  total_batch_fresh_kg: number;
  pots: number;
  nutrient_delivery: {
    n_total_applied_g: number;
    n_avail_year1_range_g: [number, number];
    n_demand_coverage_range_pct: [number, number];
    p_avail_year1_g: number;
    p_demand_coverage_pct: number;
    k_avail_year1_g: number;
    k_demand_coverage_pct: number;
  };
  guardrails: {
    p_seasonal_loading_g: number;
    p_ceiling_g: number;
    p_loading_status: string;
    volume_fraction_pct: number;
    volume_ceiling_pct: number;
    volume_status: string;
  };
  honest_assessment: string;
}

/** Client-side monthly impact estimate (mirrors components/impact/estimate.ts). */
export interface ImpactEstimate {
  wasteKgMo: number;
  wasteKgYr: number;
  finishedKgMo: number;
  landfillCh4KgMo: number;
  landfillCo2eMo: number;
  fugitiveCo2eMo: number;
  soilCreditMo: number;
  fertOffsetMo: number;
  netCo2eMo: number;
  netCo2eYr: number;
  rsMo: number;
  rsYr: number;
  kmYr: number;
  treesYr: number;
}
