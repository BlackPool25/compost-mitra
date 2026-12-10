"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "./Reveal";

interface CountUpProps {
  value: number;
  digits?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  /** Start counting immediately instead of waiting for scroll-in. */
  immediate?: boolean;
}

/** Animated number that eases from its previous value to `value`. */
export function CountUp({ value, digits = 0, duration = 1200, prefix = "", suffix = "", immediate = false }: CountUpProps) {
  const { ref, seen } = useInView<HTMLSpanElement>(0.3);
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  const active = immediate || seen;

  useEffect(() => {
    if (!active) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(value);
      from.current = value;
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setShown(a + (value - a) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, active, duration]);

  return (
    <span ref={ref} className="num">
      {prefix}
      {shown.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })}
      {suffix}
    </span>
  );
}
