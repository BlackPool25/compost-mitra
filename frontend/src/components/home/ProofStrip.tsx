import { Reveal } from "../Reveal";
import { Stat } from "../ui";
import styles from "./home.module.css";

export interface ProofData {
  feedstocks: number | null;
  crops: number | null;
  rows: number | null;
  batches: number | null;
}

const ITEMS: { key: keyof ProofData; label: string; note: string }[] = [
  { key: "feedstocks", label: "Feedstocks in the library", note: "Carbon, nitrogen, NPK, moisture" },
  { key: "crops", label: "Crops with nutrient targets", note: "N, P, K and pH windows" },
  { key: "rows", label: "Real validation rows", note: "Measured, not synthetic" },
  { key: "batches", label: "Composting batches", note: "Held-out batches never seen in training" },
];

export function ProofStrip({ data, loading }: { data: ProofData; loading: boolean }) {
  return (
    <section id="proof" className={styles.proof} aria-label="Live numbers from the CompostMitra API">
      <div className="container">
        <div className={styles.proofGrid}>
          {ITEMS.map((it, i) => {
            const v = data[it.key];
            return (
              <Reveal key={it.key} delay={i * 80} className={styles.proofCard}>
                {loading ? (
                  <div className="skeleton" style={{ height: 34, width: "55%", marginBottom: 8 }} aria-hidden="true" />
                ) : v != null ? (
                  <Stat value={v} label={it.label} />
                ) : (
                  <Stat value="–" label={it.label} />
                )}
                <p className={`xs faint ${styles.proofNote}`}>{v == null && !loading ? "Needs the server" : it.note}</p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
