# CompostMitra — what the frontend shows, and the endpoint behind it

Live stack: UI `http://localhost:8421`, API `http://localhost:8420`, docs `/docs`.
14 API endpoints; the interface uses 11. Three are API-only.

---

## 1. Screen-by-screen map

### Global navigation (every page)

| What you see | Endpoint | Fields used |
|---|---|---|
| Brand, navigation, saved-pile chip | none | `localStorage` only |
| No server status pill (removed) | — | — |

### Home `/`

| What you see | Endpoint | Request / fields |
|---|---|---|
| Live counts: **27 scraps · 15 plants · 452 samples · 46 batches** | `GET /api/ingredients`, `GET /api/plants`, `GET /api/ml/metrics` | `ingredients.count`, `plants.count`, `n_rows`, `n_batches` |
| 45-day mini curve + peak/settle chips | `POST /api/digital-twin` | body: `wet_mass_kg 20`, `moisture_pct 58`, `duration_days 45`, `ambient_temp_c 26`, `insulation "moderate"`; uses `trajectory`, `max_temperature_c`, `days_above_55c`, `stabilization_day` |
| "Fix my pile" symptom tiles | none | static `symptoms.ts` content |
| Hero artwork / replay thumbnail | none | local `public/images` |

### Studio `/studio`

| What you see | Endpoint | Request / fields |
|---|---|---|
| Ingredient picker with C/N, moisture, group | `GET /api/ingredients` | `ingredients.{id,name,group,C,N,N_pct,P_pct,K_pct,moist_pct,dph,source,basis}` |
| Live "Your mix": C/N, squeeze %, pH, grade | `POST /api/blend` | body `{weights:{id: fraction}}`; uses `blend.{cn,moist_pct,ph,heuristic_grade}` |
| Card reverse: N, P, K | `POST /api/blend` | `blend.{n,p,k}` |
| "Fix it for me": additions, resulting mix, slack, solve time | `POST /api/balance-waste` | body `{waste_masses_kg:{id: kg}, cn_min, cn_max, moist_min, moist_max}`; uses `weights`, `masses_kg`, `total_mass_kg`, `blend_properties`, `slack_analysis`, `solve_time_ms`, `recommendations` |
| "Start this pile" | none | browser `localStorage` |

### Recipes `/recipes`

| What you see | Endpoint | Request / fields |
|---|---|---|
| Plant target panel: N/P/K bands, pH, P cap, family | `GET /api/plants` | `plants[]` |
| Inventory suggestions / names / C-N values | `GET /api/ingredients` | catalog |
| "1,486 mixes tried · 3 best shown" | `POST /api/optimize-recipes` | body `{plant_id, waste_inventory, unit, k:3, day, temp}`; uses `recipes_considered`, `recipes_found`, `plant.{target_npk,p_cap,ph_range}` |
| Card front: rank, title, "fits %", quantities, share bars, overage warnings, C/N, wetness, pH | same response | `top_recipes[].{rank,title,score_pct,quantities,weight_percentages,constituents}` |
| Card back: grade, N/P/K, N-P-K match, "why chosen" | same | `constituents.{heuristic_grade,nitrogen_pct,phosphorus_pct,potassium_pct}`, `cosine_pct`, `why_chosen` |
| **Where carbon and nitrogen come from** | same | `contributions.by_ingredient[].{ingredient_name,wet_share_pct,carbon_share_pct,nitrogen_share_pct}`, `carbon_green_pct`, `carbon_brown_pct`, `nitrogen_green_pct`, `nitrogen_brown_pct` |
| **Leave-one-out** bars | same | `loo_sensitivities[].{ingredient_id,ingredient_name,delta,interpretation}` |
| ML line: XGB %, RF %, GI, consensus, mode | same | `ml_prediction.{mode,rf.p_mature,rf.gi_estimate,xgb.p_mature,consensus}` |
| Benefits: kg/month, ₹/month, kg CO₂e | same | `benefits.{kg_mo,rs_mo,co2e}` |
| **How much to use** panel | `POST /api/dose` | body `{plant_id, weights, dose_fresh_g, pots:1}`; uses `dose_per_pot_fresh_g`, `monthly_dose_per_pot_g`, `nutrient_delivery.{n_demand_coverage_range_pct,p_demand_coverage_pct,k_demand_coverage_pct}`, `guardrails.{p_seasonal_loading_g,p_ceiling_g,p_loading_status,volume_fraction_pct,volume_ceiling_pct,volume_status}`, `honest_assessment` |

### Pile twin `/pile-twin`

