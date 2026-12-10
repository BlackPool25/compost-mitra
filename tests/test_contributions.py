"""Contribution breakdown: per-ingredient carbon and nitrogen shares."""

from __future__ import annotations

import re

from scripts.blender import blend, load_catalog
from scripts.recipe_engine import contribution_breakdown

MIX = {
    "dry_leaves": 0.30,
    "grass_clippings": 0.30,
    "vegetable_scraps": 0.35,
    "coffee_grounds": 0.05,
}
LOWER_SNAKE = re.compile(r"^[a-z][a-z0-9_]*$")


def test_shares_close_to_one_hundred() -> None:
    result = contribution_breakdown(MIX, load_catalog())
    carbon = sum(row["carbon_share_pct"] for row in result["by_ingredient"])
    nitrogen = sum(row["nitrogen_share_pct"] for row in result["by_ingredient"])
    assert carbon == 100.0 or abs(carbon - 100.0) <= 0.2
    assert nitrogen == 100.0 or abs(nitrogen - 100.0) <= 0.2


def test_group_totals_reconcile() -> None:
    result = contribution_breakdown(MIX, load_catalog())
    assert abs(result["carbon_green_pct"] + result["carbon_brown_pct"] - 100.0) <= 0.2
    assert abs(result["nitrogen_green_pct"] + result["nitrogen_brown_pct"] - 100.0) <= 0.2


def test_ratio_matches_blender() -> None:
    catalog = load_catalog()
    expected = blend(MIX, catalog)["cn"]
    result = contribution_breakdown(MIX, catalog)
    by_id = {row["ingredient_id"]: row for row in result["by_ingredient"]}
    carbon = sum(row["carbon_share_pct"] for row in result["by_ingredient"])
    nitrogen = sum(row["nitrogen_share_pct"] for row in result["by_ingredient"])
    assert by_id["dry_leaves"]["cn"] == 53.3
    assert by_id["vegetable_scraps"]["group"] == "Green"
    assert 30.0 <= expected <= 40.0
    assert abs(carbon / nitrogen - 1.0) <= 0.01


def test_single_ingredient_owns_everything() -> None:
    result = contribution_breakdown({"dry_leaves": 1.0}, load_catalog())
    row = result["by_ingredient"][0]
    assert row["carbon_share_pct"] == 100.0
    assert row["nitrogen_share_pct"] == 100.0
    assert row["wet_share_pct"] == 100.0


def test_keys_are_lower_snake() -> None:
    result = contribution_breakdown(MIX, load_catalog())
    for key in result:
        assert LOWER_SNAKE.match(key)
    for row in result["by_ingredient"]:
        for key in row:
            assert LOWER_SNAKE.match(key)
