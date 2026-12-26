"use client";

import React from "react";
import { Check, Lock, ShieldCheck, Sparkles, UserCheck, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";

const MATRIX_ROWS = [
  { capability: "View dashboard KPIs, reports & fine schedule", publicDemo: true, resident: true, inspector: true, admin: true, reviewer: true },
  { capability: "Create violation & trigger auto-fine / cure calc", publicDemo: false, resident: false, inspector: true, admin: true, reviewer: false },
  { capability: "Advance enforcement pipeline & dismiss with reason", publicDemo: false, resident: false, inspector: true, admin: true, reviewer: false },
  { capability: "Generate & print formal Bangla-English notices", publicDemo: true, resident: true, inspector: true, admin: true, reviewer: true },
  { capability: "Submit appeal on fined violations (pauses escalation)", publicDemo: false, resident: true, inspector: false, admin: false, reviewer: false },
  { capability: "Approve (waive/reduce) or reject resident appeals", publicDemo: false, resident: false, inspector: false, admin: true, reviewer: false },
  { capability: "Delete records (with confirmation + audit log)", publicDemo: false, resident: false, inspector: false, admin: true, reviewer: false },
  { capability: "Read immutable Audit Trail & export CSV/JSON", publicDemo: true, resident: false, inspector: true, admin: true, reviewer: true },
];

export default function SecurityPage() {
  const renderCell = (val: boolean) =>
    val ? (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
        <Check className="h-3.5 w-3.5" />
      </span>
    ) : (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-stone-100 text-stone-400">
        <X className="h-3.5 w-3.5" />
      </span>
    );

  return (
    <AppShell
      title="Security, Access Control & Responsible AI"
      subtitle="Transparent governance guarantees engineered into every CivicNest HOA workflow."
    >
      {/* Role Access Control Matrix */}
      <section className="civic-card overflow-hidden">
        <div className="border-b border-[#0B3D2E]/10 px-6 py-4">
          <h2 className="text-base font-bold text-[#0B3D2E]">
            Role-Based Access Control Matrix (Live in Top-Bar Role Switcher)
          </h2>
          <p className="text-xs text-[#4B6159]">
            Public demo enables instant role switching with zero passwords so evaluators can verify
            permissions across every persona.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="bg-[#FAF6EE] text-xs font-bold text-[#4B6159] uppercase">
              <tr>
                <th className="px-6 py-3.5">Capability</th>
                <th className="px-3 py-3.5 text-center">Public Demo</th>
                <th className="px-3 py-3.5 text-center">Resident</th>
                <th className="px-3 py-3.5 text-center">Inspector</th>
                <th className="px-3 py-3.5 text-center">HOA Admin</th>
                <th className="px-3 py-3.5 text-center">Reviewer (RO)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B3D2E]/8">
              {MATRIX_ROWS.map((row) => (
                <tr key={row.capability} className="hover:bg-[#FAF6EE]/50">
                  <td className="px-6 py-3.5 font-medium text-[#11241E]">{row.capability}</td>
                  <td className="px-3 py-3.5 text-center">{renderCell(row.publicDemo)}</td>
                  <td className="px-3 py-3.5 text-center">{renderCell(row.resident)}</td>
                  <td className="px-3 py-3.5 text-center">{renderCell(row.inspector)}</td>
                  <td className="px-3 py-3.5 text-center">{renderCell(row.admin)}</td>
                  <td className="px-3 py-3.5 text-center">{renderCell(row.reviewer)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Core Governance Pillars */}
      <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="civic-card p-6">
          <div className="flex items-center gap-2 text-[#0B3D2E]">
            <Lock className="h-5 w-5" />
            <h3 className="text-base font-bold">Synthetic-Data-Only Statement</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#4B6159]">
            Every resident name, plot address, email (<code>@example-hoa.bd</code>), phone number
            (<code>+880 1700-0001xx</code>), and violation history in this public build is 100%
            synthetic. Zero real personal data, zero passwords, and zero secret API keys exist in
            source code, client bundles, seed files, or documentation.
          </p>
        </div>

        <div className="civic-card p-6">
          <div className="flex items-center gap-2 text-[#0B3D2E]">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="text-base font-bold">Input Validation &amp; Guardrails</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#4B6159]">
            All violation categories, severity levels, and pipeline state transitions are enforced
            through strict TypeScript domain rules. Dismissal requires a written reason; fine
            issuance is programmatically blocked during an active Low/Medium cure window; appeal
            submission pauses fine escalation atomically.
          </p>
        </div>

        <div className="civic-card p-6">
          <div className="flex items-center gap-2 text-[#0B3D2E]">
            <UserCheck className="h-5 w-5" />
            <h3 className="text-base font-bold">Audit-Everything &amp; Human-Approves-Every-Fine</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#4B6159]">
            No silent edits exist in CivicNest HOA. Creating a case, sending a notice, issuing or
            collecting a fine, filing an appeal, waiving/rejecting an appeal, or deleting a record
            writes an append-only audit entry capturing actor, role, ISO timestamp, and state diff.
          </p>
        </div>

        <div className="civic-card border-[#E8A33D] bg-[#FDF3E1]/50 p-6">
          <div className="flex items-center gap-2 text-[#0B3D2E]">
            <Sparkles className="h-5 w-5 text-[#8A5600]" />
            <h3 className="text-base font-bold">Responsible AI Charter</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#11241E]">
            <strong>AI assists; humans decide.</strong> CivicNest&apos;s AI engine suggests
            severity (inspectors can always override), drafts polite Bangla-English notices, ranks
            high-risk blocks, and answers resident questions strictly from their own records.{" "}
            <strong>Zero automated fines or automated appeal rejections</strong> are ever permitted.
          </p>
        </div>
      </section>
    </AppShell>
  );
}
