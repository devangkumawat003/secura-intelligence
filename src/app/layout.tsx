import type { Metadata } from "next";
import "@razorpay/blade/fonts.css";
import "./globals.css";
import { BladeRoot } from "@/shared/ui/blade-root";

export const metadata: Metadata = {
  title: { default: "Secura Intelligence", template: "%s · Secura Intelligence" },
  description: "Evidence-first champion intelligence for Secura DFR.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <BladeRoot>{children}</BladeRoot>
      </body>
    </html>
  );
}
