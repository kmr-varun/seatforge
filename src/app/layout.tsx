import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "SeatForge - Universal Venue Layout Builder",
  description: "Design, configure, and publish richly-structured venue layouts for cinemas, buses, stadiums, auditoriums, and more. Export to JSON for seamless integration with any booking system.",
  keywords: ["venue layout", "seat planner", "cinema seats", "stadium layout", "booking system", "seat map"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-[#1A1A2E] text-white`}
      >
        {children}
      </body>
    </html>
  );
}