| What you see | Endpoint | Request / fields |
|---|---|---|
| Verdict + PFRP chip | `POST /api/digital-twin` | body mass, moisture, ambient, insulation, days; `pfrp_compliant`, `max_temperature_c`, `consecutive_days_above_55c` |
| Temperature/wetness chart + scrubber | same | `trajectory[].{day,temp_c,moist_pct}` |
| 6 stat tiles | same | `days_above_55c`, `stabilization_day`, `total_bvs_degraded_pct`, `cumulative_co2_kg`, `final_moisture_pct`, `pathogen_log_reduction` |
| Turning plan / every-day table | same | `metadata.turning_days`, `trajectory` |

### Ready check `/ready-check`

| What you see | Endpoint | Request / fields |
|---|---|---|
| Verdict: chance, GI, next action | `POST /api/ml/predict` | body `{day,temp,moist_pct,ph}`; `p_mature`, `predicted_gi_ridge`, `p_mature_rf`, `p_mature_xgb`, `mode`, `disclaimer` |
| Model-trust table | `GET /api/ml/metrics` | `n_rows`, `n_batches`, `n_mature`, `zero_synthetic`, `n_holdout_rows`, `prevalence_baseline`, `cv`, `gates`, `feature_sets.sensor.models.{rf,xgb,logreg}.{holdout,holdout_confusion_tn_fp_fn_tp,holdout_wilson95,seed_pass_count_5seed}`, `ridge_gi.holdout_rmse`, `tier_footnote`, `disclaimer` |
| 2-day sprout test | none | client-side arithmetic from two counts |
| Flip card: XGB/RF/target/mode | `POST /api/ml/predict` | `p_mature_xgb`, `p_mature_rf`, `predicted_gi_ridge`, `target`, `mode` |

### Plants `/plants`

| What you see | Endpoint | Fields |
|---|---|---|
| 15 plants, search, family chips | `GET /api/plants` | `plants[].{id,name,family}` |
| Detail: N/P/K bands, pH, P cap, source, note | same | `n_lo,n_hi,p_lo,p_hi,k_lo,k_hi,ph_lo,ph_hi,p_cap,source,stage_note` |
| "How to use compost" handfuls | none | static copy |

### Library `/library`

| What you see | Endpoint | Fields |
|---|---|---|
| 25 ingredients, greens/browns, sort | `GET /api/ingredients` | `ingredients[]` |
| Detail: C/N, C, N, P, K, moisture, pH effect, basis, source | same | `C,N,N_pct,P_pct,K_pct,moist_pct,dph,basis,source` |
| "Never put in" strip | none | static |
| "Put it in my mix" | none | navigates to `/studio?add=<id>` |

### Impact `/impact`

| What you see | Endpoint | Request / fields |
|---|---|---|
| "To compost it well": recommended bulking, monthly pile C/N, moisture, grade | `POST /api/balance-waste` | `recommendations`, `blend_properties.{cn,moist_pct,heuristic_grade}`, `total_mass_kg` |
| Diverted kg, compost kg, ₹, net CO₂e, km, trees | `POST /api/carbon-ledger` | body `{waste_masses_kg}`; uses `landfill_baseline_ghg_kg_co2e`, `compost_fugitive_ghg_kg_co2e`, `soil_carbon_sequestration_kg_co2e`, `fertilizer_offset_kg_co2e`, `net_ghg_avoided_kg_co2e`, `equivalent_car_km_avoided`, `equivalent_urban_trees_planted`, `rupees` |
| Flip card: landfill vs composting bars | same | baseline and fugitive fields |
| Share summary / copy | none | client string |
| Fallback when carbon fields are missing | none | client `estimate()` in `components/impact/estimate.ts` |

Note: the server now sends finished compost, rupees and net emissions from the
dry-matter ledger; the page uses those values and falls back to
`waste × 0.5` / `× 22.5` only if a field is missing, so the fallback can differ from
the server (for the family-of-four mix the server returns 5.93 kg compost).

---

## 2. Endpoint inventory and consumers

| Endpoint | Used by | Request | Main response |
|---|---|---|---|
| `GET /api/health` | CI, ops, Docker healthcheck | — | `status`, `model.{loaded,estimators,sha256_16}`, `endpoints` |
| `GET /api/ingredients` | Home, Studio, Recipes, Library | — | `count`, `ingredients{}` |
| `GET /api/plants` | Home, Recipes, Plants | — | `count`, `plants[]` |
| `POST /api/blend` | Studio | `weights` (sum 1) | `blend.{cn,n,p,k,moist_pct,ph,heuristic_grade}` |
| `POST /api/balance-waste` | Studio, Impact | `waste_masses_kg`, C/N and moisture bounds | `weights`, `masses_kg`, `blend_properties`, `slack_analysis`, `solve_time_ms`, `recommendations` |
| `POST /api/digital-twin` | Home, Pile twin | mass, moisture, days, ambient, insulation | stats + `trajectory[46]` + `metadata.turning_days` |
| `POST /api/optimize-recipes` | Recipes | plant, inventory, unit, k, day, temp | `plant`, `recipes_considered/found`, `top_recipes[]` |
| `GET /api/ml/metrics` | Home, Ready check | — | the whole validation JSON |
| `POST /api/ml/predict` | Ready check | `day,temp,moist_pct,ph` | probabilities, GI, mode, notes |
| `POST /api/carbon-ledger` | Impact | `waste_masses_kg` | landfill/fugitive/soil/fertilizer/net + equivalents |
| `POST /api/dose` | Recipes | plant, weights, dose, pots | delivery, coverage, guardrails, assessment |
| `POST /api/vision/estimate` | **no screen** | image or slot, volume, fill | estimated masses, backend note |
| `GET /api/esg-certificate` | **no screen** | query masses/org/batch | certificate |
| `POST /api/esg-certificate` | **no screen** | ledger/org/batch | certificate |
| `GET /` | browser | — | frontend bundle or API message |

