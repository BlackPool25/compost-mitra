"use client";

import type { BalanceResult } from "../../lib/types";
import { fmt } from "../../lib/data";
import { CountUp } from "../CountUp";
import { GradeBadge } from "../ui";
import s from "./impact.module.css";

export interface AddedItem {
  id: string;
  name: string;
  kg: number;
}

function Link2() {
  return (
    <div className={s.link} aria-hidden="true">
      <svg viewBox="0 0 70 30" preserveAspectRatio="none">
        <path className={s.flowPath} d="M4 15 H56" fill="none" stroke="var(--clay)" strokeWidth="3" strokeLinecap="round" />
        <path d="M50 8 L62 15 L50 22" fill="none" stroke="var(--clay)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function FlowDiagram({ wasteKg, added, result }: { wasteKg: number; added: AddedItem[]; result: BalanceResult }) {
  const addedKg = added.reduce((a, x) => a + x.kg, 0);
  return (
    <div className={s.flow} role="img" aria-label={`Your ${fmt(wasteKg, 1)} kilograms of waste, plus ${fmt(addedKg, 1)} kilograms of bulking agent, makes a balanced pile of ${fmt(result.total_mass_kg, 1)} kilograms.`}>
      <div className={`${s.node} ${s.nodeWaste}`}>
        <span className={s.nl}>Your waste</span>
        <span className={s.nv}>{fmt(wasteKg, 1)} kg</span>
        <span className={s.ns}>as entered</span>
      </div>
      <Link2 />
      <div className={`${s.node} ${s.nodeBulk}`}>
        <span className={s.nl}>+ Bulking agent</span>
        <span className={s.nv}>{added.length ? `${fmt(addedKg, 1)} kg` : "None"}</span>
        <span className={s.ns}>{added.length ? added.map((a) => `${a.name} ${fmt(a.kg, 1)} kg`).join(", ") : "Your mix is already balanced"}</span>
      </div>
      <Link2 />
      <div className={`${s.node} ${s.nodePile}`}>
        <span className={s.nl}>Balanced pile</span>
        <span className={s.nv}>{fmt(result.total_mass_kg, 1)} kg</span>
        <span className={s.ns}>C:N {fmt(result.blend_properties.cn, 1)}</span>
      </div>
    </div>
  );
}

const MARGIN_EPS = 0.5;

function slackLines(sl: Record<string, number>): { text: string; tight: boolean }[] {
  const out: { text: string; tight: boolean }[] = [];
  const line = (v: number | undefined, tightText: string, okText: (x: string) => string) => {
    if (v == null || !Number.isFinite(v)) return;
    out.push(v < MARGIN_EPS ? { text: tightText, tight: true } : { text: okText(fmt(v, 1)), tight: false });
  };
  line(sl.cn_margin_min, "C:N is right at the lower limit: adding more nitrogen-rich scraps would tip it too wet and sour.", (x) => `C:N sits ${x} points above the lower limit, so you have room for more green scraps.`);
  line(sl.cn_margin_max, "C:N is right at the upper limit: adding more dry, carbon-rich material would slow the pile.", (x) => `C:N sits ${x} points below the upper limit, so you have room for more brown material.`);
  line(sl.moist_margin_min, "Moisture is at the lowest allowed level: the pile should not get any drier.", (x) => `Moisture is ${x} points above the dryness limit.`);
  line(sl.moist_margin_max, "Moisture is at the wettest allowed level: add dry material before adding anything soggy.", (x) => `Moisture is ${x} points below the wetness limit.`);
  const c = sl.citrus_margin;
  if (c != null && Number.isFinite(c)) {
    out.push(
      c < 0.02
        ? { text: "Citrus peel is at its allowed share of the pile; add no more.", tight: true }
        : { text: `Citrus peel could still make up ${fmt(c * 100, 0)}% more of the pile before hitting its limit.`, tight: false }
    );
  }
  return out;
}

export function BalanceView({ result, wasteKg, added, busy }: { result: BalanceResult; wasteKg: number; added: AddedItem[]; busy: boolean }) {
  const b = result.blend_properties;
  const slack = slackLines(result.slack_analysis ?? {});
  return (
    <div className={busy ? s.busy : undefined} aria-busy={busy}>
      <FlowDiagram wasteKg={wasteKg} added={added} result={result} />
      <div className={s.metrics}>
        <div className={s.metric}>
          <div className="stat-value">
            <CountUp value={b.cn} digits={1} immediate />
          </div>
          <div className="stat-label">C:N ratio</div>
        </div>
        <div className={s.metric}>
          <div className="stat-value">
            <CountUp value={b.moist_pct} digits={0} immediate suffix="%" />
          </div>
          <div className="stat-label">Moisture</div>
        </div>
        <div className={s.metric}>
          <div className="stat-value" style={{ fontSize: "1.1rem" }}>
            {fmt(b.n, 2)} · {fmt(b.p, 2)} · {fmt(b.k, 2)}
          </div>
          <div className="stat-label">N · P · K (%)</div>
        </div>
        <div className={s.metric}>
          <div className="stat-value" style={{ fontSize: "1.1rem" }}>
            <GradeBadge grade={b.heuristic_grade} />
          </div>
          <div className="stat-label">Heuristic grade, pH {fmt(b.ph, 1)}</div>
        </div>
      </div>
      {result.recommendations?.length > 0 && (
        <>
          <h4>What to do</h4>
          <ul className={s.recs}>
            {result.recommendations.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </>
      )}
      {slack.length > 0 && (
        <>
          <h4>How much wiggle room is left</h4>
          <ul className={s.slack}>
            {slack.map((l) => (
              <li key={l.text}>
                <span className={`${s.tick} ${l.tight ? s.tight : ""}`} aria-hidden="true" />
                {l.text}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="xs faint" style={{ marginTop: 14, marginBottom: 0 }}>
        Solved by linear programming in {fmt(result.solve_time_ms, 1)} ms. Grade is a rule-of-thumb heuristic, not a lab test.
      </p>
    </div>
  );
}
