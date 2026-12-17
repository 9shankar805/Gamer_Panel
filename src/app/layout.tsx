import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tri-Game Arena — Operations & Platform Monitoring Hub",
  description:
    "Unified real-time monitoring, live table inspection, treasury queues, payment gateway configuration, and server telemetry for Callbreak, 29 Cards, and Ludo.",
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
