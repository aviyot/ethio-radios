import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { Inter } from "next/font/google";
import "./globals.css";

import RadioGrid from "./components/RadioGrid";
import { radioSrcs } from "./data/radio_list";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Ethiopia Radios",
    template: "%s | Ethiopia Radios",
  },
  description:
    "Listen to Ethiopian radio stations live — Sheger 102.1, Ethio FM 107.8, Bisrat FM, Ahadu Radio, EBC and more.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    siteName: "Ethiopia Radios",
    title: "Ethiopia Radios",
    description: "Listen to Ethiopian radio stations live.",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/pwa-icon/192", sizes: "192x192", type: "image/png" },
    ],
    apple: "/pwa-icon/180",
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="app-shell">
          <header className="sticky top-0 z-30 border-b border-white/10 bg-black/40 px-4 py-4 backdrop-blur-md sm:px-6">
            <h1 className="text-center">
              <Link
                href="/"
                className="inline-block rounded-lg bg-linear-to-r from-[#1db954] via-accent to-[#ef4444] bg-clip-text px-2 py-0.5 text-xl font-semibold uppercase tracking-widest text-transparent transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-3xl"
              >
                Ethiopia Radios
              </Link>
            </h1>
          </header>

          <main className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-4 py-6 sm:gap-10 sm:px-6 sm:py-10">
            {children}
            <RadioGrid radios={radioSrcs} />
          </main>
        </div>
        <Analytics />
      </body>
    </html>
  );
}
