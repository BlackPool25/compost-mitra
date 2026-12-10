/** Safe nested lookup for loosely typed API objects. */
export function dig(obj: unknown, ...path: string[]): unknown {
  let cur: unknown = obj;
  for (const k of path) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[k];
  }
  return cur;
}
export const numAt = (obj: unknown, ...path: string[]): number | null => {
  const v = dig(obj, ...path);
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};
export const strAt = (obj: unknown, ...path: string[]): string | null => {
  const v = dig(obj, ...path);
  return typeof v === "string" || typeof v === "number" ? String(v) : null;
};
export const boolAt = (obj: unknown, ...path: string[]): boolean | null => {
  const v = dig(obj, ...path);
  return typeof v === "boolean" ? v : null;
};
export const pairAt = (obj: unknown, ...path: string[]): [number, number] | null => {
  const v = dig(obj, ...path);
  return Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "number") ? [v[0], v[1]] : null;
};
