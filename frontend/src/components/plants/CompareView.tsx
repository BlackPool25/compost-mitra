"use client";

import type { Plant } from "../../lib/types";
import { fmt } from "../../lib/data";
import { AppetiteRadar, DOMAIN, isPSensitive } from "./appetite";
import s from "./plants.module.css";

export const COMPARE_COLORS = ["var(--leaf-700)", "var(--heat)", "var(--water)"];

function RangeMini({ lo, hi, max, color }: { lo: number; hi: number; max: number; color: string }) {
  return (
    <div className={s.bars} aria-hidden="true">
      <div className={s.bar}>
        <i style={{ left: `${(lo / max) * 100}%`, width: `${((hi - lo) / max) * 100}%`, background: color }} />
      </div>
    </div>
  );
}

export function CompareView({ plants, onRemove }: { plants: Plant[]; onRemove: (id: string) => void }) {
  const rows: { label: string; k: "N" | "P" | "K" }[] = [
    { label: "Nitrogen (N) %", k: "N" },
    { label: "Phosphorus (P) %", k: "P" },
    { label: "Potassium (K) %", k: "K" },
  ];
  return (
    <div className={s.cmpGrid}>
      <div className="table-wrap">
        <table className="table">
          <caption className="sr-only" style={{ position: "absolute", left: -9999 }}>
            Side-by-side comparison of selected plants
          </caption>
          <thead>
            <tr>
              <th scope="col">Target</th>
              {plants.map((p, i) => (
                <th scope="col" key={p.id}>
                  <span className={s.dot} style={{ background: COMPARE_COLORS[i], display: "inline-block", marginRight: 6 }} />
                  {p.name}{" "}
                  <button type="button" className="btn btn-sm btn-ghost" style={{ padding: "2px 8px" }} onClick={() => onRemove(p.id)} aria-label={`Remove ${p.name} from comparison`}>
                    ×
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k}>
                <th scope="row" style={{ background: "transparent" }}>{r.label}</th>
                {plants.map((p, i) => {
                  const lo = p[`${r.k}_lo` as const];
                  const hi = p[`${r.k}_hi` as const];
                  return (
                    <td key={p.id}>
                      <div className="mono small">{fmt(lo, 2)} to {fmt(hi, 2)}</div>
                      <RangeMini lo={lo} hi={hi} max={DOMAIN[r.k][1]} color={COMPARE_COLORS[i]} />
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <th scope="row" style={{ background: "transparent" }}>pH range</th>
              {plants.map((p) => (
                <td key={p.id} className="mono small">{fmt(p.pH_lo, 1)} to {fmt(p.pH_hi, 1)}</td>
              ))}
            </tr>
            <tr>
              <th scope="row" style={{ background: "transparent" }}>P cap</th>
              {plants.map((p) => (
                <td key={p.id} className="mono small">
                  {fmt(p.P_cap, 2)} {isPSensitive(p) && <span className="badge badge-warn">sensitive</span>}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" style={{ background: "transparent" }}>Family</th>
              {plants.map((p) => (
                <td key={p.id} className="small">{p.family}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div>
        <AppetiteRadar items={plants.map((p, i) => ({ label: p.name, color: COMPARE_COLORS[i], plant: p }))} />
        <div className={s.legend}>
          {plants.map((p, i) => (
            <span key={p.id} className="row" style={{ ["--gap" as string]: "6px" }}>
              <span className={s.dot} style={{ background: COMPARE_COLORS[i] }} /> {p.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
