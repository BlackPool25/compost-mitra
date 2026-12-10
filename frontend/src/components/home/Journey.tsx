"use client";

import Link from "next/link";

const STEPS = [
  {
    num: "01",
    title: "Weigh your scraps",
    text: "We tell you if greens and browns are balanced and what to add.",
    href: "/studio",
    cta: "Mix →",
  },
  {
    num: "02",
    title: "Watch 45 days",
    text: "See when it gets hot enough to kill germs and when to turn it.",
    href: "/pile-twin",
    cta: "Watch your pile →",
  },
  {
    num: "03",
    title: "Check it's ready",
    text: "A quick estimate plus a 2-day sprout test you can do at home.",
    href: "/ready-check",
    cta: "Is it ready? →",
  },
];

export function Journey() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="max-w-[1200px] mx-auto py-section cm-px flex flex-col gap-gutter-xl"
    >
      <h2
        id="how-title"
        className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-green"
      >
        How it{" "}
        <span className="font-serif italic text-terracotta">works</span>
      </h2>
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl border-t border-outline-variant pt-gutter-lg">
        {STEPS.map((s) => (
          <li key={s.num} className="flex flex-col gap-2">
            <span className="font-mono text-label-sm text-terracotta">
              {s.num}
            </span>
            <h3 className="font-headline text-headline-sm text-deep-green">
              {s.title}
            </h3>
            <p className="text-body-md text-on-surface-variant text-pretty">{s.text}</p>
            <Link
              href={s.href}
              className="font-label text-label-md text-terracotta hover:underline mt-1 self-start"
            >
              {s.cta}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
