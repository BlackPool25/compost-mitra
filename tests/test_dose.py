"""Crop dose calculator: per-pot delivery, coverage ranges and guardrails."""

from __future__ import annotations

from scripts.blender import blend, load_catalog
from scripts.dose_calculator import calculate_crop_dose

MIX = {
    "dry_leaves": 0.30,
    "grass_clippings": 0.30,
    "vegetable_scraps": 0.35,
    "coffee_grounds": 0.05,
}


def _blend() -> dict:
    return blend(MIX, load_catalog())


def test_tomato_500g_passes_both_guardrails() -> None:
    result = calculate_crop_dose("tomato", _blend(), dose_fresh_g=500, pots=2)
    assert result["crop_id"] == "tomato"
    assert result["dose_per_pot_fresh_g"] == 500.0
    assert result["pots"] == 2
    assert result["total_batch_fresh_kg"] == 1.0
    assert result["guardrails"]["p_loading_status"] == "PASS"
    assert result["guardrails"]["volume_status"] == "PASS"
    low, high = result["nutrient_delivery"]["n_demand_coverage_range_pct"]
    assert 0.0 <= low <= high <= 100.0
    assert result["monthly_dose_per_pot_g"] > 0.0


def test_phosphorus_ceiling_is_enforced_before_volume() -> None:
    result = calculate_crop_dose("tomato", _blend(), dose_fresh_g=1500, pots=1)
    assert result["guardrails"]["p_loading_status"] == "EXCEEDED_P_CEILING"
    assert result["guardrails"]["volume_status"] == "PASS"


def test_volume_ceiling_is_enforced() -> None:
    result = calculate_crop_dose("tomato", _blend(), dose_fresh_g=5000, pots=1)
    assert result["guardrails"]["volume_status"] == "EXCEEDED_SALINITY_LIMIT"


def test_assessment_states_the_conditioner_position() -> None:
    result = calculate_crop_dose("tomato", _blend(), dose_fresh_g=500, pots=1)
    text = result["honest_assessment"]
    assert "soil-building" in text
    assert "supplementary" in text
