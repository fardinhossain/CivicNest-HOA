"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe2,
  Megaphone,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";

const ARR_PROJECTION_ROWS = [
  {
    year: "Year 1 (Projection)",
    market: "Dhaka Housing Societies (Gulshan, Banani, Uttara, Bashundhara, Dhanmondi)",
    properties: "45,000 properties (~180 societies)",
    pricePerPropYear: "US$18 / property / yr (US$1.50/mo)",
    arr: "US$0.81M",
    arrNum: 0.81,
    notes: "Direct founder sales to welfare committees & developer handovers",
  },
  {
    year: "Year 2 (Projection)",
    market: "Bangladesh City Corporations (DNCC, DSCC, Chattogram, Sylhet wards)",
    properties: "280,000 properties (societies + 22 municipal wards)",
    pricePerPropYear: "US$16 / property / yr",
    arr: "US$4.48M",
    arrNum: 4.48,
    notes: "Municipal pilot conversions + Bangla bylaw packs",
  },
  {
    year: "Year 3 (Projection)",
    market: "South Asia Expansion (India RWAs, Nepal, Sri Lanka housing estates)",
    properties: "1,100,000 properties",
    pricePerPropYear: "US$18 / property / yr",
    arr: "US$19.80M",
    arrNum: 19.8,
    notes: "Regional partner channel + multilingual notice templates (Hindi, Bengali, Sinhala)",
  },
  {
    year: "Year 4 (Projection)",
    market: "South Asia + GCC / SEA Master-Planned Communities",
    properties: "2,250,000 properties",
    pricePerPropYear: "US$24 / property / yr",
    arr: "US$54.00M",
    arrNum: 54.0,
    notes: "Higher ARPU community associations in UAE, Malaysia & tier-1 India metros",
  },
  {
    year: "Year 5 (Projection)",
    market: "Global HOA & Municipal Compliance Market (US, UK, EU, APAC, South Asia)",
    properties: "3,400,000 properties",
    pricePerPropYear: "US$30 / property / yr blended",
    arr: "US$102.00M",
    arrNum: 102.0,
    notes: "Surpasses US$100M ARR milestone via enterprise municipal & HOA management groups",
  },
];

