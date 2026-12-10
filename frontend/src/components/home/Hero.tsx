"use client";

import Link from "next/link";
import {
  FallbackImg,
  HERO_BALCONY_FALLBACK,
  HERO_BALCONY_IMAGE,
  HERO_TIMELAPSE_FALLBACK,
  HERO_TIMELAPSE_IMAGE,
} from "../ShellHelpers";
import { SYMPTOMS } from "./symptoms";

export function Hero({
  symptom,
  onSymptomChange,
  onFixPile,
}: {
  symptom: string;
  onSymptomChange: (v: string) => void;
  onFixPile: (v: string) => void;
}) {
  return (
    <section
      id="hero-video-slot"
      aria-label="Painted balcony composter hero"
      className="relative min-h-[820px] w-full overflow-hidden flex flex-col justify-between pt-28 pb-12 cm-px"
    >
      <FallbackImg
        src={HERO_BALCONY_IMAGE}
        fallbackSrc={HERO_BALCONY_FALLBACK}
        alt="Hand-painted Indian apartment balcony at golden hour with terracotta composter, gentle steam, and tomato sprout"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-page/80 via-page/25 to-ink/95" />

      {/* Top 45% Open Sky Headline & Symptom Bar */}
      <div className="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center gap-gutter-md pt-4">
        <span className="inline-flex items-center rounded-full bg-surface-container-low/90 backdrop-blur-sm border border-outline-variant/60 px-gutter-md py-1.5 font-label text-label-md text-deep-green shadow-sm">
          Kitchen scraps → soil in 45 days
        </span>
        <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-ink text-balance">
          Turn tonight&apos;s scraps into{" "}
          <span className="font-serif italic text-terracotta text-serif-accent-mobile md:text-serif-accent">
            soil.
          </span>
        </h1>
        <p className="text-body-lg text-ink max-w-xl text-pretty">
          Weigh what you have, fix what&apos;s off, know when it&apos;s ready.
        </p>

        {/* White Pill Symptom Fixer Bar */}
        <form
          id="hero-symptom-form"
          onSubmit={(e) => {
            e.preventDefault();
            onFixPile(symptom);
          }}
          className="mt-2 inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-gutter-sm rounded-2xl sm:rounded-full bg-surface-container-low/95 backdrop-blur-md border border-outline-variant/60 p-2 sm:pl-5 shadow-lg max-w-full"
        >
          <label htmlFor="hero-symptom-select" className="sr-only">
            What do you notice?
          </label>
          <select
            id="hero-symptom-select"
            value={symptom}
            onChange={(e) => onSymptomChange(e.target.value)}
            className="border-0 bg-transparent text-body-md text-ink font-medium focus:ring-0 focus:outline-none pr-6 pl-2 py-1.5 cursor-pointer"
          >
            {SYMPTOMS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-full bg-deep-green text-on-deep-green px-gutter-lg py-2.5 font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            Fix my pile
          </button>
        </form>
      </div>

      {/* Bottom Row: Left Intro + CTAs, Right Frosted-Glass Video Thumbnail */}
      <div className="relative z-10 max-w-[1344px] w-full mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-gutter-xl pt-24 md:pt-36">
        <div className="max-w-sm flex flex-col gap-gutter-md">
          <p className="text-body-md text-on-deep-green text-pretty drop-shadow-sm">
            Built for everyday Indian balconies and kitchens—no guesswork, no
            smell, no wasted peels.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Link
              href="/studio"
              className="inline-flex items-center rounded-full bg-deep-green text-on-deep-green px-gutter-lg py-3 font-label text-label-lg shadow-md hover:opacity-90 transition-opacity"
            >
              Weigh my scraps
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center rounded-full bg-surface-container-low/95 text-ink px-gutter-lg py-3 font-label text-label-lg shadow-md hover:bg-surface-container transition-colors"
            >
              Learn more
            </a>
          </div>
        </div>

        {/* Frosted-Glass Video Thumbnail */}
        <Link
          href="/pile-twin"
          aria-label="Replay the 45 days, 8 seconds. Open your pile twin."
          className="group relative w-64 rounded-xl bg-ink/75 backdrop-blur-md border border-on-deep-green/35 p-2.5 shadow-xl text-left cursor-pointer hover:bg-ink/85 transition-colors"
        >
          <div className="relative h-32 w-full rounded-lg overflow-hidden">
            <FallbackImg
              src={HERO_TIMELAPSE_IMAGE}
              fallbackSrc={HERO_TIMELAPSE_FALLBACK}
              alt="45-day compost time-lapse preview"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-ink/25 flex items-center justify-center">
              <span className="w-11 h-11 rounded-full bg-surface-container-low/95 text-deep-green flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <svg
                  className="w-4 h-4 ml-0.5"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M4 3.2v9.6a.6.6 0 0 0 .9.52l8.2-4.8a.6.6 0 0 0 0-1.04L4.9 2.68A.6.6 0 0 0 4 3.2z" />
                </svg>
              </span>
            </div>
          </div>
          <div className="pt-2 px-1 flex items-center justify-between">
            <span className="font-label text-label-md text-on-deep-green">
              Replay the 45 days
            </span>
            <span className="font-mono text-label-sm text-on-deep-green tabular-nums">
              0:08
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
