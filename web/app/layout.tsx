import type { Metadata } from "next";
import { Suspense } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "./globals.css";
import { StateBar } from "@/components/state-bar";

export const metadata: Metadata = { title: "Tallyable", description: "Close out a club event in minutes." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
        <SpeedInsights />
        {process.env.NODE_ENV === "development" && <Suspense><StateBar /></Suspense>}
      </body>
    </html>
  );
}
