import styles from "./PileLayers.module.css";

export interface Layer {
  id: string;
  name: string;
  kg: number;
  color: string;
  group: string;
}

/** Stacked "jar" of the pile: each ingredient is a layer sized by its mass. Greens and browns are shown as a split bar underneath. */
export function PileLayers({ layers }: { layers: Layer[] }) {
  const total = layers.reduce((a, l) => a + l.kg, 0);
  const green = layers.filter((l) => l.group.toLowerCase() === "green").reduce((a, l) => a + l.kg, 0);
  const brown = total - green;
  const gp = total > 0 ? (green / total) * 100 : 0;
  // Browns at the bottom, greens on top, like a real layered pile.
  const ordered = [...layers].sort((a, b) => Number(a.group.toLowerCase() === "green") - Number(b.group.toLowerCase() === "green"));
  return (
    <figure className={styles.wrap} aria-label={`Pile layers: ${Math.round(gp)} percent green, ${Math.round(100 - gp)} percent brown by weight`}>
      <div className={styles.jar}>
        {total === 0 && <span className={styles.empty}>Add scraps to see your pile build up</span>}
        <div className={styles.stack}>
          {ordered.map((l) => (
            <div
              key={l.id}
              className={styles.layer}
              style={{ flexGrow: l.kg, background: l.color }}
              title={`${l.name}: ${l.kg.toFixed(1)} kg`}
            >
              <span>{l.name}</span>
            </div>
          ))}
        </div>
      </div>
      <figcaption className={styles.cap}>
        <div className={styles.split} aria-hidden="true">
          <div style={{ width: `${gp}%`, background: "var(--leaf)" }} />
          <div style={{ width: `${total > 0 ? 100 - gp : 0}%`, background: "var(--clay)" }} />
        </div>
        <div className="mono xs muted" style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Green {green.toFixed(1)} kg</span>
          <span>{total.toFixed(1)} kg total</span>
          <span>Brown {brown.toFixed(1)} kg</span>
        </div>
      </figcaption>
    </figure>
  );
}
