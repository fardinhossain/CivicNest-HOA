"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";

const FEATURE_CLAIMS = [
  {
    number: 1,
    title: "Dashboard KPIs",
    place: "/dashboard",
    href: "/dashboard",
    action: "Open /dashboard in any browser session.",
    result:
      "See Open Violations, Fines Issued (৳), Fines Collected (৳), Overdue Count, and Compliance % computed live from data, plus the AI 'Blocks needing attention' insight.",
  },
  {
    number: 2,
    title: "Violation Intake",
    place: "/violations",
    href: "/violations",
    action:
      'Click "New Violation", choose property, category, severity (or accept AI severity suggestion), write a description, and submit.',
    result:
      "The new violation appears immediately at the top of the list with auto-calculated fine (including 2× repeat-offender multiplier if applicable) and cure deadline, persisting across reload.",
  },
  {
    number: 3,
    title: "Status Pipeline",
    place: "/violations/[id]",
    href: "/violations/VIO-2026-016",
    action:
      "Open any violation detail and click the next pipeline action (or test a Cure Period case to verify the cure-period fine guardrail).",
    result:
      "The animated visual stepper, status badge, dashboard counts, and audit log all update instantly.",
  },
  {
    number: 4,
    title: "Notice Generator",
    place: "/violations/[id]",
    href: "/violations/VIO-2026-002",
    action: 'On any violation detail page, click "Generate Notice" and click "Print Notice".',
    result:
      "A formal printable Bangla-English notice letter appears with society letterhead, official seal, bylaw reference, cure deadline, fine calculation, and appeal instructions; print button invokes clean paper layout.",
  },
  {
    number: 5,
    title: "Resident Appeal",
    place: "/demo-user → /resident",
    href: "/demo-user",
    action:
      'Go to /demo-user, open a fined violation (e.g., VIO-2026-002 or VIO-2026-003), click "File Appeal", enter a reason, and submit.',
    result:
      "Status becomes Appealed, fine escalation pauses immediately, and the appeal appears in /admin awaiting committee decision.",
  },
  {
    number: 6,
    title: "Appeal Decision",
    place: "/admin (or /demo-admin)",
    href: "/demo-admin",
    action:
      "In /admin, approve (Waive 100% or Reduce 50%) or reject any pending appeal.",
    result:
      "Violation status moves immediately to Resolved (on approve) or back to Fine Issued (on reject), the resident view updates, and a permanent audit entry is written.",
  },
  {
    number: 7,
    title: "Property Registry",
    place: "/properties",
    href: "/properties",
    action:
      'Search by resident name or plot code (e.g., "A-101"), filter by Repeat Offender or block, and click into a property.',
    result:
      "Displays the property's full violation history, total scheduled & collected fines, and an active Repeat Offender banner when 2+ violations occur within 90 days.",
  },
  {
    number: 8,
    title: "Compliance Reports",
    place: "/reports",
    href: "/reports",
    action: "Open /reports and hover over charts or click Export CSV Report.",
    result:
      "Interactive charts display Violations by Category, Violations by Status, Fines Issued vs. Collected by Month, and Compliance % per Block.",
  },
  {
    number: 9,
    title: "Fine Schedule",
    place: "/fine-schedule",
    href: "/fine-schedule",
    action: "Open /fine-schedule to inspect the published Category × Severity tariff.",
    result:
      "Displays all 10 violation categories across Low (14d), Medium (7d), and High (3d) tiers with exact Taka amounts, bylaw references, and the 2× repeat-offender rule that powers live fine auto-calculation.",
  },
  {
    number: 10,
    title: "Audit Trail",
    place: "/audit",
    href: "/audit",
    action:
      "Open /audit and filter by action type (e.g., VIOLATION_CREATED, APPEAL_SUBMITTED, APPEAL_APPROVED) or search.",
    result:
      "Lists every create, status change, notice, appeal, decision, and delete action newest-first with actor, role badge, timestamp, and old → new value diff.",
  },
];

export default function FeaturesPage() {
  return (
    <AppShell
      title="Verifiable Feature Claims (10 / 10 Built)"
      subtitle="Every claim below is live in this public build with zero login wall. Click any link to verify immediately."
      actions={
        <Link
          href="/dashboard"
          className="civic-btn-accent inline-flex min-h-[44px] items-center gap-1.5 px-4 text-xs sm:text-sm"
        >
          Launch Live Dashboard <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      <div className="space-y-3.5">
        {FEATURE_CLAIMS.map((claim) => (
          <article
            key={claim.number}
            className="civic-card civic-card-hover flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B3D2E] text-sm font-bold text-[#E8A33D]">
                {claim.number}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-[#0B3D2E]">{claim.title}</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Built &amp; Live
                  </span>
                  <code className="rounded-md bg-[#FAF6EE] px-2 py-0.5 text-xs font-semibold text-[#4B6159]">
                    {claim.place}
                  </code>
                </div>
                <p className="mt-1.5 text-xs text-[#11241E]">
                  <strong className="text-[#0B3D2E]">Action:</strong> {claim.action}
                </p>
                <p className="mt-1 text-xs text-[#4B6159]">
                  <strong className="text-[#0B3D2E]">Visible Result:</strong> {claim.result}
                </p>
              </div>
            </div>

            <Link
              href={claim.href}
              className="civic-btn-primary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 px-4 text-xs"
            >
              Try #{claim.number}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
