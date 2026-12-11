"""Recipe impact, unit conversion and minimum-ingredient checks."""

from __future__ import annotations

import pytest

from scripts.optimize import benefits
from scripts.recipe_engine import optimize_recipes


def test_benefits_uses_the_flat_total() -> None:
    assert benefits({"total_waste_kg": 12.0, "pots": 4})["kg_mo"] == 48.0


def test_benefits_reads_a_nested_recipe_record() -> None:
    assert benefits({"recipe": {"total_waste_kg": 12.0}, "pots": 4})["kg_mo"] == 48.0


def test_single_scrap_cannot_make_a_recipe() -> None:
    with pytest.raises(ValueError, match="at least two usable scraps"):
        optimize_recipes("tomato", {"coffee_grounds": 5.0})


def test_unknown_only_inventory_is_rejected() -> None:
    with pytest.raises(ValueError, match="at least two usable scraps"):
        optimize_recipes("tomato", {"unicorn_manure": 5.0})


def test_why_chosen_does_not_claim_zero_p_penalty_when_over_cap() -> None:
    result = optimize_recipes(
        "tomato",
        {"wood_ash": 3.0, "banana_peel": 3.0, "dry_leaves": 2.0},
        k=1,
    )
    why = result["top_recipes"][0]["why_chosen"]
    assert "zero phytotoxic phosphorus penalty" not in why


def test_short_alias_is_normalised_for_recipes() -> None:
    result = optimize_recipes("tomato", {"grass": 3.0, "dry_leaves": 2.0}, k=1)
    ids = set(result["top_recipes"][0]["weights"])
    assert "grass_clippings" in ids
    assert "grass" not in ids
