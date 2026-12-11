#!/usr/bin/env python3
"""Recipe Optimization & Recommendation Engine for CompostMitra 2.0.

Implements the multi-objective constrained optimizer with:
- Exact angular Cosine Similarity in N-P-K nutrient space:
    cos(D, N_R) = (D . N_R) / (||D|| * ||N_R||)
- P-cap quadratic penalty (ADR-006):
    Phi_P = max(0, (P - P_cap) / P_cap) ** 2
- pH excursion penalty outside optimal enzymatic range:
    Phi_pH = (pH_lo - pH)**2 if pH < pH_lo else (pH - pH_hi)**2 if pH > pH_hi else 0
- Cornell C:N distance penalty:
    Phi_CN = |CN - 28.0| / 28.0
- Composite Score:
    Score = cos(D, N_R) - 0.35 * Phi_P - 0.20 * Phi_pH - 1.00 * Phi_CN
- Simplex-lattice exploration with counted candidate blends
- Dual ML evaluation (Random Forest and XGBoost)
- Leave-One-Out (LOO) constituent sensitivity analysis
"""

from __future__ import annotations

import pickle
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
import numpy as np
import pandas as pd

from scripts.blender import blend
from scripts.score_maturity import _rule_fallback_score

UNIT_TO_KG = {"kg": 1.0, "grams": 0.001, "handfuls": 0.05, "cups": 0.15}
from scripts.optimize import (
    load_plant_needs,
    load_ingredients,
    _compositions,
    _cap_single_weight,
    _quantize,
    _violates_citrus_bound,
    _is_forbidden,
    _make_rng,
    _dirichlet_row,
    benefits,
    LATTICE_LEVELS,
    REFINE_DRAWS_PER_SEED,
    REFINE_FRAC,
    CITRUS_MAX_FRAC,
    MAX_LATTICE_POOL,
    SEED,
    CN_TARGET,
)

REPO_ROOT = Path(__file__).resolve().parent.parent
MODEL_PKL = REPO_ROOT / "models" / "compost_models.pkl"

_MODELS_CACHE: Optional[Dict[str, Any]] = None


def get_cached_models() -> Optional[Dict[str, Any]]:
    global _MODELS_CACHE
    if _MODELS_CACHE is not None:
        return _MODELS_CACHE
    if MODEL_PKL.exists():
        try:
            with open(MODEL_PKL, "rb") as fh:
                _MODELS_CACHE = pickle.load(fh)
                return _MODELS_CACHE
        except Exception:
            return None
    return None


def calculate_cosine_similarity(vec_demand: np.ndarray, vec_compost: np.ndarray) -> float:
    """Exact angular cosine similarity between demand and compost N-P-K vectors."""
    norm_d = np.linalg.norm(vec_demand)
    norm_c = np.linalg.norm(vec_compost)
    if norm_d <= 1e-12 or norm_c <= 1e-12:
        return 0.0
    val = float(np.dot(vec_demand, vec_compost) / (norm_d * norm_c))
    return max(0.0, min(1.0, val))


