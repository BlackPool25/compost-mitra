#!/usr/bin/env python3
"""CompostMitra 2.0 — FastAPI + React PWA Production Server.

Replaces Streamlit with a high-performance, asynchronous FastAPI backend
that serves both the compiled React 19 PWA and agronomic API endpoints.
"""

from __future__ import annotations

import os
import sys
import base64
import hashlib
from pathlib import Path
from typing import Any, Dict, Literal, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

# Add repo root to sys.path so scripts can be imported cleanly
REPO_ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(REPO_ROOT))

import json
from scripts.blender import blend, load_catalog
from scripts.carbon_ledger import calculate_carbon_avoidance, generate_esg_certificate
from scripts.convex_optimizer import balance_available_wastes
from scripts.dose_calculator import calculate_crop_dose
from scripts.kinetic_digital_twin import simulate_composting_pile
from scripts.recipe_engine import optimize_recipes, get_cached_models
from scripts.score_maturity import score_pile_monitoring

# NOTE: scripts.vision_pipeline is imported lazily inside the endpoint (it needs
# Pillow, which is outside requirements.inference.txt scope). Top-level import
# would break every existing route on hosts without PIL.

# Nursery value of finished compost (Rs per kg) — mirrors
# frontend/src/components/impact/estimate.ts RS_PER_KG (from scripts/optimize.py).
RS_PER_KG_FINISHED_COMPOST = 22.5
MODEL_PKL = REPO_ROOT / "models" / "compost_models.pkl"


def _model_status() -> Dict[str, Any]:
    """Prove which artifact the running image actually loaded."""
    models = get_cached_models()
    digest = None
    if MODEL_PKL.exists():
        digest = hashlib.sha256(MODEL_PKL.read_bytes()).hexdigest()[:16]
    return {
        "path": "models/compost_models.pkl",
        "loaded": models is not None,
        "estimators": sorted(models) if models else [],
        "sha256_16": digest,
    }

app = FastAPI(
    title="CompostMitra 2.0 API",
    description="Offline-first urban composting companion & biophysical decision support.",
    version="2.0.0",
)

# Enable CORS for local Vite development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Pydantic Request / Response Models
# ---------------------------------------------------------------------------

class BlendRequest(BaseModel):
    weights: Dict[str, float] = Field(..., description="Wet weight proportions summing to 1.0")


class BalanceWasteRequest(BaseModel):
    waste_masses_kg: Dict[str, float] = Field(..., description="Available waste masses in kg")
    cn_min: float = 25.0
    cn_max: float = 35.0
    moist_min: float = 50.0
    moist_max: float = 65.0


class SimulationRequest(BaseModel):
    wet_mass_kg: float = Field(20.0, ge=5, le=200)
    moisture_pct: float = Field(58.0, ge=30, le=80)
    duration_days: float = Field(45.0, ge=10, le=90)
    ambient_temp_c: float = Field(26.0, ge=0, le=45)
    insulation: Literal["low", "moderate", "high"] = "moderate"


class OptimizeRecipesRequest(BaseModel):
    plant_id: str = Field("tomato", description="Target plant ID from plants.csv")
    waste_inventory: Dict[str, float] = Field(..., description="Available wastes and quantities")
    unit: Literal["handfuls", "cups", "grams", "kg"] = Field(
        "handfuls", description="Volumetric or weight unit: handfuls, cups, grams, kg"
    )
    k: int = Field(3, ge=1, le=10, description="Number of top recipes to return")
    day: Optional[float] = Field(35.0, ge=0, le=365, description="Pile curing cycle day for ML maturity evaluation")
    temp: Optional[float] = Field(28.0, ge=0, le=90, description="Pile core temperature in Celsius")


class MLPredictRequest(BaseModel):
    day: float = Field(21.0, ge=0, le=365, description="Day of composting cycle")
    temp: float = Field(32.0, ge=0, le=90, description="Core pile temperature in Celsius")
    moist_pct: float = Field(55.0, ge=0, le=100, description="Moisture percentage")
    ph: float = Field(6.8, ge=0, le=14, description="Compost pH level")


class CarbonLedgerRequest(BaseModel):
    waste_masses_kg: Optional[Dict[str, float]] = Field(
        default=None, description="Available waste masses in kg keyed by ingredient id"
    )
    ledger: Optional[Dict[str, float]] = Field(
        default=None, description="Alias for waste_masses_kg (browser-fallback compat)"
    )
    month: Optional[str] = Field(default=None, description="Ledger month label, echoed back")


