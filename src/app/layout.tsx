import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import "./globals.css";

/** V7 type: Public Sans 400/500/600 (owner decision 18). */
const publicSans = Public_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-public-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Secura Intelligence", template: "%s · Secura Intelligence" },
  description: "Evidence-first champion intelligence for Secura DFR.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={publicSans.variable}>
      <body>{children}</body>
    </html>
  );
}
