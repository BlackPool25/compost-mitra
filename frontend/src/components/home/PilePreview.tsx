import Link from "next/link";
import { LineChart } from "../charts";
import { Reveal } from "../Reveal";
import { ErrorState, LoadingBlock, Stat } from "../ui";
import type { TwinResult } from "../../lib/types";
import { Arrow } from "./icons";
import styles from "./home.module.css";

export function PilePreview({
  twin, loading, error, onRetry,
}: { twin: TwinResult | null; loading: boolean; error: string | null; onRetry: () => void }) {
  const pts = twin?.trajectory?.map((p) => ({ x: p.day, y: p.temp_c })) ?? [];
  const lastDay = pts.length ? Math.max(...pts.map((p) => p.x)) : 45;
  const top = twin ? Math.ceil((twin.max_temperature_c + 8) / 10) * 10 : 70;

  return (
    <section className={`section ${styles.twinSection}`} aria-labelledby="twin-title">
      <div className="container">
        <Reveal>
          <span className="eyebrow">Pile preview</span>
          <h2 id="twin-title">A 45-day pile, simulated</h2>
          <p className="lead">
            This is the Pile Twin with its default settings. Hot composting needs a stretch above
            55 °C to meet the pathogen-reduction rule (PFRP).
          </p>
        </Reveal>

        <Reveal delay={100} variant="scale">
          <div className={`card card-dark ${styles.twinCard}`}>
            {loading && <LoadingBlock rows={6} label="Simulating the pile…" />}
            {!loading && error && (
              <ErrorState message={`${error} The chart needs the server; the rest of this page still works.`} onRetry={onRetry} />
            )}
            {!loading && !error && twin && (
              <div className={styles.twinGrid}>
                <div>
                  <div className="card-title">
                    <span className="panel-label">Core temperature, °C</span>
                    <span className={`badge ${twin.pfrp_compliant ? "badge-ok" : "badge-warn"}`}>
                      {twin.pfrp_compliant ? "PFRP met" : "PFRP not met"}
                    </span>
                  </div>
                  <LineChart
                    dark
                    height={320}
                    series={[{ name: "Temperature", color: "#f08a2c", points: pts, area: true }]}
                    xDomain={[0, lastDay]}
                    yDomain={[0, top]}
                    xLabel="Day"
                    yLabel="°C"
                    refLines={[{ y: 55, label: "PFRP 55 °C", color: "#c6e07a" }]}
                    formatY={(y) => `${y}`}
                    ariaLabel={`Simulated pile temperature over ${lastDay} days. Peak ${twin.max_temperature_c.toFixed(1)} degrees Celsius.`}
                  />
                </div>
                <div className={styles.twinSide}>
                  <Stat value={twin.max_temperature_c} digits={1} unit="°C" label="Peak temperature" color="#f08a2c" />
                  <Stat value={twin.days_above_55c} digits={0} unit="days" label="Days above 55 °C" />
                  <Stat value={twin.stabilization_day} digits={0} unit="day" label="Stabilization day" />
                  <p className="xs muted" style={{ margin: 0 }}>
                    Default run: {twin.metadata.initial_wet_mass_kg} kg wet mass, {twin.metadata.ambient_temp_c} °C ambient,{" "}
                    {twin.metadata.insulation_level} insulation. A model, not a measurement of your pile.
                  </p>
                  <Link href="/pile-twin" className="btn btn-heat">
                    Tune your own pile <Arrow />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
