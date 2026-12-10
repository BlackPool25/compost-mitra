import type { Plant } from "../../lib/types";

export const DOMAIN = { N: [0, 4], P: [0, 1.2], K: [0, 4] } as const satisfies Record<string, [number, number]>;

export const isPSensitive = (p: Plant): boolean => p.P_cap > 0 && p.P_cap <= 0.7;

const mid = (lo: number, hi: number) => (lo + hi) / 2;

interface RadarItem {
  label: string;
  color: string;
  plant: Plant;
}

/** Hand-built SVG radar of N-P-K appetite (midpoint of target range, scaled to each nutrient's domain). */
export function AppetiteRadar({ items, size = 280 }: { items: RadarItem[]; size?: number }) {
  const c = size / 2;
  const R = size / 2 - 52;
  const axes = [
    { key: "N", angle: -90 },
    { key: "P", angle: 30 },
    { key: "K", angle: 150 },
  ] as const;
  const pt = (angle: number, frac: number) => {
    const a = (angle * Math.PI) / 180;
    return [c + Math.cos(a) * R * frac, c + Math.sin(a) * R * frac] as const;
  };
  const frac = (p: Plant, k: "N" | "P" | "K") => {
    const lo = p[`${k}_lo` as const];
    const hi = p[`${k}_hi` as const];
    return Math.max(0.04, Math.min(1, mid(lo, hi) / DOMAIN[k][1]));
  };
  const poly = (p: Plant) => axes.map((a) => pt(a.angle, frac(p, a.key)).join(",")).join(" ");
  const desc = items
    .map((i) =>
      `${i.plant.name}: nitrogen ${mid(i.plant.N_lo, i.plant.N_hi).toFixed(2)}, phosphorus ${mid(i.plant.P_lo, i.plant.P_hi).toFixed(2)}, potassium ${mid(i.plant.K_lo, i.plant.K_hi).toFixed(2)} percent`
    )
    .join("; ");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" style={{ maxWidth: size, display: "block", margin: "0 auto" }} role="img" aria-label={`N-P-K appetite radar. ${desc}`}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={axes.map((a) => pt(a.angle, f).join(",")).join(" ")} fill="none" stroke="var(--line-strong)" strokeDasharray={f === 1 ? undefined : "3 4"} />
      ))}
      {axes.map((a) => {
        const [x, y] = pt(a.angle, 1);
        const [lx, ly] = pt(a.angle, 1.2);
        return (
          <g key={a.key}>
            <line x1={c} y1={c} x2={x} y2={y} stroke="var(--line-strong)" />
            <text x={lx} y={ly + 4} textAnchor="middle" fontFamily="var(--font-mono)" fontWeight="600" fontSize="14" fill="var(--humus)">
              {a.key}
            </text>
            <text x={lx} y={ly + 18} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--ink-3)">
              max {DOMAIN[a.key][1]}%
            </text>
          </g>
        );
      })}
      {items.map((i, idx) => (
        <polygon
          key={i.plant.id}
          points={poly(i.plant)}
          fill={i.color}
          fillOpacity={0.22}
          stroke={i.color}
          strokeWidth="2.5"
          strokeLinejoin="round"
          style={{ transformOrigin: `${c}px ${c}px`, animation: `fade-up 0.6s var(--ease) ${idx * 120}ms both` }}
        />
      ))}
      {items.map((i) =>
        axes.map((a) => {
          const [x, y] = pt(a.angle, frac(i.plant, a.key));
          return <circle key={`${i.plant.id}${a.key}`} cx={x} cy={y} r="4" fill={i.color} stroke="#fff" strokeWidth="1.5" />;
        })
      )}
    </svg>
  );
}
