# CivicNest HOA

> **Every violation noticed. Every fine fair. Every decision on record.**

CivicNest HOA is an AI-assisted HOA & Property Violation Management System built for Dhaka housing societies and Bangladesh city corporations, and architected for South Asian and global municipal markets.

---

## What It Solves

Housing society committees and municipal inspectors currently track property violations (illegal extensions, blocked drains/footpaths, waste dumping, generator noise, unapproved signage, illegal parking, construction debris, encroachment, water wastage) across paper notebooks, spreadsheets, and WhatsApp threads.

CivicNest HOA replaces ad-hoc tracking with one transparent system of record:
- Structured mobile violation intake with AI severity suggestion
- Published Category × Severity Taka (`৳`) fine schedule with automatic 90-day repeat-offender `2×` escalation
- Statutory cure periods (`Low = 14d`, `Medium = 7d`, `High = 3d`) with enforced fine-issuance guardrails
- Formal printable Bangla-English notices with HOA & City Corporation bylaw citations
- Resident self-service portal, grounded AI Resident Assistant, and appeal workflow (pauses escalation until human committee decision)
- Complete append-only Audit Trail across all actions

---

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Validation & Production Build

```bash
npm run test:domain   # Runs domain rules, fine math, guardrail, and AI engine tests
npm run typecheck     # TypeScript strict verification
npm run lint          # ESLint check
npm run build         # Production Next.js build
npm run start         # Run production server locally
```

---

## Environment Variables (Optional — Zero Keys Required)

CivicNest HOA works out of the box with **zero API keys** via its built-in deterministic rule-based AI engine. If you wish to enable optional live LLM severity enhancement in `/api/ai`, you may configure either variable name below in your deployment environment (never commit values):

- `OPENAI_API_KEY` (optional)
- `GEMINI_API_KEY` (optional)

If neither key is set (or if an external provider times out), the application falls back silently to the local rule-based engine with zero disruption.

---

## How Seed Data & Demo Persistence Work

- On first load in any fresh or incognito browser, CivicNest HOA automatically seeds a realistic **100% synthetic** Dhaka housing society dataset:
  - **4 Blocks** (`Block A` – `Block D`)
  - **24 Properties** (`A-101` – `D-406`)
  - **12 Residents** (synthetic Bangladeshi names & placeholder `@example-hoa.bd` contacts)
  - **18 Violations** spanning all 10 categories and all 7 statuses (`Detected`, `Notice Sent`, `Cure Period`, `Fine Issued`, `Appealed`, `Resolved`, `Dismissed`), including overdue cases, active cure periods, 2 pending appeals, 3 resolved cases, and repeat-offender properties
  - **Complete 10 × 3 Fine Schedule** and matching chronological **Audit Trail**
- Seeding is idempotent (reloading never duplicates records).
- All creates, status advances, notices, appeals, admin decisions, and deletes persist in `localStorage` (`civicnest_hoa_store_v1`).
- Use **Reset Demo Data** in `/admin` or `/data` anytime to restore pristine seed state.
- Zero login wall: switch live personas via the top-bar Role Switcher (`Admin`, `Inspector`, `Resident`, `Reviewer`) or one-click routes `/demo-user` and `/demo-admin`.

---

## 10 Verified Features (Published at `/features`)

1. **Dashboard KPIs (`/dashboard`)**: Live open violations, fines issued (`৳`), fines collected (`৳`), overdue count, compliance %, and AI "Blocks needing attention" insights.
2. **Violation Intake (`/violations`)**: New Violation modal with AI severity suggestion, live 90-day repeat-offender warning, and auto-calculated fine & cure deadline.
3. **Status Pipeline (`/violations/[id]`)**: Animated stepper enforcing the cure-period fine guardrail (fines blocked until cure expiry unless High severity) plus Dismiss with reason.
4. **Notice Generator (`/violations/[id]`)**: Printable formal Bangla-English notice paper with letterhead, seal, bylaw citation, cure deadline, fine formula, and appeal instructions.
5. **Resident Appeal (`/demo-user` → `/resident`)**: Submit an appeal on a fined violation; status moves to `Appealed` and routes to `/admin`.
6. **Appeal Decision (`/demo-admin` → `/admin`)**: Approve (Waive 100% or Reduce 50%) or Reject pending appeals with instant resident + audit updates.
7. **Property Registry (`/properties`)**: Search/filter 24 plots and view full violation history, fine totals, and repeat-offender flags.
8. **Compliance Reports (`/reports`)**: 4 interactive charts (by category, by status, monthly fines, block compliance %) + CSV export.
9. **Fine Schedule (`/fine-schedule`)**: Published 10 × 3 Category × Severity matrix with cure windows and bylaw references.
10. **Audit Trail (`/audit`)**: Reverse-chronological immutable log with actor, role, timestamp, state diff, and action-type filtering.

---

## Deployment

Deploy directly to Vercel (Next.js App Router auto-detected):

```bash
npm run build
vercel --prod
```

---

## Known Limitations (Stated Honestly)

- **Client-side demo storage**: This public demo persists mutations in browser `localStorage` so anyone can test without accounts or database setup. Multi-user real-time sync across different devices requires connecting a shared PostgreSQL backend (blueprint documented at `/architecture`).
- **Demo authentication**: Role switching is intentionally open with no password wall for evaluator convenience; production deployments would enforce phone OTP / SSO and server-side RBAC.
- **Projections only**: All financial, pricing, customer-acquisition, and 5-year ARR figures on `/presentation` and `/pitchdeck` are labelled **Projection** and do not represent historical revenue or live customers.
- **No external photo uploads**: Evidence descriptions and location notes are stored as text; production deployments would attach encrypted object storage for field inspection photos.