export default function PresentationPage() {
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");

  const hoaPriceBdt = billing === "annual" ? 180 : 220;
  const hoaPriceUsd = billing === "annual" ? "1.50" : "1.85";
  const muniPriceUsd = billing === "annual" ? "1.00" : "1.25";

  return (
    <AppShell
      title="Go-to-Market, Pricing & Scale Plan"
      subtitle="All financial, customer, and revenue numbers on this page are clearly labelled Projections."
      actions={
        <Link
          href="/pitchdeck"
          className="civic-btn-accent inline-flex min-h-[44px] items-center gap-1.5 px-5 text-xs sm:text-sm"
        >
          Open Interactive Pitch Deck <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      {/* Pricing with Monthly / Annual Toggle */}
      <section className="civic-card p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-[#FDF3E1] px-3 py-1 text-xs font-bold text-[#8A5600]">
              Per-Property SaaS Model · Projection
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#0B3D2E]">
              Transparent Pricing for Societies &amp; City Corporations
            </h2>
          </div>

          <div className="inline-flex items-center rounded-xl border border-[#0B3D2E]/15 bg-[#FAF6EE] p-1">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`min-h-[38px] rounded-lg px-4 text-xs font-bold transition-all ${
                billing === "monthly" ? "bg-[#0B3D2E] text-[#FAF6EE]" : "text-[#4B6159]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("annual")}
              className={`min-h-[38px] rounded-lg px-4 text-xs font-bold transition-all ${
                billing === "annual" ? "bg-[#0B3D2E] text-[#FAF6EE]" : "text-[#4B6159]"
              }`}
            >
              Annual (Save ~20%)
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* HOA Plan */}
          <div className="rounded-2xl border border-[#0B3D2E]/15 bg-[#FAF6EE]/70 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0B3D2E]">HOA Society Plan</h3>
              <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#4B6159]">
                Projection
              </span>
            </div>
            <p className="mt-1 text-xs text-[#4B6159]">
              For gated housing societies, residential welfare associations &amp; condominiums (50–1,000 plots).
            </p>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold tabular-nums text-[#0B3D2E]">৳{hoaPriceBdt}</span>
              <span className="text-xs font-semibold text-[#4B6159]">
                / property / month (~US${hoaPriceUsd} · billed {billing})
              </span>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-[#11241E]">
              {[
                "Mobile inspector intake with AI severity suggestion",
                "Published Taka fine schedule + 90-day repeat-offender 2× rule",
                "Printable Bangla-English formal notices with society seal",
                "Resident portal, AI assistant & appeal workflow",
                "Complete append-only Audit Trail & CSV/JSON exports",
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Municipality Plan */}
          <div className="rounded-2xl border-2 border-[#0B3D2E] bg-[#0B3D2E] p-6 text-[#FAF6EE]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Municipality / City Corporation Plan</h3>
              <span className="rounded-md bg-[#E8A33D] px-2 py-0.5 text-[11px] font-bold text-[#0B3D2E]">
                Projection
              </span>
            </div>
            <p className="mt-1 text-xs text-[#FAF6EE]/75">
              For multi-ward municipal corporations (DNCC, DSCC, regional city councils) with 5,000+ parcels.
            </p>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold tabular-nums text-[#E8A33D]">
                US${muniPriceUsd}
              </span>
              <span className="text-xs text-[#FAF6EE]/75">
                / parcel / month (volume tiered · billed {billing})
              </span>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-[#FAF6EE]/90">
              {[
                "Everything in HOA Society Plan across unlimited wards & zones",
                "Read-only Municipal Reviewer & Magistrate audit seats",
                "Pre-loaded City Corporation Act & RAJUK bylaw packs",
                "Bangladesh regional data residency & dedicated SLA",
                "Ward-level compliance heatmaps & payment gateway webhooks",
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E8A33D]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5-Year Path to US$100M ARR (Projection) */}
      <section className="civic-card mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8A33D] px-3 py-1 text-xs font-bold text-[#0B3D2E]">
              <TrendingUp className="h-3.5 w-3.5" /> 5-Year Financial Projection
            </span>
            <h2 className="mt-2 text-xl font-bold text-[#0B3D2E]">
              Projected Path to US$100M Annual Recurring Revenue
            </h2>
            <p className="text-xs text-[#4B6159]">
              Bottom-up math: Properties Under Management × Annual Price per Property (all figures are Projections, not historical revenue).
            </p>
          </div>
        </div>

        {/* Visual Bar Progression */}
        <div className="mt-6 grid grid-cols-5 items-end gap-3 rounded-2xl bg-[#FAF6EE] p-5" style={{ height: 210 }}>
          {ARR_PROJECTION_ROWS.map((row) => {
            const heightPx = Math.max(18, Math.round((row.arrNum / 105) * 135));
            return (
              <div key={row.year} className="flex flex-col items-center text-center">
                <span className="mb-1.5 text-xs font-bold tabular-nums text-[#0B3D2E]">
                  {row.arr}
                </span>
                <div
                  className="w-full max-w-[72px] rounded-t-xl bg-[#0B3D2E] transition-all"
                  style={{ height: heightPx }}
                />
                <span className="mt-2 text-[11px] font-bold text-[#4B6159]">
                  {row.year.replace(" (Projection)", "")}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="bg-[#FAF6EE] font-bold text-[#4B6159] uppercase">
              <tr>
                <th className="px-4 py-3">Horizon</th>
                <th className="px-4 py-3">Geographic &amp; Segment Focus</th>
                <th className="px-4 py-3">Projected Properties</th>
                <th className="px-4 py-3">Price / Property / Yr</th>
                <th className="px-4 py-3 text-right">Projected ARR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B3D2E]/8">
              {ARR_PROJECTION_ROWS.map((row) => (
                <tr key={row.year} className="hover:bg-[#FAF6EE]/60">
                  <td className="px-4 py-3.5 font-bold text-[#0B3D2E]">{row.year}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#11241E]">{row.market}</p>
                    <p className="text-[#4B6159]">{row.notes}</p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold">{row.properties}</td>
                  <td className="px-4 py-3.5 tabular-nums">{row.pricePerPropYear}</td>
                  <td className="px-4 py-3.5 text-right text-sm font-bold tabular-nums text-[#0B3D2E]">
                    {row.arr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Launch Kit + First 100 Customers + Moat */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="civic-card p-6">
          <div className="flex items-center gap-2 text-[#0B3D2E]">
            <Megaphone className="h-5 w-5" />
            <h2 className="text-lg font-bold">Launch Kit &amp; First-100-Customers Plan</h2>
          </div>
          <p className="mt-2 rounded-xl bg-[#FAF6EE] p-3.5 text-xs font-semibold text-[#0B3D2E]">
            Core Positioning: &ldquo;Replace WhatsApp arguments and missing fine books with one fair,
            Bangla-English HOA compliance system — live in 48 hours.&rdquo;
          </p>

          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-xl border border-[#0B3D2E]/10 p-3.5">
              <p className="font-bold text-[#0B3D2E]">Channel 1 · Dhaka HOA Welfare Committees (Target: 40 societies · Projection)</p>
              <p className="mt-1 text-[#4B6159]">
                In-person demos at Gulshan Society, Banani Society, Baridhara, Uttara Sectors 1–14,
                and Bashundhara R/A committee meetings with pre-loaded fine schedules.
              </p>
            </div>
            <div className="rounded-xl border border-[#0B3D2E]/10 p-3.5">
              <p className="font-bold text-[#0B3D2E]">Channel 2 · Real Estate Developer Handovers (Target: 30 estates · Projection)</p>
              <p className="mt-1 text-[#4B6159]">
                Partner with tier-1 Bangladeshi developers so every newly handed-over apartment
                complex starts Day 1 on CivicNest HOA.
              </p>
            </div>
            <div className="rounded-xl border border-[#0B3D2E]/10 p-3.5">
              <p className="font-bold text-[#0B3D2E]">Channel 3 · Municipality Ward Pilots (Target: 5 wards · Projection)</p>
              <p className="mt-1 text-[#4B6159]">
                90-day zero-risk pilot with DNCC/DSCC ward councillors focused on blocked drains,
                footpath encroachment, and construction debris.
              </p>
            </div>
            <div className="rounded-xl border border-[#0B3D2E]/10 p-3.5">
              <p className="font-bold text-[#0B3D2E]">Channel 4 · Dhaka Residential Facebook &amp; WhatsApp Groups (Target: 25 societies · Projection)</p>
              <p className="mt-1 text-[#4B6159]">
                Share free printable Bangla-English HOA Notice Templates &amp; Fine Schedule PDFs
                leading straight to the zero-login live demo.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="civic-card p-6">
            <div className="flex items-center gap-2 text-[#0B3D2E]">
              <Globe2 className="h-5 w-5" />
              <h2 className="text-lg font-bold">Defensible Product Moat</h2>
            </div>
            <ul className="mt-3 space-y-3 text-xs leading-relaxed text-[#4B6159]">
              <li>
                <strong className="text-[#0B3D2E]">1. Localized Bylaw &amp; Fine-Schedule Library:</strong>{" "}
                Mapped directly to Dhaka City Corporation Act sections, RAJUK setback rules, and
                society covenants — expandable to Indian RWA &amp; global municipal codes.
              </li>
              <li>
                <strong className="text-[#0B3D2E]">2. Bangla-First Respectful Legal Notices:</strong>{" "}
                Culturally grounded greetings paired with unambiguous English legal wording increase
                voluntary cure rates and reduce neighbor hostility.
              </li>
              <li>
                <strong className="text-[#0B3D2E]">3. Municipal-Grade Immutable Audit Trail:</strong>{" "}
                Once a committee and city ward rely on CivicNest as their legal system of record,
                switching costs are naturally high.
              </li>
            </ul>
          </div>

          <div className="civic-card bg-[#0B3D2E] p-6 text-[#FAF6EE]">
            <div className="flex items-center gap-2 text-[#E8A33D]">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="text-lg font-bold">Responsible AI Commitment</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#FAF6EE]/85">
              CivicNest HOA uses AI exclusively to reduce paperwork friction and bias: suggesting
              severity from field notes, drafting polite bilingual notices, flagging 90-day repeat
              offenders, and answering resident questions from their own data.{" "}
              <strong className="text-[#E8A33D]">
                A human approves every fine and every appeal decision. No automated punishment.
              </strong>
            </p>
            <div className="mt-4 flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-[#E8A33D]" /> Zero-Key Local Fallback
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 font-semibold">
                <Building2 className="h-3.5 w-3.5 text-[#E8A33D]" /> Bangladesh Data Sovereignty
              </span>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
