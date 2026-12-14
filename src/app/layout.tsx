import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { UpdateNotice } from "@/components/UpdateNotice";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "WrapCraft — Box Wrapping Calculator & Step-by-Step Guide",
  description:
    "Enter any box dimensions to get exact wrapping paper measurements, a visual cutting blueprint, and interactive step-by-step wrapping instructions. No login required.",
};

export const viewport: Viewport = {
  themeColor: "#1B5E4B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen font-sans antialiased selection:bg-[#1B5E4B]/15 selection:text-[#1B5E4B]">
        {children}
        <UpdateNotice />
      </body>
    </html>
  );
}
