"use client";
import { useState, type ReactNode } from "react";
import { SliderField } from "../twin/SliderField";
import { Reveal } from "../Reveal";
import styles from "./Ready.module.css";

const ico = { strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const STEPS: { title: string; text: string; art: ReactNode }[] = [
  {
    title: "Make the extract",
    text: "Stir 1 part compost into 10 parts clean water. Leave about an hour, then strain through a cloth.",
    art: (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <path d="M30 30 L36 78 H84 L90 30 Z" fill="#e6f1f5" stroke="#2f7f9c" {...ico} />
        <path d="M33 48 H87 L84 78 H36 Z" fill="#a8743f" opacity="0.55" />
        <path d="M60 8 V40 M52 32 L60 40 L68 32" fill="none" stroke="#4a3626" {...ico} />
      </svg>
    ),
  },
  {
    title: "Set up two dishes",
    text: "Lay damp kitchen tissue in two dishes. Dish A gets the compost extract. Dish B gets plain water as the control.",
    art: (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <ellipse cx="32" cy="58" rx="24" ry="10" fill="#d9c79a" stroke="#4a3626" {...ico} />
        <ellipse cx="88" cy="58" rx="24" ry="10" fill="#d6eaf1" stroke="#2f7f9c" {...ico} />
        <text x="32" y="30" textAnchor="middle" fontSize="18" fontWeight="700" fill="#4a3626">A</text>
        <text x="88" y="30" textAnchor="middle" fontSize="18" fontWeight="700" fill="#2f7f9c">B</text>
      </svg>
    ),
  },
  {
    title: "Add 10 seeds each",
    text: "Cress, mustard or moong (green gram). Space them out. Cover loosely and keep in a dim, room-warm spot.",
    art: (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <ellipse cx="60" cy="58" rx="46" ry="16" fill="#f6f1e6" stroke="#4a3626" {...ico} />
        {[[36, 56], [48, 62], [60, 54], [72, 62], [84, 56], [42, 50], [78, 50]].map(([x, y]) => (
          <ellipse key={`${x}${y}`} cx={x} cy={y} rx="4.5" ry="3" fill="#86b94f" stroke="#2c5e32" strokeWidth="1.5" />
        ))}
      </svg>
    ),
  },
  {
    title: "Wait 48 hours",
    text: "Keep both dishes damp, never swimming. Do not peek too often.",
    art: (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        <circle cx="60" cy="46" r="32" fill="#fff" stroke="#4a3626" {...ico} />
        <path d="M60 46 V26 M60 46 L74 54" fill="none" stroke="#d9681c" {...ico} />
        <text x="60" y="84" textAnchor="middle" fontSize="13" fontWeight="700" fill="#4a3626" fontFamily="monospace">48 h</text>
      </svg>
    ),
  },
  {
    title: "Count and compare",
    text: "Count seeds with a visible white root tip in each dish. Enter both counts in the calculator.",
    art: (
      <svg viewBox="0 0 120 90" aria-hidden="true">
        {[34, 60, 86].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 74 V${48 - i * 4}`} fill="none" stroke="#86b94f" {...ico} />
            <ellipse cx={x - 6} cy={46 - i * 4} rx="7" ry="4" fill="#86b94f" transform={`rotate(-25 ${x - 6} ${46 - i * 4})`} />
            <ellipse cx={x + 6} cy={44 - i * 4} rx="7" ry="4" fill="#c6e07a" transform={`rotate(25 ${x + 6} ${44 - i * 4})`} />
          </g>
        ))}
        <path d="M10 76 H110" fill="none" stroke="#4a3626" {...ico} />
      </svg>
    ),
  },
];

const optNum = (s: string) => {
  const v = Number(s);
  return s.trim() !== "" && Number.isFinite(v) && v > 0 ? v : null;
};

export function SeedCheck() {
  const [seeds, setSeeds] = useState(10);
  const [compost, setCompost] = useState(8);
  const [control, setControl] = useState(9);
  const [rootC, setRootC] = useState("");
  const [rootW, setRootW] = useState("");

  const sC = Math.min(compost, seeds);
  const sW = Math.min(control, seeds);
  const controlOk = seeds > 0 && sW / seeds >= 0.7;
  const rel = sW > 0 ? (sC / sW) * 100 : null;
  const rc = optNum(rootC);
  const rw = optNum(rootW);
  const gi = rel != null && rc != null && rw != null ? rel * (rc / rw) : null;
  const score = gi ?? rel;
  const usingRoots = gi != null;

  let verdict: { cls: string; title: string; text: string } | null = null;
  if (!controlOk) {
    verdict = { cls: "badge-warn", title: "Test not valid", text: "Fewer than 7 in 10 control seeds sprouted. The seeds may be old or too cold. Try fresh seeds." };
  } else if (score != null) {
    verdict =
      score >= 80
        ? { cls: "badge-ok", title: "Go", text: "Compost seeds sprouted at least 80% as well as the control. Good sign. Use it first on a small bed." }
        : score >= 50
          ? { cls: "badge-warn", title: "Wait", text: "Some inhibition. Keep curing for 2–3 weeks, turn it, and repeat the test." }
          : { cls: "badge-bad", title: "Not ready", text: "Seeds are strongly held back. The compost may still hold compounds that harm seedlings." };
  }

  return (
    <div>
      <ol className={styles.steps}>
        {STEPS.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 70}>
            <div className={`card card-hover ${styles.stepCard}`}>
              <span className={styles.stepNum}>{i + 1}</span>
              {s.art}
              <h4>{s.title}</h4>
              <p className="small muted">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </ol>

      <Reveal>
        <div className={`card ${styles.calc}`} style={{ marginTop: 28 }}>
          <div>
            <div className="card-title"><h3>Seed-check calculator</h3><span className="badge">Home bioassay</span></div>
            <SliderField label="Seeds per dish" value={seeds} min={5} max={50} onChange={(v) => { setSeeds(v); setCompost((c) => Math.min(c, v)); setControl((c) => Math.min(c, v)); }} />
            <SliderField label="Sprouted in compost extract (A)" value={sC} min={0} max={seeds} onChange={setCompost} />
            <SliderField label="Sprouted in plain water (B, control)" value={sW} min={0} max={seeds} onChange={setControl} />
            <div className={styles.rootRow}>
              <label className="field">
                <span className="field-label">Avg root length A (mm, optional)</span>
                <input type="number" min={0} step={0.5} value={rootC} onChange={(e) => setRootC(e.target.value)} />
              </label>
              <label className="field">
                <span className="field-label">Avg root length B (mm, optional)</span>
                <input type="number" min={0} step={0.5} value={rootW} onChange={(e) => setRootW(e.target.value)} />
              </label>
            </div>
          </div>
          <div className={styles.calcOut} role="status" aria-live="polite">
            <span className="panel-label">{usingRoots ? "Germination index" : "Germination vs control"}</span>
            <div className={styles.big} style={{ margin: "10px 0" }}>
              {controlOk && score != null ? `${score.toFixed(0)}%` : "–"}
            </div>
            {verdict && <span className={`badge ${verdict.cls}`}>{verdict.title}</span>}
            {verdict && <p className="small muted" style={{ marginTop: 12 }}>{verdict.text}</p>}
            <p className="xs faint">
              Rule: compost dish at 80% or more of the control = go. Entering both root lengths gives the full germination index (sprouting × root growth), the measure the 80 line was set for.
            </p>
          </div>
        </div>
      </Reveal>
      <p className="disclaimer" style={{ marginTop: 16 }}>
        A home bioassay is a rough guide, not a lab certificate. Use it together with the sensor check, smell (earthy, not sour or ammonia) and appearance.
      </p>
    </div>
  );
}


