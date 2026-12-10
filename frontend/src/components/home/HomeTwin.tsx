"use client";

import Link from "next/link";
import type { TwinPoint } from "../../lib/types";
import { StateError, StateLoading } from "../ShellHelpers";

export interface HomeTwinData {
  peak: number;
  days55: number;
  settle: number;
  trajectory: TwinPoint[];
}

export function HomeTwin({
  data,
  loading,
  error,
  onRetry,
}: {
  data: HomeTwinData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <section
      id="home-twin"
      aria-labelledby="home-twin-title"
      className="max-w-[1200px] mx-auto pb-section cm-px flex flex-col gap-gutter-md"
    >
      <h2
        id="home-twin-title"
        className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-green"
      >
        A typical pile&apos;s{" "}
        <span className="font-serif italic text-terracotta">45 days</span>
      </h2>

      {loading && (
        <StateLoading id="home-twin-loading" text="Loading 45-day curve…" />
      )}

      {!loading && (error || !data) && (
        <StateError
          id="home-twin-error"
          msgId="home-twin-error-msg"
          message={error ?? "Couldn't reach the server."}
          onRetry={onRetry}
        />
      )}

      {!loading && !error && data && (
        <div id="home-twin-ready" className="flex flex-col gap-gutter-md">
          <div
            id="home-twin-chart"
            role="img"
            aria-label={`Temperature by day. Peaks at ${data.peak.toFixed(1)} degrees, ${data.days55} days above 55 degrees, settles by day ${data.settle}.`}
            className="h-[280px] rounded-xl bg-surface-container-low border border-outline-variant p-gutter-lg shadow-sm"
          >
            <TwinMiniChart trajectory={data.trajectory} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <p className="text-body-md text-ink tabular-nums">
              Peaks at{" "}
              <span id="home-twin-peak" className="font-mono font-medium">
                {data.peak.toFixed(1)} °C
              </span>{" "}
              ·{" "}
              <span id="home-twin-days55" className="font-mono font-medium">
                {data.days55}
              </span>{" "}
              days hot enough to kill germs · settles by{" "}
              <span id="home-twin-settle" className="font-mono font-medium">
                day {data.settle}
              </span>
            </p>
            <Link
              href="/pile-twin"
              className="font-label text-label-md text-terracotta hover:underline"
            >
              Try your own pile →
            </Link>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Model of a 20 kg pile at 26 °C, not a measurement of yours.
          </p>
        </div>
      )}
    </section>
  );
}

const W = 720;
const H = 232;
const PAD = { l: 42, r: 22, t: 18, b: 28 };

function TwinMiniChart({ trajectory }: { trajectory: TwinPoint[] }) {
  const pts = trajectory.length
    ? trajectory
    : ([{ day: 0, temp_c: 28, moist_pct: 58 }] as TwinPoint[]);
  const maxDay = Math.max(45, ...pts.map((p) => p.day));
  const maxTemp = Math.max(
    75,
    Math.ceil((Math.max(...pts.map((p) => p.temp_c)) + 8) / 10) * 10
  );

  const x = (d: number) => PAD.l + (d / maxDay) * (W - PAD.l - PAD.r);
  const yT = (t: number) =>
    PAD.t + (1 - Math.max(0, t) / maxTemp) * (H - PAD.t - PAD.b);
  const yM = (m: number) =>
    PAD.t + (1 - Math.min(100, Math.max(0, m)) / 100) * (H - PAD.t - PAD.b);

  const path = (fn: (p: TwinPoint) => number) =>
    pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${x(p.day).toFixed(1)},${fn(p).toFixed(1)}`)
      .join(" ");

  const tempPath = path((p) => yT(p.temp_c));
  const moistPath = path((p) => yM(p.moist_pct));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-full block"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {[0, 15, 30, 45].map((d) => (
        <g key={d}>
          <line
            x1={x(d)}
            y1={PAD.t}
            x2={x(d)}
            y2={H - PAD.b}
            stroke="#DAC2B3"
            strokeWidth="1"
            opacity="0.55"
          />
          <text
            x={x(d)}
            y={H - 8}
            textAnchor={d === 0 ? "start" : d === 45 ? "end" : "middle"}
            fontSize="11"
            fill="#544338"
            fontFamily="var(--f-mono), monospace"
          >
            Day {d}
          </text>
        </g>
      ))}
      {[0, 25, 50, 75].map((t) => (
        <g key={t}>
          <line
            x1={PAD.l}
            y1={yT(t)}
            x2={W - PAD.r}
            y2={yT(t)}
            stroke="#DAC2B3"
            strokeWidth="0.75"
            opacity="0.45"
          />
          <text
            x={PAD.l - 8}
            y={yT(t) + 4}
            textAnchor="end"
            fontSize="11"
            fill="#544338"
            fontFamily="var(--f-mono), monospace"
          >
            {t}°
          </text>
        </g>
      ))}
      <line
        x1={PAD.l}
        y1={yT(55)}
        x2={W - PAD.r}
        y2={yT(55)}
        stroke="#A9302A"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />
      <text
        x={PAD.l + 8}
        y={yT(55) - 6}
        textAnchor="start"
        fontSize="10"
        fill="#A9302A"
        fontFamily="var(--f-mono), monospace"
      >
        55 °C germ-kill
      </text>
      <path
        d={moistPath}
        fill="none"
        stroke="#2D5F7A"
        strokeWidth="1.8"
        strokeDasharray="5 4"
        opacity="0.85"
      />
      <path
        d={tempPath}
        fill="none"
        stroke="#E8892B"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
