import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DCTS HLS Dashboard",
  description:
    "Division of Cardiothoracic Sciences — Harm & Learning System Dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
