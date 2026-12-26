import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { AppMotionProvider } from "@/components/motion/MotionPrimitives";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Netto — Audit Margin, Escrow & Kepatuhan Pajak UMKM 2026",
  description:
    "Platform audit margin SKU, rekonsiliasi escrow marketplace, dan kepatuhan pajak UMKM (PMK 37/2025 & SAPA UMKM) berbasis Agen AI + Human-in-the-Loop.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=clash-grotesk@500,600,700&f[]=cabinet-grotesk@400,500,700,800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg-outer text-text-primary transition-colors duration-200">
        <ThemeProvider>
          <AppMotionProvider>
            {children}
            <Toaster position="bottom-right" />
          </AppMotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