class VisionEstimateRequest(BaseModel):
    image_b64: Optional[str] = Field(
        default=None, description="Base64-encoded container photo (data URL prefix allowed)"
    )
    slot: Optional[str] = Field(
        default=None, description="Ingredient slot id when no photo is available"
    )
    ingredient_id: Optional[str] = Field(
        default=None, description="Alias for slot (browser-fallback compat)"
    )
    container_volume_liters: float = Field(
        default=5.0, gt=0, le=10000, description="Reference container volume in litres"
    )
    fill_fraction: Optional[float] = Field(
        default=None, ge=0, le=1, description="Visible fill fraction 0-1 for slot mode (default 0.39)"
    )


class DoseRequest(BaseModel):
    plant_id: Optional[str] = Field(default="tomato", description="Target plant id")
    crop_id: Optional[str] = Field(default=None, description="Alias for plant_id")
    weights: Optional[Dict[str, float]] = Field(
        default=None, description="Wet weight proportions summing to 1.0"
    )
    blend: Optional[Dict[str, float]] = Field(
        default=None, description="Alias for weights (browser-fallback compat)"
    )
    dose_fresh_g: float = Field(default=500.0, ge=0, le=10000, description="Fresh compost dose in grams per pot")
    pots: int = Field(default=1, ge=1, le=1000, description="Number of companion pots")


class EsgCertificateRequest(BaseModel):
    waste_masses_kg: Optional[Dict[str, float]] = Field(default=None)
    ledger: Optional[Dict[str, float]] = Field(default=None)
    organization_name: str = Field(default="Community Compost Mitra Project")
    batch_reference: str = Field(default="BATCH-2026-10")
    month: Optional[str] = Field(default=None)


# ---------------------------------------------------------------------------
# API Routes
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    """Healthcheck for Docker and monitoring."""
    return {
      "status": "healthy",
      "service": "CompostMitra 2.0",
      "version": "2.0.0",
      "frontend": "React 18 + Tailwind PWA",
      "server": "FastAPI + Uvicorn",
      "offline_ready": True,
      "model": _model_status(),
      "endpoints": [
        "GET /api/health",
        "GET /api/ingredients",
        "GET /api/plants",
        "POST /api/blend",
        "POST /api/balance-waste",
        "POST /api/digital-twin",
        "POST /api/optimize-recipes",
        "GET /api/ml/metrics",
        "POST /api/ml/predict",
        "POST /api/carbon-ledger",
        "POST /api/vision/estimate",
        "POST /api/dose",
        "GET /api/esg-certificate",
        "POST /api/esg-certificate",
      ],
    }


@app.get("/api/ingredients")
def get_ingredients() -> Dict[str, Any]:
    """Return all verified feedstock ingredients."""
    catalog = load_catalog()
    return {"count": len(catalog), "ingredients": catalog}


