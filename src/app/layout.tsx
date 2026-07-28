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

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://silversphere.tech";
const TITLE = "Silver Sphere | The Woodlands AI, Automation & Web Agency";
const DESCRIPTION =
  "AI automations, custom software, and modern web for businesses in The Woodlands, TX. We build the systems that take real work off your plate.";

export const metadata: Metadata = {
  // metadataBase makes the relative og image resolve to an absolute URL, which
  // iMessage, Slack and every other unfurler requires.
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Silver Sphere",
    title: TITLE,
    description: DESCRIPTION,
    url: SITE,
    images: [
      {
        url: "/og-v2.jpg",
        width: 1200,
        height: 630,
        alt: "Silver Sphere — the intelligence behind your digital presence",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-v2.jpg"],
  },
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
