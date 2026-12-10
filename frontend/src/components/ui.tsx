import type { ReactNode } from "react";
import { CountUp } from "./CountUp";

/** Hero banner used at the top of every inner page. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-head">
      <div className="container">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}

/** 200px inner-page banner: same deep-green balcony feel on every page.
 *  Title sits left; pass the accent word wrapped in <em> for the peach italic. */
export function Banner({
  title,
  lead,
}: {
  title: ReactNode;
  lead?: ReactNode;
}) {
  return (
    <header
      style={{
        height: 200,
        display: "flex",
        alignItems: "center",
        color: "#FFF9EF",
        background:
          "radial-gradient(1000px 220px at 85% 0%, rgba(246,199,155,0.22), transparent 70%), linear-gradient(120deg, #1F3D2B 0%, #2A4A33 55%, #3E5A3A 100%)",
        borderBottom: "1px solid #DAC2B3",
        overflow: "hidden",
      }}
    >
      <div className="container" style={{ width: "100%" }}>
        <h1 style={{ color: "#FFF9EF", margin: "0 0 8px", fontSize: "clamp(2rem, 4.5vw, 3.2rem)" }}>{title}</h1>
        {lead && <p style={{ margin: 0, color: "#F3E7D3", fontSize: "1.05rem", maxWidth: "62ch" }}>{lead}</p>}
      </div>
    </header>
  );
}

/** Big number + label. Pass a number to animate it, or a string to show as-is. */
export function Stat({
  value,
  label,
  unit,
  digits = 0,
  color,
}: {
  value: number | string;
  label: string;
  unit?: string;
  digits?: number;
  color?: string;
}) {
  return (
    <div className="stat">
      <div className="stat-value" style={color ? { color } : undefined}>
        {typeof value === "number" ? <CountUp value={value} digits={digits} /> : value}
        {unit && <small>{unit}</small>}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export function Skeleton({ h = 20, w = "100%", r }: { h?: number; w?: number | string; r?: number }) {
  return <div className="skeleton" style={{ height: h, width: w, borderRadius: r }} aria-hidden="true" />;
}

export function LoadingBlock({ rows = 3, label = "Loading…" }: { rows?: number; label?: string }) {
  return (
    <div className="stack" style={{ ["--gap" as string]: "12px" }} role="status" aria-live="polite">
      <span className="sr-only" style={{ position: "absolute", left: -9999 }}>{label}</span>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} h={i === 0 ? 28 : 18} w={i === rows - 1 ? "60%" : "100%"} />
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state-box error" role="alert">
      <h4>Couldn&apos;t load this</h4>
      <p className="small muted" style={{ marginBottom: onRetry ? 16 : 0 }}>{message}</p>
      {onRetry && (
        <button className="btn btn-sm btn-ghost" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="state-box">
      <h4>{title}</h4>
      {hint && <p className="small muted" style={{ margin: 0 }}>{hint}</p>}
    </div>
  );
}

/** Standard honesty note, required wherever we show model output or agronomic advice. */
export function Disclaimer({ children }: { children?: ReactNode }) {
  return <p className="disclaimer">{children ?? "Compost is a soil supplement that builds soil health. It does not replace fertilizer."}</p>;
}

export function GroupBadge({ group }: { group: string }) {
  const g = group.toLowerCase();
  return <span className={`badge ${g === "green" ? "badge-green" : g === "brown" ? "badge-brown" : ""}`}>{group}</span>;
}

export function GradeBadge({ grade }: { grade: string }) {
  const cls = grade.endsWith("A") ? "badge-ok" : grade.endsWith("B") ? "badge-warn" : "badge-bad";
  return <span className={`badge ${cls}`}>{grade.replace("GRADE_", "Grade ")}</span>;
}
