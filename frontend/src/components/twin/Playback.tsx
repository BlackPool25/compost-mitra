"use client";
import { useEffect, useRef, useState } from "react";

interface Props {
  /** fractional trajectory index */
  t: number;
  count: number;
  valueText: string;
  onChange: (t: number) => void;
}

const SECONDS_FULL = 14;

/** Play/pause, speed and scrubber. Owns the animation loop; parent owns `t`. */
export function Playback({ t, count, valueText, onChange }: Props) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const tRef = useRef(t);
  tRef.current = t;
  const last = count - 1;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = (now - prev) / 1000;
      prev = now;
      const next = tRef.current + (dt * speed * last) / SECONDS_FULL;
      if (next >= last) {
        onChange(last);
        setPlaying(false);
        return;
      }
      onChange(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, speed, last]);

  const toggle = () => {
    if (!playing && tRef.current >= last) onChange(0);
    setPlaying((p) => !p);
  };

  return (
    <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
      <button type="button" className="btn btn-heat btn-sm" onClick={toggle} aria-pressed={playing} style={{ minWidth: 104 }}>
        {playing ? "❚❚ Pause" : t >= last ? "↺ Replay" : "▶ Play"}
      </button>
      <input
        type="range"
        aria-label="Day scrubber"
        aria-valuetext={valueText}
        min={0}
        max={last}
        step={1}
        value={Math.round(t)}
        style={{ flex: "1 1 180px", ["--pct" as string]: `${(Math.round(t) / last) * 100}%` }}
        onChange={(e) => {
          setPlaying(false);
          onChange(Number(e.target.value));
        }}
      />
      <div role="group" aria-label="Playback speed" style={{ display: "flex", gap: 6 }}>
        {[1, 2, 4].map((s) => (
          <button key={s} type="button" className="chip" aria-pressed={speed === s} onClick={() => setSpeed(s)} style={{ padding: "5px 12px" }}>
            {s}×
          </button>
        ))}
      </div>
    </div>
  );
}
