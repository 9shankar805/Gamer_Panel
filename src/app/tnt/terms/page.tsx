import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — TnT APP",
  description:
    "Official Terms of Service for TnT APP (com.tnt.gaming).",
};

export default function TntTermsPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#0B0E17",
        color: "#E2E8F0",
        padding: "40px 20px 80px",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <nav
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 20,
            marginBottom: 28,
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img
              src="/icons/admin_icon.png"
              alt="TnT APP"
              width={36}
              height={36}
              style={{ borderRadius: 10 }}
            />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: "#FFFFFF" }}>
                TnT APP
              </div>
              <div style={{ fontSize: 12, color: "#94A3B8" }}>
                com.tnt.gaming · Public Legal Center
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 14, fontSize: 13, fontWeight: 600 }}>
            <Link href="/tnt/privacy-policy" style={{ color: "#CBD5E1" }}>
              Privacy Policy
            </Link>
            <Link href="/tnt/terms" style={{ color: "#34D399" }}>
              Terms of Service
            </Link>
            <Link href="/tnt/delete-account" style={{ color: "#FB7185" }}>
              Delete Account
            </Link>
          </div>
        </nav>

        <h1 style={{ fontSize: 32, fontWeight: 800, color: "#FFFFFF", marginBottom: 8 }}>
          Terms of Service
        </h1>
        <p style={{ color: "#94A3B8", fontSize: 14, marginBottom: 28 }}>
          Effective Date: December 19, 2026 · Application: <strong>TnT APP</strong>{" "}
          (<code>com.tnt.gaming</code>)
        </p>

        <Section title="1. Acceptance of Terms">
          <p>
            By creating an account, browsing, or placing an order in TnT APP, you agree
            to these Terms of Service and our{" "}
            <Link
              href="/tnt/privacy-policy"
              style={{ color: "#34D399", textDecoration: "underline" }}
            >
              Privacy Policy
            </Link>
            . If you do not agree, do not use the application.
          </p>
        </Section>

        <Section title="2. Game Top-Up Orders &amp; Player ID Accuracy">
          <ul>
            <li>
              You are responsible for entering and verifying the correct{" "}
              <strong>Player ID / UID</strong> and <strong>Server / Zone ID</strong>{" "}
              before submitting payment.
            </li>
            <li>
              In manual fulfillment mode, verified paid orders are typically delivered
              within <strong>15 minutes</strong>.
            </li>
            <li>
              Once in-game currency (Diamonds, UC, Coins, etc.) has been delivered to the
              specified Player ID, the transaction is final and non-refundable.
            </li>
          </ul>
        </Section>

        <Section title="3. Payments &amp; Anti-Fraud Policy">
          <ul>
            <li>
              Users must submit genuine payment transaction IDs/references (e.g., eSewa,
              Khalti, IME Pay). Submitting duplicate, forged, or reversed transaction IDs
              results in automatic rejection and may lead to account suspension.
            </li>
            <li>
              Orders marked <strong>REJECTED</strong> due to invalid or unpaid references
              will not be fulfilled.
            </li>
          </ul>
        </Section>

        <Section title="4. Esports Tournaments &amp; Fair Play">
          <ul>
            <li>
              Players participating in tournaments must follow fair-play rules. Cheating,
              hacking, account sharing, or abusive behavior results in disqualification and
              forfeiture of entry/prizes.
            </li>
            <li>
              Room IDs and Passwords are released before match start to registered
              participants only.
            </li>
          </ul>
        </Section>

        <Section title="5. Rewards, TnT Points &amp; VIP Tiers">
          <p>
            Daily Check-In streaks, Lucky Spin rewards, and TnT Points have no cash value
            outside TnT APP and may only be redeemed according to the in-app discount and
            reward rules.
          </p>
        </Section>

        <Section title="6. Account Termination &amp; Deletion">
          <p>
            We reserve the right to suspend accounts involved in fraud or abuse. You may
            delete your account anytime inside TnT APP (<em>Profile → Delete Account</em>)
            or via our{" "}
            <Link
              href="/tnt/delete-account"
              style={{ color: "#34D399", textDecoration: "underline" }}
            >
              Public Account Deletion Page
            </Link>
            .
          </p>
        </Section>

        <Section title="7. Contact">
          <p>
            For support or disputes, use the in-app 24/7 Live Support Chat or email{" "}
            <a href="mailto:mrpr0c0dss@gmail.com" style={{ color: "#34D399" }}>
              mrpr0c0dss@gmail.com
            </a>
            .
          </p>
        </Section>
      </div>
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 14,
        padding: "20px 22px",
        marginBottom: 16,
        lineHeight: 1.7,
        fontSize: 15,
      }}
    >
      <h2
        style={{
          fontSize: 18,
          fontWeight: 700,
          color: "#FFFFFF",
          marginBottom: 10,
          marginTop: 0,
        }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
