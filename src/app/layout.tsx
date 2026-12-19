import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tri-Game Arena — Operations & Platform Monitoring Hub",
  description:
    "Unified real-time monitoring, live table inspection, treasury queues, payment gateway configuration, and server telemetry for Callbreak, 29 Cards, and Ludo.",
  icons: {
    icon: [
      { url: "/icons/admin_icon.png?v=2", type: "image/png" },
      { url: "/favicon.ico?v=2", type: "image/x-icon" },
    ],
    shortcut: "/icons/admin_icon.png?v=2",
    apple: "/icons/admin_icon.png?v=2",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/icons/admin_icon.png?v=2" type="image/png" />
        <link rel="shortcut icon" href="/favicon.ico?v=2" type="image/x-icon" />
      </head>
      <body>{children}</body>
    </html>
  );
}
