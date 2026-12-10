"use client";

import { useEffect, useRef, useState } from "react";
import { CountUp } from "../CountUp";
import { fmt } from "../../lib/data";
import type { Estimate } from "./estimate";
import s from "./impact.module.css";

export function summaryText(e: Estimate, label: string): string {
  return [
    "CompostMitra impact summary (ESTIMATE)",
    `Source: ${label}`,
    `Waste kept out of landfill: ${fmt(e.wasteKgMo, 1)} kg/month, ${fmt(e.wasteKgYr, 0)} kg/year`,
    `Net methane/CO2e avoided: ${fmt(e.netCo2eMo, 1)} kg CO2e/month, ${fmt(e.netCo2eYr, 0)} kg CO2e/year`,
    `Nursery value of finished compost: Rs ${fmt(e.rsMo, 0)}/month, Rs ${fmt(e.rsYr, 0)}/year`,
    `Equivalent: about ${fmt(e.kmYr, 0)} km of petrol-car driving, ${fmt(e.treesYr, 1)} urban trees (10-year growth) per year`,
    "Basis: IPCC 2006 Vol 5 + US EPA WARM v15 factors (scripts/carbon_ledger.py). Rough estimate, not a verified credit.",
    "Compost is a supplement that builds soil. It does not replace fertilizer.",
  ].join("\n");
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function ImpactCard({ e, label }: { e: Estimate; label: string }) {
  const [status, setStatus] = useState<"idle" | "ok" | "fail">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const text = summaryText(e, label);

  const onCopy = async () => {
    const ok = await copyText(text);
    setStatus(ok ? "ok" : "fail");
    if (timer.current) clearTimeout(timer.current);
    if (ok) timer.current = setTimeout(() => setStatus("idle"), 3000);
  };

  return (
    <section className={`card card-dark ${s.cert}`} aria-labelledby="cert-h">
      <span className="panel-label">Impact card · Estimate</span>
      <h2 id="cert-h" className={s.certTitle}>Certificate of Compost</h2>
      <p className="muted" style={{ marginBottom: 0 }}>{label}</p>
      <div className={s.certGrid}>
        <div className="stat">
          <div className="stat-value"><CountUp value={e.wasteKgYr} digits={0} /><small>kg</small></div>
          <div className="stat-label">kept out of landfill per year</div>
        </div>
        <div className="stat">
          <div className="stat-value"><CountUp value={e.netCo2eYr} digits={0} /><small>kg CO₂e</small></div>
          <div className="stat-label">net avoided per year</div>
        </div>
        <div className="stat">
          <div className="stat-value"><CountUp value={e.rsYr} digits={0} prefix="Rs " /></div>
          <div className="stat-label">nursery value per year</div>
        </div>
      </div>
      <p className="small muted">Compost is a supplement that builds soil. It does not replace fertilizer. Figures are rough estimates, not verified credits.</p>
      <div className={s.certFoot}>
        <button type="button" className="btn btn-light" onClick={onCopy}>Copy summary</button>
        <span role="status" aria-live="polite">
          {status === "ok" && <span className={s.toast}>Copied to clipboard</span>}
          {status === "fail" && <span className={`${s.toast} ${s.toastBad}`}>Couldn&apos;t copy automatically. Select the text below and copy it.</span>}
        </span>
      </div>
      {status === "fail" && (
        <textarea className={s.certFallback} readOnly value={text} aria-label="Impact summary text" onFocus={(ev) => ev.currentTarget.select()} />
      )}
      <div className={s.ribbon} aria-hidden="true" />
    </section>
  );
}