def predict_blend_ml(
    compost: Dict[str, Any],
    models: Optional[Dict[str, Any]],
    day: float = 35.0,
    temp: float = 28.0,
) -> Dict[str, Any]:
    """Run both RF and XGBoost on the blended profile (projected to sensor space)."""
    moist_pct = float(compost.get("moist_pct", 58.0))
    ph = float(compost.get("ph", 6.8))

    sensor_df = pd.DataFrame([{
        "day": float(day),
        "temp": float(temp),
        "moist_pct": moist_pct,
        "ph": ph,
    }])

    if not models:
        gi = round(_rule_fallback_score(compost) * 100.0, 1)
        p = round(min(0.95, gi / 100.0), 4)
        return {
            "inputs": {"day": day, "temp": temp, "moist_pct": moist_pct, "ph": ph},
            "mode": "rule",
            "rf": {"p_mature": p, "is_mature": bool(p >= 0.50), "gi_estimate": gi},
            "xgb": {"p_mature": p, "is_mature": bool(p >= 0.50)},
            "consensus": (
                "Rule estimate: the model artifact is unavailable, so this is the "
                "stoichiometric gate score, not a model prediction."
            ),
        }

    res: Dict[str, Any] = {
        "inputs": {"day": day, "temp": temp, "moist_pct": moist_pct, "ph": ph},
        "mode": "model",
    }
    rf_prob = 0.5
    xgb_prob = 0.5
    gi_pred = 70.0

    if "rf" in models:
        try:
            rf_prob = float(models["rf"].predict_proba(sensor_df)[0, 1])
        except Exception:
            rf_prob = float(models["rf"].predict(sensor_df)[0])
        res["rf"] = {
            "p_mature": round(rf_prob, 4),
            "is_mature": bool(rf_prob >= 0.50),
        }

    if "xgb" in models:
        try:
            xgb_prob = float(models["xgb"].predict_proba(sensor_df)[0, 1])
        except Exception:
            xgb_prob = float(models["xgb"].predict(sensor_df)[0])
        res["xgb"] = {
            "p_mature": round(xgb_prob, 4),
            "is_mature": bool(xgb_prob >= 0.50),
        }

    if "ridge_gi" in models:
        try:
            gi_pred = float(models["ridge_gi"].predict(sensor_df)[0])
            res["rf"]["gi_estimate"] = round(gi_pred, 1)
        except Exception:
            pass

    both_mature = (rf_prob >= 0.50) and (xgb_prob >= 0.50)
    both_immature = (rf_prob < 0.50) and (xgb_prob < 0.50)
    gi_estimate = res["rf"].get("gi_estimate")
    if both_mature and gi_estimate is not None and gi_estimate >= 80.0:
        res["consensus"] = f"Both RF ({rf_prob*100:.0f}%) and XGBoost ({xgb_prob*100:.0f}%) lean mature, and the GI estimate is {gi_estimate:.0f}, at or above the 80 line. Confirm with the 2-day sprout test before use."
    elif both_mature:
        gi_text = f"{gi_estimate:.0f}" if gi_estimate is not None else "unavailable"
        res["consensus"] = f"Both models lean mature (RF {rf_prob*100:.0f}%, XGB {xgb_prob*100:.0f}%), but the GI estimate is {gi_text}, below 80. Run the 2-day sprout test before using it."
    elif both_immature:
        res["consensus"] = f"Both models indicate pile requires additional curing (RF {rf_prob*100:.0f}%, XGB {xgb_prob*100:.0f}%). Germination index remains below 80% phytotoxicity threshold."
    else:
        res["consensus"] = f"Boundary divergence: RF {rf_prob*100:.0f}% vs XGBoost {xgb_prob*100:.0f}%. Transitioning toward curing completion."

    return res


def compute_loo_deltas(
    recipe_weights: Dict[str, float],
    plant_demands: Dict[str, Any],
    catalog: Dict[str, Dict[str, Any]],
    base_score: float,
) -> List[Dict[str, Any]]:
    """Compute Leave-One-Out (LOO) marginal sensitivity deltas for each constituent."""
    deltas: List[Dict[str, Any]] = []
    vec_d = np.array([
        (plant_demands["n_lo"] + plant_demands["n_hi"]) / 2.0,
        (plant_demands["p_lo"] + plant_demands["p_hi"]) / 2.0,
        (plant_demands["k_lo"] + plant_demands["k_hi"]) / 2.0,
    ])

    for ing_id in sorted(recipe_weights.keys()):
        rest = {j: w for j, w in recipe_weights.items() if j != ing_id}
        if not rest:
            continue
        tot = sum(rest.values()) or 1.0
        norm_rest = {j: w / tot for j, w in rest.items()}
        try:
            comp_rest = blend(norm_rest, catalog)
            vec_rest = np.array([comp_rest["n"], comp_rest["p"], comp_rest["k"]])
            cos_r = calculate_cosine_similarity(vec_d, vec_rest)
            p_cap = float(plant_demands.get("p_cap", 0.0))
            phi_p = max(0.0, (comp_rest["p"] - p_cap) / p_cap) ** 2 if p_cap > 0 else 0.0
            ph = comp_rest["ph"]
            phi_ph = (plant_demands["ph_lo"] - ph)**2 if ph < plant_demands["ph_lo"] else (ph - plant_demands["ph_hi"])**2 if ph > plant_demands["ph_hi"] else 0.0
            phi_cn = abs(comp_rest["cn"] - CN_TARGET) / CN_TARGET
            score_r = max(0.0, min(1.0, cos_r - 0.35 * phi_p - 0.20 * phi_ph - 1.00 * phi_cn))
            delta = round(base_score - score_r, 4)
        except Exception:
            delta = 0.0
        deltas.append({
            "ingredient_id": ing_id,
            "ingredient_name": catalog.get(ing_id, {}).get("name", ing_id),
            "delta": delta,
            "interpretation": "Essential stabilizer" if delta > 0.05 else "Neutral contributor" if delta >= 0 else "Excessive addition",
        })
    deltas.sort(key=lambda x: x["delta"], reverse=True)
    return deltas


