"""The recipe consensus must not claim GI >= 80 when the GI estimate is below it."""

from __future__ import annotations

import numpy as np

from scripts.recipe_engine import predict_blend_ml

BLEND = {"cn": 28.0, "ph": 7.0, "moist_pct": 67.0, "n": 1.5, "p": 0.3, "k": 1.0}


class DummyClassifier:
    def __init__(self, p: float) -> None:
        self.p = p

    def predict_proba(self, frame):  # noqa: ANN001
        return np.array([[1.0 - self.p, self.p]])

    def predict(self, frame):  # noqa: ANN001
        return np.array([1 if self.p >= 0.5 else 0])


class DummyRegressor:
    def __init__(self, value: float) -> None:
        self.value = value

    def predict(self, frame):  # noqa: ANN001
        return np.array([self.value])


def _models(gi: float) -> dict:
    return {
        "rf": DummyClassifier(0.6),
        "xgb": DummyClassifier(0.6),
        "ridge_gi": DummyRegressor(gi),
    }


def test_high_probability_low_gi_is_not_called_safe() -> None:
    result = predict_blend_ml(BLEND, _models(70.0))
    text = result["consensus"]
    assert "below 80" in text
    assert "safe for plant roots" not in text


def test_high_probability_high_gi_mentions_the_threshold() -> None:
    result = predict_blend_ml(BLEND, _models(92.0))
    text = result["consensus"]
    assert "at or above the 80 line" in text
    assert "sprout test" in text
