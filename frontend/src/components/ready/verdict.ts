export type VerdictKey = "not" | "almost" | "likely";

export interface Verdict {
  key: VerdictKey;
  title: string;
  advice: string;
  color: string;
  badge: string;
}

/** Thresholds are ours, not the model's. They are shown to the user in the UI. */
export const MATURE_P = 0.7;
export const ALMOST_P = 0.4;
export const GI_THRESHOLD = 80;
export const ALMOST_GI = 70;

export function verdictFor(p: number, gi: number): Verdict {
  if (p >= MATURE_P && gi >= GI_THRESHOLD) {
    return {
      key: "likely",
      title: "Likely mature. Confirm with the seed test.",
      advice: "The readings look like finished compost. Run the 48-hour seed check below before you put it on seedlings.",
      color: "var(--ok)",
      badge: "badge-ok",
    };
  }
  if (p >= ALMOST_P || gi >= ALMOST_GI) {
    return {
      key: "almost",
      title: "Almost. Give it more time.",
      advice: "Some signs of maturity, not all. Keep it damp, turn every week or two, and re-check in 1–2 weeks.",
      color: "var(--warn)",
      badge: "badge-warn",
    };
  }
  return {
    key: "not",
    title: "Not ready. Keep curing.",
    advice: "These readings look like an active or immature pile. Fresh compost can stunt seedlings, so keep turning and re-check later.",
    color: "var(--bad)",
    badge: "badge-bad",
  };
}

export const SCENARIOS = [
  { id: "fresh", label: "Fresh pile", day: 2, temp: 38, moist: 62, ph: 6.2 },
  { id: "hot", label: "Hot phase", day: 8, temp: 58, moist: 58, ph: 7.4 },
  { id: "curing", label: "Curing", day: 35, temp: 34, moist: 50, ph: 7.4 },
  { id: "finished", label: "Finished", day: 75, temp: 26, moist: 42, ph: 7.6 },
] as const;
