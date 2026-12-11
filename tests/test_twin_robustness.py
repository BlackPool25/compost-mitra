"""Twin robustness: valid UI inputs must not crash and pathogen kill is capped."""

from __future__ import annotations

from scripts.kinetic_digital_twin import simulate_composting_pile


def test_round_slider_inputs_do_not_crash() -> None:
    for mass, moisture, ambient in [
        (8.0, 45.0, 28.0),
        (10.0, 45.0, 20.0),
        (14.0, 40.0, 20.0),
        (15.0, 35.0, 30.0),
    ]:
        result = simulate_composting_pile(
            initial_wet_mass_kg=mass,
            initial_moisture_pct=moisture,
            ambient_temp_c=ambient,
            duration_days=45,
            insulation_level="moderate",
        )
        assert result.to_dict()["max_temperature_c"] > 0


def test_pathogen_log_reduction_is_capped() -> None:
    result = simulate_composting_pile(
        initial_wet_mass_kg=20,
        initial_moisture_pct=58,
        ambient_temp_c=45,
        duration_days=45,
        insulation_level="high",
    ).to_dict()
    assert 0.0 <= result["pathogen_log_reduction"] <= 9.0
