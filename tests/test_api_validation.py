"""Request models must reject unphysical sensor readings before they reach a model."""

from __future__ import annotations

import pytest
from pydantic import ValidationError

from server import DoseRequest, MLPredictRequest, OptimizeRecipesRequest


@pytest.mark.parametrize(
    "payload",
    [
        {"day": -1},
        {"day": 1000},
        {"temp": -5},
        {"temp": 120},
        {"moist_pct": -0.1},
        {"moist_pct": 101},
        {"ph": -0.1},
        {"ph": 14.1},
    ],
)
def test_ml_predict_rejects_out_of_range(payload: dict) -> None:
    with pytest.raises(ValidationError):
        MLPredictRequest(**payload)


def test_optimize_k_must_be_positive() -> None:
    with pytest.raises(ValidationError):
        OptimizeRecipesRequest(waste_inventory={"dry_leaves": 1.0}, k=0)


def test_dose_pots_must_be_positive() -> None:
    with pytest.raises(ValidationError):
        DoseRequest(weights={"dry_leaves": 1.0}, pots=0)
