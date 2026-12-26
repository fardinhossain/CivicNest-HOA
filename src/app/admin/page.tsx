"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  RotateCcw,
  Scale,
  Trash2,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RepeatOffenderBadge, SeverityBadge, StatusBadge } from "@/components/Badges";
import {
  FINE_SCHEDULE,
  formatBDT,
  formatDateTime,
  isPropertyRepeatOffender,
  ROLE_PERMISSIONS,
} from "@/lib/domain/rules";
import type { Violation } from "@/lib/domain/types";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export default function AdminPage() {
  const {
    data,
    role,
    setRole,
    referenceDate,
    decideAppeal,
    deleteViolation,
    resetDemoData,
  } = useCivicStore();

  const [activeTab, setActiveTab] = useState<"appeals" | "violations" | "properties" | "schedule">(
    "appeals"
  );
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState<Violation | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const isAdmin = ROLE_PERMISSIONS[role].canDecideAppeal;

  const propMap = useMemo(() => new Map(data.properties.map((p) => [p.id, p])), [data.properties]);
  const resMap = useMemo(() => new Map(data.residents.map((r) => [r.id, r])), [data.residents]);
  const vioMap = useMemo(() => new Map(data.violations.map((v) => [v.id, v])), [data.violations]);

  const pendingAppeals = data.appeals.filter((a) => a.status === "Pending");
  const decidedAppeals = data.appeals.filter((a) => a.status !== "Pending");

  return (
    <AppShell
      title="HOA Committee Admin Console"
      subtitle="Human decision desk for resident appeals, violation lifecycle oversight, property registry, and fine schedule governance."
      actions={
        <>
          {!isAdmin && (
            <button
              type="button"
              onClick={() => setRole("Admin")}
              className="civic-btn-accent min-h-[42px] px-4 text-xs"
            >
              Switch to Admin Role to Edit
            </button>
          )}
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#0B3D2E]/20 bg-white px-3.5 text-xs font-bold text-[#0B3D2E] hover:bg-[#FAF6EE]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </button>
        </>
      }
    >
      {/* Live Record Counts */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Violations", count: data.violations.length, icon: AlertTriangle },
          { label: "Pending Appeals", count: pendingAppeals.length, icon: Scale },
          { label: "Properties", count: data.properties.length, icon: Building2 },
          { label: "Fine Rules", count: FINE_SCHEDULE.length, icon: FileSpreadsheet },
          { label: "Audit Entries", count: data.auditLog.length, icon: ClipboardCheck },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="civic-card p-4">
              <div className="flex items-center justify-between text-[#4B6159]">
                <span className="text-xs font-bold uppercase">{item.label}</span>
                <Icon className="h-4 w-4 text-[#0B3D2E]" />
              </div>
              <p className="mt-1.5 text-2xl font-bold tabular-nums text-[#0B3D2E]">{item.count}</p>
            </div>
          );
        })}
      </section>

      {/* Admin Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#0B3D2E]/12 pb-3">
        {[
          { id: "appeals", label: `Appeals Queue (${pendingAppeals.length} Pending)` },
          { id: "violations", label: `Violations (${data.violations.length})` },
          { id: "properties", label: `Properties (${data.properties.length})` },
          { id: "schedule", label: "Fine Schedule Summary" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`min-h-[42px] rounded-xl px-4 text-xs font-bold transition-all sm:text-sm ${
              activeTab === tab.id
                ? "bg-[#0B3D2E] text-[#FAF6EE] shadow-xs"
                : "bg-white text-[#0B3D2E] hover:bg-[#E6F0EC]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: APPEALS */}
      {activeTab === "appeals" && (
        <section className="mt-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#0B3D2E]">
              Pending Appeals Requiring Human Decision ({pendingAppeals.length})
            </h2>
            <p className="text-xs text-[#4B6159]">
              Approving waives or reduces the fine and sets status to Resolved. Rejecting returns
              the violation to Fine Issued. Every decision writes an audit entry immediately.
            </p>
          </div>

          {pendingAppeals.length === 0 ? (
            <div className="civic-card p-8 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-700" />
              <p className="mt-2 text-base font-bold text-[#0B3D2E]">
                All resident appeals have been decided
              </p>
              <p className="mt-1 text-xs text-[#4B6159]">
                Want to test another appeal? Go to{" "}
                <Link href="/demo-user" className="font-bold text-[#0B3D2E] underline">
                  /demo-user
                </Link>{" "}
                and submit one from Tariqul Islam&apos;s fined violations.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingAppeals.map((appeal) => {
                const v = vioMap.get(appeal.violationId);
                const prop = propMap.get(appeal.propertyId);
                return (
                  <div key={appeal.id} className="civic-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-950">
                            {appeal.id}
                          </span>
                          <Link
                            href={`/violations/${appeal.violationId}`}
                            className="text-sm font-bold text-[#0B3D2E] hover:underline"
                          >
                            {appeal.violationId} · Plot {prop?.code} ({prop?.block})
                          </Link>
                          {v?.isRepeatOffense && <RepeatOffenderBadge compact />}
                        </div>
                        <p className="mt-1 text-xs text-[#4B6159]">
                          Appellant: <strong className="text-[#11241E]">{appeal.residentName}</strong>{" "}
                          · Submitted {formatDateTime(appeal.submittedAt)}
                        </p>
                      </div>
                      {v && (
                        <div className="text-right">
                          <p className="text-xs font-semibold text-[#4B6159]">{v.category}</p>
                          <p className="text-lg font-bold tabular-nums text-[#0B3D2E]">
                            {formatBDT(v.fineAmount)}
                          </p>
                        </div>
                      )}
                    </div>

                    <blockquote className="mt-3 rounded-xl border-l-4 border-violet-500 bg-[#FAF6EE] p-3.5 text-sm text-[#11241E]">
                      &ldquo;{appeal.reason}&rdquo;
                    </blockquote>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={decisionNotes[appeal.id] ?? ""}
                        onChange={(e) =>
                          setDecisionNotes((prev) => ({ ...prev, [appeal.id]: e.target.value }))
                        }
                        placeholder="Decision note for resident & audit record (optional)..."
                        aria-label={`Decision note for ${appeal.id}`}
                        className="h-11 flex-1 rounded-xl border border-[#0B3D2E]/20 bg-white px-3 text-sm"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={!isAdmin}
                          onClick={() =>
                            decideAppeal(appeal.id, "waive", decisionNotes[appeal.id] ?? "")
                          }
                          className="civic-btn-primary min-h-[44px] px-4 text-xs disabled:opacity-50"
                        >
                          Approve (Waive 100%)
                        </button>
                        <button
                          type="button"
                          disabled={!isAdmin}
                          onClick={() =>
                            decideAppeal(appeal.id, "reduce", decisionNotes[appeal.id] ?? "")
                          }
                          className="civic-btn-accent min-h-[44px] px-4 text-xs disabled:opacity-50"
                        >
                          Approve (Reduce 50%)
                        </button>
                        <button
                          type="button"
                          disabled={!isAdmin}
                          onClick={() =>
                            decideAppeal(appeal.id, "reject", decisionNotes[appeal.id] ?? "")
                          }
                          className="min-h-[44px] rounded-xl bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {decidedAppeals.length > 0 && (
            <div className="civic-card mt-6 overflow-hidden">
              <div className="border-b border-[#0B3D2E]/10 px-5 py-3.5">
                <h3 className="text-sm font-bold text-[#0B3D2E]">
                  Decided Appeals History ({decidedAppeals.length})
                </h3>
              </div>
              <div className="divide-y divide-[#0B3D2E]/8">
                {decidedAppeals.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0B3D2E]">
                        {a.id} · {a.violationId} ({a.residentName})
                      </p>
                      <p className="text-[#4B6159]">{a.decisionNote}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 font-bold ${
                        a.status === "Approved"
                          ? "bg-emerald-50 text-emerald-900"
                          : "bg-rose-50 text-rose-900"
                      }`}
                    >
                      {a.resolutionType ?? a.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: VIOLATIONS WITH WORKING DELETE */}
      {activeTab === "violations" && (
        <section className="civic-card mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#FAF6EE] text-xs font-bold text-[#4B6159] uppercase">
                <tr>
                  <th className="px-5 py-3">Case</th>
                  <th className="px-4 py-3">Plot &amp; Resident</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Fine</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B3D2E]/8">
                {data.violations.map((v) => {
                  const prop = propMap.get(v.propertyId);
                  const res = resMap.get(v.residentId);
                  return (
                    <tr key={v.id} className="hover:bg-[#FAF6EE]/60">
                      <td className="px-5 py-3.5 font-bold text-[#0B3D2E]">
                        <Link href={`/violations/${v.id}`} className="hover:underline">
                          {v.id}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-bold text-[#11241E]">{prop?.code}</p>
                        <p className="text-[#4B6159]">{res?.name}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold">{v.category}</td>
                      <td className="px-4 py-3.5">
                        <SeverityBadge severity={v.severity} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={v.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold tabular-nums text-[#0B3D2E]">
                        {formatBDT(v.fineAmount)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={!isAdmin}
                          onClick={() => setConfirmDelete(v)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: PROPERTIES */}
      {activeTab === "properties" && (
        <section className="civic-card mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-[#FAF6EE] text-xs font-bold text-[#4B6159] uppercase">
                <tr>
                  <th className="px-5 py-3">Plot</th>
                  <th className="px-4 py-3">Block &amp; Type</th>
                  <th className="px-4 py-3">Resident</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Violations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B3D2E]/8">
                {data.properties.map((p) => {
                  const res = resMap.get(p.residentId);
                  const count = data.violations.filter((v) => v.propertyId === p.id).length;
                  const repeat = isPropertyRepeatOffender(p.id, data.violations, referenceDate);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF6EE]/60">
                      <td className="px-5 py-3 font-bold text-[#0B3D2E]">
                        <Link href={`/properties/${p.id}`} className="hover:underline">
                          {p.code}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#4B6159]">
                        {p.block} · {p.unitType}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#11241E]">
                        {res?.name}
                      </td>
                      <td className="px-4 py-3">
                        {repeat.isRepeat ? (
                          <RepeatOffenderBadge compact />
                        ) : (
                          <span className="text-xs font-semibold text-emerald-800">Standard</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right font-bold tabular-nums">{count}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: FINE SCHEDULE SUMMARY */}
      {activeTab === "schedule" && (
        <section className="civic-card mt-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B3D2E]">Active Fine Schedule Summary</h2>
            <Link href="/fine-schedule" className="text-xs font-bold text-[#0B3D2E] underline">
              Open full schedule →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FINE_SCHEDULE.map((row) => (
              <div key={row.category} className="rounded-xl border border-[#0B3D2E]/10 bg-[#FAF6EE]/60 p-3.5 text-xs">
                <p className="font-bold text-[#0B3D2E]">{row.category}</p>
                <p className="mt-1 tabular-nums text-[#11241E]">
                  Low {formatBDT(row.lowFine)} · Med {formatBDT(row.mediumFine)} · High{" "}
                  <strong>{formatBDT(row.highFine)}</strong>
                </p>
                <p className="mt-1 text-[11px] text-[#4B6159]">{row.bylawRef}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#072A1F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <h3 className="text-lg font-bold text-rose-900">Confirm Record Deletion</h3>
              <button
                type="button"
                aria-label="Cancel delete"
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg p-1 text-[#4B6159]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#11241E]">
              Permanently remove violation <strong>{confirmDelete.id}</strong> (
              {confirmDelete.category}, {formatBDT(confirmDelete.fineAmount)})? This action will be
              logged in the immutable Audit Trail.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="min-h-[42px] rounded-xl border border-[#0B3D2E]/20 px-4 text-xs font-bold text-[#0B3D2E]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteViolation(confirmDelete.id);
                  setConfirmDelete(null);
                }}
                className="min-h-[42px] rounded-xl bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800"
              >
                Yes, Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Demo Data Confirmation Dialog */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#072A1F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#0B3D2E]">Restore Pristine Demo Seed Data?</h3>
            <p className="mt-2 text-sm text-[#4B6159]">
              This resets all violations, appeals, and local edits back to the initial 4-block,
              24-property, 18-violation Dhaka society dataset.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] rounded-xl border border-[#0B3D2E]/20 px-4 text-xs font-bold text-[#0B3D2E]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="civic-btn-primary min-h-[42px] px-4 text-xs"
              >
                Restore Seed Data
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
