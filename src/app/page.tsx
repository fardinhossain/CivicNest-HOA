"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Gavel,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { CivicLogo, RepeatOffenderBadge, SeverityBadge, StatusBadge } from "@/components/Badges";
import { formatBDT, formatDisplayDate } from "@/lib/domain/rules";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export default function LandingPage() {
  const { data, metrics } = useCivicStore();
  const previewViolations = data.violations.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#11241E]">
      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#0B3D2E]/10 bg-[#FAF6EE]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/">
            <CivicLogo size={34} />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-[#0B3D2E] md:flex">
            <Link href="/dashboard" className="hover:text-[#13533F]">
              Dashboard
            </Link>
            <Link href="/features" className="hover:text-[#13533F]">
              10 Features
            </Link>
            <Link href="/fine-schedule" className="hover:text-[#13533F]">
              Fine Schedule
            </Link>
            <Link href="/security" className="hover:text-[#13533F]">
              Governance
            </Link>
            <Link href="/pitchdeck" className="hover:text-[#13533F]">
              Pitch Deck
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/demo-user"
              className="hidden min-h-[42px] items-center rounded-xl border border-[#0B3D2E]/20 bg-white px-3.5 text-xs font-bold text-[#0B3D2E] hover:bg-[#E6F0EC] sm:inline-flex"
            >
              Resident View
            </Link>
            <Link
              href="/dashboard"
              className="civic-btn-primary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs sm:text-sm"
            >
              Open live demo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Width Deep Green Hero */}
      <section className="hero-pattern relative overflow-hidden text-[#FAF6EE]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E8A33D]/40 bg-[#FAF6EE]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FAF6EE]">
                <span className="h-2 w-2 rounded-full bg-[#E8A33D]" />
                Built for Dhaka Housing Societies &amp; City Corporations · Public Live Demo
              </span>

              <h1 className="mt-6 text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-[56px]">
                Every violation noticed.{" "}
                <span className="relative inline-block">
                  Every fine fair.
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-1 left-0 h-2.5 rounded-full bg-[#E8A33D]/85"
                    style={{ zIndex: 0 }}
                  />
                  <span className="relative z-10"></span>
                </span>{" "}
                Every decision on record.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#FAF6EE]/82 sm:text-lg">
                CivicNest HOA replaces notebooks, spreadsheets, and lost WhatsApp threads with one
                audit-grade compliance OS: structured field intake, published Taka fine schedules,
                bilingual Bangla-English notices, cure-period enforcement, and human-reviewed appeals.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard"
                  className="civic-btn-accent inline-flex min-h-[52px] items-center gap-2 px-7 text-base shadow-lg"
                >
                  Open live demo
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/demo-user"
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-semibold text-[#FAF6EE] backdrop-blur-xs hover:bg-white/20"
                >
                  One-Click Resident Demo
                </Link>
                <Link
                  href="/demo-admin"
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-semibold text-[#FAF6EE] backdrop-blur-xs hover:bg-white/20"
                >
                  One-Click Admin Demo
                </Link>
              </div>

              {/* Live KPI Strip from Store */}
              <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Seeded Plots", value: `${data.properties.length} plots` },
                  { label: "Open Violations", value: String(metrics.openViolations) },
                  { label: "Fines Issued", value: formatBDT(metrics.finesIssuedTotal) },
                  { label: "Society Compliance", value: `${metrics.compliancePct}%` },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-white/12 bg-[#072A1F]/70 px-4 py-3 backdrop-blur-xs"
                  >
                    <p className="text-[11px] font-semibold tracking-wide text-[#FAF6EE]/65 uppercase">
                      {kpi.label}
                    </p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-[#E8A33D]">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Product Preview Built From Real Store Data */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white p-5 text-[#11241E] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#0B3D2E]/10 pb-3.5">
                  <div>
                    <p className="text-xs font-bold text-[#4B6159] uppercase">
                      Live Enclave Enforcement Feed
                    </p>
                    <p className="text-sm font-bold text-[#0B3D2E]">
                      Gulshan-Banani Model Society · Blocks A–D
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-900">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    Synced
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {previewViolations.map((v) => {
                    const prop = data.properties.find((p) => p.id === v.propertyId);
                    return (
                      <Link
                        key={v.id}
                        href={`/violations/${v.id}`}
                        className="block rounded-xl border border-[#0B3D2E]/10 bg-[#FAF6EE]/70 p-3 transition-all hover:border-[#0B3D2E]/30 hover:bg-[#FAF6EE]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#0B3D2E]">
                            {prop?.code} · {v.category}
                          </span>
                          <StatusBadge status={v.status} />
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B6159]">
                          <span className="flex items-center gap-1.5">
                            <SeverityBadge severity={v.severity} />
                            {v.isRepeatOffense && <RepeatOffenderBadge compact />}
                          </span>
                          <span className="font-bold tabular-nums text-[#0B3D2E]">
                            {formatBDT(v.fineAmount)} · Cure {formatDisplayDate(v.cureDeadline)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#0B3D2E] px-4 py-3 text-xs text-[#FAF6EE]">
                  <span className="flex items-center gap-2 font-semibold">
                    <Sparkles className="h-4 w-4 text-[#E8A33D]" />
                    Zero login wall — try every workflow live
                  </span>
                  <Link href="/features" className="font-bold text-[#E8A33D] underline">
                    10 claims →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Problem We Solve */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-widest text-[#8A5600] uppercase">
            Why Dhaka Societies &amp; Municipalities Switch
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B3D2E]">
            Stop governing high-value neighborhoods on notebooks and WhatsApp chats.
          </h2>
          <p className="mt-3 text-base text-[#4B6159]">
            Illegal extensions, blocked stormwater drains, construction debris, and generator noise
            turn into neighbor disputes whenever notices go out late, fines feel arbitrary, and
            committees cannot prove who was warned or why an appeal was waived.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: AlertTriangle,
              title: "No More Arbitrary Fines",
              body: "Every fine is calculated automatically from a published Category × Severity schedule with transparent Taka formulas and automatic 2× escalation for 90-day repeat offenders.",
            },
            {
              icon: FileText,
              title: "Bangla-First Formal Notices",
              body: "Generate printable official notices with society letterhead, Bangla greeting line, bylaw citations, cure deadlines, and appeal rights in one click.",
            },
            {
              icon: ClipboardCheck,
              title: "Court- & Municipality-Grade Audit",
              body: "Every creation, notice, status change, appeal, committee decision, and deletion writes an immutable timestamped actor log that read-only municipal reviewers can verify.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="civic-card civic-card-hover p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F0EC] text-[#0B3D2E]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#0B3D2E]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B6159]">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="border-y border-[#0B3D2E]/10 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold tracking-widest text-[#8A5600] uppercase">
              End-to-End Enforcement Pipeline
            </p>
            <h2 className="mt-2 text-3xl font-bold text-[#0B3D2E]">
              How CivicNest HOA Works in 3 Steps
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Field Intake & Auto-Calculation",
                desc: "Inspectors log violations on mobile during block rounds. AI suggests severity from description keywords; CivicNest auto-calculates the fine, cure deadline (14/7/3 days), and 90-day repeat-offender multiplier.",
                cta: "Try Violation Intake",
                href: "/violations",
              },
              {
                step: "02",
                title: "Formal Notice & Cure Guardrail",
                desc: "Generate a formal printable Bangla-English notice with HOA & City Corporation bylaw citations. Fines cannot be issued before cure expiry unless severity is High — enforced automatically.",
                cta: "Inspect Fine Schedule",
                href: "/fine-schedule",
              },
              {
                step: "03",
                title: "Resident Appeal & Human Decision",
                desc: "Residents view fines and ask the AI Resident Assistant in their portal. Submitting an appeal pauses escalation immediately until a human HOA Committee Admin approves or rejects it on the record.",
                cta: "Enter Resident Portal",
                href: "/demo-user",
              },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl border border-[#0B3D2E]/12 bg-[#FAF6EE]/60 p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B3D2E] text-sm font-bold text-[#E8A33D]">
                  {s.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#0B3D2E]">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B6159]">{s.desc}</p>
                <Link
                  href={s.href}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#0B3D2E] hover:underline"
                >
                  {s.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built For All 4 Roles */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#8A5600] uppercase">
              Role-Aware Operations
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#0B3D2E]">
              Four Stakeholders, One Transparent Record
            </h2>
          </div>
          <Link href="/security" className="text-sm font-bold text-[#0B3D2E] hover:underline">
            View full access control matrix →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: ShieldCheck,
              role: "HOA Committee Admin",
              desc: "Oversees society KPIs, approves/rejects appeals with waive/reduce options, exports reports.",
              href: "/demo-admin",
              cta: "Enter Admin Demo",
            },
            {
              icon: Gavel,
              role: "Field Inspector",
              desc: "Mobile-first violation intake during rounds with AI severity assist & one-tap notice dispatch.",
              href: "/violations",
              cta: "Open Inspector Queue",
            },
            {
              icon: Users,
              role: "Resident / Homeowner",
              desc: "Checks own plots, fines, cure deadlines, prints official notices, asks AI assistant, files appeals.",
              href: "/demo-user",
              cta: "Enter Resident Demo",
            },
            {
              icon: Scale,
              role: "Municipality Reviewer",
              desc: "Read-only city corporation auditor verifying compliance rates, block risk, and audit logs.",
              href: "/audit",
              cta: "Inspect Audit Trail",
            },
          ].map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.role} className="civic-card civic-card-hover flex flex-col justify-between p-5">
                <div>
                  <Icon className="h-6 w-6 text-[#0B3D2E]" />
                  <h3 className="mt-3 text-base font-bold text-[#0B3D2E]">{r.role}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4B6159]">{r.desc}</p>
                </div>
                <Link
                  href={r.href}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0B3D2E] hover:underline"
                >
                  {r.cta} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing & Launch Kit Preview */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="civic-card p-7">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#E8A33D] px-3 py-1 text-xs font-bold text-[#0B3D2E]">
                Per-Property SaaS · Projection
              </span>
              <Building2 className="h-5 w-5 text-[#0B3D2E]" />
            </div>
            <h3 className="mt-4 text-2xl font-bold text-[#0B3D2E]">
              Simple Pricing Built for Housing Societies &amp; City Corporations
            </h3>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#0B3D2E]/15 bg-[#FAF6EE] p-4">
                <p className="text-xs font-bold text-[#4B6159] uppercase">HOA Society Plan</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-[#0B3D2E]">
                  ৳220 <span className="text-xs font-normal text-[#4B6159]">/ property / mo</span>
                </p>
                <p className="mt-1 text-xs text-[#4B6159]">
                  Projection (~US$1.80) · Up to 500 plots, Bangla notices, appeals &amp; audit trail.
                </p>
              </div>
              <div className="rounded-xl border border-[#0B3D2E] bg-[#0B3D2E] p-4 text-[#FAF6EE]">
                <p className="text-xs font-bold text-[#E8A33D] uppercase">Municipality Plan</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  US$1.20 <span className="text-xs font-normal text-[#FAF6EE]/70">/ parcel / mo</span>
                </p>
                <p className="mt-1 text-xs text-[#FAF6EE]/75">
                  Projection · Multi-ward DNCC/DSCC dashboards, bylaw libraries &amp; read-only oversight.
                </p>
              </div>
            </div>
            <Link
              href="/presentation"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#0B3D2E] hover:underline"
            >
              Explore full pricing toggle, GTM &amp; US$100M ARR projection →
            </Link>
          </div>

          <div className="civic-card flex flex-col justify-between bg-[#0B3D2E] p-7 text-[#FAF6EE]">
            <div>
              <span className="rounded-full bg-[#E8A33D] px-3 py-1 text-xs font-bold text-[#0B3D2E]">
                Launch Kit &amp; Responsible AI
              </span>
              <h3 className="mt-4 text-2xl font-bold">
                Dhaka First → South Asia → Global Municipal Compliance
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#FAF6EE]/85">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E8A33D]" />
                  <span>
                    <strong>Zero Automated Punishment:</strong> AI drafts notices &amp; suggests
                    severity; a human approves every fine and every appeal decision.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E8A33D]" />
                  <span>
                    <strong>First-100-Customers Playbook:</strong> Gulshan/Banani/Uttara welfare
                    committees, developer handovers, and city ward pilots.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E8A33D]" />
                  <span>
                    <strong>10 Live Verifiable Claims:</strong> Every core workflow works right now
                    with zero passwords.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="civic-btn-accent inline-flex min-h-[46px] items-center gap-2 px-5 text-sm"
              >
                Open live demo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pitchdeck"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-semibold text-[#FAF6EE] hover:bg-white/20"
              >
                View Investor Pitch Deck
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#0B3D2E]/12 bg-white py-8 text-xs text-[#4B6159]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <CivicLogo size={26} />
            <span>· Synthetic demo data · Built for Dhaka HOAs &amp; Municipalities</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-[#0B3D2E]">
            <Link href="/features">Features</Link>
            <Link href="/security">Security</Link>
            <Link href="/data">Data</Link>
            <Link href="/architecture">Architecture</Link>
            <Link href="/audit">Audit</Link>
            <Link href="/admin">Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