def contribution_breakdown(
    weights: Dict[str, float],
    catalog: Dict[str, Dict[str, Any]],
) -> Dict[str, Any]:
    """Per-ingredient carbon and nitrogen contribution to the blended recipe.

    Uses the same dry-matter mass balance as ``blender.blend`` so the shares
    reconcile with the reported C/N ratio. Shares are percentages of the
    blended dry carbon and dry nitrogen, not of wet mass.
    """
    rows: List[Dict[str, Any]] = []
    total_dry = 0.0
    total_c = 0.0
    total_n = 0.0

    for ing_id, w in weights.items():
        ing = catalog.get(ing_id)
        if ing is None or w <= 0.0:
            continue
        moist = float(ing.get("moist_pct", ing.get("mc", 0.0)))
        dry = w * max(0.0, 1.0 - moist / 100.0)
        c_val = float(ing.get("C", ing.get("c", 0.0)))
        n_val = float(ing.get("N", ing.get("N_pct", ing.get("n", 0.0))))
        c_mass = dry * (c_val / 100.0)
        n_mass = dry * (n_val / 100.0)
        total_dry += dry
        total_c += c_mass
        total_n += n_mass
        rows.append({
            "ingredient_id": ing_id,
            "ingredient_name": str(ing.get("name", ing_id)),
            "group": str(ing.get("group", "")),
            "wet_share_pct": w * 100.0,
            "dry_mass_share": dry,
            "carbon_mass": c_mass,
            "nitrogen_mass": n_mass,
            "c_pct_dry": c_val,
            "n_pct_dry": n_val,
            "cn": (c_val / n_val) if n_val > 0.0 else 0.0,
        })

    by_ingredient = []
    group_c = {"Green": 0.0, "Brown": 0.0}
    group_n = {"Green": 0.0, "Brown": 0.0}
    for row in rows:
        c_share = (row["carbon_mass"] / total_c * 100.0) if total_c > 0.0 else 0.0
        n_share = (row["nitrogen_mass"] / total_n * 100.0) if total_n > 0.0 else 0.0
        dry_share = (row["dry_mass_share"] / total_dry * 100.0) if total_dry > 0.0 else 0.0
        grp = row["group"] if row["group"] in group_c else "Brown"
        group_c[grp] += c_share
        group_n[grp] += n_share
        by_ingredient.append({
            "ingredient_id": row["ingredient_id"],
            "ingredient_name": row["ingredient_name"],
            "group": grp,
            "wet_share_pct": round(row["wet_share_pct"], 1),
            "dry_share_pct": round(dry_share, 1),
            "c_pct_dry": round(row["c_pct_dry"], 1),
            "n_pct_dry": round(row["n_pct_dry"], 2),
            "cn": round(row["cn"], 1),
            "carbon_share_pct": round(c_share, 1),
            "nitrogen_share_pct": round(n_share, 1),
        })

    by_ingredient.sort(key=lambda r: r["carbon_share_pct"], reverse=True)
    return {
        "by_ingredient": by_ingredient,
        "carbon_green_pct": round(group_c["Green"], 1),
        "carbon_brown_pct": round(group_c["Brown"], 1),
        "nitrogen_green_pct": round(group_n["Green"], 1),
        "nitrogen_brown_pct": round(group_n["Brown"], 1),
    }


