import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Inter } from "next/font/google";
import { RegisterSW } from "@/components/RegisterSW";
import "./globals.css";

const bowlby = localFont({
  src: "./fonts/BowlbyOne-Regular.woff2",
  variable: "--font-display",
  weight: "400",
  display: "swap",
  preload: true,
  fallback: ["Arial Black", "Impact", "sans-serif"],
  adjustFontFallback: "Arial",
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: "PartyPack",
  description: "Un celu. Toda la mesa. Juegos para la juntada.",
  applicationName: "PartyPack",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "PartyPack" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#dceeff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={`${bowlby.variable} ${bowlby.className} ${sans.variable}`}>
      <body className={sans.className}>
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
