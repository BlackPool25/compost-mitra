import type { Feedstock } from "../../lib/types";

/** Cornell composting window for the carbon:nitrogen ratio of a blend. */
export const CN_LO = 25;
export const CN_HI = 35;

/** C:N = carbon % / nitrogen % (both from the dataset). Infinity when N is zero. */
export const cnRatio = (f: Feedstock): number => (f.N_pct > 0 ? f.C / f.N_pct : Infinity);

export const isGreen = (f: Feedstock): boolean => f.group.toLowerCase() === "green";

export function cnPosition(cn: number): "below" | "inside" | "above" {
  if (cn < CN_LO) return "below";
  if (cn > CN_HI) return "above";
  return "inside";
}

export const fmtCn = (cn: number): string => (Number.isFinite(cn) ? cn.toFixed(1) : "–");

/** Pull a bare URL (e.g. compost.css.cornell.edu/chemistry.html) out of a source string. */
export function extractUrl(source: string): string | null {
  const m = source.match(/\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:edu|org|gov|com|net|in)(?:\/[^\s);,]*)?/i);
  return m ? `https://${m[0]}` : null;
}

export type SortKey =
  | "name" | "cn-asc" | "cn-desc" | "moist-asc" | "moist-desc" | "n-desc" | "n-asc";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "name", label: "Name A to Z" },
  { value: "cn-asc", label: "C:N, low to high" },
  { value: "cn-desc", label: "C:N, high to low" },
  { value: "moist-asc", label: "Moisture, low to high" },
  { value: "moist-desc", label: "Moisture, high to low" },
  { value: "n-desc", label: "Nitrogen %, high to low" },
  { value: "n-asc", label: "Nitrogen %, low to high" },
];

export function sortFeedstocks(list: Feedstock[], key: SortKey): Feedstock[] {
  const out = [...list];
  const by = (f: (x: Feedstock) => number, dir: 1 | -1) => out.sort((a, b) => (f(a) - f(b)) * dir || a.name.localeCompare(b.name));
  switch (key) {
    case "cn-asc": return by(cnRatio, 1);
    case "cn-desc": return by(cnRatio, -1);
    case "moist-asc": return by((x) => x.moist_pct, 1);
    case "moist-desc": return by((x) => x.moist_pct, -1);
    case "n-desc": return by((x) => x.N_pct, -1);
    case "n-asc": return by((x) => x.N_pct, 1);
    default: return out.sort((a, b) => a.name.localeCompare(b.name));
  }
}
