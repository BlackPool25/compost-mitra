"use client";

import { CountUp } from "../CountUp";
import { LineChart } from "../charts";
import { Reveal } from "../Reveal";
import { FACTORS, type Estimate } from "./estimate";
import { fmt } from "../../lib/data";
import s from "./impact.module.css";

export function EstimatePanel({ e }: { e: Estimate }) {
  const months = Array.from({ length: 13 }, (_, m) => m);
  const co2Series = months.map((m) => ({ x: m, y: e.netCo2eMo * m }));
  const wasteSeries = months.map((m) => ({ x: m, y: e.wasteKgMo * m }));
  const yMax = Math.max(10, Math.ceil(Math.max(e.wasteKgMo * 12, e.netCo2eMo * 12) / 10) * 10);
  const baMax = Math.max(e.landfillCo2eMo, e.fugitiveCo2eMo, 0.001);
  const compostNet = e.fugitiveCo2eMo - e.soilCreditMo - e.fertOffsetMo;
  const F = FACTORS;

  const cards: { label: string; value: number; unit: string; digits: number; prefix?: string }[] = [
    { label: "Waste kept out of landfill (per month)", value: e.wasteKgMo, unit: "kg", digits: 1 },
    { label: "Waste kept out of landfill (per year)", value: e.wasteKgYr, unit: "kg", digits: 0 },
    { label: "Methane and CO₂e avoided (per month, net)", value: e.netCo2eMo, unit: "kg CO₂e", digits: 1 },
    { label: "Nursery value of finished compost (per month)", value: e.rsMo, unit: "", digits: 0, prefix: "Rs " },
  ];

  return (
    <div className="stack" style={{ ["--gap" as string]: "28px" }}>
      <div className={s.estGrid}>
        {cards.map((c, i) => (
          <Reveal key={c.label} delay={i * 80}>
            <div className={`card card-hover ${s.est}`}>
              <span className={`badge badge-warn ${s.estTag}`}>Estimate</span>
              <div className="stat" style={{ paddingTop: 20 }}>
                <div className="stat-value">
                  <CountUp value={c.value} digits={c.digits} prefix={c.prefix} />
                  {c.unit && <small>{c.unit}</small>}
                </div>
                <div className="stat-label">{c.label}</div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="grid grid-2" style={{ ["--gap" as string]: "22px" }}>
        <Reveal>
          <div className="card" style={{ height: "100%" }}>
            <div className="card-title">
              <h3>Landfill route vs compost route</h3>
              <span className="badge badge-warn">Estimate</span>
            </div>
            <div className={s.ba}>
              <div className={s.baRow}>
                <span>Landfill (methane)</span>
                <div className={s.baTrack}>
                  <div className={s.baFill} style={{ width: `${(e.landfillCo2eMo / baMax) * 100}%`, background: "var(--bad)" }} />
                </div>
                <span className="num">{fmt(e.landfillCo2eMo, 1)} kg</span>
              </div>
              <div className={s.baRow}>
                <span>Composting (leaks)</span>
                <div className={s.baTrack}>
                  <div className={s.baFill} style={{ width: `${(e.fugitiveCo2eMo / baMax) * 100}%`, background: "var(--leaf)" }} />
                </div>
                <span className="num">{fmt(e.fugitiveCo2eMo, 1)} kg</span>
              </div>
            </div>
            <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>
              Per month, in kg CO₂e. After soil-carbon and fertilizer-offset credits, composting nets {fmt(compostNet, 1)} kg
              {compostNet < 0 ? " (a net saving)" : ""}.
            </p>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div className="card" style={{ height: "100%" }}>
            <div className="card-title">
              <h3>Over twelve months</h3>
              <span className="badge badge-warn">Estimate</span>
            </div>
            <LineChart
              height={260}
              xDomain={[0, 12]}
              yDomain={[0, yMax]}
              xTicks={[0, 3, 6, 9, 12]}
              xLabel="Month"
              yLabel="kg (cumulative)"
              formatX={(x) => String(x)}
              formatY={(y) => y.toLocaleString("en-IN")}
              ariaLabel="Cumulative waste diverted and net CO2e avoided over 12 months, assuming steady monthly volumes"
              series={[
                { name: "Waste diverted (kg)", color: "var(--leaf)", points: wasteSeries, area: true },
                { name: "Net CO₂e avoided (kg)", color: "var(--heat)", points: co2Series },
              ]}
            />
            <p className="xs faint" style={{ marginBottom: 0 }}>Assumes the same amount every month.</p>
          </div>
        </Reveal>
      </div>

      <Reveal>
        <div className="grid grid-2" style={{ ["--gap" as string]: "22px" }}>
          <div className="card">
            <h4>Per year, in everyday terms</h4>
            <p className="small muted">Equivalents use factors from the repo&apos;s carbon ledger and are rough.</p>
            <div className="grid grid-2" style={{ ["--gap" as string]: "14px" }}>
              <div className="stat">
                <div className="stat-value"><CountUp value={e.netCo2eYr} digits={0} /><small>kg CO₂e</small></div>
                <div className="stat-label">Net avoided per year</div>
              </div>
              <div className="stat">
                <div className="stat-value"><CountUp value={e.rsYr} digits={0} prefix="Rs " /></div>
                <div className="stat-label">Nursery value per year</div>
              </div>
              <div className="stat">
                <div className="stat-value"><CountUp value={e.kmYr} digits={0} /><small>km</small></div>
                <div className="stat-label">Petrol-car driving avoided</div>
              </div>
              <div className="stat">
                <div className="stat-value"><CountUp value={e.treesYr} digits={1} /></div>
                <div className="stat-label">Urban trees (10-year growth)</div>
              </div>
            </div>
          </div>
          <details className={`card ${s.how}`}>
            <summary>How we estimate this</summary>
            <p className="small muted">
              Calculated in your browser, since the server has no carbon endpoint yet. Factors come from <code>scripts/carbon_ledger.py</code> (IPCC 2006 Vol 5 Waste; US EPA WARM v15; IPCC AR5 GWPs) and <code>scripts/optimize.py</code>. Real results vary with how you compost.
            </p>
            <table>
              <tbody>
                <tr><td>Landfill methane</td><td>mass × DOC (0.15 food, 0.20 yard, 0.40 paper) × 0.5 × 0.5 × 16/12 × MCF {F.MCF} × (1 − {F.OX})</td></tr>
                <tr><td>Methane GWP</td><td>{F.GWP_CH4} (100-year)</td></tr>
                <tr><td>Composting leaks</td><td>{F.FUGITIVE_CH4_PER_KG} kg CH₄ and {F.FUGITIVE_N2O_PER_KG} kg N₂O per kg</td></tr>
                <tr><td>Finished compost</td><td>{F.FINISHED_FRACTION * 100}% of waste mass</td></tr>
                <tr><td>Soil-carbon credit</td><td>{F.SOIL_CREDIT_PER_KG} kg CO₂e per kg compost</td></tr>
                <tr><td>Fertilizer offset</td><td>{F.FERT_OFFSET_PER_KG} kg CO₂e per kg compost</td></tr>
                <tr><td>Nursery value</td><td>Rs {F.RS_PER_KG} per kg (convention in scripts/optimize.py), applied to finished compost only</td></tr>
                <tr><td>Car equivalent</td><td>{F.KG_CO2E_PER_KM} kg CO₂e per km</td></tr>
                <tr><td>Tree equivalent</td><td>{F.KG_CO2E_PER_TREE} kg CO₂e per urban tree over 10 years</td></tr>
              </tbody>
            </table>
            <p className="xs faint" style={{ marginBottom: 0 }}>Only your own waste is counted, not the bulking agent. T1 REAL | LIT calc | D1 proxy.</p>
          </details>
        </div>
      </Reveal>
    </div>
  );
}

