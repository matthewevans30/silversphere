import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { LightProvider } from "@/components/LightContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SILVER SPHERE | AI Automation",
  description:
    "Silver Sphere architects bespoke automation systems that weave intelligence into your operational fabric.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}
    >
      <body className="min-h-screen bg-surface text-on-surface">
        <LightProvider>{children}</LightProvider>
      </body>
    </html>
  );
}
