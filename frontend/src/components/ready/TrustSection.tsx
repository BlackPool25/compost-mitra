"use client";
import { Reveal, useInView } from "../Reveal";
import { Stat } from "../ui";
import { boolAt, dig, numAt, pairAt, strAt } from "./metrics";
import styles from "./Ready.module.css";

function MetricBar({ label, value, gate, color }: { label: string; value: number | null; gate?: number; color: string }) {
  const { ref, seen } = useInView<HTMLDivElement>(0.3);
  if (value == null) return null;
  const pass = gate == null ? null : value >= gate;
  return (
    <div className={styles.metric} ref={ref}>
      <div className={styles.barHead}>
        <span>{label}</span>
        <b className="num">{value.toFixed(2)}</b>
      </div>
      <div className={styles.track} role="img" aria-label={`${label}: ${value.toFixed(2)}${gate != null ? `, gate ${gate}, ${pass ? "passes" : "below gate"}` : ""}`}>
        <div className={styles.fill} style={{ width: seen ? `${Math.min(100, value * 100)}%` : "0%", background: color }} />
        {gate != null && (
          <>
            <div className={styles.mark} style={{ left: `${gate * 100}%` }} />
            <span className={styles.markLabel} style={{ left: `${gate * 100}%` }}>gate {gate}</span>
          </>
        )}
      </div>
    </div>
  );
}

const MODELS: { key: string; name: string; note: string }[] = [
  { key: "logreg", name: "Logistic regression", note: "Simple baseline" },
  { key: "rf", name: "Random forest", note: "Calibrated" },
  { key: "xgb", name: "XGBoost", note: "Headline probability" },
];

