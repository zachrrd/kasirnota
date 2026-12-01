# KasirNota

**AI-powered daily bookkeeping & receipt vault for Indonesian MSMEs (UMKM) and online shops.**  
Snap a photo of a paper receipt, wholesale invoice, or shipping label — KasirNota extracts line items, categorizes expenses or sales, lets you verify the details, and tracks your daily gross profit in real time.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-kasirnota.vercel.app-1E6B52?style=for-the-badge&logo=vercel&logoColor=white)](https://kasirnota.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js%2016-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS%20v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Neon%20PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle%20ORM-C5F74F?style=flat-square&logo=drizzle&logoColor=black)
![Better Auth](https://img.shields.io/badge/Better%20Auth-111827?style=flat-square)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-4285F4?style=flat-square&logo=googlegemini&logoColor=white)
![ImageKit](https://img.shields.io/badge/ImageKit-0052CC?style=flat-square)

---

## Overview: Problem & Solution

### The Problem
Small business owners and online sellers in Indonesia often rely on paper receipts, handwritten invoices, and courier shipping labels. Paper receipts fade or get lost, and manually transcribing every item into spreadsheets at the end of the day is time-consuming and error-prone — making it hard to know actual daily profit.

### The Solution
KasirNota streamlines daily bookkeeping into a fast, mobile-first workflow:
1. **Capture Receipt:** Take a photo of a purchase receipt, shipping label, or sales note.
2. **AI Extraction:** Multimodal Gemini AI parses the merchant, date, category, total, and individual line items into structured JSON.
3. **Human-in-the-Loop Verification:** Review and adjust any extracted field or add manual income entries before saving.
4. **Real-Time Daily Profit:** Instantly see today's gross profit, comparison against yesterday, and progress toward your daily profit target.

---

## Key Features

- **AI Receipt & Shipping Label Scanner:** Automatically extracts merchant names, dates, totals, categories (`PENJUALAN`, `BAHAN_BAKU`, `ONGKIR`, `KEMASAN`, `OPERASIONAL`, `LAINNYA`), and itemized rows from receipt photos.
- **Human-in-the-Loop Verification:** Interactive review modal allows editing extracted items, quantities, unit prices, dates, and notes before persisting to the database.
- **Real-Time Daily Gross Profit Dashboard (WIB / `Asia/Jakarta`):** Calculates daily income, expenses, gross profit, day-over-day delta, and daily target progress bar anchored to `Asia/Jakarta` time.
- **Item-Level Search & Category Filtering:** Search across merchant names, notes, and individual line-item names (`EXISTS` subquery), paired with category filter pills.
- **CSV Export:** Export filtered transaction history directly from the Riwayat toolbar for external accounting or tax reporting.
- **Multi-User Shop Isolation:** Each business owner has an isolated account, custom shop name, configurable daily profit target, and private receipt vault.

---

## Technical Highlights & Architecture Decisions

- **Multimodal AI Pipeline:** Powered by the Vercel AI SDK (`ai` + `@ai-sdk/google`) using `gemini-3.8-flash` with **Zod Structured Outputs** (`Output.object`) and automatic fallback to `gemini-3.5-flash-lite` if the primary model fails or is throttled.
- **Client-Side Image Compression:** Receipts are resized (`max-width: 1024px`) and compressed to JPEG (`0.8` quality) in the browser using HTML Canvas before upload, reducing payload size and AI/upload latency on mobile connections.
- **Security & Data Integrity:**
  - Session-based authentication via **Better Auth** with the Drizzle PostgreSQL adapter (`user`, `session`, `account`, `verification`), supporting Email & Password and optional Google OAuth.
  - Centralized `requireCurrentUser()` guard across all protected pages, queries, and Server Actions (including `analyzeReceiptAction`).
  - **IDOR Prevention:** All transaction reads and mutations (`getTransactionDetail`, `deleteTransactionAction`) enforce ownership checks (`and(eq(transactions.id, id), eq(transactions.userId, user.id))`).
  - Monetary values and item quantities use PostgreSQL `numeric(12, 2)` and `numeric(10, 2)` to avoid floating-point rounding errors.
- **Storage Lifecycle Management:** Receipt photos are uploaded to **ImageKit** in parallel with AI extraction (`Promise.all`), and deleted from ImageKit automatically when a transaction is removed.
- **End-to-End QA:** Verified with automated **Playwright** browser tests covering unauthenticated redirects, registration, transaction tracking, shop settings updates, `Asia/Jakarta` date handling, and cross-user IDOR isolation.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions, Turbopack) |
| Language | TypeScript, React 19 |
| Styling | Tailwind CSS v4 |
| Database | Neon Serverless PostgreSQL + Drizzle ORM |
| Authentication | Better Auth (Drizzle Adapter, Email/Password + optional Google OAuth) |
| AI / OCR | Vercel AI SDK (`@ai-sdk/google`) — Gemini 3.8 Flash / 3.5 Flash Lite + Zod |
| Media Storage | ImageKit |
| Testing | Playwright |

---

## Local Setup

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/zachrrd/kasirnota.git
cd kasirnota
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root with the following variables:

```env
# Neon PostgreSQL
DATABASE_URL="postgresql://..."

# Better Auth
BETTER_AUTH_SECRET="your-32-char-random-secret"
BETTER_AUTH_URL="http://localhost:3000"

# Google Gemini (Vercel AI SDK)
GOOGLE_GENERATIVE_AI_API_KEY="your-gemini-api-key"

# ImageKit
NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY="your-imagekit-public-key"
IMAGEKIT_PRIVATE_KEY="your-imagekit-private-key"
NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT="https://ik.imagekit.io/your-id"

# Optional: Google OAuth
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

### 3. Push Database Schema & Start Dev Server
```bash
npx drizzle-kit push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
