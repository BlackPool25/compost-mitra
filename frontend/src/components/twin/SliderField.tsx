"use client";
import { useId, useState } from "react";
import styles from "./SliderField.module.css";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  hint?: string;
  onChange: (v: number) => void;
}

/** Slider + numeric input pair. Typing is free-form; out-of-range values clamp on blur. */
export function SliderField({ label, value, min, max, step = 1, unit, hint, onChange }: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const pct = ((value - min) / (max - min)) * 100;
  const clamp = (v: number) => Math.max(min, Math.min(max, v));
  return (
    <div className={styles.field}>
      <div className="field-label">
        <label htmlFor={`${id}-n`}>{label}</label>
        {unit && <span className="mono xs faint">{unit}</span>}
      </div>
      <div className={styles.pair}>
        <input
          type="range"
          aria-label={`${label} slider`}
          min={min}
          max={max}
          step={step}
          value={value}
          style={{ ["--pct" as string]: `${pct}%` }}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <input
          id={`${id}-n`}
          type="number"
          inputMode="decimal"
          className={styles.num}
          min={min}
          max={max}
          step={step}
          value={draft ?? String(value)}
          onChange={(e) => {
            setDraft(e.target.value);
            const v = Number(e.target.value);
            if (e.target.value !== "" && Number.isFinite(v) && v >= min && v <= max) onChange(v);
          }}
          onBlur={(e) => {
            const v = Number(e.target.value);
            if (e.target.value !== "" && Number.isFinite(v)) onChange(clamp(v));
            setDraft(null);
          }}
        />
      </div>
      {hint && <p className="xs faint" style={{ margin: "6px 0 0" }}>{hint}</p>}
    </div>
  );
}
