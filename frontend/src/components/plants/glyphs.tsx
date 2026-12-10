import type { Plant } from "../../lib/types";

export type Kind = "leaf" | "fruit" | "flower";

const KIND_BY_FAMILY: Record<string, Kind> = {
  Amaranthaceae: "leaf",
  Apiaceae: "leaf",
  Lamiaceae: "leaf",
  Araceae: "leaf",
  Solanaceae: "fruit",
  Fabaceae: "fruit",
  Musaceae: "fruit",
  Caricaceae: "fruit",
  Rosaceae: "flower",
  Malvaceae: "flower",
  Asteraceae: "flower",
};

export const KIND_LABEL: Record<Kind, string> = { leaf: "Leafy and herbs", fruit: "Fruiting", flower: "Flowering" };

export const kindOf = (p: Pick<Plant, "family">): Kind => KIND_BY_FAMILY[p.family] ?? "leaf";

/** Hand-drawn style line glyph, one per plant kind. Decorative (aria-hidden). */
export function PlantGlyph({ kind, size = 64 }: { kind: Kind; size?: number }) {
  const common = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2.6 } as const;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M8 56 Q32 50 56 56" stroke="var(--clay)" {...common} />
      {kind === "leaf" && (
        <g stroke="var(--leaf-700)" {...common}>
          <path d="M32 54 C31 42 32 32 33 22" />
          <path d="M32 40 C20 40 12 32 11 20 C23 20 31 28 32 40 Z" fill="var(--lime)" fillOpacity="0.55" />
          <path d="M33 30 C44 30 52 23 53 11 C41 11 34 18 33 30 Z" fill="var(--sprout)" fillOpacity="0.45" />
          <path d="M32 40 C26 35 19 29 14 23" strokeWidth="1.6" />
        </g>
      )}
      {kind === "fruit" && (
        <g stroke="var(--leaf-700)" {...common}>
          <path d="M32 18 C32 12 34 9 38 7" />
          <path d="M32 18 C26 14 20 16 18 20 C23 22 28 21 32 18 Z" fill="var(--sprout)" fillOpacity="0.5" />
          <path d="M32 18 C38 14 44 16 46 20 C41 22 36 21 32 18 Z" fill="var(--sprout)" fillOpacity="0.5" />
          <path
            d="M32 20 C46 20 54 30 52 40 C50 50 40 54 32 52 C24 54 14 50 12 40 C10 30 18 20 32 20 Z"
            stroke="var(--heat)"
            fill="var(--heat-soft)"
          />
          <path d="M24 32 C25 29 28 27 30 27" stroke="var(--heat)" strokeWidth="1.8" />
        </g>
      )}
      {kind === "flower" && (
        <g stroke="var(--soil)" {...common}>
          <path d="M32 54 C32 46 32 40 32 34" stroke="var(--leaf-700)" />
          <path d="M32 46 C38 46 43 42 44 37 C38 37 33 40 32 46 Z" stroke="var(--leaf-700)" fill="var(--lime)" fillOpacity="0.5" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cx="32"
              cy="14"
              rx="6"
              ry="9"
              transform={`rotate(${a} 32 24)`}
              fill="var(--heat-soft)"
              stroke="var(--heat)"
            />
          ))}
          <circle cx="32" cy="24" r="4.5" fill="var(--straw)" stroke="var(--clay)" />
        </g>
      )}
    </svg>
  );
}
