import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Source_Sans_3, Playfair_Display } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SoulBook — Your Mind, Memory & Manifestation Sanctuary",
  description:
    "A sacred digital home for your thoughts, emotions, dreams, and deepest reflections. SoulBook is your trusted companion for self-understanding and personal growth.",
  keywords: [
    "journal",
    "mindfulness",
    "self-reflection",
    "AI companion",
    "personal growth",
    "emotional intelligence",
    "manifestation",
    "private diary",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="classic-paper"
      className={`${cormorant.variable} ${playfair.variable} ${inter.variable} ${sourceSans.variable}`}
    >
      <head>
        <meta name="theme-color" content="#F5F0E8" />
        <meta name="color-scheme" content="light" />
      </head>
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
