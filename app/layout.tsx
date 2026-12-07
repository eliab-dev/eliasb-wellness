import type { Metadata } from "next";
import { DM_Sans, Inter } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({ variable: "--nf-dm", subsets: ["latin"], weight: ["400", "500"] });
const inter = Inter({ variable: "--nf-inter", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "EliasB — The Power of Nature in Every Capsule",
  description: "Discover our new plant-based supplements for daily balance and clean energy.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${inter.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
