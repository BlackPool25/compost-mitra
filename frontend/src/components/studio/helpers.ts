import { ApiError } from "../../lib/api";
import { describeError } from "../../lib/data";

/** Pulls the FastAPI `detail` message out of an ApiError body, else falls back to a friendly message. */
export function apiMessage(e: unknown): string {
  if (e instanceof ApiError) {
    try {
      const parsed = JSON.parse(e.body) as { detail?: unknown };
      if (typeof parsed.detail === "string") return parsed.detail;
      if (parsed.detail != null) return JSON.stringify(parsed.detail);
    } catch {
      /* body was not JSON */
    }
    return `${e.message}${e.body ? `: ${e.body.slice(0, 200)}` : ""}`;
  }
  return describeError(e);
}

/** Duplicate ids in the dataset: map to the canonical entry so the picker shows each item once. */
export const ID_ALIASES: Record<string, string> = {
  grass: "grass_clippings",
  veg_scraps: "vegetable_scraps",
};

const GREENS = ["#3f7d3a", "#5c9a3f", "#86b94f", "#2c5e32", "#a3cb5e", "#4f8f58"];
const BROWNS = ["#7b584f", "#a8743f", "#4a3626", "#c19a5b", "#8c6a45", "#5e4331"];

export function layerColor(group: string, index: number): string {
  const set = group.toLowerCase() === "green" ? GREENS : BROWNS;
  return set[index % set.length];
}
