import styles from "./Nav.module.css";

export const NAV_LINKS = [
  { href: "/", label: "CompostMitra", hint: "Home" },
  { href: "/studio", label: "Mix", hint: "Blend & balance" },
  { href: "/recipes", label: "Feed a plant", hint: "Best mix for your plant" },
  { href: "/pile-twin", label: "Watch your pile", hint: "45-day simulation" },
  { href: "/ready-check", label: "Is it ready?", hint: "Is it mature?" },
  { href: "/plants", label: "Plants", hint: "What crops need" },
  { href: "/library", label: "Scraps guide", hint: "Feedstock data" },
  { href: "/impact", label: "Your impact", hint: "Waste & carbon" },
] as const;

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={styles.logo} style={light ? { color: "#fff7e6" } : undefined}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="var(--leaf-700)" />
        <path d="M16 26V15" stroke="#fff7e6" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 16c0-5 3-8 8-8 0 5-3 8-8 8Z" fill="var(--lime)" />
        <path d="M16 19c0-4-2.5-6.5-7-6.5 0 4 2.5 6.5 7 6.5Z" fill="var(--sprout)" />
      </svg>
      <span>Compost<b>Mitra</b></span>
    </span>
  );
}
