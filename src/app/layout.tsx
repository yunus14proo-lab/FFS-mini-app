import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import Script from "next/script";
import { BRAND } from "@/config/brand";
import "./globals.css";

// ============================================================
// Shriftlar
//  Anton — juda qalin, siqilgan display shrift (sarlavhalar, narxlar)
//  Inter — o'qish uchun qulay interfeys shrifti
// next/font build paytida yuklab oladi => runtime'da tashqi so'rov yo'q
// ============================================================

const display = Anton({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-display",
});

const sans = Inter({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: BRAND.description,
  applicationName: BRAND.name,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0E0C11",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    /* suppressHydrationWarning: Telegram SDK hydration'dan oldin <html> ga
       CSS o'zgaruvchilar qo'shadi — bu server HTML bilan farq qiladi */
    <html
      lang="uz"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable}`}
    >
      <head>
        {/* Telegram WebApp SDK — ilova kodidan oldin yuklanishi kerak */}
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
