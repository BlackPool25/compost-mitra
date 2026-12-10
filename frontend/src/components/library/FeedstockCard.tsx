import { CountUp } from "../CountUp";
import { GroupBadge } from "../ui";
import type { Feedstock } from "../../lib/types";
import { cnPosition, cnRatio } from "./helpers";
import styles from "./library.module.css";

const POS_LABEL = { below: "Nitrogen-rich", inside: "In the 25 to 35 window", above: "Carbon-rich" } as const;

export function FeedstockCard({
  item, index, onOpen,
}: { item: Feedstock; index: number; onOpen: (f: Feedstock, el: HTMLElement) => void }) {
  const cn = cnRatio(item);
  const pos = cnPosition(cn);
  const green = item.group.toLowerCase() === "green";
  return (
    <li className={styles.cardItem} style={{ ["--i" as string]: index }}>
      <article className={`card card-hover ${styles.card}`}>
        <div className={styles.cardTop}>
          <GroupBadge group={item.group} />
          <span className={styles.basis}>{item.basis || "n/a"} basis</span>
        </div>
        <h3 className={styles.cardTitle}>
          <button
            type="button"
            className={styles.cardButton}
            onClick={(e) => onOpen(item, e.currentTarget)}
            aria-haspopup="dialog"
          >
            {item.name}
            <span className="sr-only" style={{ position: "absolute", left: -9999 }}> , open details</span>
          </button>
        </h3>

        <div className={styles.cnRow}>
          <div>
            <div className={styles.cnValue} style={{ color: green ? "var(--leaf-700)" : "var(--soil)" }}>
              {Number.isFinite(cn) ? <CountUp value={cn} digits={1} duration={900} /> : "–"}
            </div>
            <div className="xs faint">C:N ratio</div>
          </div>
          <span className={`${styles.pos} ${styles[`pos_${pos}`]}`}>{POS_LABEL[pos]}</span>
        </div>

        <div className={styles.moist}>
          <div className={styles.moistHead}>
            <span>Moisture</span>
            <span className="num">{item.moist_pct.toFixed(0)}%</span>
          </div>
          <div className={styles.moistTrack} aria-hidden="true">
            <div className={styles.moistFill} style={{ width: `${Math.max(0, Math.min(100, item.moist_pct))}%` }} />
          </div>
        </div>

        <dl className={styles.npk}>
          <div><dt>N</dt><dd>{item.N_pct.toFixed(2)}</dd></div>
          <div><dt>P</dt><dd>{item.P_pct.toFixed(2)}</dd></div>
          <div><dt>K</dt><dd>{item.K_pct.toFixed(2)}</dd></div>
        </dl>

        <p className={`xs faint ${styles.source}`} title={item.source}>{item.source}</p>
      </article>
    </li>
  );
}
