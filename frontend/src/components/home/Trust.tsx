import { CountUp } from "../CountUp";
import { Reveal } from "../Reveal";
import { Disclaimer } from "../ui";
import styles from "./home.module.css";

export interface TrustData {
  rows: number | null;
  batches: number | null;
  holdoutRows: number | null;
  zeroSynthetic: boolean | null;
  footnote: string | null;
}

const DOES = [
  "Screens a pile for maturity from day, temperature, moisture and pH.",
  "Learns from real measured batches, so you can see how it was checked.",
  "Shows its uncertainty and says when it is only a screening aid.",
];
const DOESNT = [
  "Certify maturity or approve a lot for sale.",
  "Replace a germination test or your own eyes and nose.",
  "Turn compost into a fertilizer replacement. It supplements and builds soil.",
];

export function Trust({ data }: { data: TrustData }) {
  const live = data.rows != null && data.batches != null;
  return (
    <section className={`section ${styles.trust}`} aria-labelledby="trust-title">
      <div className="container">
        <Reveal>
          <span className="eyebrow">Honest by design</span>
          <h2 id="trust-title">What CompostMitra claims, and what it does not</h2>
        </Reveal>

        <div className={`grid grid-2 ${styles.trustCols}`}>
          <Reveal>
            <div className="card" style={{ height: "100%" }}>
              <h3>What the model does</h3>
              <ul className={styles.ticks}>
                {DOES.map((t) => (
                  <li key={t}><span className={styles.tickOk} aria-hidden="true">✓</span>{t}</li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="card" style={{ height: "100%" }}>
              <h3>What it does not</h3>
              <ul className={styles.ticks}>
                {DOESNT.map((t) => (
                  <li key={t}><span className={styles.tickNo} aria-hidden="true">✕</span>{t}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal delay={80}>
          <div className={`card ${styles.evidence}`}>
            <div className={styles.evidenceText}>
              <h3>Grounded in published ranges and real batches</h3>
              <p className="muted">
                The blend target is the Cornell composting window of <b>C:N 25 to 35</b>. The Tier 2
                maturity screen is checked against batches it never trained on.
              </p>
              {data.footnote && <p className="small faint">“{data.footnote}”</p>}
            </div>
            <dl className={styles.evidenceStats}>
              <div>
                <dt>Real rows</dt>
                <dd>{live ? <CountUp value={data.rows as number} /> : "–"}</dd>
              </div>
              <div>
                <dt>Batches</dt>
                <dd>{live ? <CountUp value={data.batches as number} /> : "–"}</dd>
              </div>
              <div>
                <dt>Held-out rows</dt>
                <dd>{data.holdoutRows != null ? <CountUp value={data.holdoutRows} /> : "–"}</dd>
              </div>
              <div>
                <dt>Synthetic rows</dt>
                <dd>{data.zeroSynthetic == null ? "–" : data.zeroSynthetic ? "0" : "some"}</dd>
              </div>
            </dl>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <Disclaimer>
            Compost supplements nutrients and builds soil health. It does not replace fertilizer. The
            Ready Check is a Tier 2 screening aid, not a maturity certification.
          </Disclaimer>
        </Reveal>
      </div>
    </section>
  );
}
