"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, Clock, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  CURE_DAYS_BY_SEVERITY,
  FINE_SCHEDULE,
  formatBDT,
  REPEAT_MULTIPLIER,
  REPEAT_WINDOW_DAYS,
  SEVERITY_MULTIPLIER,
} from "@/lib/domain/rules";

export default function FineSchedulePage() {
  return (
    <AppShell
      title="Published Fine Schedule"
      subtitle="Transparent Category × Severity fine table and statutory cure windows that power CivicNest's live auto-calculation."
      actions={
        <Link
          href="/violations"
          className="civic-btn-primary inline-flex min-h-[44px] items-center px-4 text-xs sm:text-sm"
        >
          Test in New Violation Form →
        </Link>
      }
    >
      {/* Rule Highlights */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="civic-card p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0B3D2E] uppercase">
            <Clock className="h-4 w-4" />
            Statutory Cure Windows
          </div>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li className="flex justify-between">
              <span className="text-[#4B6159]">Low Severity ({SEVERITY_MULTIPLIER.Low}×)</span>
              <strong className="text-[#0B3D2E]">{CURE_DAYS_BY_SEVERITY.Low} days</strong>
            </li>
            <li className="flex justify-between">
              <span className="text-[#4B6159]">Medium Severity ({SEVERITY_MULTIPLIER.Medium}×)</span>
              <strong className="text-[#0B3D2E]">{CURE_DAYS_BY_SEVERITY.Medium} days</strong>
            </li>
            <li className="flex justify-between">
              <span className="text-[#4B6159]">High Severity ({SEVERITY_MULTIPLIER.High}×)</span>
              <strong className="text-rose-800">{CURE_DAYS_BY_SEVERITY.High} days (immediate fine eligible)</strong>
            </li>
          </ul>
        </div>

        <div className="civic-card border-[#E8A33D] bg-[#FDF3E1]/60 p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#8A5600] uppercase">
            <AlertTriangle className="h-4 w-4" />
            Repeat-Offender Multiplier
          </div>
          <p className="mt-2 text-sm font-bold text-[#0B3D2E]">
            {REPEAT_MULTIPLIER}× Automatic Penalty within {REPEAT_WINDOW_DAYS} Days
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#11241E]">
            Any second (or subsequent) non-dismissed violation at the same property within a
            rolling {REPEAT_WINDOW_DAYS}-day window automatically doubles the scheduled fine and
            flags the property as <strong>Repeat offender</strong>.
          </p>
        </div>

        <div className="civic-card bg-[#0B3D2E] p-5 text-[#FAF6EE]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#E8A33D] uppercase">
            <ShieldCheck className="h-4 w-4" />
            Human-Approved Fairness
          </div>
          <p className="mt-2 text-sm font-semibold">
            Formula: Base Fine × Severity Multiplier [× 2 if Repeat]
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#FAF6EE]/80">
            Low and Medium fines cannot be issued before cure expiry. Residents can appeal any fine
            within 7 days to pause escalation for human committee review.
          </p>
        </div>
      </section>

      {/* Complete Category × Severity Matrix */}
      <section className="civic-card mt-6 overflow-hidden">
        <div className="border-b border-[#0B3D2E]/10 px-6 py-4">
          <h2 className="text-base font-bold text-[#0B3D2E]">
            Category × Severity Fine Matrix (All 10 Bylaw Categories · BDT ৳)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#FAF6EE] text-xs font-bold text-[#4B6159] uppercase">
              <tr>
                <th className="px-6 py-3.5">Category &amp; Scope</th>
                <th className="px-4 py-3.5 text-right">Base Fine</th>
                <th className="px-4 py-3.5 text-right">
                  Low (1.0×)
                  <span className="block text-[10px] font-normal">14-day cure</span>
                </th>
                <th className="px-4 py-3.5 text-right">
                  Medium (1.5×)
                  <span className="block text-[10px] font-normal">7-day cure</span>
                </th>
                <th className="px-4 py-3.5 text-right">
                  High (2.5×)
                  <span className="block text-[10px] font-normal">3-day cure</span>
                </th>
                <th className="px-6 py-3.5">Bylaw / Statutory Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B3D2E]/8">
              {FINE_SCHEDULE.map((row) => (
                <tr key={row.category} className="hover:bg-[#FAF6EE]/70">
                  <td className="px-6 py-4">
                    <p className="font-bold text-[#0B3D2E]">{row.category}</p>
                    <p className="mt-0.5 text-xs text-[#4B6159]">{row.description}</p>
                  </td>
                  <td className="px-4 py-4 text-right font-semibold tabular-nums text-[#4B6159]">
                    {formatBDT(row.baseFine)}
                  </td>
                  <td className="px-4 py-4 text-right font-bold tabular-nums text-emerald-900">
                    {formatBDT(row.lowFine)}
                  </td>
                  <td className="px-4 py-4 text-right font-bold tabular-nums text-amber-950">
                    {formatBDT(row.mediumFine)}
                  </td>
                  <td className="px-4 py-4 text-right font-bold tabular-nums text-rose-900">
                    {formatBDT(row.highFine)}
                  </td>
                  <td className="px-6 py-4 text-xs font-medium text-[#11241E]">{row.bylawRef}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
