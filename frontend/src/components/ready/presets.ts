/** Presets + verdict helpers for the Is-it-ready page. Thresholds are shown in the UI. */

export interface ReadyPreset {
  id: string;
  label: string;
  day: number;
  temp: number;
  moist: number;
  ph: number;
}

export const READY_PRESETS: ReadyPreset[] = [
  { id: "fresh", label: "Just built", day: 3, temp: 45, moist: 62, ph: 6.4 },
  { id: "cooling", label: "Cooling", day: 21, temp: 32, moist: 55, ph: 6.8 },
  { id: "settling", label: "Settling", day: 35, temp: 30, moist: 50, ph: 7.2 },
  { id: "finished", label: "Looks finished", day: 60, temp: 27, moist: 42, ph: 7.5 },
];

export function chanceWords(p: number): string {
  if (!Number.isFinite(p) || p <= 0) return "almost no chance";
  if (p >= 0.99) return "almost certain";
  if (p >= 0.9) return "about 9 in 10";
  if (p >= 0.75) return "about 3 in 4";
  if (p >= 0.6) return "about 2 in 3";
  if (p >= 0.4) return "about 1 in 2";
  if (p >= 0.25) return "about 1 in 3";
  if (p >= 0.12) return "about 1 in 6";
  return "about 1 in 10";
}

export function readyVerdict(p: number, gi: number): { title: string; next: string } {
  if (p >= 0.7 && gi >= 80)
    return {
      title: "Looks ready",
      next: "Use it on a small bed first, then on pots. Keep a handful back in case seedlings sulk.",
    };
  if (p >= 0.4 || gi >= 70)
    return {
      title: "Almost ready",
      next: "Let it cure another week or two, keep it damp, and test again before sowing.",
    };
  return {
    title: "Not ready yet",
    next: "Keep it damp, turn it once a week, and check again next week.",
  };
}

export function sproutVerdict(compost: number, control: number): { pct: number | null; text: string } {
  if (control < 7) {
    const pct = control > 0 ? Math.round((compost / 10) * 100) : null;
    return { pct, text: "Too few sprouted in plain water — redo the test with fresh seeds." };
  }
  const pct = Math.round((compost / control) * 100);
  if (pct >= 80) return { pct, text: "As good as plain water: ready for plants." };
  if (pct >= 50) return { pct, text: "Nearly there: let the pile cure a little longer, then test again." };
  return { pct, text: "Not ready: the compost is still holding seedlings back." };
}
