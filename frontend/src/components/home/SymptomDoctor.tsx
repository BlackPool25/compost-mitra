"use client";

import Link from "next/link";
import { SYMPTOMS, getSymptom } from "./symptoms";

/** Pile doctor: 8 symptom tiles + answer panel (rules from Cornell, Texas A&M, StopWaste, Purdue). */
export function SymptomDoctor({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const active = getSymptom(value);

  return (
    <section
      id="symptom-doctor"
      aria-labelledby="doctor-heading"
      className="max-w-[1200px] mx-auto pb-section-lg cm-px flex flex-col gap-gutter-lg"
    >
      <h2
        id="doctor-heading"
        className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-green"
      >
        What do you{" "}
        <span className="font-serif italic text-terracotta">notice?</span>
      </h2>

      <div
        id="doc-tiles"
        role="group"
        aria-label="Pile symptoms"
        className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md"
      >
        {SYMPTOMS.map((s) => {
          const pressed = s.value === value;
          return (
            <button
              key={s.value}
              type="button"
              data-symptom={s.value}
              aria-pressed={pressed}
              onClick={() => onChange(s.value)}
              className={`symptom-tile rounded-xl p-4 flex items-center gap-gutter-md text-left cursor-pointer transition-colors ${
                pressed
                  ? "border-2 border-deep-green bg-primary-container shadow-sm"
                  : "bg-surface-container-low border border-outline-variant hover:border-deep-green"
              }`}
            >
              <span
                aria-hidden="true"
                className="w-14 h-14 shrink-0 rounded-lg bg-surface-container border border-dashed border-outline-variant flex items-center justify-center p-1 text-center font-label text-label-sm text-on-surface-variant"
              >
                {s.slotLabel}
              </span>
              <span
                className={`font-label text-label-lg ${
                  pressed ? "text-deep-green font-semibold" : "text-ink"
                }`}
              >
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Answer Panel */}
      <div
        id="doc-answer"
        className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg"
      >
        <div className="flex flex-col gap-2 max-w-2xl">
          <h3
            id="doc-title"
            className="font-headline text-headline-sm text-deep-green"
          >
            {active.title}
          </h3>
          <p className="text-body-md text-ink">
            <span className="font-semibold text-on-surface-variant">Why:</span>{" "}
            <span id="doc-cause">{active.cause}</span>
          </p>
          <p className="text-body-md text-ink">
            <span className="font-semibold text-on-surface-variant">
              Do this:
            </span>{" "}
            <span id="doc-fix">{active.fix}</span>
          </p>
        </div>
        <Link
          href="/studio"
          className="shrink-0 inline-flex items-center rounded-full bg-deep-green text-on-deep-green px-gutter-lg py-3 font-label text-label-lg hover:opacity-90 transition-opacity"
        >
          Check my mix →
        </Link>
      </div>
    </section>
  );
}
