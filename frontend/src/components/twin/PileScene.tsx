"use client";
import styles from "./PileScene.module.css";
import { mixHex, type Phase } from "./phases";

interface Props {
  day: number;
  temp: number;
  moist: number;
  /** 0..1 darkening of the heap (heat-weighted degradation progress) */
  progress: number;
  /** final % volatile solids degraded for the run, scales the end colour */
  degradedPct: number;
  phase: Phase;
  turning: boolean;
}

// Deterministic scattering of "scraps" inside the heap.
const SCRAPS = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 91.7 + n * 17.3) * 10000;
    return x - Math.floor(x);
  };
  return { x: 80 + r(1) * 220, y: 140 + r(2) * 105, w: 8 + r(3) * 14, h: 4 + r(4) * 6, rot: r(5) * 180, k: i % 4 };
});
const SCRAP_COLORS = ["#86b94f", "#c6e07a", "#d9c79a", "#e0924a"];
const STEAM_X = [120, 145, 168, 190, 212, 235, 258, 150, 225, 190];

export function PileScene({ day, temp, moist, progress, degradedPct, phase, turning }: Props) {
  const dark = Math.min(1, progress * Math.max(0.35, degradedPct / 100) * 1.15);
  const top = mixHex("#8bb857", "#3b2a1d", dark);
  const mid = mixHex("#b08a4d", "#2e2118", dark);
  const bot = mixHex("#7a5530", "#1f1610", dark);
  const heatK = Math.max(0, Math.min(1, (temp - 30) / 35));
  const steamN = Math.round(heatK * STEAM_X.length);
  const squash = 1 - 0.22 * dark;
  const merc = Math.max(0, Math.min(1, temp / 70)) * 160;
  const mercColor = mixHex("#2f7f9c", "#e5481c", Math.max(0, Math.min(1, (temp - 25) / 40)));
  const sprouts = Math.max(0, Math.min(1, (progress - 0.6) / 0.35));
  const y = (t: number) => 230 - (t / 70) * 160;
  return (
    <svg
      viewBox="0 0 420 300"
      className={styles.svg}
      role="img"
      aria-label={`Compost pile on day ${Math.round(day)}: core ${temp.toFixed(0)} degrees Celsius, ${phase} phase, ${moist.toFixed(0)} percent moisture.`}
    >
      <defs>
        <linearGradient id="ps-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1f17" />
          <stop offset="1" stopColor="#4a3626" />
        </linearGradient>
        <linearGradient id="ps-heap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
        <radialGradient id="ps-glow" cx="50%" cy="60%" r="55%">
          <stop offset="0" stopColor="#f08a2c" stopOpacity="0.9" />
          <stop offset="1" stopColor="#d9681c" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ps-clip">
          <path d="M60 250 C 70 190, 120 118, 190 110 C 260 118, 315 190, 325 250 Z" />
        </clipPath>
      </defs>
      <rect width="420" height="300" rx="18" fill="url(#ps-sky)" />
      <rect width="420" height="300" rx="18" fill="#d9681c" opacity={heatK * 0.14} />
      {/* ground */}
      <rect x="0" y="250" width="420" height="50" fill="#1a110b" />
      <rect x="0" y="250" width="420" height="5" fill="#3a2a1c" />
      {/* steam */}
      <g>
        {STEAM_X.slice(0, steamN).map((x, i) => (
          <circle
            key={i}
            className={styles.steam}
            cx={x}
            cy={110 + (i % 3) * 6}
            r={9 + (i % 4) * 3}
            fill="#fff7e6"
            style={{
              ["--o" as string]: String(0.12 + heatK * 0.3),
              animationDuration: `${2.6 + (i % 5) * 0.55}s`,
              animationDelay: `${-i * 0.45}s`,
            }}
          />
        ))}
      </g>
      {/* heap */}
      <g className={turning ? styles.turn : undefined} style={{ transformOrigin: "190px 250px", transform: `scaleY(${squash})` }}>
        <path d="M60 250 C 70 190, 120 118, 190 110 C 260 118, 315 190, 325 250 Z" fill="url(#ps-heap)" />
        <g clipPath="url(#ps-clip)">
          {SCRAPS.map((s, i) => (
            <rect
              key={i}
              x={s.x}
              y={s.y}
              width={s.w}
              height={s.h}
              rx={s.h / 2}
              fill={SCRAP_COLORS[s.k]}
              opacity={Math.max(0, 0.85 - progress * 1.15)}
              transform={`rotate(${s.rot} ${s.x} ${s.y})`}
            />
          ))}
          <ellipse cx="190" cy="200" rx="130" ry="95" fill="url(#ps-glow)" opacity={heatK * 0.75} />
        </g>
        <path d="M60 250 C 70 190, 120 118, 190 110 C 260 118, 315 190, 325 250" fill="none" stroke="#fff7e6" strokeOpacity="0.12" strokeWidth="2" />
      </g>
      {/* sprouts when finished */}
      <g opacity={sprouts} style={{ transition: "opacity 0.4s" }}>
        {[150, 190, 232].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i === 1 ? 112 : 124})`}>
            <path d="M0 0 C 0 -10, 0 -16, 0 -22" stroke="#86b94f" strokeWidth="3" strokeLinecap="round" fill="none" />
            <ellipse cx="-7" cy="-22" rx="8" ry="4.5" fill="#86b94f" transform="rotate(-25 -7 -22)" />
            <ellipse cx="7" cy="-24" rx="8" ry="4.5" fill="#c6e07a" transform="rotate(25 7 -24)" />
          </g>
        ))}
      </g>
      {/* pitchfork on turn days */}
      {turning && (
        <g className={styles.fork} transform="translate(46 150)">
          <path d="M0 0 L0 90 M-9 0 L-9 20 M9 0 L9 20 M-9 20 Q0 28 9 20" stroke="#d9c79a" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      )}
      {/* thermometer */}
      <g transform="translate(366 0)">
        <rect x="-8" y="60" width="16" height="176" rx="8" fill="#1a110b" stroke="#6b5640" />
        <circle cx="0" cy="244" r="14" fill={mercColor} stroke="#1a110b" strokeWidth="3" />
        <rect x="-3" y={230 - merc} width="6" height={merc + 8} rx="3" fill={mercColor} style={{ transition: "fill 0.2s" }} />
        {[0, 20, 40, 70].map((t) => (
          <g key={t}>
            <line x1="12" x2="19" y1={y(t)} y2={y(t)} stroke="#a89a80" />
            <text x="23" y={y(t) + 3} fontSize="9" fill="#a89a80" fontFamily="var(--font-mono)">{t}</text>
          </g>
        ))}
        <line x1="-14" x2="19" y1={y(55)} y2={y(55)} stroke="#f08a2c" strokeDasharray="3 2" />
        <text x="23" y={y(55) + 3} fontSize="9" fontWeight="700" fill="#f08a2c" fontFamily="var(--font-mono)">55</text>
        <text x="0" y="278" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff7e6" fontFamily="var(--font-mono)">{temp.toFixed(0)}°C</text>
      </g>
      <text x="16" y="30" fontSize="12" fill="#cdbfa6" fontFamily="var(--font-mono)">DAY</text>
      <text x="16" y="62" fontSize="30" fontWeight="600" fill="#fff7e6" fontFamily="var(--font-mono)">{Math.round(day)}</text>
    </svg>
  );
}
