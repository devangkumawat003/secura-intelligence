import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

/**
 * Secura type (owner decision 26, 19 Nov 2026, from the Secura website): Instrument Sans 400/500/600 for every
 * sentence and headline; JetBrains Mono 400/500, in capitals, for buttons, navigation, tags and labels.
 */
const instrument = Instrument_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-instrument", display: "swap" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

export const metadata: Metadata = {
  title: { default: "Secura Marketing Intelligence", template: "%s · Secura Marketing Intelligence" },
  description: "Evidence-first champion intelligence for Secura DFR.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${instrument.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
