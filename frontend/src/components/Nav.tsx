"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getHealth } from "../lib/api";
import { NAV_LINKS } from "./brand";
import {
  PILE_EVENT,
  formatPileChipLabel,
  readSavedPile,
  type SavedPile,
} from "./ShellHelpers";

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [pile, setPile] = useState<SavedPile | null>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    let alive = true;
    const check = () => {
      getHealth()
        .then(() => alive && setOnline(true))
        .catch(() => alive && setOnline(false));
    };
    check();
    const timer = setInterval(check, 30_000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const sync = () => setPile(readSavedPile());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    window.addEventListener(PILE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener(PILE_EVENT, sync);
    };
  }, [pathname]);

  const pileLabel = formatPileChipLabel(pile);
  const pileHref =
    pile?.totalKg && pile?.moisture
      ? `/pile-twin?mass=${encodeURIComponent(String(Math.round(pile.totalKg)))}&moisture=${encodeURIComponent(String(Math.round(pile.moisture)))}`
      : "/pile-twin";

  return (
    <header className="fixed top-4 md:top-5 inset-x-0 z-50 cm-px pointer-events-none">
      <div className="max-w-[1344px] mx-auto flex items-center justify-between gap-gutter-md">
        {/* Left balance spacer on xl viewports so the pill nav sits centered */}
        <div className="w-44 hidden xl:block" aria-hidden="true" />

        {/* Desktop floating translucent pill nav */}
        <nav
          aria-label="Primary"
          className="pointer-events-auto hidden lg:flex mx-auto items-center gap-5 xl:gap-gutter-lg rounded-full bg-surface-container-low/85 backdrop-blur-md border border-outline-variant/50 px-gutter-lg py-2.5 shadow-lg"
        >
          {NAV_LINKS.map((l, idx) => {
            const active =
              pathname === l.href ||
              (l.href !== "/" && pathname?.startsWith(l.href));
            const isBrand = idx === 0;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={
                  isBrand
                    ? `font-headline text-label-lg whitespace-nowrap transition-colors ${
                        active
                          ? "text-deep-green font-medium underline decoration-terracotta underline-offset-4"
                          : "text-ink hover:text-deep-green"
                      }`
                    : `font-label text-label-md whitespace-nowrap transition-colors ${
                        active
                          ? "text-deep-green font-semibold underline decoration-terracotta underline-offset-4"
                          : "text-on-surface-variant hover:text-deep-green"
                      }`
                }
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile brand + hamburger pill */}
        <div className="pointer-events-auto flex lg:hidden items-center gap-2 rounded-full bg-surface-container-low/90 backdrop-blur-md border border-outline-variant/50 px-4 py-2 shadow-lg">
          <Link
            href="/"
            className="font-headline text-label-lg text-deep-green font-medium"
          >
            CompostMitra
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="ml-1 inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-container text-ink border border-outline-variant/60 cursor-pointer"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>

        {/* Right status + pile chip */}
        <div className="pointer-events-auto flex items-center gap-gutter-sm shrink-0">
          <span
            id="cm-health"
            role="status"
            title={
              online
                ? "Server connected"
                : online === false
                  ? "Server unreachable"
                  : "Checking server"
            }
            className={`inline-flex items-center rounded-full bg-surface-container-low/90 backdrop-blur-sm border border-outline-variant/60 px-3 py-1.5 font-label text-label-md shadow-sm ${
              online === true
                ? "text-good"
                : online === false
                  ? "text-warning"
                  : "text-on-surface-variant"
            }`}
          >
            ● {online === true ? "Connected" : online === false ? "Offline" : "Checking"}
          </span>
          <Link
            id="cm-pile-chip"
            href={pileHref}
            title={pileLabel}
            className="hidden sm:inline-flex items-center rounded-full bg-deep-green text-on-deep-green px-gutter-md py-2 font-label text-label-md shadow-md hover:opacity-95 transition-opacity max-w-[230px]"
          >
            <span className="truncate">{pileLabel}</span>
          </Link>
        </div>
      </div>

      {/* Mobile dropdown drawer */}
      {open && (
        <div className="pointer-events-auto lg:hidden mt-3 max-w-md rounded-xl bg-surface-container-low/95 backdrop-blur-md border border-outline-variant p-4 shadow-xl">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => {
              const active =
                pathname === l.href ||
                (l.href !== "/" && pathname?.startsWith(l.href));
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-body-md ${
                      active
                        ? "bg-primary-container text-on-primary-container font-semibold"
                        : "text-ink hover:bg-surface-container"
                    }`}
                  >
                    <span>{l.label}</span>
                    <span className="text-label-sm text-on-surface-variant">
                      {l.hint}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
