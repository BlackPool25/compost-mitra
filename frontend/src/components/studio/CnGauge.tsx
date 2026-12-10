"use client";
import { CountUp } from "../CountUp";

const MIN = 10;
const MAX = 60;
const LO = 25;
const HI = 35;

const R = 90;
const CX = 110;
const CY = 110;

/** angle 0 = left, 180 = right (degrees) */
const angleFor = (v: number) => ((Math.max(MIN, Math.min(MAX, v)) - MIN) / (MAX - MIN)) * 180;
const pt = (deg: number, r = R) => {
  const rad = Math.PI - (deg * Math.PI) / 180;
  return [CX + r * Math.cos(rad), CY - r * Math.sin(rad)] as const;
};
const arc = (a0: number, a1: number) => {
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${R},${R} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
};

/** Semi-circular C:N gauge with the Cornell 25-35 window highlighted and an animated needle. */
export function CnGauge({ value }: { value: number | null }) {
  const inside = value != null && value >= LO && value <= HI;
  const a = value == null ? 0 : angleFor(value);
  const color = value == null ? "var(--ink-3)" : inside ? "var(--ok)" : "var(--bad)";
  const label =
    value == null
      ? "Carbon to nitrogen ratio: not calculated yet"
      : `Carbon to nitrogen ratio ${value.toFixed(1)} to 1. Ideal window is ${LO} to ${HI}.`;
  return (
    <div style={{ textAlign: "center" }}>
      <svg viewBox="0 0 220 130" width="100%" style={{ maxWidth: 320 }} role="img" aria-label={label}>
        <path d={arc(0, 180)} fill="none" stroke="var(--line)" strokeWidth="16" strokeLinecap="round" />
        <path d={arc(angleFor(LO), angleFor(HI))} fill="none" stroke="var(--sprout)" strokeWidth="16" />
        {[10, 25, 35, 60].map((t) => {
          const [x, y] = pt(angleFor(t), R + 20);
          return (
            <text key={t} x={x} y={y + 3} textAnchor="middle" fontSize="9" fill="var(--ink-3)" fontFamily="var(--font-mono)">
              {t}
            </text>
          );
        })}
        <g
          style={{
            transform: `rotate(${a - 90}deg)`,
            transformOrigin: `${CX}px ${CY}px`,
            transition: "transform 0.9s cubic-bezier(.34,1.56,.64,1)",
            opacity: value == null ? 0.25 : 1,
          }}
        >
          <line x1={CX} y1={CY} x2={CX} y2={CY - R + 6} stroke={color} strokeWidth="4" strokeLinecap="round" />
        </g>
        <circle cx={CX} cy={CY} r="8" fill={color} />
      </svg>
      <div className="stat-value" style={{ marginTop: -6, color }}>
        {value == null ? "–" : <CountUp value={value} digits={1} immediate duration={700} />}
        <small>: 1</small>
      </div>
      <div className="stat-label">Carbon : Nitrogen (ideal {LO}–{HI})</div>
    </div>
  );
}
