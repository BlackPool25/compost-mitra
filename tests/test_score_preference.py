"""The served probability must be the random forest, matching the 0.876 headline."""

from __future__ import annotations

import numpy as np

from scripts.score_maturity import score_pile_monitoring


class Dummy:
    def __init__(self, p: float) -> None:
        self.p = p

    def predict_proba(self, frame):  # noqa: ANN001
        return np.array([[1.0 - self.p, self.p]])

    def predict(self, frame):  # noqa: ANN001
        return np.array([1 if self.p >= 0.5 else 0])


class DummyRidge:
    def predict(self, frame):  # noqa: ANN001
        return np.array([85.0])


def test_rf_is_the_served_probability() -> None:
    models = {"rf": Dummy(0.88), "xgb": Dummy(0.60), "ridge_gi": DummyRidge()}
    out = score_pile_monitoring(day=60, temp=27, moist_pct=42, ph=7.5, models=models)
    assert out["p_mature_rf"] == 0.88
    assert out["p_mature_xgb"] == 0.60
    assert out["p_mature"] == 0.88
