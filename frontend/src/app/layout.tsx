import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import "./globals.css";

// Self-hosted so `next build` never depends on fonts.googleapis.com.
const headline = localFont({
  src: "./fonts/bricolage-grotesque.woff2",
  weight: "300 500",
  variable: "--f-headline",
  display: "swap",
});

const serif = localFont({
  src: [
    { path: "./fonts/instrument-serif.woff2", weight: "400", style: "normal" },
    {
      path: "./fonts/instrument-serif-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--f-serif",
  display: "swap",
});

const body = localFont({
  src: [
    { path: "./fonts/mukta-400.woff2", weight: "400" },
    { path: "./fonts/mukta-500.woff2", weight: "500" },
    { path: "./fonts/mukta-600.woff2", weight: "600" },
  ],
  variable: "--f-body",
  display: "swap",
});

const mono = localFont({
  src: "./fonts/martian-mono.woff2",
  weight: "400 500",
  variable: "--f-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CompostMitra — Home",
    template: "CompostMitra — %s",
  },
  description:
    "Plan the right compost blend, watch your pile for 45 days, check maturity, and see the waste and carbon you keep out of landfill.",
};

export const viewport: Viewport = {
  themeColor: "#FFF9EF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${headline.variable} ${serif.variable} ${body.variable} ${mono.variable}`}
    >
      <body className="bg-page text-ink font-body min-h-screen antialiased flex flex-col">
        <Nav />
        <div id="main" className="flex-1">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
