"use client";

export interface ChartPoint {
  day: number;
  temp_c: number;
  moist_pct: number;
}

const HEAT = "#E8892B";
const WATER = "#2D5F7A";
const LIMIT = "#A9302A";

/** Live SVG chart drawn only from the trajectory, with optional scrub cursor. */
export function TwinChart({
  points,
  days,
  turns,
  scrubDay,
}: {
  points: ChartPoint[];
  days: number;
  turns: number[];
  scrubDay?: number;
}) {
  const W = 760;
  const H = 250;
  const PAD = { l: 38, r: 20, t: 16, b: 28 };
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const maxDay = Math.max(days, 1);

  const x = (d: number) =>
    PAD.l + (Math.max(0, Math.min(maxDay, d)) / maxDay) * iw;
  const y = (v: number) =>
    PAD.t + (1 - Math.max(0, Math.min(100, v)) / 100) * ih;

  const line = (pts: { x: number; y: number }[]) =>
    pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");

  const tempLine = line(points.map((p) => ({ x: x(p.day), y: y(p.temp_c) })));
  const moistLine = line(points.map((p) => ({ x: x(p.day), y: y(p.moist_pct) })));
  const y55 = y(55);

  const activePt =
    scrubDay != null && points.length > 0
      ? points.reduce((best, p) =>
          Math.abs(p.day - scrubDay) < Math.abs(best.day - scrubDay) ? p : best
        )
      : null;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="100%"
      role="img"
      aria-label={`Temperature peaks near ${Math.max(
        ...points.map((p) => p.temp_c)
      ).toFixed(0)} degrees over ${maxDay} days`}
      preserveAspectRatio="none"
      className="block w-full h-full"
    >
      {[0, 20, 40, 60, 80, 100].map((t) => (
        <g key={t}>
          <line
            x1={PAD.l}
            x2={W - PAD.r}
            y1={y(t)}
            y2={y(t)}
            stroke="#DAC2B3"
            strokeWidth={t === 0 ? 1.5 : 0.75}
            opacity={0.65}
          />
          <text
            x={4}
            y={y(t) + 4}
            fontSize={10}
            fill="#544338"
            fontFamily="var(--f-mono), monospace"
          >
            {t}
          </text>
        </g>
      ))}
      {[0, Math.round(maxDay / 2), maxDay].map((d) => (
        <text
          key={d}
          x={x(d)}
          y={H - 8}
          fontSize={10}
          fill="#544338"
          textAnchor={d === 0 ? "start" : d === maxDay ? "end" : "middle"}
          fontFamily="var(--f-mono), monospace"
        >
          Day {d}
        </text>
      ))}
      <line
        x1={PAD.l}
        x2={W - PAD.r}
        y1={y55}
        y2={y55}
        stroke={LIMIT}
        strokeWidth={1.5}
        strokeDasharray="6 4"
      />
      <text
        x={W - PAD.r - 2}
        y={y55 - 6}
        fontSize={10}
        fill={LIMIT}
        textAnchor="end"
        fontFamily="var(--f-mono), monospace"
      >
        55 °C germ-kill line
      </text>
      {turns
        .filter((d) => d >= 0 && d <= maxDay)
        .map((d) => (
          <line
            key={d}
            x1={x(d)}
            x2={x(d)}
            y1={PAD.t}
            y2={PAD.t + 10}
            stroke="#3F6B2E"
            strokeWidth={2}
            opacity={0.75}
          />
        ))}
      <path
        d={moistLine}
        fill="none"
        stroke={WATER}
        strokeWidth={2}
        strokeDasharray="7 4"
        strokeLinejoin="round"
      />
      <path
        d={tempLine}
        fill="none"
        stroke={HEAT}
        strokeWidth={2.75}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {activePt && (
        <g>
          <line
            x1={x(activePt.day)}
            x2={x(activePt.day)}
            y1={PAD.t}
            y2={H - PAD.b}
            stroke="#1F3D2B"
            strokeWidth={1.25}
            strokeDasharray="3 3"
            opacity={0.55}
          />
          <circle
            cx={x(activePt.day)}
            cy={y(activePt.temp_c)}
            r={5}
            fill={HEAT}
            stroke="#FFFBFF"
            strokeWidth={2}
          />
          <circle
            cx={x(activePt.day)}
            cy={y(activePt.moist_pct)}
            r={4}
            fill={WATER}
            stroke="#FFFBFF"
            strokeWidth={2}
          />
        </g>
      )}
    </svg>
  );
}
