"use client";

import Link from "next/link";
import { useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://209.50.241.46:8089";

export default function TntDeleteAccountPage() {
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    message: string;
    id?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setResult({
        ok: false,
        message: "Please enter a valid account email address.",
      });
      return;
    }

    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/account-deletion-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          user_id: userId.trim(),
          reason: reason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({
          ok: false,
          message: data.error || "Failed to submit deletion request.",
        });
      } else {
        setResult({
          ok: true,
          id: data.id,
          message:
            data.message ||
            "Your account deletion request has been submitted and will be processed within 7 business days.",
        });
        setEmail("");
        setUserId("");
        setReason("");
      }
    } catch {
      setResult({
        ok: false,
        message:
          "Could not reach the TnT server right now. You can also delete your account instantly inside TnT APP (Profile → Delete Account) or email mrpr0c0dss@gmail.com.",
      });
    } finally {
      setSubmitting(false);
    }
  }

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
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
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
                com.tnt.gaming · Account &amp; Data Deletion
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 14, fontSize: 13, fontWeight: 600 }}>
            <Link href="/tnt/privacy-policy" style={{ color: "#CBD5E1" }}>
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

        <h1 style={{ fontSize: 30, fontWeight: 800, color: "#FFFFFF", marginBottom: 8 }}>
          Delete Your TnT APP Account
        </h1>
        <p style={{ color: "#94A3B8", fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
          This public page allows any <strong>TnT APP</strong> (<code>com.tnt.gaming</code>)
          user to request permanent deletion of their account and personal data without
          needing to sign in.
        </p>

        <section
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 14,
            padding: "20px 22px",
            marginBottom: 20,
            lineHeight: 1.65,
            fontSize: 14,
          }}
        >
          <h2 style={{ fontSize: 17, fontWeight: 700, color: "#FFFFFF", marginTop: 0 }}>
            Option 1: Instant In-App Deletion
          </h2>
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            <li>Open <strong>TnT APP</strong> on your device and sign in.</li>
            <li>Go to the <strong>Profile</strong> tab.</li>
            <li>
              Tap <strong>Delete Account</strong> and confirm{" "}
              <em>Delete Account Permanently</em>.
            </li>
            <li>
              Your Firebase authentication credentials, engagement/VIP data, and support
              chat threads are removed immediately.
            </li>
          </ol>
        </section>

        <section
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 14,
            padding: "22px",
            marginBottom: 20,
          }}
        >
          <h2 style={{ fontSize: 17, fontWeight: 700, color: "#FFFFFF", marginTop: 0 }}>
            Option 2: Submit a Web Deletion Request
          </h2>
          <p style={{ fontSize: 14, color: "#94A3B8", marginBottom: 16 }}>
            If you no longer have the app installed, submit your registered email below
            to request full account deletion.
          </p>

          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
            <div>
              <label
                htmlFor="email"
                style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}
              >
                Registered Email / Gmail Address *
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.14)",
                  background: "#13192B",
                  color: "#FFFFFF",
                  fontSize: 14,
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="userId"
                style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}
              >
                Player / Account ID (Optional)
              </label>
              <input
                id="userId"
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="e.g. usr_12345"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.14)",
                  background: "#13192B",
                  color: "#FFFFFF",
                  fontSize: 14,
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="reason"
                style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}
              >
                Reason (Optional)
              </label>
              <textarea
                id="reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional note..."
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.14)",
                  background: "#13192B",
                  color: "#FFFFFF",
                  fontSize: 14,
                  boxSizing: "border-box",
                  resize: "vertical",
                }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: "12px 18px",
                borderRadius: 10,
                border: "none",
                background: submitting ? "#64748B" : "#E11D48",
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: 14,
                cursor: submitting ? "not-allowed" : "pointer",
              }}
            >
              {submitting ? "Submitting Request..." : "Request Account Deletion"}
            </button>
          </form>

          {result && (
            <div
              style={{
                marginTop: 16,
                padding: "12px 14px",
                borderRadius: 10,
                background: result.ok
                  ? "rgba(16,185,129,0.12)"
                  : "rgba(244,63,94,0.12)",
                border: result.ok
                  ? "1px solid rgba(16,185,129,0.35)"
                  : "1px solid rgba(244,63,94,0.35)",
                color: result.ok ? "#6EE7B7" : "#FDA4AF",
                fontSize: 13,
              }}
            >
              {result.message}
              {result.id ? ` (Reference ID: ${result.id})` : ""}
            </div>
          )}
        </section>

        <section
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 14,
            padding: "18px 22px",
            fontSize: 13,
            color: "#94A3B8",
            lineHeight: 1.6,
          }}
        >
          <strong style={{ color: "#FFFFFF" }}>What happens after deletion:</strong>{" "}
          Your login credentials, display name, FCM notification tokens, VIP/check-in
          points, and support chat threads are permanently deleted. Transaction audit
          records required for anti-fraud and financial compliance may be retained in
          anonymized form for up to 180 days.
        </section>
      </div>
    </main>
  );
}