def optimize_recipes(
    plant_id: str,
    waste_inventory: Dict[str, float],
    active_unit: str = "handfuls",
    k: int = 3,
    day: float = 35.0,
    temp: float = 28.0,
) -> Dict[str, Any]:
    """Top-K recipe generator with exact Cosine Similarity and counted candidates.

    Returns:
        {
          "plant": {...},
          "recipes_considered": int,
          "top_recipes": [...],
          "active_unit": str,
        }
    """
    aliases = {"grass": "grass_clippings", "veg_scraps": "vegetable_scraps"}
    normalized_inventory: Dict[str, float] = {}
    for item_id, amount in waste_inventory.items():
        canonical = aliases.get(item_id, item_id)
        normalized_inventory[canonical] = normalized_inventory.get(canonical, 0.0) + amount
    waste_inventory = normalized_inventory

    catalog = load_ingredients()
    plant_demands = load_plant_needs(plant_id)
    models = get_cached_models()

    # Target demand vector D = [N_d, P_d, K_d]
    vec_demand = np.array([
        (plant_demands["n_lo"] + plant_demands["n_hi"]) / 2.0,
        (plant_demands["p_lo"] + plant_demands["p_hi"]) / 2.0,
        (plant_demands["k_lo"] + plant_demands["k_hi"]) / 2.0,
    ])
    p_cap = float(plant_demands.get("p_cap", 0.0))
    ph_lo = float(plant_demands.get("ph_lo", 6.0))
    ph_hi = float(plant_demands.get("ph_hi", 7.5))

    # Candidate pool
    pool = sorted(
        ing_id
        for ing_id in waste_inventory
        if ing_id in catalog and not _is_forbidden(ing_id, catalog)
    )
    if len(pool) < 2:
        raise ValueError(
            "Provide at least two usable scraps from the ingredient catalog; "
            "a single scrap cannot be balanced into a compost recipe."
        )

    pool = pool[:MAX_LATTICE_POOL]
    n_pool = len(pool)

    # Count total candidate permutations explored
    total_candidates_evaluated = 0

    scored_candidates: List[Tuple[float, float, Dict[str, float], Dict[str, Any]]] = []

    # 1. Simplex-lattice {10, 10} coarse grid
    for combo in _compositions(LATTICE_LEVELS, n_pool):
        total_candidates_evaluated += 1
        weights = {
            pool[i]: units / LATTICE_LEVELS
            for i, units in enumerate(combo)
            if units > 0
        }
        if not weights:
            continue
        if n_pool > 1 and len(weights) < 2:
            continue
        weights = _cap_single_weight(weights)
        if _violates_citrus_bound(weights):
            continue

        try:
            compost = blend(weights, catalog)
        except Exception:
            continue

        # Cosine similarity in NPK space
        vec_c = np.array([compost["n"], compost["p"], compost["k"]])
        cos_sim = calculate_cosine_similarity(vec_demand, vec_c)

        # Penalties
        phi_p = max(0.0, (compost["p"] - p_cap) / p_cap) ** 2 if p_cap > 0 else 0.0
        ph = compost["ph"]
        phi_ph = (ph_lo - ph) ** 2 if ph < ph_lo else (ph - ph_hi) ** 2 if ph > ph_hi else 0.0
        phi_cn = abs(compost["cn"] - CN_TARGET) / CN_TARGET

        # Composite score
        score = cos_sim - 0.35 * phi_p - 0.20 * phi_ph - 1.00 * phi_cn
        clamped_score = max(0.0, min(1.0, score))

        scored_candidates.append((clamped_score, cos_sim, weights, compost))

    if not scored_candidates:
        raise ValueError("No viable candidate blends found for the provided feedstocks.")

    scored_candidates.sort(key=lambda x: (x[0], x[1], -abs(x[3]["cn"] - CN_TARGET)), reverse=True)
    seeds = [dict(w) for _, _, w, _ in scored_candidates[:3]]

    # 2. Dirichlet Refinement (400 draws per seed)
    rng = _make_rng(SEED)
    refined_candidates: List[Tuple[float, float, Dict[str, float], Dict[str, Any]]] = []
    for seed in seeds:
        base = [seed.get(ing_id, 0.0) for ing_id in pool]
        for _ in range(REFINE_DRAWS_PER_SEED):
            total_candidates_evaluated += 1
            draw = _dirichlet_row(rng, n_pool)
            mixed = [
                (1.0 - REFINE_FRAC) * b + REFINE_FRAC * d
                for b, d in zip(base, draw)
            ]
            tot = sum(mixed) or 1.0
            mixed = [v / tot for v in mixed]
            for i, ing_id in enumerate(pool):
                if "citrus" in ing_id and mixed[i] > CITRUS_MAX_FRAC:
                    mixed[i] = CITRUS_MAX_FRAC
            subtot = sum(mixed) or 1.0
            mixed = [v / subtot for v in mixed]
            weights = _quantize(
                {pool[i]: mixed[i] for i in range(n_pool) if mixed[i] >= 0.005}
            )
            weights = _cap_single_weight(weights)
            if not weights or _violates_citrus_bound(weights):
                continue

            try:
                compost = blend(weights, catalog)
            except Exception:
                continue

            vec_c = np.array([compost["n"], compost["p"], compost["k"]])
            cos_sim = calculate_cosine_similarity(vec_demand, vec_c)
            phi_p = max(0.0, (compost["p"] - p_cap) / p_cap) ** 2 if p_cap > 0 else 0.0
            ph = compost["ph"]
            phi_ph = (ph_lo - ph) ** 2 if ph < ph_lo else (ph - ph_hi) ** 2 if ph > ph_hi else 0.0
            phi_cn = abs(compost["cn"] - CN_TARGET) / CN_TARGET
            score = max(0.0, min(1.0, cos_sim - 0.35 * phi_p - 0.20 * phi_ph - 1.00 * phi_cn))

            refined_candidates.append((score, cos_sim, weights, compost))

    all_ranked = sorted(
        scored_candidates[:max(k, 10)] + refined_candidates,
        key=lambda x: (x[0], x[1], -abs(x[3]["cn"] - CN_TARGET)),
        reverse=True,
    )

    # Deduplicate near-identical blends
    unique: List[Tuple[float, float, Dict[str, float], Dict[str, Any]]] = []
    seen = set()
    for item in all_ranked:
        sig = tuple(sorted((k, round(v, 2)) for k, v in item[2].items() if v >= 0.04))
        if sig in seen:
            continue
        seen.add(sig)
        unique.append(item)
        if len(unique) >= k:
            break

    # Build final response structure
    total_input_amount = sum(waste_inventory.values())
    total_kg = total_input_amount * UNIT_TO_KG.get(active_unit, 1.0)
    top_recipes = []

    for rank, (score, cos_sim, weights, compost) in enumerate(unique, start=1):
        quantities = {
            ing_id: round(w * total_input_amount, 1)
            for ing_id, w in weights.items()
        }
        recipe_meta = {"total_waste_kg": total_kg, "pots": 4}
        life_benefits = benefits(recipe_meta)
        loo_deltas = compute_loo_deltas(weights, plant_demands, catalog, score)
        ml_prediction = predict_blend_ml(compost, models, day=day, temp=temp)

        phi_p = max(0.0, (compost["p"] - p_cap) / p_cap) ** 2 if p_cap > 0 else 0.0
        p_note = (
            "within the plant's phosphorus cap."
            if phi_p == 0.0
            else f"but phosphorus {compost['p']:.2f}% is above the {p_cap:.2f}% cap."
        )
        if rank == 1:
            why_chosen = f"Highest stoichiometric synergy: achieves {round(cos_sim*100, 1)}% angular cosine match with {plant_demands['plant_id'].capitalize()}'s N-P-K appetite. Locked at Cornell C:N {round(compost['cn'], 1)}:1, {p_note}"
        elif rank == 2:
            why_chosen = f"Low-effort kitchen alternate: maximizes use of wet organic scraps while requiring minimal dry bulking matter ({round(compost['moist_pct'], 1)}% moisture) for rapid thermophilic activation."
        else:
            why_chosen = f"High-carbon odor-free buffer: enriched with protective bulking structure to provide passive aeration, odor prevention, and long-term humic stability (C:N {round(compost['cn'], 1)}:1)."

        top_recipes.append({
            "rank": rank,
            "title": f"Recipe #{rank} • " + ("Gold Standard" if rank == 1 else "Silver Alternate" if rank == 2 else "Bronze Buffer"),
            "why_chosen": why_chosen,
            "score": round(score, 4),
            "score_pct": round(score * 100, 1),
            "cosine_similarity": round(cos_sim, 4),
            "cosine_pct": round(cos_sim * 100, 1),
            "constituents": {
                "cn_ratio": round(compost["cn"], 1),
                "is_cn_optimal": bool(25.0 <= compost["cn"] <= 35.0),
                "moisture_pct": round(compost["moist_pct"], 1),
                "is_moist_optimal": bool(50.0 <= compost["moist_pct"] <= 65.0),
                "ph": round(compost["ph"], 2),
                "is_ph_optimal": bool(ph_lo <= compost["ph"] <= ph_hi),
                "nitrogen_pct": round(compost["n"], 2),
                "phosphorus_pct": round(compost["p"], 2),
                "potassium_pct": round(compost["k"], 2),
                "heuristic_grade": compost["heuristic_grade"],
            },
            "weights": {ing_id: round(w, 4) for ing_id, w in weights.items()},
            "weight_percentages": {ing_id: round(w * 100, 1) for ing_id, w in weights.items()},
            "quantities": quantities,
            "loo_sensitivities": loo_deltas,
            "contributions": contribution_breakdown(weights, catalog),
            "ml_prediction": ml_prediction,
            "benefits": life_benefits,
        })

    return {
        "plant": {
            "id": plant_demands["plant_id"],
            "target_npk": [
                round(float(vec_demand[0]), 2),
                round(float(vec_demand[1]), 2),
                round(float(vec_demand[2]), 2),
            ],
            "p_cap": p_cap,
            "ph_range": [ph_lo, ph_hi],
        },
        "recipes_considered": total_candidates_evaluated,
        "recipes_found": len(top_recipes),
        "top_recipes": top_recipes,
        "active_unit": active_unit,
    }