**Used: 10. API-only: 3, plus health is ops/CI-only.** If a judge asks "is everything wired?", the honest answer is: vision and ESG are implemented and documented but intentionally not on a screen yet.

---

## 3. Field-level: what is shown vs returned but hidden

**Recipe response — hidden but present:** raw `score`, `cosine_similarity`, `weights` (only percentages are shown), `ml_prediction.inputs.{temp,moist_pct,ph}`, `is_mature` flags, `active_unit`, `plant.id`.

**ML metrics — hidden but present:** `dataset`, `target_definition`, `train_batches`, `n_train_rows`, `holdout_seed`, `sweep_seeds`, `excluded_from_operational`, the `lab` and `leakage_ref` feature sets, `cv_mean`, `cv_std`, `calibration.brier_*`, `gate_pass`, `seed_pass_rate_5seed`.

**Carbon ledger — hidden but present:** `total_waste_mass_kg`, `finished_compost_mass_kg`, `landfill_baseline_ch4_kg`, `equivalent_*` are partly used, `feedstock_breakdown`, `methodology_citation`, `tier_classification`, `month`.

**Twin — hidden but present:** `final_temperature_c`, `metadata.initial_wet_mass_kg`, `metadata.ambient_temp_c`, `metadata.insulation_level`.

**Balance — hidden:** raw `weights`, `success`, `status_message` (only the rendered recommendation text is shown).

---

## 4. Demo click → endpoint → number to confirm

| Click | Endpoint fires | Confirm on screen |
|---|---|---|
| Load `/` | ingredients, plants, metrics, twin | 27 / 15 / 452 / 46; 61.3 °C mini curve |
| `/studio`, set 2/2/2.5/0.35 | `POST /api/blend` | C/N 34.0, moisture 62.1%, Grade A |
| "Fix it for me" | `POST /api/balance-waste` | recommended bulking + solve time |
| `/recipes`, tomato 4/6/3/2 | `POST /api/plants`, `GET /api/ingredients`, `POST /api/optimize-recipes` | 1,486 mixes; 97.1%; C/N 28.1 |
| Turn card over | (same response) | C 57/43, N 30/70; LOO 0.89/0.37/0.00 |
| Dose 500 → 1500 | `POST /api/dose` | 5–11% N; P 1.5/3 → 4.5/3 red; volume 5% → 15% green |
| `/pile-twin` default | `POST /api/digital-twin` | peak 61.3 °C; 4 days ≥55; PFRP pass |
| `/ready-check` "Looks finished" | `POST /api/ml/predict` | RF 88.18%, XGB 59.77%, headline 88.18%, GI 117.4 |
| `/impact` family of 4 | `POST /api/balance-waste`, `POST /api/carbon-ledger` | 26 kg diverted, 5.93 kg compost, ₹133, 8.02 kg CO₂e avoided |

If a judge asks "show me the API": `curl localhost:8420/api/health` and `curl -X POST localhost:8420/api/blend -H 'Content-Type: application/json' -d '{"weights":{"dry_leaves":0.5,"grass_clippings":0.5}}'`.

---

## 5. Gaps worth saying out loud

- **Vision** is a colour/density heuristic, not a trained classifier, and has no screen. `POST /api/vision/estimate` exists.
- **ESG certificate** is implemented (GET/POST) but not on a screen.
- **Impact** recomputes several values client-side; the server already returns them.
- **Carbon ledger aliases:** generic keys such as `food_waste`, `kitchen_scraps`, `mixed_food_waste` and `general_organic` now use the same C38/moist-85 pseudo-properties and return 1.09 kg CH₄ avoided / 14.43 kg CO₂e net for 100 kg, matching the documented vegetable-scrap case. Still prefer ingredient IDs in UI calls.
- **Benefits on the recipe card** treat the entered quantity as kilograms, so handfuls/cups give a rough planning figure, not mass.
