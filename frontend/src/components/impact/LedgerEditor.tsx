"use client";

import { useState } from "react";
import type { Feedstock } from "../../lib/types";
import { fmt } from "../../lib/data";
import { GroupBadge } from "../ui";
import { PRESETS } from "./estimate";
import s from "./impact.module.css";

const MAX_KG = 500;

export function LedgerEditor({
  ingredients,
  masses,
  onChange,
}: {
  ingredients: Feedstock[];
  masses: Record<string, number>;
  onChange: (m: Record<string, number>) => void;
}) {
  const [pick, setPick] = useState("");
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const ids = Object.keys(masses);
  const available = ingredients.filter((i) => !(i.id in masses));
  const total = ids.reduce((a, id) => a + (masses[id] || 0), 0);

  const set = (id: string, v: number) => onChange({ ...masses, [id]: Math.max(0, Math.min(MAX_KG * 4, Number.isFinite(v) ? v : 0)) });
  const remove = (id: string) => {
    const next = { ...masses };
    delete next[id];
    onChange(next);
  };
  const applyPreset = (m: Record<string, number>) => {
    const next: Record<string, number> = {};
    for (const [id, v] of Object.entries(m)) if (byId.has(id)) next[id] = v;
    onChange(next);
  };

  return (
    <div>
      <div className={s.presets} role="group" aria-label="Starter presets">
        {PRESETS.map((p) => (
          <button key={p.id} type="button" className={`chip ${s.preset}`} onClick={() => applyPreset(p.masses)}>
            {p.label}
            <small>{p.blurb}</small>
          </button>
        ))}
        <button type="button" className={`chip ${s.preset}`} onClick={() => onChange({})} disabled={ids.length === 0}>
          Clear all
        </button>
      </div>

      <div className={s.adder}>
        <label className="field">
          <span className="field-label">Add something you throw away</span>
          <select value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Choose an ingredient…</option>
            {available.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} ({i.group})
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn"
          disabled={!pick}
          onClick={() => {
            onChange({ ...masses, [pick]: 5 });
            setPick("");
          }}
        >
          Add
        </button>
      </div>

      <div className={s.rows}>
        {ids.map((id) => {
          const ing = byId.get(id);
          const v = masses[id];
          const name = ing?.name ?? id;
          return (
            <div key={id} className={s.row}>
              <div className={s.rowName}>
                {name} {ing && <GroupBadge group={ing.group} />}
              </div>
              <input
                type="number"
                min={0}
                max={MAX_KG * 4}
                step={0.5}
                value={v}
                aria-label={`${name}, kilograms per month`}
                onChange={(e) => set(id, parseFloat(e.target.value))}
              />
              <button type="button" className={s.rm} onClick={() => remove(id)} aria-label={`Remove ${name}`}>
                ×
              </button>
              <input
                className={s.rowSlider}
                type="range"
                min={0}
                max={MAX_KG}
                step={1}
                value={Math.min(v, MAX_KG)}
                aria-label={`${name} slider, kg per month`}
                style={{ ["--pct" as string]: `${(Math.min(v, MAX_KG) / MAX_KG) * 100}%` }}
                onChange={(e) => set(id, parseFloat(e.target.value))}
              />
            </div>
          );
        })}
      </div>
      <div className={s.total}>
        <span className="muted">Total waste you generate</span>
        <span className="num" style={{ fontSize: "1.4rem", fontWeight: 600 }}>
          {fmt(total, 1)} kg / month
        </span>
      </div>
    </div>
  );
}
