"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Printer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatBDT } from "@/lib/domain/rules";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

interface Slide {
  tag: string;
  title: string;
  subtitle: string;
  bullets: string[];
  callout: { label: string; value: string; note: string };
}

export default function PitchDeckPage() {
  const { data, metrics } = useCivicStore();
  const [idx, setIdx] = useState(0);

  const slides: Slide[] = [
    {
      tag: "Slide 01 · Cover",
      title: "CivicNest HOA",
      subtitle: "Every violation noticed. Every fine fair. Every decision on record.",
      bullets: [
        "AI-assisted HOA & Property Violation Management System of Record.",
        "Launch market: Dhaka housing societies & Bangladesh city corporations → South Asia → Global.",
        "Live interactive product running today with zero login wall.",
      ],
      callout: {
        label: "Live Demo Telemetry",
        value: `${data.properties.length} Plots · ${metrics.totalViolations} Cases`,
        note: "Synthetic Dhaka model enclave active right now",
      },
    },
    {
      tag: "Slide 02 · The Problem",
      title: "Neighborhood Enforcement Runs on Notebooks & WhatsApp",
      subtitle: "High-trust communities break down when rules feel arbitrary.",
      bullets: [
        "Illegal extensions, blocked stormwater drains, waste dumping, noise, and encroachment are tracked in disconnected chat threads and paper books.",
        "Notices arrive late or never; similar violations receive inconsistent fines.",
        "Residents claim they were never warned; appeals vanish; repeat offenders face zero escalation.",
        "Committees and city wards cannot prove who was warned, when, by whom, and what happened next.",
      ],
      callout: {
        label: "Core Pain Point",
        value: "Zero System of Record",
        note: "Disputes stall HOA collections & municipal accountability",
      },
    },
    {
      tag: "Slide 03 · The Solution",
      title: "One Fair, Audit-Grade Compliance Workflow",
      subtitle: "From field inspection to Bangla-English notice to human-reviewed appeal.",
      bullets: [
        "Structured mobile violation intake with AI severity suggestions (overrideable).",
        "Published Category × Severity fine schedule with automatic 2× repeat-offender rule (90-day window).",
        "Enforced cure-period guardrails (14 / 7 / 3 days) before fines can be issued (except High severity).",
        "Formal printable bilingual notices, resident self-service appeals, and immutable audit trail.",
      ],
      callout: {
        label: "Live Society Compliance",
        value: `${metrics.compliancePct}%`,
        note: `${formatBDT(metrics.finesIssuedTotal)} fines tracked live in demo store`,
      },
    },
    {
      tag: "Slide 04 · Responsible AI",
      title: "AI Assists Paperwork. Humans Approve Every Decision.",
      subtitle: "Designed to earn municipal and resident trust — zero automated punishment.",
      bullets: [
        "Smart Notice Drafting: respectful Bangla greeting + formal English bylaw citations.",
        "Severity Suggestion: flags public safety hazards from field notes with one-line rationale.",
        "Resident Assistant: answers 'What is my fine / deadline / how to appeal?' strictly from personal records.",
        "Dashboard Risk Insights: ranks blocks needing attention by overdue + repeat violations.",
      ],
      callout: {
        label: "Zero-Key Resilience",
        value: "100% Uptime",
        note: "Deterministic local AI engine works offline; optional LLM upgrade via env keys",
      },
    },
    {
      tag: "Slide 05 · Product Traction (Demo Verified)",
      title: "10 / 10 Core Capabilities Live Today",
      subtitle: "No slides-only vaporware — every workflow works end to end.",
      bullets: [
        "Live KPI dashboard, filterable violation registry, and auto-calculated fine formulas.",
        "Interactive status stepper with cure-period fine guardrail tooltips.",
        "One-click Resident Demo (/demo-user) and Admin Demo (/demo-admin) with appeal approve/reject.",
        "Full Compliance Reports (4 interactive charts + CSV export) and immutable Audit Trail.",
      ],
      callout: {
        label: "Verifiable Claims",
        value: "10 / 10 Built",
        note: "Inspect every claim directly at /features",
      },
    },
    {
      tag: "Slide 06 · Market Opportunity (Projection)",
      title: "Wedge in Dhaka, Scale Across South Asia & Global HOAs",
      subtitle: "Dense urban residential societies & municipal wards are underserved worldwide.",
      bullets: [
        "Year 1 Wedge (Projection): Dhaka & major Bangladesh housing societies (Gulshan, Banani, Uttara, Bashundhara, Dhanmondi).",
        "Year 2 (Projection): Bangladesh City Corporations (DNCC, DSCC, Chattogram, Sylhet) multi-ward compliance.",
        "Year 3 (Projection): India RWAs, Nepal & Sri Lanka gated communities — shared dense urban enforcement pain.",
        "Year 5 (Projection): Global HOA management firms & mid-market municipalities.",
      ],
      callout: {
        label: "Year 5 Addressable Target (Projection)",
        value: "3.4M Properties",
        note: "Blended US$30/property/year → US$102M Projected ARR",
      },
    },
    {
      tag: "Slide 07 · Business Model (Projection)",
      title: "Predictable Per-Property SaaS",
      subtitle: "Low friction to adopt per society, natural expansion across municipal wards.",
      bullets: [
        "HOA Society Plan (Projection): ৳180–220 (~US$1.50–$1.85) per property/month with 20% annual discount.",
        "Municipality Plan (Projection): US$1.00–$1.25 per parcel/month for multi-ward city corporations.",
        "High net retention driven by multi-year audit history and seasonal bylaw updates.",
      ],
      callout: {
        label: "Gross Margin Target (Projection)",
        value: "84%+",
        note: "Lightweight cloud footprint with local rule-based AI default",
      },
    },
    {
      tag: "Slide 08 · 5-Year Path to US$100M ARR (Projection)",
      title: "Bottom-Up Revenue Projection Math",
      subtitle: "Every milestone is explicitly labelled Projection.",
      bullets: [
        "Year 1 (Projection): 45,000 Dhaka properties × US$18/yr = US$0.81M ARR.",
        "Year 2 (Projection): 280,000 Bangladesh properties × US$16/yr = US$4.48M ARR.",
        "Year 3 (Projection): 1.10M South Asia properties × US$18/yr = US$19.80M ARR.",
        "Year 4 (Projection): 2.25M South Asia + MENA/SEA properties × US$24/yr = US$54.00M ARR.",
        "Year 5 (Projection): 3.40M Global properties × US$30/yr = US$102.00M ARR.",
      ],
      callout: {
        label: "Year 5 ARR (Projection)",
        value: "US$102M",
        note: "Projection based on property count × blended annual price",
      },
    },
    {
      tag: "Slide 09 · Go-to-Market & Defensible Moat",
      title: "First 100 Customers & Local Governance Moat",
      subtitle: "Distribution via society committees, developers, and ward pilots.",
      bullets: [
        "First-100-Customers Channels (Projection): 40 Dhaka HOA committees, 30 developer handover communities, 5 municipal ward pilots, 25 inbound from Bangla notice template groups.",
        "Moat 1: Pre-encoded local bylaw & fine-schedule library (Dhaka City Corp Act, RAJUK).",
        "Moat 2: Bangla-first notices engineered for high voluntary cure rates.",
        "Moat 3: Audit-grade records that committees and city reviewers trust in disputes.",
      ],
      callout: {
        label: "Onboarding Time Target",
        value: "48 Hours",
        note: "Import plot CSV + publish fine schedule + start rounds",
      },
    },
    {
      tag: "Slide 10 · Governance, Security & Next Steps",
      title: "Built to Launch Today, Ready to Scale Tomorrow",
      subtitle: "Bangladesh data sovereignty + human-in-the-loop accountability.",
      bullets: [
        "Strict 4-role RBAC (Admin, Inspector, Resident, Read-Only Municipal Reviewer).",
        "Bangladesh regional data residency in production; 7-year append-only audit retention.",
        "Drop-in upgrade path from local demo store to regional Postgres + Phone OTP + bKash/SSLCommerz.",
        "Try the live product now — zero passwords required.",
      ],
      callout: {
        label: "Call to Action",
        value: "Test Live Demo",
        note: "Explore /dashboard, /demo-user, /demo-admin, and /audit",
      },
    },
  ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIdx((i) => Math.min(slides.length - 1, i + 1));
      if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slides.length]);

  const current = slides[idx];

  return (
    <AppShell
      title="Investor Pitch Deck"
      subtitle="10-slide interactive deck (use arrow keys or buttons). All business figures are explicitly labelled Projection."
      actions={
        <>
          <Link
            href="/presentation"
            className="inline-flex min-h-[42px] items-center rounded-xl border border-[#0B3D2E]/20 bg-white px-3.5 text-xs font-bold text-[#0B3D2E] hover:bg-[#FAF6EE]"
          >
            Full GTM &amp; Pricing Page
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="civic-btn-primary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs"
          >
            <Printer className="h-4 w-4" />
            Print Deck
          </button>
        </>
      }
    >
      {/* Active Slide Stage */}
      <article className="hero-pattern overflow-hidden rounded-3xl p-7 text-[#FAF6EE] shadow-2xl sm:p-12">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#E8A33D] px-3.5 py-1 text-xs font-extrabold text-[#0B3D2E]">
            {current.tag}
          </span>
          <span className="text-xs font-semibold text-[#FAF6EE]/70 tabular-nums">
            Slide {idx + 1} of {slides.length}
          </span>
        </div>

        <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
              {current.title}
            </h2>
            <p className="mt-2 text-base font-medium text-[#E8A33D] sm:text-lg">
              {current.subtitle}
            </p>
            <ul className="mt-6 space-y-3 text-sm leading-relaxed text-[#FAF6EE]/90 sm:text-base">
              {current.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#E8A33D]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/15 bg-[#072A1F]/85 p-6 backdrop-blur-xs">
              <p className="text-xs font-bold tracking-wider text-[#FAF6EE]/65 uppercase">
                {current.callout.label}
              </p>
              <p className="mt-2 text-3xl font-bold tabular-nums text-[#E8A33D]">
                {current.callout.value}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#FAF6EE]/80">
                {current.callout.note}
              </p>
            </div>
          </div>
        </div>

        {/* Slide Navigation Controls */}
        <div className="no-print mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-[#FAF6EE] hover:bg-white/20 disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {slides.map((s, sIdx) => (
              <button
                key={s.tag}
                type="button"
                aria-label={`Go to slide ${sIdx + 1}`}
                onClick={() => setIdx(sIdx)}
                className={`h-2.5 rounded-full transition-all ${
                  sIdx === idx ? "w-8 bg-[#E8A33D]" : "w-2.5 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={idx === slides.length - 1}
            onClick={() => setIdx((i) => Math.min(slides.length - 1, i + 1))}
            className="civic-btn-accent inline-flex min-h-[44px] items-center gap-1.5 px-5 text-xs disabled:opacity-35"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </article>
    </AppShell>
  );
}
