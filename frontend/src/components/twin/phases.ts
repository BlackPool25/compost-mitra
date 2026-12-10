import type { TwinPoint, TwinResult } from "../../lib/types";

export type Phase = "Mesophilic" | "Thermophilic" | "Cooling" | "Curing";

export const PHASE_INFO: Record<Phase, { badge: string; text: string }> = {
  Mesophilic: { badge: "badge-water", text: "Microbes are waking up and the pile is warming." },
  Thermophilic: { badge: "badge-heat", text: "Hot phase. Heat-loving microbes do the fast work and pathogens die off." },
  Cooling: { badge: "badge-warn", text: "Fast food is used up. The pile cools as activity slows." },
  Curing: { badge: "badge-ok", text: "Near ambient temperature. Slow stabilisation; fungi and worms finish the job." },
};

/** Phase for each trajectory point, derived from the temperature trend. */
export function phaseSeries(traj: TwinPoint[], ambient: number): Phase[] {
  let peak = 0;
  traj.forEach((p, i) => {
    if (p.temp_c > traj[peak].temp_c) peak = i;
  });
  return traj.map((p, i) => {
    if (p.temp_c >= 45) return "Thermophilic";
    if (i <= peak) return "Mesophilic";
    return p.temp_c > ambient + 8 ? "Cooling" : "Curing";
  });
}

/** Cumulative heat released (above ambient), normalised 0..1. Used only to tint the heap. */
export function heatProgress(traj: TwinPoint[], ambient: number): number[] {
  const out: number[] = [];
  let acc = 0;
  traj.forEach((p, i) => {
    if (i > 0) {
      const dt = p.day - traj[i - 1].day;
      acc += Math.max(0, (p.temp_c + traj[i - 1].temp_c) / 2 - ambient) * dt;
    }
    out.push(acc);
  });
  const total = acc || 1;
  return out.map((v) => v / total);
}

export interface Sample {
  day: number;
  temp: number;
  moist: number;
  progress: number;
  phase: Phase;
  index: number;
}

/** Interpolated state at fractional trajectory index `t`. */
export function sampleAt(traj: TwinPoint[], phases: Phase[], progress: number[], t: number): Sample {
  const last = traj.length - 1;
  const c = Math.max(0, Math.min(last, t));
  const i = Math.floor(c);
  const j = Math.min(last, i + 1);
  const f = c - i;
  const mix = (a: number, b: number) => a + (b - a) * f;
  const idx = Math.round(c);
  return {
    day: mix(traj[i].day, traj[j].day),
    temp: mix(traj[i].temp_c, traj[j].temp_c),
    moist: mix(traj[i].moist_pct, traj[j].moist_pct),
    progress: mix(progress[i], progress[j]),
    phase: phases[idx],
    index: idx,
  };
}

export interface TimelineItem {
  day: number;
  title: string;
  detail: string;
  kind: "start" | "turn" | "phase" | "milestone" | "end";
}

const fmtDay = (d: number) => (Number.isInteger(d) ? String(d) : d.toFixed(1));

export function buildTimeline(res: TwinResult, phases: Phase[], duration: number): TimelineItem[] {
  const traj = res.trajectory;
  const items: TimelineItem[] = [
    {
      day: 0,
      kind: "start",
      title: "Build the pile",
      detail: `Mix greens and browns to about ${traj[0].moist_pct.toFixed(0)}% moisture. Squeeze test: a few drops, not a stream.`,
    },
  ];
  const turns = [...res.metadata.turning_days].filter((d) => d > 0 && d <= duration).sort((a, b) => a - b);
  turns.forEach((d, n) => {
    items.push({
      day: d,
      kind: "turn",
      title: "Turn the pile",
      detail:
        n === 0
          ? "Fork the outside into the middle. Fresh air restarts the microbes and evens out the heat."
          : "Turn again and check moisture. Add dry browns if it feels soggy, a splash of water if dusty.",
    });
  });
  for (let i = 1; i < traj.length; i++) {
    if (phases[i] !== phases[i - 1]) {
      items.push({
        day: traj[i].day,
        kind: "phase",
        title: `${phases[i]} phase begins`,
        detail: PHASE_INFO[phases[i]].text,
      });
    }
  }
  // Day on which the pile first completes 3 consecutive days at >= 55 C.
  let run = 0;
  for (let i = 1; i < traj.length; i++) {
    if (traj[i].temp_c >= 55) run += traj[i].day - traj[i - 1].day;
    else run = 0;
    if (run >= 3) {
      items.push({
        day: traj[i].day,
        kind: "milestone",
        title: "Pathogen-kill window complete",
        detail: "The pile has now held 55 °C or more for three days in a row.",
      });
      break;
    }
  }
  if (res.stabilization_day < duration) {
    items.push({
      day: res.stabilization_day,
      kind: "milestone",
      title: "Temperature settles",
      detail: "Core is within 5 °C of the air. Stop turning, keep it damp and let it cure.",
    });
  }
  items.push({
    day: duration,
    kind: "end",
    title: "Check maturity",
    detail: "Run the sensor check and the 48-hour seed test before using it on plants.",
  });
  return items
    .map((it, k) => ({ it, k }))
    .sort((a, b) => a.it.day - b.it.day || a.k - b.k)
    .map((x) => x.it);
}

export { fmtDay };

/* ---- colour helpers ---- */
function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mixHex(a: string, b: string, t: number): string {
  const x = hex(a);
  const y = hex(b);
  const k = Math.max(0, Math.min(1, t));
  const c = x.map((v, i) => Math.round(v + (y[i] - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