@app.get("/api/plants")
def get_plants() -> Dict[str, Any]:
    """Return all verified crop and plant nutrient profiles."""
    import csv
    plants_file = REPO_ROOT / "data" / "plants.csv"
    if not plants_file.exists():
        return {"count": 0, "plants": []}
    with open(plants_file, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        plants = list(reader)
    return {"count": len(plants), "plants": plants}


@app.post("/api/blend")
def calculate_blend(req: BlendRequest) -> Dict[str, Any]:
    """Calculate deterministic Cornell mass-balance stoichiometry."""
    try:
        if any(
            (not isinstance(v, (int, float)))
            or v != v
            or v in (float("inf"), float("-inf"))
            for v in req.weights.values()
        ):
            raise HTTPException(status_code=400, detail="Weights must be finite numbers.")
        catalog = load_catalog()
        result = blend(req.weights, catalog)
        return {"success": True, "blend": result}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/balance-waste")
def balance_waste(req: BalanceWasteRequest) -> Dict[str, Any]:
    """Run Linear Programming to calculate minimal bulking agent addition."""
    try:
        opt_res = balance_available_wastes(
            waste_masses_kg=req.waste_masses_kg,
            cn_range=(req.cn_min, req.cn_max),
            moist_range=(req.moist_min, req.moist_max),
        )
        return opt_res.to_dict()
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/digital-twin")
def run_simulation(req: SimulationRequest) -> Dict[str, Any]:
    """Run biophysical dynamic kinetic ODE composting simulation."""
    try:
        sim_res = simulate_composting_pile(
            initial_wet_mass_kg=req.wet_mass_kg,
            initial_moisture_pct=req.moisture_pct,
            duration_days=req.duration_days,
            ambient_temp_c=req.ambient_temp_c,
            insulation_level=req.insulation,
        )
        return sim_res.to_dict()
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/optimize-recipes")
def optimize_recipes_endpoint(req: OptimizeRecipesRequest) -> Dict[str, Any]:
    """Multi-objective simplex-lattice recipe optimizer using exact Cosine Similarity and counted candidates."""
    try:
        return optimize_recipes(
            plant_id=req.plant_id,
            waste_inventory=req.waste_inventory,
            active_unit=req.unit,
            k=req.k,
            day=req.day if req.day is not None else 35.0,
            temp=req.temp if req.temp is not None else 28.0,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/ml/metrics")
def get_ml_metrics() -> Dict[str, Any]:
    """Return frozen S2 Ladder v2 cross-validation benchmarks and holdout verification."""
    metrics_path = REPO_ROOT / "models" / "metrics_s2_v2.json"
    if not metrics_path.exists():
        raise HTTPException(status_code=404, detail="metrics_s2_v2.json not found")
    with open(metrics_path, "r", encoding="utf-8") as f:
        return json.load(f)


@app.post("/api/ml/predict")
def predict_maturity_endpoint(req: MLPredictRequest) -> Dict[str, Any]:
    """Evaluate in-situ active pile physical sensor readings across RF and XGBoost models."""
    try:
        models = get_cached_models()
        res = score_pile_monitoring(
            day=req.day,
            temp=req.temp,
            moist_pct=req.moist_pct,
            ph=req.ph,
            models=models,
        )
        return res
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


def _resolve_ledger_masses(req: Any) -> Dict[str, float]:
    """Accept {waste_masses_kg} or {ledger} so browser fallbacks keep working."""
    masses = req.waste_masses_kg if req.waste_masses_kg is not None else req.ledger
    if not masses:
        raise HTTPException(
            status_code=400,
            detail="Provide waste masses as {waste_masses_kg: {<ingredient_id>: kg}} "
            "(\"ledger\" is accepted as an alias).",
        )
    clean = {str(k): float(v) for k, v in masses.items() if float(v) > 0}
    if not clean:
        raise HTTPException(status_code=400, detail="Total feedstock mass must exceed 0.0 kg.")
    return clean


@app.post("/api/carbon-ledger")
def carbon_ledger_endpoint(req: CarbonLedgerRequest) -> Dict[str, Any]:
    """Thin wrapper over scripts/carbon_ledger.calculate_carbon_avoidance (no math changes)."""
    try:
        masses = _resolve_ledger_masses(req)
        entry = calculate_carbon_avoidance(feedstock_masses_kg=masses)
        d = entry.to_dict()
        rupees = round(d["finished_compost_mass_kg"] * RS_PER_KG_FINISHED_COMPOST, 2)
        return {
            **d,
            # Friendly aliases promised to frontend lanes:
            "landfill_baseline": d["landfill_baseline_ghg_kg_co2e"],
            "landfill_baseline_ch4_kg": d["landfill_baseline_ch4_kg"],
            "compost_fugitive": d["compost_fugitive_ghg_kg_co2e"],
            "soil": d["soil_carbon_sequestration_kg_co2e"],
            "fert": d["fertilizer_offset_kg_co2e"],
            "rupees": rupees,
            "nursery_value_rs": rupees,
            "equivalent_car_km_avoided": d["equivalent_car_km_avoided"],
            "month": req.month,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/vision/estimate")
def vision_estimate_endpoint(req: VisionEstimateRequest) -> Dict[str, Any]:
    """Thin wrapper over scripts/vision_pipeline.estimate_waste_from_image.

    Accepts a base64 container photo, or a slot/ingredient id when no photo
    is available (slot mode uses literature bulk densities only).
    """
    try:
        try:
            from scripts.vision_pipeline import (
                estimate_waste_from_image,
                LITERATURE_BULK_DENSITIES,
            )
        except ImportError as e:
            raise HTTPException(
                status_code=400,
                detail=f"Vision backend unavailable on this host (missing optional dependency): {e}",
            )
        if req.image_b64:
            b64 = req.image_b64.strip()
            # Allow data-URL prefixes ("data:image/jpeg;base64,...").
            if "," in b64 and ";base64" in b64.split(",")[0]:
                b64 = b64.split(",", 1)[1]
            try:
                raw = base64.b64decode(b64, validate=False)
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Invalid base64 image: {e}")
            result = estimate_waste_from_image(
                raw, container_volume_liters=req.container_volume_liters
            )
            d = result.to_dict()
            return {
                **d,
                "bulk_density_note": (
                    "Masses use literature bulk densities (WRAP UK, Cornell, ASABE S269.5); "
                    "see scripts/vision_pipeline.py LITERATURE_BULK_DENSITIES."
                ),
            }
        slot = (req.slot or req.ingredient_id or "").strip().lower()
        if slot:
            density = LITERATURE_BULK_DENSITIES.get(slot)
            if density is None:
                raise HTTPException(
                    status_code=400,
                    detail=f"Unknown slot '{slot}'. Try one of: "
                    + ", ".join(sorted(LITERATURE_BULK_DENSITIES.keys())),
                )
            fill = req.fill_fraction if req.fill_fraction is not None else 0.65 * 0.60
            if not (0 < fill <= 1.0):
                raise HTTPException(status_code=400, detail="fill_fraction must be in (0, 1].")
            vol = req.container_volume_liters * fill
            mass = vol * (density / 1000.0)
            return {
                "items": [],
                "total_estimated_mass_kg": round(mass, 3),
                "total_volume_liters": round(vol, 3),
                "masses_by_ingredient": {slot: round(mass, 3)},
                "inference_backend": "slot_bulk_density_lookup",
                "solve_time_ms": 0.0,
                "metadata": {
                    "container_volume_liters": req.container_volume_liters,
                    "fill_fraction": fill,
                    "slot": slot,
                },
                "bulk_density_note": (
                    f"Slot estimate for '{slot}': {req.container_volume_liters} L container x "
                    f"{fill:.2f} fill x {density} kg/m^3 literature bulk density "
                    "(WRAP UK, Cornell, ASABE S269.5)."
                ),
            }
        raise HTTPException(
            status_code=400,
            detail="Provide {image_b64} (container photo) or {slot} (ingredient id).",
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/dose")
def dose_endpoint(req: DoseRequest) -> Dict[str, Any]:
    """Thin wrapper over scripts/dose_calculator (per-plant g/pot/season + caps)."""
    try:
        crop = (req.crop_id or req.plant_id or "tomato").strip().lower()
        weights = req.weights if req.weights is not None else req.blend
        if not weights:
            raise HTTPException(
                status_code=400,
                detail="Provide blend weights as {weights: {<id>: fraction}} summing to 1.0 "
                "(\"blend\" is accepted as an alias).",
            )
        catalog = load_catalog()
        raw_blend = blend(weights, catalog)
        report = calculate_crop_dose(
            crop, raw_blend, dose_fresh_g=req.dose_fresh_g, pots=req.pots
        )
        return report
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


def _esg_certificate_from_masses(
    masses: Dict[str, float],
    organization_name: str,
    batch_reference: str,
) -> Dict[str, Any]:
    entry = calculate_carbon_avoidance(feedstock_masses_kg=masses)
    return generate_esg_certificate(
        entry,
        organization_name=organization_name,
        batch_reference=batch_reference,
    )


@app.post("/api/esg-certificate")
def esg_certificate_post(req: EsgCertificateRequest) -> Dict[str, Any]:
    """Thin wrapper over scripts/carbon_ledger.generate_esg_certificate (POST with ledger)."""
    try:
        masses = _resolve_ledger_masses(req)
        return _esg_certificate_from_masses(
            masses, req.organization_name, req.batch_reference
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/esg-certificate")
def esg_certificate_get(
    organization_name: str = "Community Compost Mitra Project",
    batch_reference: str = "BATCH-2026-10",
    waste_kg: float = 28.0,
    ingredient_id: str = "general_organic",
) -> Dict[str, Any]:
    """Thin wrapper over scripts/carbon_ledger.generate_esg_certificate (GET demo/default).

    GET has no body, so it certifies a default domestic ledger of `waste_kg`
    kg under `ingredient_id`. For a real ledger, POST /api/esg-certificate.
    """
    try:
        if waste_kg <= 0:
            raise HTTPException(status_code=400, detail="waste_kg must exceed 0.0 kg.")
        return _esg_certificate_from_masses(
            {ingredient_id: float(waste_kg)}, organization_name, batch_reference
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# ---------------------------------------------------------------------------
# Static PWA Frontend Mounting
# ---------------------------------------------------------------------------

FRONTEND_DIST = REPO_ROOT / "frontend" / "dist"

if FRONTEND_DIST.is_dir():
    # Mount compiled static assets
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="frontend")
else:
    @app.get("/")
    def fallback_index() -> Dict[str, Any]:
        return {
            "message": "CompostMitra 2.0 API is running. Build frontend with 'npm run build' inside frontend/ to serve PWA at root.",
            "health": "/api/health",
            "ingredients": "/api/ingredients",
        }


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", "3000"))
    uvicorn.run("server:app", host="0.0.0.0", port=port, reload=False)
