import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  weight: ["500", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KawalMargin AI — Audit Margin, Escrow & Kepatuhan Pajak UMKM 2026",
  description:
    "Platform audit margin SKU, rekonsiliasi escrow marketplace, dan kepatuhan pajak UMKM (PMK 37/2025 & SAPA UMKM) berbasis Agen AI + Human-in-the-Loop.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg-outer text-text-primary">
        {children}
        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  );
}
