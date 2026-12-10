import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Serif,
  Martian_Mono,
  Mukta,
} from "next/font/google";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import "./globals.css";

const headline = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--f-headline",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--f-serif",
  display: "swap",
});

const body = Mukta({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--f-body",
  display: "swap",
});

const mono = Martian_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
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
