"use client";

import { RangeBar } from "../charts";
import type { Plant } from "../../lib/types";
import { fmt } from "../../lib/data";
import { DOMAIN, isPSensitive } from "./appetite";
import { PlantGlyph, kindOf } from "./glyphs";
import s from "./plants.module.css";

export function PlantCard({
  plant,
  selected,
  canSelect,
  onOpen,
  onToggle,
}: {
  plant: Plant;
  selected: boolean;
  canSelect: boolean;
  onOpen: () => void;
  onToggle: () => void;
}) {
  const disabled = !selected && !canSelect;
  return (
    <article className={`card card-hover ${s.card} ${selected ? s.selected : ""}`}>
      <button type="button" className={s.open} onClick={onOpen} aria-label={`${plant.name}: open details`}>
        <div className={s.top}>
          <div className={s.glyph}>
            <PlantGlyph kind={kindOf(plant)} />
          </div>
          <div>
            <h3 className={s.name}>{plant.name}</h3>
            <div className={s.badges}>
              <span className="badge badge-green">{plant.family}</span>
              {isPSensitive(plant) && <span className="badge badge-warn">P-sensitive</span>}
            </div>
          </div>
        </div>
        <div className={s.meters}>
          {(
            [
              ["N", plant.N_lo, plant.N_hi, "var(--leaf)"],
              ["P", plant.P_lo, plant.P_hi, "var(--heat)"],
              ["K", plant.K_lo, plant.K_hi, "var(--water)"],
            ] as const
          ).map(([k, lo, hi, color]) => (
            <div key={k}>
              <div className={s.meterHead}>
                <span>{k} target</span>
              </div>
              <RangeBar lo={lo} hi={hi} domain={[...DOMAIN[k]]} color={color} unit="%" digits={2} />
            </div>
          ))}
        </div>
        <div className="mono small muted">
          pH {fmt(plant.pH_lo, 1)} to {fmt(plant.pH_hi, 1)}
        </div>
        {isPSensitive(plant) && (
          <div className={s.warn}>
            <span>Phosphorus-sensitive: cap {fmt(plant.P_cap, 2)}. Go easy on doses.</span>
          </div>
        )}
        <p className={s.note}>{plant.stage_note}</p>
      </button>
      <label className={`${s.cmp} ${disabled ? s.off : ""}`}>
        <input type="checkbox" checked={selected} disabled={disabled} onChange={onToggle} />
        {selected ? "Added to compare" : disabled ? "Compare is full (3 max)" : "Compare"}
      </label>
    </article>
  );
}
