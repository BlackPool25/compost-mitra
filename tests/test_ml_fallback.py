"""The rule fallback must be honest, not a fabricated model score."""

from __future__ import annotations

from scripts.recipe_engine import predict_blend_ml

BLEND = {"cn": 30.0, "ph": 6.8, "moist_pct": 55.0, "n": 1.5, "p": 0.3, "k": 1.0}


def test_missing_model_returns_rule_mode() -> None:
    result = predict_blend_ml(BLEND, None)
    assert result["mode"] == "rule"
    assert "Rule estimate" in result["consensus"]


def test_rule_fallback_is_not_the_old_fake_pair() -> None:
    result = predict_blend_ml(BLEND, None)
    assert result["rf"]["p_mature"] != 0.72
    assert result["xgb"]["p_mature"] != 0.68
    assert 0.0 <= result["rf"]["p_mature"] <= 0.95


def test_rule_fallback_tracks_the_blend_gates() -> None:
    good = predict_blend_ml(BLEND, None)
    bad = predict_blend_ml(
        {"cn": 60.0, "ph": 4.5, "moist_pct": 80.0, "n": 0.5, "p": 0.1, "k": 0.2},
        None,
    )
    assert good["rf"]["p_mature"] > bad["rf"]["p_mature"]
    assert good["rf"]["gi_estimate"] > bad["rf"]["gi_estimate"]
