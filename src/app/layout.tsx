import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Callbreak Operations Hub — Game & Finance Admin",
  description: "Real-time game monitoring, QR payment configuration, and financial management for Callbreak Multiplayer.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body>{children}</body>
    </html>
  );
}
