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
  title: "Silver Sphere | The Woodlands AI, Automation & Web Agency",
  description:
    "AI automations, custom software, and modern web for businesses in The Woodlands, TX. We build the systems that take real work off your plate.",
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
  manifest: "/site.webmanifest",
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
