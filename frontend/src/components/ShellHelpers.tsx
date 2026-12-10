"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export const HERO_BALCONY_IMAGE =
  "https://lh3.googleusercontent.com/aida/ALJJyrBvzW6P2sJfrVJDFgeH783-PFw_4roXOC2RCv9Xc9i_FXjkXTdZJlMG7dcPVkbtQKTYJXMuiiINstt4IUC3NiyjJ-T-28C5LVmF8yt2V9h0nyNFKlRpFX7UiauvsmdoMVeKOhOxpg_z2fqwHu1O-KDIzrxuAO-TrLjMEXe-b9_nRowQMkn2KAYDdepxCdOx4YUzekp73WlJvl-wsbtwnUG-3SdFZgtJ3YteXLv2EdRVEigL2bq0aw";

export const HERO_TIMELAPSE_IMAGE =
  "https://lh3.googleusercontent.com/aida/ALJJyrCOprtesgn7zEqRTguFsnU4-sMcaNP164xaBHHlmMgJ8TYSlXHDQBXNkTWkiDHOpvfiCSdvKPqkofovF6rFlqjV0E9rRLZLBTCVunQfISmbrZfYQK7jYBnRyY6go-iic_e3lk8yKCthAik4AQDvKGWlYVB5AYLw8CRRcv1B4e_av0Iz4NtS-xu5fxq3O0dldZRQxjGilY2t_Ncv2uKzTriXeVsSSIj5WQMxPmz0Noi5k421bes";

export const HERO_BALCONY_FALLBACK = "/images/hero-balcony.jpg";
export const HERO_TIMELAPSE_FALLBACK = "/images/timelapse-preview.jpg";

/** Renders primary src (e.g. Stitch URL) and falls back cleanly if blocked/unauthenticated. */
export function FallbackImg({
  src,
  fallbackSrc,
  alt,
  className,
}: {
  src: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
}) {
  const [activeSrc, setActiveSrc] = useState(src);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0 && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
    }
  }, [activeSrc, fallbackSrc]);

  return (
    <img
      ref={ref}
      src={activeSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (activeSrc !== fallbackSrc) setActiveSrc(fallbackSrc);
      }}
    />
  );
}

export interface SavedPile {
  masses?: Record<string, number>;
  totalKg?: number;
  moisture?: number;
  savedAt?: number;
  label?: string;
}

const PILE_KEYS = ["cm-pile", "cm pile", "cmpile", "cm_pile"];
export const PILE_EVENT = "cm-pile-updated";

export function readSavedPile(): SavedPile | null {
  if (typeof window === "undefined") return null;
  try {
    for (const k of PILE_KEYS) {
      const raw = window.localStorage.getItem(k);
      if (!raw) continue;
      try {
        const j = JSON.parse(raw) as SavedPile | string;
        if (typeof j === "string" && j.trim()) return { label: j };
        if (j && typeof j === "object") return j;
      } catch {
        if (raw.trim()) return { label: raw };
      }
    }
  } catch {
    /* storage unavailable */
  }
  return null;
}

export function formatPileChipLabel(pile: SavedPile | null): string {
  if (!pile) return "No pile yet · Start one";
  if (typeof pile.label === "string" && pile.label.trim()) return pile.label;
  if (pile.savedAt) {
    const days = Math.max(
      1,
      Math.min(45, Math.floor((Date.now() - pile.savedAt) / 86_400_000) + 1)
    );
    return `Pile No. 1 · Day ${days} of 45`;
  }
  return "Pile No. 1 · Day 1 of 45";
}

export function savePile(pile: SavedPile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("cm-pile", JSON.stringify(pile));
    window.dispatchEvent(new Event(PILE_EVENT));
  } catch {
    /* storage unavailable */
  }
}

export function PageBanner({
  title,
  accent,
  lead,
}: {
  title: string;
  accent: string;
  lead: string;
}) {
  return (
    <section className="relative h-[200px] w-full overflow-hidden flex items-end pb-6 cm-px">
      <FallbackImg
        src={HERO_BALCONY_IMAGE}
        fallbackSrc={HERO_BALCONY_FALLBACK}
        alt="Painted balcony scene"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/75 to-ink/35" />
      <div className="relative z-10 max-w-[1200px] w-full mx-auto flex flex-col gap-1">
        <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-deep-green">
          {title}{" "}
          <span className="font-serif italic text-peach">{accent}</span>
        </h1>
        <p className="text-body-md text-on-deep-green/90">{lead}</p>
      </div>
    </section>
  );
}

export function StateError({
  id,
  msgId,
  message,
  onRetry,
  compact = false,
}: {
  id: string;
  msgId: string;
  message: string | null;
  onRetry?: () => void;
  compact?: boolean;
}) {
  return (
    <div
      id={id}
      role="alert"
      className={`rounded-xl bg-warning-container border border-warning/30 ${
        compact ? "p-4" : "p-gutter-xl"
      } flex flex-wrap items-center justify-between gap-4 text-on-warning-container`}
    >
      <span id={msgId} className="text-body-md">
        {message || "Couldn't reach the server."}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full bg-warning text-on-warning px-4 py-1.5 font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function StateLoading({
  id,
  text,
  inline = false,
}: {
  id: string;
  text: string;
  inline?: boolean;
}) {
  if (inline) {
    return (
      <div id={id} role="status" className="text-body-md text-on-surface-variant">
        {text}
      </div>
    );
  }
  return (
    <div
      id={id}
      role="status"
      className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl text-body-md text-on-surface-variant"
    >
      {text}
    </div>
  );
}

export function CardWrapper({
  id,
  flipped,
  minHeightClass = "min-h-[380px]",
  paddingClass = "p-gutter-xl",
  front,
  back,
  dataRow,
}: {
  id?: string;
  flipped: boolean;
  minHeightClass?: string;
  paddingClass?: string;
  front: ReactNode;
  back: ReactNode;
  dataRow?: boolean;
}) {
  return (
    <div className="flip-scene" {...(dataRow ? { "data-row": "" } : {})}>
      <div
        id={id}
        data-card=""
        className={`${minHeightClass} ${flipped ? "is-flipped" : ""}`}
      >
        <article
          className={`front rounded-xl bg-surface-container-low border border-outline-variant ${paddingClass} shadow-md flex flex-col justify-between gap-gutter-md ${minHeightClass}`}
        >
          {front}
        </article>
        <article
          className={`back rounded-xl bg-surface-container-low border border-outline-variant ${paddingClass} shadow-md flex flex-col justify-between gap-gutter-md ${minHeightClass}`}
        >
          {back}
        </article>
      </div>
    </div>
  );
}
