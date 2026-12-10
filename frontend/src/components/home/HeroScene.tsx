"use client";

import { useEffect, useId, useRef } from "react";
import styles from "./home.module.css";

/**
 * Hand-built compost bin cross-section: layered strata, falling scraps,
 * ember heat shimmer, a thermometer, worms and a sprout on top.
 * Pure SVG + CSS. Mouse parallax only on fine pointers without reduced motion.
 */
export function HeroScene({ peakC }: { peakC?: number | null }) {
  const uid = useId().replace(/:/g, "");
  const wrap = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce || !fine) return;
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        el.style.setProperty("--px", nx.toFixed(3));
        el.style.setProperty("--py", ny.toFixed(3));
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Mercury level: simulated peak (if the API gave us one) against a 0-70 C scale.
  const level = Math.max(0.15, Math.min(1, (peakC ?? 58) / 70));

  return (
    <div ref={wrap} className={styles.scene}>
      <svg viewBox="0 0 480 520" role="img" aria-label="Cross-section of a compost bin with layers of greens and browns, kitchen scraps falling in, warm steam rising and a sprout growing on top." className={styles.sceneSvg}>
        <defs>
          <clipPath id={`${uid}-bin`}>
            <path d="M96 196h288l-14 244a28 28 0 0 1-28 26H138a28 28 0 0 1-28-26L96 196Z" />
          </clipPath>
          <radialGradient id={`${uid}-sun`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c6e07a" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#c6e07a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f08a2c" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#d9681c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-merc`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#d9681c" />
            <stop offset="100%" stopColor="#f08a2c" />
          </linearGradient>
          <filter id={`${uid}-blur`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {/* sky glow (slowest parallax layer) */}
        <g className={styles.pxFar}>
          <circle cx="240" cy="200" r="230" fill={`url(#${uid}-sun)`} />
          <circle cx="82" cy="96" r="5" fill="#86b94f" opacity="0.5" className={styles.twinkle} />
          <circle cx="410" cy="82" r="4" fill="#d9c79a" className={styles.twinkle} style={{ animationDelay: "1.2s" }} />
          <circle cx="40" cy="250" r="3" fill="#86b94f" opacity="0.6" className={styles.twinkle} style={{ animationDelay: "2s" }} />
        </g>

        {/* ground */}
        <g className={styles.pxMid}>
          <ellipse cx="240" cy="480" rx="210" ry="16" fill="#4a3626" opacity="0.18" />
          <path d="M20 478h440" stroke="#4a3626" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
          <g stroke="#3f7d3a" strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M44 478c0-12 3-18 6-22M52 478c1-9 5-14 9-16" />
            <path d="M432 478c0-11-3-17-6-21M424 478c-1-9-5-13-9-15" />
          </g>
        </g>

        {/* the bin */}
        <g className={styles.pxMid}>
          <g clipPath={`url(#${uid}-bin)`}>
            <rect x="90" y="190" width="300" height="290" fill="#fffdf8" />
            {/* strata, top to bottom */}
            <path d="M90 214q30-10 60 0t60 0 60 0 60 0 60 0V262H90Z" fill="#a8743f" className={styles.strata} style={{ animationDelay: "0s" }} />
            <path d="M90 258q30 9 60 0t60 0 60 0 60 0 60 0V310H90Z" fill="#6aa04a" className={styles.strata} style={{ animationDelay: "0.15s" }} />
            <path d="M90 306q30-9 60 0t60 0 60 0 60 0 60 0V356H90Z" fill="#d9c79a" className={styles.strata} style={{ animationDelay: "0.3s" }} />
            <path d="M90 352q30 9 60 0t60 0 60 0 60 0 60 0V404H90Z" fill="#3f7d3a" className={styles.strata} style={{ animationDelay: "0.45s" }} />
            <path d="M90 400q30-8 60 0t60 0 60 0 60 0 60 0V480H90Z" fill="#2e2118" className={styles.strata} style={{ animationDelay: "0.6s" }} />
            {/* heat core */}
            <ellipse cx="240" cy="330" rx="130" ry="70" fill={`url(#${uid}-glow)`} className={styles.core} />
            {/* flecks */}
            <g fill="#fff7e6" opacity="0.5">
              <circle cx="140" cy="236" r="3" /><circle cx="300" cy="230" r="2.5" /><circle cx="196" cy="286" r="3" />
              <circle cx="330" cy="328" r="3" /><circle cx="150" cy="378" r="2.5" /><circle cx="286" cy="424" r="3" />
            </g>
            {/* worms */}
            <g fill="none" stroke="#e0a090" strokeWidth="5" strokeLinecap="round">
              <path d="M130 432q10-12 20 0t20 0" className={styles.worm} />
              <path d="M276 446q10 12 20 0t20 0" className={styles.worm} style={{ animationDelay: "1.4s" }} />
            </g>
          </g>
          {/* walls */}
          <path d="M96 196h288l-14 244a28 28 0 0 1-28 26H138a28 28 0 0 1-28-26L96 196Z" fill="none" stroke="#1f1610" strokeWidth="7" strokeLinejoin="round" />
          <rect x="82" y="184" width="316" height="16" rx="8" fill="#1f1610" />
          {/* glass shine */}
          <path d="M124 224l10 196" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.28" />
        </g>

        {/* heat shimmer / steam */}
        <g className={styles.pxNear} filter={`url(#${uid}-blur)`}>
          {[
            { x: 160, d: 0, s: 1 }, { x: 206, d: 1.1, s: 1.3 }, { x: 250, d: 0.5, s: 1.1 },
            { x: 296, d: 1.7, s: 1.4 }, { x: 336, d: 0.9, s: 0.9 }, { x: 228, d: 2.3, s: 1.2 },
          ].map((p, i) => (
            <circle key={i} cx={p.x} cy="196" r={9 * p.s} fill="#f08a2c" className={styles.steam} style={{ animationDelay: `${p.d}s` }} />
          ))}
        </g>

        {/* falling scraps */}
        <g className={styles.pxNear}>
          <g transform="translate(150 0)"><g className={styles.fall} style={{ animationDelay: "0s" }}>
            <path d="M0 0c10-14 26-14 32-6-6 12-20 18-32 6Z" fill="#86b94f" stroke="#2c5e32" strokeWidth="2" />
            <path d="M3 -1l24-5" stroke="#2c5e32" strokeWidth="1.6" />
          </g></g>
          <g transform="translate(230 0)"><g className={styles.fall} style={{ animationDelay: "1.3s", animationDuration: "5.2s" }}>
            <path d="M0 0c14-6 26 2 28 12-14 6-26 0-28-12Z" fill="#f2c94c" stroke="#a8743f" strokeWidth="2" />
            <circle cx="24" cy="10" r="2.4" fill="#4a3626" />
          </g></g>
          <g transform="translate(290 0)"><g className={styles.fall} style={{ animationDelay: "2.5s", animationDuration: "4.6s" }}>
            <circle r="8" fill="#4a3626" stroke="#1f1610" strokeWidth="2" />
            <path d="M-4 -1q4-4 8 0" stroke="#a8743f" strokeWidth="1.6" fill="none" />
          </g></g>
          <g transform="translate(190 0)"><g className={styles.fall} style={{ animationDelay: "3.4s", animationDuration: "5.6s" }}>
            <path d="M0 0c8-10 20-10 24-2-4 10-16 14-24 2Z" fill="#d9681c" stroke="#8a3d0c" strokeWidth="2" />
          </g></g>
        </g>

        {/* sprout */}
        <g className={styles.pxNear}>
          <g transform="translate(338 198)">
          <g className={styles.sproutSway}>
            <path d="M0 0v-46" stroke="#2c5e32" strokeWidth="4" strokeLinecap="round" fill="none" className={styles.stem} pathLength={1} />
            <path d="M0 -40c-2-18 8-28 24-30 2 18-8 28-24 30Z" fill="#86b94f" stroke="#2c5e32" strokeWidth="2" className={`${styles.leafPop}`} style={{ animationDelay: "1.4s" }} />
            <path d="M0 -30c2-14-6-22-20-24-2 14 6 22 20 24Z" fill="#c6e07a" stroke="#2c5e32" strokeWidth="2" className={`${styles.leafPop}`} style={{ animationDelay: "1.9s" }} />
          </g>
          </g>
        </g>

        {/* thermometer */}
        <g className={styles.pxMid}>
        <g transform="translate(424 168)">
          <rect x="-9" y="0" width="18" height="250" rx="9" fill="#fffdf8" stroke="#1f1610" strokeWidth="4" />
          <circle cx="0" cy="262" r="19" fill="#fffdf8" stroke="#1f1610" strokeWidth="4" />
          <circle cx="0" cy="262" r="12" fill="#d9681c" />
          <rect
            x="-3.5" y="10" width="7" height="246" rx="3.5" fill={`url(#${uid}-merc)`}
            className={styles.mercury} style={{ ["--lvl" as string]: level }}
          />
          {/* 55 C PFRP tick */}
          <path d="M-18 63H-9" stroke="#a9392a" strokeWidth="2.5" strokeLinecap="round" />
          <text x="-22" y="67" textAnchor="end" fontSize="11" fill="#a9392a" fontFamily="var(--font-mono)">55°</text>
        </g>
        </g>
      </svg>
      <p className={styles.sceneCaption}>
        {peakC != null ? (
          <>Simulated peak <b className="num">{peakC.toFixed(1)} °C</b> · PFRP line at 55 °C</>
        ) : (
          <>Illustration · PFRP line at 55 °C</>
        )}
      </p>
    </div>
  );
}

