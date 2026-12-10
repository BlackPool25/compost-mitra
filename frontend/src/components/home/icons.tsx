import type { ReactNode } from "react";

/** Small hand-drawn line icons (24px grid, 1.8 stroke) used on the home page. */
function Svg({ children, size = 28 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export type IconName =
  | "collect" | "balance" | "heat" | "mature" | "grow"
  | "studio" | "recipes" | "twin" | "ready" | "plants" | "library" | "impact";

export function Icon({ name, size }: { name: IconName; size?: number }) {
  switch (name) {
    case "collect":
      return (
        <Svg size={size}>
          <path d="M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
          <path d="M3.5 8h17" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          <path d="M10 12.5v4M14 12.5v4" />
        </Svg>
      );
    case "balance":
    case "studio":
      return (
        <Svg size={size}>
          <path d="M12 4v16M7 20h10" />
          <path d="M4 8h16" />
          <path d="M4 8l-2.2 6a3 3 0 0 0 4.4 0L4 8ZM20 8l-2.2 6a3 3 0 0 0 4.4 0L20 8Z" />
        </Svg>
      );
    case "heat":
    case "twin":
      return (
        <Svg size={size}>
          <path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0Z" />
          <path d="M12 9v7" />
          <circle cx="12" cy="17.5" r="1.2" fill="currentColor" />
          <path d="M17.5 6.5h2.5M17.5 10h2.5" />
        </Svg>
      );
    case "mature":
    case "ready":
      return (
        <Svg size={size}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="m8 12.3 2.8 2.8L16.3 9.3" />
        </Svg>
      );
    case "grow":
      return (
        <Svg size={size}>
          <path d="M12 21v-9" />
          <path d="M12 13c0-4 2.6-6.5 7-6.5 0 4-2.6 6.5-7 6.5Z" />
          <path d="M12 16c0-3.2-2-5-5.5-5 0 3.2 2 5 5.5 5Z" />
          <path d="M6 21h12" />
        </Svg>
      );
    case "recipes":
      return (
        <Svg size={size}>
          <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" />
          <path d="M9 9h6M9 13h6" />
        </Svg>
      );
    case "plants":
      return (
        <Svg size={size}>
          <path d="M12 21v-8" />
          <path d="M12 13c-4.5 0-7-2.5-7-6.5 4.4 0 7 2.5 7 6.5Z" />
          <path d="M12 11c0-4 2.6-6.5 7-6.5 0 4-2.6 6.5-7 6.5Z" />
        </Svg>
      );
    case "library":
      return (
        <Svg size={size}>
          <path d="M4 5v14M9 5v14" />
          <path d="m13.2 6.2 4.6-1.4 3 12.6-4.6 1.4-3-12.6Z" />
        </Svg>
      );
    case "impact":
      return (
        <Svg size={size}>
          <path d="M4 19V10M10 19V5M16 19v-7M21 19H3" />
          <path d="M17 6c1.5 0 3-1 3.5-3-2 .2-3.5 1.2-3.5 3Z" />
        </Svg>
      );
  }
}

export function Arrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
