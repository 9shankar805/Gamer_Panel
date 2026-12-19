import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — TnT APP",
  description:
    "Official Privacy Policy for TnT APP (com.tnt.gaming) for Google Play Console compliance.",
};

export default function TntPrivacyPolicyPage() {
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
            <Link href="/tnt/privacy-policy" style={{ color: "#34D399" }}>
              Privacy Policy
            </Link>
            <Link href="/tnt/terms" style={{ color: "#CBD5E1" }}>
              Terms of Service
            </Link>
            <Link href="/tnt/delete-account" style={{ color: "#FB7185" }}>
              Delete Account
            </Link>
          </div>
        </nav>

        <h1 style={{ fontSize: 32, fontWeight: 800, color: "#FFFFFF", marginBottom: 8 }}>
          Privacy Policy
        </h1>
        <p style={{ color: "#94A3B8", fontSize: 14, marginBottom: 28 }}>
          Effective Date: December 19, 2026 · Application: <strong>TnT APP</strong>{" "}
          (Package ID: <code>com.tnt.gaming</code>)
        </p>

        <Section title="1. Overview">
          <p>
            TnT APP (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) provides game top-up
            services, esports tournament management, and player rewards. This Privacy Policy
            explains what information we collect, how we use and protect it, and how you
            can access or delete your data.
          </p>
        </Section>

        <Section title="2. Information We Collect">
          <ul>
            <li>
              <strong>Account Information:</strong> Email address, display name, and
              authentication tokens via Firebase Authentication when you register or sign in.
            </li>
            <li>
              <strong>Game Top-Up Details:</strong> In-game Player IDs / UIDs, Zone or
              Server IDs, and verified in-game nicknames strictly required to deliver your
              purchased diamonds, UC, or top-up packages.
            </li>
            <li>
              <strong>Payment &amp; Order References:</strong> Payment method selected
              (e.g., eSewa, Khalti, IME Pay, or wallet balance), transaction reference IDs,
              and order history for fraud prevention and duplicate-transaction protection.
            </li>
            <li>
              <strong>Device &amp; Notification Data:</strong> Firebase Cloud Messaging
              (FCM) device tokens to send order delivery alerts, tournament room updates,
              and support replies.
            </li>
            <li>
              <strong>Diagnostics &amp; Analytics:</strong> Crash logs and anonymized
              usage metrics via Firebase Crashlytics and Firebase Analytics to improve app
              stability and performance.
            </li>
          </ul>
        </Section>

        <Section title="3. How We Use Your Information">
          <ul>
            <li>To create and authenticate your TnT APP account.</li>
            <li>To verify player IDs and fulfill manual or automated game top-up orders.</li>
            <li>To prevent duplicate transaction IDs, fraud, and unauthorized access.</li>
            <li>To send real-time push notifications regarding order status and matches.</li>
            <li>To provide 24/7 customer support via in-app live chat.</li>
          </ul>
        </Section>

        <Section title="4. Data Sharing &amp; Third-Party Services">
          <p>
            We do <strong>not</strong> sell your personal data. We share data only with
            trusted infrastructure providers necessary to operate TnT APP:
          </p>
          <ul>
            <li>
              <strong>Google Firebase</strong> (Authentication, Cloud Messaging, Analytics,
              Crashlytics, App Check).
            </li>
            <li>
              <strong>Authorized Top-Up Fulfillment Systems</strong> strictly for checking
              player nicknames and crediting in-game currency to your specified Player ID.
            </li>
          </ul>
        </Section>

        <Section title="5. Data Security &amp; Retention">
          <p>
            We protect account credentials and order data using encrypted transport and
            server-side validation. Account profile data is retained while your account is
            active. Financial/order audit records may be retained for up to 180 days as
            required for dispute resolution and anti-fraud compliance.
          </p>
        </Section>

        <Section title="6. Account &amp; Data Deletion">
          <p>
            You can permanently delete your account at any time:
          </p>
          <ul>
            <li>
              <strong>Inside TnT APP:</strong> Open <em>Profile → Delete Account</em> and
              confirm permanent deletion.
            </li>
            <li>
              <strong>On the Web (no login required):</strong> Visit our{" "}
              <Link
                href="/tnt/delete-account"
                style={{ color: "#34D399", textDecoration: "underline" }}
              >
                Account Deletion Request Page
              </Link>{" "}
              to submit a deletion request.
            </li>
          </ul>
        </Section>

        <Section title="7. Children's Privacy">
          <p>
            TnT APP is not directed to children under 13 (or the minimum legal age in
            your jurisdiction). We do not knowingly collect personal information from
            children under 13.
          </p>
        </Section>

        <Section title="8. Contact Us">
          <p>
            If you have any questions about this Privacy Policy or your personal data,
            please contact us at{" "}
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
