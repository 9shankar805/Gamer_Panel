# Callbreak Game - Next.js Admin Panel

A state-of-the-art, real-time gaming administration dashboard built with **Next.js 16 (App Router)**, **TypeScript**, and **Lucide Icons**, featuring a dark-mode glassmorphic aesthetic.

---

## 🌟 Features

1. **Live Payment QR Code & Gateway Manager:**
   - Drag-and-drop or select file to upload any custom payment QR code image (automatically encoded to Base64).
   - Set Payment Method title (e.g. `eSewa`, `Khalti`, `Mobile Banking QR`).
   - Configure Merchant Account Name & Phone/Account Number.
   - Set custom payment instructions for players.
   - Adjust coin exchange rate (e.g. 1 coin = 1 NPR).
   - Changes are reflected immediately in the Flutter game client's deposit dialog.

2. **Top-Up (Deposit) Queue:**
   - Filter by status: `Pending`, `Approved`, `Rejected`, or `All`.
   - Real-time search by Player Name, Player ID, or Transaction Reference.
   - 1-Click **Approve** button to credit coins to the player account.
   - 1-Click **Reject** modal with optional custom rejection remarks.
   - Modal to inspect uploaded payment screenshots/receipts.

3. **Withdrawal Queue:**
   - Filter by status: `Pending`, `Completed`, `Rejected`, or `All`.
   - Displays requested coin amount, 5% processing fee, and net payout in NPR.
   - Displays recipient payment method (eSewa / Khalti / Bank Transfer), Account Name, and Account Number.
   - 1-Click **Copy** button to copy recipient account numbers to clipboard.
   - **Mark Paid** modal to record payment transfer reference ID upon payout.
   - **Reject** modal with optional reason.

4. **Live Game Server Monitoring & Broadcast:**
   - Live health indicator of the Callbreak game backend (`http://localhost:8080`).
   - Live KPI cards: Pending Top-Ups, Pending Withdrawals, Total Approved Volume, Total Payouts.
   - In-game system message broadcaster.
   - Configurable Backend URL with real-time sync and toggleable auto-polling (every 4 seconds).

---

## 🚀 Getting Started

### 1. Ensure Game Server is Running
The Callbreak game backend should be running on port `8080`:
```bash
cd /path/to/callbreak/callbreak_server
dart run bin/server.dart
```

### 2. Launch Next.js Admin Panel
```bash
cd /path/to/callbreak/admin_panel
npm run dev
```

Open your browser at:
- **[http://localhost:3001](http://localhost:3001)** (or `http://localhost:3000` if port 3000 is free)

### 3. Production Build
```bash
npm run build
npm run start
```
