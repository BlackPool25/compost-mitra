"use client";
import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

/** Hook: true once the element has scrolled into view (fires once). */
export function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, seen };
}

interface RevealProps {
  children: ReactNode;
  /** stagger delay in ms */
  delay?: number;
  variant?: "up" | "left" | "scale";
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
}

/** Fades + slides children in when scrolled into view. */
export function Reveal({ children, delay = 0, variant = "up", as: Tag = "div", className = "", style }: RevealProps) {
  const { ref, seen } = useInView<HTMLElement>();
  const v = variant === "left" ? "reveal-left" : variant === "scale" ? "reveal-scale" : "";
  return (
    <Tag
      ref={ref}
      className={`reveal ${v} ${seen ? "in" : ""} ${className}`}
      style={{ ["--d" as string]: `${delay}ms`, ...style }}
    >
      {children}
    </Tag>
  );
}
