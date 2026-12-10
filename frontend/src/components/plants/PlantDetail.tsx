"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { RangeBar } from "../charts";
import { Disclaimer } from "../ui";
import type { Plant } from "../../lib/types";
import { fmt } from "../../lib/data";
import { AppetiteRadar, DOMAIN, isPSensitive } from "./appetite";
import { KIND_LABEL, PlantGlyph, kindOf } from "./glyphs";
import s from "./plants.module.css";

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function PlantDetail({ plant, onClose }: { plant: Plant; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const els = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [onClose]);

  const kind = kindOf(plant);
  const rows: { k: "N" | "P" | "K"; lo: number; hi: number; color: string }[] = [
    { k: "N", lo: plant.N_lo, hi: plant.N_hi, color: "var(--leaf)" },
    { k: "P", lo: plant.P_lo, hi: plant.P_hi, color: "var(--heat)" },
    { k: "K", lo: plant.K_lo, hi: plant.K_hi, color: "var(--water)" },
  ];
  return (
    <div className={s.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} className={s.dialog} role="dialog" aria-modal="true" aria-labelledby="plant-dlg-title">
        <button ref={closeRef} className={s.close} onClick={onClose} aria-label="Close details">
          ×
        </button>
        <div className={s.dhead}>
          <div className={s.glyph}>
            <PlantGlyph kind={kind} size={52} />
          </div>
          <div>
            <h2 id="plant-dlg-title">{plant.name}</h2>
            <div className={s.badges}>
              <span className="badge badge-green">{plant.family}</span>
              <span className="badge">{KIND_LABEL[kind]}</span>
              {isPSensitive(plant) && <span className="badge badge-warn">Phosphorus-sensitive</span>}
            </div>
          </div>
        </div>
        <div className={s.dgrid}>
          <div>
            <table className={s.dnums}>
              <caption className="sr-only" style={{ position: "absolute", left: -9999 }}>
                Target nutrient and pH ranges for {plant.name}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Target</th>
                  <th scope="col">Low</th>
                  <th scope="col">High</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.k}>
                    <td>{r.k} (% of compost)</td>
                    <td>{fmt(r.lo, 2)}</td>
                    <td>{fmt(r.hi, 2)}</td>
                  </tr>
                ))}
                <tr>
                  <td>pH</td>
                  <td>{fmt(plant.pH_lo, 1)}</td>
                  <td>{fmt(plant.pH_hi, 1)}</td>
                </tr>
                <tr>
                  <td>P cap (max P)</td>
                  <td />
                  <td>{fmt(plant.P_cap, 2)}</td>
                </tr>
              </tbody>
            </table>
            <div className="stack" style={{ marginTop: 18, ["--gap" as string]: "14px" }}>
              {rows.map((r) => (
                <div key={r.k}>
                  <div className={s.meterHead}>
                    <span>{r.k}</span>
                  </div>
                  <RangeBar lo={r.lo} hi={r.hi} domain={[...DOMAIN[r.k]]} color={r.color} unit="%" digits={2} />
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4>N-P-K appetite</h4>
            <AppetiteRadar items={[{ label: plant.name, color: "var(--leaf-700)", plant }]} />
            <p className="xs faint center" style={{ marginTop: 6 }}>
              Midpoint of each target range, scaled to the chart maximum shown on each axis.
            </p>
          </div>
        </div>
        <p className="small" style={{ marginTop: 20 }}>
          <b>Growth note:</b> {plant.stage_note}.
        </p>
        {isPSensitive(plant) && (
          <p className={s.warn} role="note">
            Low phosphorus cap ({fmt(plant.P_cap, 2)}). Too much phosphorus can hurt this plant, so keep to small, spaced compost doses.
          </p>
        )}
        <p className={s.src}>Source: {plant.source}</p>
        <Disclaimer>
          Compost is a soil supplement that builds soil health. It does not replace fertilizer. Targets are guidelines, not a guarantee.
        </Disclaimer>
        <div className={s.actions}>
          <Link className="btn" href={`/recipes?plant=${encodeURIComponent(plant.id)}`}>
            Make a recipe for {plant.name}
          </Link>
          <button className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
