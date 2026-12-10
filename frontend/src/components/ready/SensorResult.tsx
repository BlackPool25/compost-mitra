"use client";
import { useEffect, useState } from "react";
import { RingGauge } from "../charts";
import { CountUp } from "../CountUp";
import type { MLPrediction } from "../../lib/types";
import { ALMOST_P, GI_THRESHOLD, MATURE_P, verdictFor } from "./verdict";
import styles from "./Ready.module.css";

function useGrow(target: number): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setV(target));
    return () => cancelAnimationFrame(id);
  }, [target]);
  return v;
}

function Bar({ label, pct, color, mark, markLabel, valueText }: { label: string; pct: number; color: string; mark?: number; markLabel?: string; valueText: string }) {
  const w = useGrow(Math.max(0, Math.min(100, pct)));
  return (
    <div className={styles.bar}>
      <div className={styles.barHead}>
        <span>{label}</span>
        <b className="num">{valueText}</b>
      </div>
      <div className={styles.track} role="img" aria-label={`${label}: ${valueText}${markLabel ? `. ${markLabel}` : ""}`}>
        <div className={styles.fill} style={{ width: `${w}%`, background: color }} />
        {mark != null && (
          <>
            <div className={styles.mark} style={{ left: `${mark}%` }} />
            <span className={styles.markLabel} style={{ left: `${mark}%` }}>{markLabel}</span>
          </>
        )}
      </div>
    </div>
  );
}

const GI_MAX = 120;

export function SensorResult({ r }: { r: MLPrediction }) {
  const v = verdictFor(r.p_mature, r.predicted_gi_ridge);
  const pctMature = r.p_mature * 100;
  const giNote = r.predicted_gi_ridge >= GI_THRESHOLD ? "above the 80 line" : "below the 80 line";
  return (
    <div>
      <div className={styles.hero}>
        <RingGauge value={pctMature} size={190} stroke={16} color={v.color} track="var(--paper-2)" ariaLabel={`Probability mature ${pctMature.toFixed(0)} percent`}>
          <div>
            <div className="stat-value" style={{ color: v.color, fontSize: "2.4rem" }}>
              <CountUp value={pctMature} immediate suffix="%" />
            </div>
            <div className="xs faint">chance mature</div>
          </div>
        </RingGauge>
        <div>
          <span className={`badge ${v.badge}`}>{v.key === "likely" ? "Likely mature" : v.key === "almost" ? "Almost" : "Not ready"}</span>
          <h3 style={{ margin: "10px 0 6px" }}>{v.title}</h3>
          <p className="muted" style={{ marginBottom: 0 }}>{v.advice}</p>
        </div>
      </div>

      <div className={styles.bars}>
        <Bar label="Germination index (ridge estimate)" pct={(r.predicted_gi_ridge / GI_MAX) * 100} color="var(--leaf)" mark={(GI_THRESHOLD / GI_MAX) * 100} markLabel="80" valueText={`${r.predicted_gi_ridge.toFixed(0)} (${giNote})`} />
        <Bar label="Random forest" pct={r.p_mature_rf * 100} color="var(--sprout)" mark={MATURE_P * 100} markLabel="70" valueText={`${(r.p_mature_rf * 100).toFixed(0)}%`} />
        <Bar label="XGBoost (headline value)" pct={r.p_mature_xgb * 100} color="var(--leaf-700)" mark={MATURE_P * 100} markLabel="70" valueText={`${(r.p_mature_xgb * 100).toFixed(0)}%`} />
      </div>

      <details className={styles.how}>
        <summary>How we turn numbers into a verdict</summary>
        <ul className="small muted">
          <li><b>Likely mature:</b> chance mature is {MATURE_P * 100}% or more and the germination-index estimate is {GI_THRESHOLD} or more.</li>
          <li><b>Almost:</b> chance mature is {ALMOST_P * 100}% or more, or the index estimate is 70 or more.</li>
          <li><b>Not ready:</b> anything lower.</li>
          <li>The 70% / 40% cut-offs are our own rule of thumb, not model outputs. Germination index 80 is the usual scientific line for safe compost.</li>
        </ul>
      </details>

      <p className="disclaimer" style={{ marginTop: 16 }}>
        <b>Tier 2 screening aid.</b> {r.disclaimer} This is an observational association, not a maturity certification.
      </p>
    </div>
  );
}
