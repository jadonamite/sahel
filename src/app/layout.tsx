import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, Public_Sans } from "next/font/google";
import "../ui/kit/pill-button.css";
import "../ui/kit/select-menu.css";
import "../ui/sahel.css";

const sans = Public_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-sans", display: "swap" });
const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "https://sahel.namite.xyz"),
  title: "Sahel · Check a solar quote before you pay",
  description: "Send an Alibaba solar quote and get the landed cost in naira, the duty line by line at the customs rate, and what the panels will really produce in your customer's town.",
  openGraph: { title: "Sahel", description: "Landed cost in naira and real solar output for Nigerian installers, before the money leaves." },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#f4ede1", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
