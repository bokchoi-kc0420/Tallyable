import type { Metadata } from "next";
import "./globals.css";

const TITLE = "Tallyable: club receipts, straight to your Sheet";
const DESCRIPTION =
  "Tallyable reads your club's receipts, checks the math, flags duplicates, and shows who is owed. Send the result to Google Sheets or Excel.";

export const metadata: Metadata = {
  metadataBase: new URL("https://tallyable.app"),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "Tallyable", title: TITLE, description: DESCRIPTION, images: ["/img/og.png"] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/img/og.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Self-hosted Figtree. Absolute paths so they also load on the 404 page. */}
        <style>{[400, 500, 600, 700]
          .map((w) => `@font-face{font-family:Figtree;src:url(/fonts/figtree-latin-${w}-normal.woff2) format("woff2");font-weight:${w};font-display:swap}`)
          .join("")}</style>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body>{children}</body>
    </html>
  );
}
