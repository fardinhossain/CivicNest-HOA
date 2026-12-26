"use client";

import React from "react";
import { Cpu, Layers, RefreshCw, Server } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export default function ArchitecturePage() {
  return (
    <AppShell
      title="System Architecture & Scaling Blueprint"
      subtitle="How CivicNest HOA delivers instant zero-failure reliability today and scales cleanly to city-wide Postgres & multi-tenant auth tomorrow."
    >
      {/* Clear Text Diagram */}
      <section className="civic-card p-6">
        <div className="flex items-center gap-2 text-[#0B3D2E]">
          <Layers className="h-5 w-5" />
          <h2 className="text-base font-bold">Layered Application Architecture</h2>
        </div>

        <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#072A1F] p-5 font-mono text-xs leading-relaxed text-[#FAF6EE]">
{`┌─────────────────────────────────────────────────────────────────────────────┐
│  PRESENTATION LAYER (Next.js App Router + TypeScript + Tailwind CSS v4)    │
│  • 18+ public routes · Mobile-first bottom nav · Print-ready Notice CSS    │
│  • Live Role Switcher (Admin / Inspector / Resident / Reviewer Read-Only)  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  REACTIVE STATE & PERSISTENCE (CivicStoreContext + localStorage v1)         │
│  • SSR-safe initial render from deterministic seed (zero blank screens)     │
│  • Idempotent auto-seeding (4 blocks, 24 plots, 12 residents, 18 cases)     │
│  • Atomic state mutations + append-only Audit Trail writer + Toast bus      │
└───────────────────┬─────────────────────────────────────┬───────────────────┘
                    │                                     │
                    ▼                                     ▼
┌──────────────────────────────────────┐  ┌───────────────────────────────────┐
│  PURE DOMAIN RULES ENGINE            │  │  DUAL-MODE AI FALLBACK ENGINE     │
│  • 10 × 3 Published Fine Schedule    │  │  • Default: Local Deterministic   │
│  • Cure periods (14 / 7 / 3 days)    │  │    Rule Engine (0 API keys)       │
│  • Cure-expiry fine guardrail        │  │  • Optional: /api/ai checks env   │
│  • 90-day Repeat-Offender 2× engine  │  │    OPENAI_API_KEY / GEMINI_API_KEY│
│  • Appeal pause & decision workflow  │  │  • Silent timeout/error fallback  │
└──────────────────────────────────────┘  └───────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  DEPLOYMENT & EDGE DELIVERY (Vercel Production · Public · No Login Wall)    │
│  • Static pre-rendered assets + Edge/Node API route · Zero external images  │
└─────────────────────────────────────────────────────────────────────────────┘`}
        </pre>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="civic-card p-6">
          <Cpu className="h-5 w-5 text-[#0B3D2E]" />
          <h3 className="mt-3 text-base font-bold text-[#0B3D2E]">
            One-Prompt Build / Test / Deploy Loop
          </h3>
          <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#4B6159]">
            <li>1. Typed domain rules &amp; seed data implemented and unit-tested first.</li>
            <li>2. Reusable UI shell, charts, printable notice, and all 18+ routes built.</li>
            <li>3. TypeScript check, ESLint, and production Next.js build verified clean.</li>
            <li>4. All 10 feature claims verified end-to-end in a live browser session.</li>
            <li>5. Deployed publicly to Vercel production and verified in a fresh session.</li>
          </ol>
        </div>

        <div className="civic-card p-6">
          <RefreshCw className="h-5 w-5 text-[#0B3D2E]" />
          <h3 className="mt-3 text-base font-bold text-[#0B3D2E]">
            Failure Recovery &amp; Never-Blank Design
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#4B6159]">
            <li>
              • <strong>Corrupt Storage Recovery:</strong> If <code>localStorage</code> JSON is
              missing or invalid, store self-heals from the idempotent seed automatically.
            </li>
            <li>
              • <strong>Zero-Key AI Resilience:</strong> If optional LLM env keys are absent or
              upstream APIs time out (4s), local rule-based engines respond instantaneously.
            </li>
            <li>
              • <strong>Offline Continuity:</strong> Inspectors can log cases even without backend
              connectivity; state persists locally.
            </li>
          </ul>
        </div>

        <div className="civic-card p-6">
          <Server className="h-5 w-5 text-[#0B3D2E]" />
          <h3 className="mt-3 text-base font-bold text-[#0B3D2E]">
            Scaling to Production Postgres + Auth
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#4B6159]">
            <li>
              • <strong>Drop-in Persistence Adapter:</strong> Swap <code>CivicStoreContext</code>{" "}
              persistence from <code>localStorage</code> to PostgreSQL (Row-Level Security per HOA
              tenant ID) without rewriting domain rules.
            </li>
            <li>
              • <strong>Auth &amp; Identity:</strong> Phone OTP (Bangladeshi carriers) for residents
              + RBAC SSO for municipal reviewers.
            </li>
            <li>
              • <strong>Notifications &amp; Payments:</strong> Automated SMS/WhatsApp notice links +
              bKash / Nagad / SSLCommerz fine settlement webhooks.
            </li>
          </ul>
        </div>
      </section>
    </AppShell>
  );
}
