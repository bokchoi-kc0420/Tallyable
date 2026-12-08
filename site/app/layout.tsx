import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tallyable: club receipts, straight to your Sheet",
  description: "Checks every receipt and shows who is owed.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Self-hosted Figtree. Relative paths so the files load under the /Tallyable/ sub-path. */}
        <style>{[400, 500, 600, 700]
          .map((w) => `@font-face{font-family:Figtree;src:url(fonts/figtree-latin-${w}-normal.woff2) format("woff2");font-weight:${w};font-display:swap}`)
          .join("")}</style>
        <link rel="icon" href="icon.svg" type="image/svg+xml" />
      </head>
      <body>{children}</body>
    </html>
  );
}
