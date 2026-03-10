import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Vindoe — Afro, Dancehall & Urban Beats",
    template: "%s | Vindoe Beats",
  },
  description:
    "Premium Afro, Dancehall, Shatta, Basshall and Urban instrumentals by producer Vindoe. License beats for your next hit.",
  keywords: ["beats", "afrobeats", "dancehall", "shatta", "basshall", "urban", "instrumentals", "producer"],
  openGraph: {
    title: "Vindoe — Afro, Dancehall & Urban Beats",
    description: "Premium instrumentals by producer Vindoe.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#080808] text-white`}>
        {children}
      </body>
    </html>
  );
}