export function TrustSection({ metrics }: { metrics: Record<string, unknown> }) {
  const nRows = numAt(metrics, "n_rows");
  const nBatches = numAt(metrics, "n_batches");
  const nMature = numAt(metrics, "n_mature");
  const prevalence = numAt(metrics, "prevalence_baseline");
  const nHold = numAt(metrics, "n_holdout_rows");
  const baGate = numAt(metrics, "gates", "balanced_accuracy_gate");
  const prGate = numAt(metrics, "gates", "pr_auc_gate");
  const cv = strAt(metrics, "cv");
  const sensor = dig(metrics, "feature_sets", "sensor");
  const features = dig(sensor, "features");
  const dummyBa = numAt(sensor, "models", "dummy", "holdout", "balanced_accuracy");
  const giCv = numAt(sensor, "models", "ridge_gi", "cv_rmse_mean");
  const giHold = numAt(sensor, "models", "ridge_gi", "holdout_rmse");
  const foot = strAt(metrics, "tier_footnote");
  const disc = strAt(metrics, "disclaimer");

  return (
    <div>
      <div className={styles.facts}>
        {[
          nRows != null && <Stat key="r" value={nRows} label="Lab-measured samples" />,
          nBatches != null && <Stat key="b" value={nBatches} label="Independent compost batches" />,
          nMature != null && nRows != null && <Stat key="m" value={nMature} label={`Mature samples (${prevalence != null ? (prevalence * 100).toFixed(0) : ((nMature / nRows) * 100).toFixed(0)}% of data)`} />,
          nHold != null && <Stat key="h" value={nHold} label="Held-out test rows (unseen batches)" />,
        ]
          .filter(Boolean)
          .map((el, i) => (
            <Reveal key={i} delay={i * 60}><div className="card card-hover">{el}</div></Reveal>
          ))}
      </div>

      <Reveal>
        <div className="card" style={{ margin: "20px 0" }}>
          <h4>How it was tested</h4>
          <p className="small muted" style={{ marginBottom: 8 }}>
            {cv ? `Cross-validation: ${cv}.` : "Batch-grouped cross-validation."} All rows from one batch stay on the same side of every split, so the model is always scored on batches it has never seen. Nothing in the data is synthetic.
          </p>
          <p className="small muted" style={{ marginBottom: 0 }}>
            Pass gates: balanced accuracy ≥ {baGate ?? 0.7} and PR-AUC ≥ {prGate ?? 0.5}. Models must clear them on the held-out batches and in 5 repeats with different random seeds.
            {Array.isArray(features) && <> This live check uses only four sensor inputs: <span className="mono">{features.join(", ")}</span>.</>}
          </p>
        </div>
      </Reveal>

      <div className={styles.models}>
        {MODELS.map((m, i) => {
          const model = dig(sensor, "models", m.key);
          if (!model) return null;
          const pass = boolAt(model, "gate_pass");
          const seeds = strAt(model, "seed_pass_count_5seed");
          const cvBa = numAt(model, "cv_mean", "balanced_accuracy");
          const cvSd = numAt(model, "cv_std", "balanced_accuracy");
          const ci = pairAt(model, "holdout_wilson95");
          const tn = numAt(model, "holdout_confusion_tn_fp_fn_tp", "tn");
          const fp = numAt(model, "holdout_confusion_tn_fp_fn_tp", "fp");
          const fn = numAt(model, "holdout_confusion_tn_fp_fn_tp", "fn");
          const tp = numAt(model, "holdout_confusion_tn_fp_fn_tp", "tp");
          return (
            <Reveal key={m.key} delay={i * 80}>
              <div className="card card-hover" style={{ height: "100%" }}>
                <div className={styles.mHead}>
                  <div>
                    <h4>{m.name}</h4>
                    <span className="xs faint">{m.note}</span>
                  </div>
                  {pass != null && <span className={`badge ${pass ? "badge-ok" : "badge-warn"}`}>{pass ? "Gate passed" : "Gate missed"}</span>}
                </div>
                <MetricBar label="Balanced accuracy (held-out batches)" value={numAt(model, "holdout", "balanced_accuracy")} gate={baGate ?? undefined} color="var(--leaf)" />
                <MetricBar label="PR-AUC (held-out batches)" value={numAt(model, "holdout", "pr_auc_ap")} gate={prGate ?? undefined} color="var(--sprout)" />
                <MetricBar label="Balanced accuracy (cross-validation)" value={cvBa} gate={baGate ?? undefined} color="var(--leaf-700)" />
                <p className="xs muted" style={{ margin: 0 }}>
                  {cvBa != null && cvSd != null && <>Cross-validation spread ±{cvSd.toFixed(2)}. </>}
                  {seeds && <>Passed {seeds} repeat runs. </>}
                  {ci && <>95% interval for held-out accuracy: {ci[0].toFixed(2)}–{ci[1].toFixed(2)}.</>}
                </p>
                {tn != null && fp != null && fn != null && tp != null && (
                  <div className={styles.cm} aria-label="Held-out confusion counts">
                    <span><i>correct, immature</i> {tn}</span>
                    <span><i>false “mature”</i> {fp}</span>
                    <span><i>missed mature</i> {fn}</span>
                    <span><i>correct, mature</i> {tp}</span>
                  </div>
                )}
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal>
        <div className="card" style={{ marginTop: 20 }}>
          <h4>The germination-index estimate is rougher</h4>
          <p className="small muted" style={{ marginBottom: 0 }}>
            {giCv != null && giHold != null
              ? `The ridge model's typical error is about ${giCv.toFixed(0)} index points in cross-validation and ${giHold.toFixed(0)} on held-out batches. Treat the estimated index as a trend, and read it against the 80 line loosely.`
              : "The ridge germination-index estimate has a wide error band. Treat it as a trend."}
            {dummyBa != null && <> A model that always guesses the majority class scores a balanced accuracy of {dummyBa.toFixed(2)}.</>}
          </p>
        </div>
      </Reveal>

      <div style={{ marginTop: 20, display: "grid", gap: 10 }}>
        {foot && <p className="disclaimer"><b>Tier 2 screening aid.</b> {foot}</p>}
        {disc && <p className="disclaimer">{disc}</p>}
      </div>
    </div>
  );
}

