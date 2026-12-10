"use client";
import { useId, useMemo, useState } from "react";
import { useInView } from "./Reveal";

/* -------------------------------------------------------------------------
   LineChart: responsive SVG, animated draw-in, hover crosshair, threshold
   lines and shaded bands. No external deps.
   ------------------------------------------------------------------------- */

export interface Series {
  name: string;
  color: string;
  points: { x: number; y: number }[];
  /** fill the area under the line */
  area?: boolean;
  /** dashed stroke */
  dashed?: boolean;
}
export interface RefLine { y: number; label: string; color?: string }
export interface Band { y1: number; y2: number; color: string; label?: string }
export interface Marker { x: number; label: string; color?: string }

interface LineChartProps {
  series: Series[];
  xDomain: [number, number];
  yDomain: [number, number];
  xTicks?: number[];
  yTicks?: number[];
  xLabel?: string;
  yLabel?: string;
  refLines?: RefLine[];
  bands?: Band[];
  markers?: Marker[];
  height?: number;
  /** dark panel styling */
  dark?: boolean;
  formatX?: (x: number) => string;
  formatY?: (y: number) => string;
  ariaLabel?: string;
}

export function LineChart({
  series, xDomain, yDomain, xTicks, yTicks, xLabel, yLabel, refLines = [], bands = [], markers = [],
  height = 340, dark = false, formatX = (x) => String(x), formatY = (y) => String(y), ariaLabel,
}: LineChartProps) {
  const uid = useId().replace(/:/g, "");
  const { ref, seen } = useInView<HTMLDivElement>(0.2);
  const [hoverX, setHoverX] = useState<number | null>(null);

  const W = 800;
  const H = Math.round((height / 340) * 400); // viewBox height; SVG scales with container width
  const m = { t: 18, r: 18, b: 44, l: 54 };
  const iw = W - m.l - m.r;
  const ih = H - m.t - m.b;
  const sx = (x: number) => m.l + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * iw;
  const sy = (y: number) => m.t + ih - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * ih;

  const grid = dark ? "rgba(255,255,255,0.09)" : "rgba(74,54,38,0.12)";
  const axis = dark ? "#a89a80" : "#8a7c68";

  const xt = xTicks ?? defaultTicks(xDomain, 6);
  const yt = yTicks ?? defaultTicks(yDomain, 5);

  const paths = useMemo(
    () =>
      series.map((s) => {
        const d = s.points.map((p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ");
        const last = s.points[s.points.length - 1];
        const first = s.points[0];
        const area = last && first ? `${d} L${sx(last.x).toFixed(1)},${sy(yDomain[0])} L${sx(first.x).toFixed(1)},${sy(yDomain[0])} Z` : "";
        return { d, area };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, xDomain, yDomain, height]
  );

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const x = xDomain[0] + ((px - m.l) / iw) * (xDomain[1] - xDomain[0]);
    setHoverX(Math.max(xDomain[0], Math.min(xDomain[1], x)));
  };

  const hover = hoverX == null ? null : series.map((s) => ({ s, p: nearest(s.points, hoverX) })).filter((h) => h.p);
  const hx = hover && hover[0]?.p ? hover[0].p.x : null;

  return (
    <div ref={ref} style={{ position: "relative", width: "100%" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={ariaLabel ?? "Line chart"}
        onPointerMove={onMove}
        onPointerLeave={() => setHoverX(null)}
        style={{ display: "block", touchAction: "pan-y", overflow: "visible" }}
      >
        <defs>
          {series.map((s, i) => (
            <linearGradient key={i} id={`${uid}-g${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0} />
            </linearGradient>
          ))}
          <pattern id={`${uid}-hatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeWidth="2" opacity="0.35" />
          </pattern>
        </defs>

        {bands.map((b, i) => (
          <g key={i} style={{ color: b.color }}>
            <rect x={m.l} y={sy(b.y2)} width={iw} height={Math.abs(sy(b.y1) - sy(b.y2))} fill={`url(#${uid}-hatch)`} />
            {b.label && (
              <text x={m.l + 8} y={sy(b.y2) + 14} fontSize="11" fill={b.color} fontFamily="var(--font-mono)">{b.label}</text>
            )}
          </g>
        ))}

        {yt.map((t) => (
          <g key={`y${t}`}>
            <line x1={m.l} x2={W - m.r} y1={sy(t)} y2={sy(t)} stroke={grid} />
            <text x={m.l - 10} y={sy(t) + 4} textAnchor="end" fontSize="11" fill={axis} fontFamily="var(--font-mono)">{formatY(t)}</text>
          </g>
        ))}
        {xt.map((t) => (
          <g key={`x${t}`}>
            <line x1={sx(t)} x2={sx(t)} y1={m.t + ih} y2={m.t + ih + 5} stroke={axis} />
            <text x={sx(t)} y={m.t + ih + 20} textAnchor="middle" fontSize="11" fill={axis} fontFamily="var(--font-mono)">{formatX(t)}</text>
          </g>
        ))}
        {xLabel && <text x={m.l + iw / 2} y={H - 6} textAnchor="middle" fontSize="11" fill={axis} fontFamily="var(--font-mono)">{xLabel}</text>}
        {yLabel && (
          <text transform={`translate(14 ${m.t + ih / 2}) rotate(-90)`} textAnchor="middle" fontSize="11" fill={axis} fontFamily="var(--font-mono)">{yLabel}</text>
        )}

        {refLines.map((r, i) => (
          <g key={i}>
            <line x1={m.l} x2={W - m.r} y1={sy(r.y)} y2={sy(r.y)} stroke={r.color ?? axis} strokeDasharray="6 5" strokeWidth="1.5" />
            <text x={W - m.r - 6} y={sy(r.y) - 6} textAnchor="end" fontSize="11" fill={r.color ?? axis} fontFamily="var(--font-mono)">{r.label}</text>
          </g>
        ))}

        {markers.map((mk, i) => (
          <g key={i}>
            <line x1={sx(mk.x)} x2={sx(mk.x)} y1={m.t} y2={m.t + ih} stroke={mk.color ?? axis} strokeDasharray="2 4" opacity="0.8" />
            <text x={sx(mk.x)} y={m.t + 10} textAnchor="middle" fontSize="10" fill={mk.color ?? axis} fontFamily="var(--font-mono)">{mk.label}</text>
          </g>
        ))}

        {series.map((s, i) => (
          <g key={s.name}>
            {s.area && (
              <path d={paths[i].area} fill={`url(#${uid}-g${i})`} style={{ opacity: seen ? 1 : 0, transition: "opacity 1.2s ease 0.5s" }} />
            )}
            <path
              d={paths[i].d}
              fill="none"
              stroke={s.color}
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.dashed ? "7 6" : undefined}
              pathLength={s.dashed ? undefined : 1}
              style={
                s.dashed
                  ? { opacity: seen ? 1 : 0, transition: "opacity 0.8s" }
                  : { strokeDasharray: 1, strokeDashoffset: seen ? 0 : 1, transition: "stroke-dashoffset 1.8s cubic-bezier(.22,1,.36,1)" }
              }
            />
          </g>
        ))}

        {hx != null && hover && (
          <g pointerEvents="none">
            <line x1={sx(hx)} x2={sx(hx)} y1={m.t} y2={m.t + ih} stroke={axis} opacity="0.7" />
            {hover.map(({ s, p }) => p && <circle key={s.name} cx={sx(p.x)} cy={sy(p.y)} r="5" fill={s.color} stroke={dark ? "#1f1610" : "#fff"} strokeWidth="2" />)}
          </g>
        )}
      </svg>

      {hx != null && hover && (
        <div
          style={{
            position: "absolute", top: 8, left: `${(sx(hx) / W) * 100}%`,
            transform: `translateX(${sx(hx) > W * 0.7 ? "calc(-100% - 12px)" : "12px"})`,
            background: dark ? "rgba(255,247,230,0.96)" : "var(--humus)", color: dark ? "var(--humus)" : "#fff7e6",
            padding: "8px 12px", borderRadius: 10, fontSize: 12, pointerEvents: "none", boxShadow: "var(--shadow)",
            fontFamily: "var(--font-mono)", whiteSpace: "nowrap", zIndex: 2,
          }}
        >
          <div style={{ opacity: 0.7, marginBottom: 2 }}>{xLabel ? `${xLabel.split(" ")[0]} ` : ""}{formatX(hx)}</div>
          {hover.map(({ s, p }) => p && (
            <div key={s.name} style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: s.color, display: "inline-block" }} />
              {s.name}: <b>{formatY(Math.round(p.y * 10) / 10)}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function defaultTicks([a, b]: [number, number], n: number): number[] {
  const step = niceStep((b - a) / n);
  const out: number[] = [];
  for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
}
function niceStep(raw: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}
function nearest(pts: { x: number; y: number }[], x: number) {
  let best: { x: number; y: number } | null = null;
  let bd = Infinity;
  for (const p of pts) {
    const d = Math.abs(p.x - x);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

/* -------------------------------------------------------------------------
   RingGauge: animated circular progress with centered content.
   ------------------------------------------------------------------------- */
export function RingGauge({
  value, max = 100, size = 160, stroke = 14, color = "var(--leaf)", track = "var(--line)", children, ariaLabel,
}: {
  value: number; max?: number; size?: number; stroke?: number; color?: string; track?: string;
  children?: React.ReactNode; ariaLabel?: string;
}) {
  const { ref, seen } = useInView<HTMLDivElement>(0.3);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <div ref={ref} style={{ position: "relative", width: size, height: size }} role="img" aria-label={ariaLabel ?? `${Math.round(pct * 100)} percent`}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={seen ? c * (1 - pct) : c}
          style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1)" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>{children}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------
   StackBar: horizontal composition bar (e.g., recipe ingredient shares).
   ------------------------------------------------------------------------- */
export function StackBar({
  parts, height = 16,
}: { parts: { label: string; value: number; color: string }[]; height?: number }) {
  const { ref, seen } = useInView<HTMLDivElement>(0.3);
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <div ref={ref} style={{ display: "flex", height, borderRadius: 99, overflow: "hidden", background: "var(--line)", gap: 2 }} role="img"
      aria-label={parts.map((p) => `${p.label} ${Math.round((p.value / total) * 100)}%`).join(", ")}>
      {parts.map((p, i) => (
        <div
          key={p.label}
          title={`${p.label}: ${((p.value / total) * 100).toFixed(1)}%`}
          style={{
            width: seen ? `${(p.value / total) * 100}%` : "0%", background: p.color,
            transition: `width 1s cubic-bezier(.22,1,.36,1) ${i * 90}ms`,
          }}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------
   RangeBar: shows a [lo, hi] target range against a domain, with an
   optional marker for a current value. Used for NPK/pH/C:N/moisture.
   ------------------------------------------------------------------------- */
export function RangeBar({
  lo, hi, domain, value, color = "var(--leaf)", unit = "", digits = 1,
}: {
  lo: number; hi: number; domain: [number, number]; value?: number; color?: string; unit?: string; digits?: number;
}) {
  const { ref, seen } = useInView<HTMLDivElement>(0.3);
  const p = (v: number) => `${Math.max(0, Math.min(100, ((v - domain[0]) / (domain[1] - domain[0])) * 100))}%`;
  const inside = value != null && value >= lo && value <= hi;
  return (
    <div ref={ref}>
      <div style={{ position: "relative", height: 10, background: "var(--line)", borderRadius: 99 }}>
        <div
          style={{
            position: "absolute", left: p(lo), width: seen ? `calc(${p(hi)} - ${p(lo)})` : 0, top: 0, bottom: 0,
            background: color, opacity: 0.85, borderRadius: 99, transition: "width 1s cubic-bezier(.22,1,.36,1)",
          }}
        />
        {value != null && (
          <div
            title={`${value.toFixed(digits)}${unit}`}
            style={{
              position: "absolute", left: p(value), top: -5, width: 4, height: 20, borderRadius: 2,
              background: inside ? "var(--humus)" : "var(--bad)", transform: "translateX(-2px)",
              opacity: seen ? 1 : 0, transition: "opacity 0.6s 0.8s",
            }}
          />
        )}
      </div>
      <div className="mono xs faint" style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
        <span>{domain[0]}{unit}</span>
        <span>{lo.toFixed(digits)}–{hi.toFixed(digits)}{unit}</span>
        <span>{domain[1]}{unit}</span>
      </div>
    </div>
  );
}
