"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { RangeBar } from "../charts";
import { GroupBadge } from "../ui";
import type { Feedstock } from "../../lib/types";
import { CN_HI, CN_LO, cnPosition, cnRatio, extractUrl, fmtCn, isGreen } from "./helpers";
import styles from "./library.module.css";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function DetailModal({ item, opener, onClose }: { item: Feedstock; opener: HTMLElement | null; onClose: () => void }) {
  const titleId = useId();
  const dialog = useRef<HTMLDivElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialog.current) return;
      const nodes = Array.from(dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !dialog.current.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !dialog.current.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prevOverflow;
      // Return focus to the card that opened the dialog (if it is still mounted).
      if (opener && opener.isConnected) opener.focus();
    };
  }, [opener]);

  const cn = cnRatio(item);
  const pos = cnPosition(cn);
  const green = isGreen(item);
  const url = extractUrl(item.source);

  const roleText = green
    ? "Greens are nitrogen-rich and usually wet. They feed the microbes that make a pile heat up, but too much turns it soggy and smelly."
    : "Browns are carbon-rich and dry. They give the microbes energy, soak up extra water and keep air moving through the pile.";
  const posText =
    pos === "inside"
      ? `At C:N ${fmtCn(cn)} this feedstock alone sits inside the ${CN_LO} to ${CN_HI} window.`
      : pos === "below"
        ? `At C:N ${fmtCn(cn)} it is below the ${CN_LO} to ${CN_HI} window, so it adds nitrogen. Pair it with browns.`
        : `At C:N ${fmtCn(cn)} it is above the ${CN_LO} to ${CN_HI} window, so it adds carbon. Pair it with greens.`;

  const rows: [string, string][] = [
    ["Carbon (C)", `${item.C.toFixed(1)} %`],
    ["Nitrogen (N)", `${item.N_pct.toFixed(2)} %`],
    ["Phosphorus (P)", `${item.P_pct.toFixed(2)} %`],
    ["Potassium (K)", `${item.K_pct.toFixed(2)} %`],
    ["Moisture", `${item.moist_pct.toFixed(0)} %`],
    ["pH shift", `${item.dph > 0 ? "+" : ""}${item.dph.toFixed(1)}`],
    ["Basis", item.basis || "n/a"],
  ];

  return createPortal(
    <div className={styles.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className={styles.dialogHead}>
          <div>
            <GroupBadge group={item.group} />
            <h2 id={titleId} className={styles.dialogTitle}>{item.name}</h2>
          </div>
          <button ref={closeBtn} type="button" className={styles.close} onClick={onClose} aria-label="Close details">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className={styles.dialogBody}>
          <dl className={styles.facts}>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <section aria-label="Role in your pile">
            <h3 className={styles.sub}>Role in your pile</h3>
            <p className="small muted">{roleText}</p>
          </section>

          <section aria-label="C:N position">
            <h3 className={styles.sub}>
              C:N <span className="num">{fmtCn(cn)}</span> <span className="faint small">(carbon % ÷ nitrogen %)</span>
            </h3>
            <RangeBar lo={CN_LO} hi={CN_HI} domain={[0, 100]} value={Number.isFinite(cn) ? cn : undefined} color="var(--sprout)" digits={0} />
            <p className="small muted" style={{ marginTop: 10 }}>
              {posText}
              {cn > 100 && " The marker is pinned to the right edge because the ratio is off this scale."}
            </p>
          </section>

          <p className="xs faint" style={{ margin: 0 }}>
            Source: {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer">{item.source}</a>
            ) : item.source || "not listed"}
          </p>
        </div>

        <footer className={styles.dialogFoot}>
          <Link href={`/studio?add=${encodeURIComponent(item.id)}`} className="btn">
            Use in Studio
          </Link>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Close</button>
        </footer>
      </div>
    </div>,
    document.body
  );
}
