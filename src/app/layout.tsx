import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

// Self-hosted (SIL Open Font License). To swap fonts later, replace these files
// and keep the CSS variable names — every text style picks up the change.
const newsreader = localFont({
  variable: "--font-newsreader",
  src: [
    { path: "./fonts/newsreader-latin-standard-normal.woff2", style: "normal", weight: "200 800" },
    { path: "./fonts/newsreader-latin-standard-italic.woff2", style: "italic", weight: "200 800" },
  ],
});

const courierPrime = localFont({
  variable: "--font-courier-prime",
  src: [
    { path: "./fonts/courier-prime-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/courier-prime-latin-700-normal.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: "Slow Mail",
  description: "Slow letters for people far apart. Delivery time depends on the real distance between you.",
};

export const viewport: Viewport = {
  themeColor: "#f5ece0",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${newsreader.variable} ${courierPrime.variable}`}>
      <body>{children}</body>
    </html>
  );
}
