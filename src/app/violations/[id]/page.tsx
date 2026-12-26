"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  Scale,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  RepeatOffenderBadge,
  RoleBadge,
  SeverityBadge,
  StatusBadge,
} from "@/components/Badges";
import { EmptyState } from "@/components/EmptyState";
import { NoticePaper } from "@/components/NoticePaper";
import {
  calculateFineBreakdown,
  canIssueFine,
  formatBDT,
  formatDateTime,
  formatDisplayDate,
  getAvailablePipelineActions,
  getRelativeDeadlineInfo,
  PIPELINE_STAGES,
  ROLE_PERMISSIONS,
} from "@/lib/domain/rules";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export default function ViolationDetailPage() {
  const params = useParams<{ id: string }>();
  const violationId = params?.id ?? "";
  const {
    data,
    role,
    referenceDate,
    advanceViolationStatus,
    dismissViolation,
    markNoticeGenerated,
    submitAppeal,
    decideAppeal,
  } = useCivicStore();

  const [showNotice, setShowNotice] = useState(false);
  const [showDismissBox, setShowDismissBox] = useState(false);
  const [dismissReason, setDismissReason] = useState("");
  const [appealReason, setAppealReason] = useState("");
  const [decisionNote, setDecisionNote] = useState("");

  const violation = data.violations.find((v) => v.id === violationId);
  const property = data.properties.find((p) => p.id === violation?.propertyId);
  const resident = data.residents.find((r) => r.id === violation?.residentId);
  const linkedAppeal = data.appeals.find((a) => a.violationId === violationId);

  const auditEvents = useMemo(
    () => data.auditLog.filter((entry) => entry.entityId === violationId),
    [data.auditLog, violationId]
  );

  if (!violation || !property || !resident) {
    return (
      <AppShell title="Violation Not Found">
        <EmptyState
          title="Violation record not found"
          description="This violation ID may have been deleted or does not exist in the current store."
          action={
            <Link href="/violations" className="civic-btn-primary inline-flex px-5 py-2.5 text-sm">
              Back to Violations
            </Link>
          }
        />
      </AppShell>
    );
  }

  const fineBreakdown = calculateFineBreakdown(
    violation.category,
    violation.severity,
    violation.isRepeatOffense,
    violation.waivedAmount
  );

  const relDeadline = getRelativeDeadlineInfo(
    violation.cureDeadline,
    violation.status,
    referenceDate
  );

  const fineGuardrail = canIssueFine(violation, referenceDate);
  const pipelineActions = getAvailablePipelineActions(violation, role, referenceDate);
  const currentStageIndex = PIPELINE_STAGES.indexOf(violation.status);
  const perms = ROLE_PERMISSIONS[role];

  const handleGenerateNotice = () => {
    markNoticeGenerated(violation.id);
    setShowNotice(true);
  };

  const handleDismiss = (e: React.FormEvent) => {
    e.preventDefault();
    const res = dismissViolation(violation.id, dismissReason);
    if (res.ok) {
      setShowDismissBox(false);
      setDismissReason("");
    }
  };

  const handleAppealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitAppeal(violation.id, appealReason);
    if (res.ok) {
      setAppealReason("");
    }
  };

  return (
    <AppShell
      title={`${violation.id} — ${violation.category}`}
      subtitle={`Plot ${property.code} (${property.block}) · Resident: ${resident.name}`}
      actions={
        <>
          <Link
            href="/violations"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#0B3D2E]/20 bg-white px-3.5 text-xs font-bold text-[#0B3D2E] hover:bg-[#FAF6EE]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Violations
          </Link>
          <button
            type="button"
            onClick={handleGenerateNotice}
            className="civic-btn-accent inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs sm:text-sm"
          >
            <FileText className="h-4 w-4" />
            {showNotice ? "Refresh Notice" : "Generate Notice"}
          </button>
        </>
      }
    >
      {/* Repeat-Offender Warning Banner */}
      {violation.isRepeatOffense && (
        <div className="no-print mb-5 flex items-start gap-3 rounded-2xl border border-[#E8A33D] bg-[#FDF3E1] p-4 text-sm text-[#0B3D2E]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5600]" />
          <div>
            <p className="font-bold">Repeat-Offender Property Rule Active (2× Fine)</p>
            <p className="mt-0.5 text-xs text-[#11241E]">
              Plot <Link href={`/properties/${property.id}`} className="font-bold underline">{property.code}</Link>{" "}
              has 2+ violations within a 90-day window. The scheduled fine is automatically doubled
              from {formatBDT(fineBreakdown.subtotal)} to {formatBDT(fineBreakdown.finalFine)}.
            </p>
          </div>
        </div>
      )}

      {/* Animated Status Pipeline Stepper */}
      <section className="no-print civic-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-[#0B3D2E]">Enforcement Pipeline</h2>
            <StatusBadge status={violation.status} showIcon />
            <SeverityBadge severity={violation.severity} />
            {violation.isRepeatOffense && <RepeatOffenderBadge />}
          </div>
          <span className="text-xs font-semibold text-[#4B6159]">
            Logged {formatDisplayDate(violation.createdAt)} by {violation.reportedBy}
          </span>
        </div>

        {/* Visual Stepper */}
        <div className="mt-6 overflow-x-auto pb-2">
          <ol className="grid min-w-[600px] grid-cols-6 gap-2">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isDismissed = violation.status === "Dismissed";
              const isCompleted = !isDismissed && currentStageIndex > idx;
              const isCurrent = !isDismissed && currentStageIndex === idx;
              return (
                <li key={stage} className="relative flex flex-col items-center text-center">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-300 ${
                      isCompleted
                        ? "border-[#0B3D2E] bg-[#0B3D2E] text-[#E8A33D]"
                        : isCurrent
                          ? "scale-110 border-[#E8A33D] bg-[#E8A33D] text-[#0B3D2E] shadow-md"
                          : "border-[#0B3D2E]/15 bg-[#FAF6EE] text-[#4B6159]"
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span
                    className={`mt-2 text-xs font-bold ${
                      isCurrent
                        ? "text-[#0B3D2E]"
                        : isCompleted
                          ? "text-[#11241E]"
                          : "text-[#4B6159]/70"
                    }`}
                  >
                    {stage}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {violation.status === "Dismissed" && (
          <div className="mt-4 rounded-xl border border-stone-300 bg-stone-100 p-3.5 text-xs text-stone-800">
            <strong>Dismissed:</strong> {violation.dismissReason}
          </div>
        )}

        {/* Action Buttons + Fine Guardrail Helper */}
        {violation.status !== "Resolved" && violation.status !== "Dismissed" && (
          <div className="mt-5 border-t border-[#0B3D2E]/10 pt-4">
            <div className="flex flex-wrap items-center gap-3">
              {pipelineActions.map((act) => (
                <div key={act.targetStatus} className="group relative">
                  <button
                    type="button"
                    disabled={!act.allowed}
                    title={act.blockedReason ?? act.description}
                    onClick={() =>
                      advanceViolationStatus(violation.id, act.targetStatus, {
                        collectFine: act.requiresCollectFine,
                      })
                    }
                    className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition-all sm:text-sm ${
                      act.allowed
                        ? act.targetStatus === "Fine Issued"
                          ? "bg-rose-700 text-white hover:bg-rose-800"
                          : "civic-btn-primary"
                        : "cursor-not-allowed border border-amber-300 bg-amber-50 text-amber-900 opacity-85"
                    }`}
                  >
                    {act.label}
                  </button>
                </div>
              ))}

              {perms.canAdvanceStatus && (
                <button
                  type="button"
                  onClick={() => setShowDismissBox((v) => !v)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 text-xs font-bold text-stone-700 hover:bg-stone-100"
                >
                  <XCircle className="h-4 w-4" />
                  Dismiss Case
                </button>
              )}
            </div>

            {/* Explicit Cure-Period Fine Guardrail Explanation */}
            {violation.status === "Cure Period" && (
              <div
                className={`mt-3 flex items-start gap-2.5 rounded-xl p-3 text-xs ${
                  fineGuardrail.allowed
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-950"
                    : "border border-amber-300 bg-amber-50 text-amber-950"
                }`}
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-bold">
                    {fineGuardrail.allowed
                      ? "Fine Issuance Eligible"
                      : "Cure-Period Guardrail Enforced"}
                  </p>
                  <p className="mt-0.5">{fineGuardrail.reason}</p>
                </div>
              </div>
            )}

            {/* Dismiss with Reason Box */}
            {showDismissBox && (
              <form
                onSubmit={handleDismiss}
                className="mt-4 rounded-xl border border-stone-300 bg-[#FAF6EE] p-4"
              >
                <label
                  htmlFor="dismiss-reason"
                  className="block text-xs font-bold text-[#0B3D2E]"
                >
                  Mandatory Dismissal Reason (recorded in audit log)
                </label>
                <textarea
                  id="dismiss-reason"
                  rows={2}
                  required
                  value={dismissReason}
                  onChange={(e) => setDismissReason(e.target.value)}
                  placeholder="e.g., Resident presented valid society maintenance permit #MNT-904..."
                  className="mt-1.5 w-full rounded-xl border border-[#0B3D2E]/20 bg-white p-2.5 text-sm"
                />
                <div className="mt-2.5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDismissBox(false)}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#4B6159]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-stone-800 px-4 py-1.5 text-xs font-bold text-white"
                  >
                    Confirm Dismissal
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </section>

      {/* Printable Formal Notice Paper */}
      {showNotice && (
        <section className="mt-6">
          <NoticePaper violation={violation} property={property} resident={resident} />
        </section>
      )}

      {/* Main Details + Fine Calculation Breakdown + Appeals */}
      <section className="no-print mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Case Details Card */}
          <div className="civic-card p-6">
            <h2 className="text-base font-bold text-[#0B3D2E]">Violation Record Details</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#11241E]">{violation.description}</p>

            <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-[#0B3D2E]/10 pt-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="font-bold text-[#4B6159] uppercase">Property</dt>
                <dd className="mt-0.5 font-bold text-[#0B3D2E]">
                  <Link href={`/properties/${property.id}`} className="hover:underline">
                    Plot {property.code} · {property.block}
                  </Link>
                </dd>
                <dd className="text-[#4B6159]">{property.address}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#4B6159] uppercase">Resident</dt>
                <dd className="mt-0.5 font-bold text-[#0B3D2E]">{resident.name}</dd>
                <dd className="text-[#4B6159]">{resident.email}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#4B6159] uppercase">Applicable Bylaw Reference</dt>
                <dd className="mt-0.5 font-semibold text-[#11241E]">{violation.bylawRef}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#4B6159] uppercase">Cure Deadline ({violation.cureDays} days)</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-bold text-[#0B3D2E]">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDisplayDate(violation.cureDeadline)}{" "}
                  <span className={relDeadline.isOverdue ? "text-rose-700" : "text-[#4B6159]"}>
                    ({relDeadline.label})
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Appeal Submission / Committee Decision Card */}
          <div className="civic-card p-6">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-[#0B3D2E]" />
              <h2 className="text-base font-bold text-[#0B3D2E]">Appeal &amp; Human Review</h2>
            </div>

            {linkedAppeal ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-violet-950">
                      Appeal {linkedAppeal.id} · Status: {linkedAppeal.status}
                    </span>
                    <span className="text-violet-900">
                      Submitted {formatDateTime(linkedAppeal.submittedAt)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#11241E]">&ldquo;{linkedAppeal.reason}&rdquo;</p>
                  {linkedAppeal.decisionNote && (
                    <p className="mt-2 border-t border-violet-200 pt-2 font-semibold text-[#0B3D2E]">
                      Committee Decision ({linkedAppeal.resolutionType}): {linkedAppeal.decisionNote}
                    </p>
                  )}
                </div>

                {linkedAppeal.status === "Pending" && perms.canDecideAppeal && (
                  <div className="rounded-xl border border-[#0B3D2E]/15 bg-[#FAF6EE] p-4">
                    <label
                      htmlFor="appeal-decision-note"
                      className="block text-xs font-bold text-[#0B3D2E]"
                    >
                      Committee Decision Note (Human Review Required)
                    </label>
                    <input
                      id="appeal-decision-note"
                      type="text"
                      value={decisionNote}
                      onChange={(e) => setDecisionNote(e.target.value)}
                      placeholder="Optional written rationale for the permanent audit log..."
                      className="mt-1.5 h-10 w-full rounded-xl border border-[#0B3D2E]/20 bg-white px-3 text-sm"
                    />
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => decideAppeal(linkedAppeal.id, "waive", decisionNote)}
                        className="civic-btn-primary min-h-[42px] px-4 text-xs"
                      >
                        Approve &amp; Waive 100%
                      </button>
                      <button
                        type="button"
                        onClick={() => decideAppeal(linkedAppeal.id, "reduce", decisionNote)}
                        className="civic-btn-accent min-h-[42px] px-4 text-xs"
                      >
                        Approve &amp; Reduce 50%
                      </button>
                      <button
                        type="button"
                        onClick={() => decideAppeal(linkedAppeal.id, "reject", decisionNote)}
                        className="min-h-[42px] rounded-xl bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800"
                      >
                        Reject Appeal (Re-issue Fine)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : violation.status === "Fine Issued" ? (
              <form onSubmit={handleAppealSubmit} className="mt-4 space-y-3">
                <p className="text-xs text-[#4B6159]">
                  Submitting an appeal immediately pauses fine escalation and routes this case to
                  the HOA Committee Admin queue for human review.
                </p>
                <label htmlFor="appeal-reason" className="block text-xs font-bold text-[#0B3D2E]">
                  Resident Appeal Reason
                </label>
                <textarea
                  id="appeal-reason"
                  rows={3}
                  required
                  value={appealReason}
                  onChange={(e) => setAppealReason(e.target.value)}
                  placeholder="Explain mitigating circumstances, proof of cure, or why the fine should be waived or reduced..."
                  className="w-full rounded-xl border border-[#0B3D2E]/20 bg-white p-3 text-sm"
                />
                <button type="submit" className="civic-btn-primary min-h-[44px] px-5 text-xs sm:text-sm">
                  Submit Formal Appeal
                </button>
              </form>
            ) : (
              <p className="mt-2 text-xs text-[#4B6159]">
                Appeals can be submitted once a fine is formally issued (current stage:{" "}
                <strong>{violation.status}</strong>).
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Fine Calculation Breakdown + Violation Audit Timeline */}
        <div className="space-y-6 lg:col-span-5">
          {/* Transparent Fine Breakdown */}
          <div className="civic-card p-6">
            <h2 className="text-base font-bold text-[#0B3D2E]">Fine Calculation Breakdown</h2>
            <p className="mt-1 text-xs text-[#4B6159]">
              Auto-computed from the published{" "}
              <Link href="/fine-schedule" className="font-bold text-[#0B3D2E] underline">
                Fine Schedule
              </Link>
              .
            </p>

            <div className="mt-4 rounded-xl bg-[#0B3D2E] p-4 text-[#FAF6EE]">
              <p className="text-[11px] font-bold tracking-wide text-[#E8A33D] uppercase">
                Formula Applied
              </p>
              <p className="mt-1 text-sm font-semibold">{fineBreakdown.formulaText}</p>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#4B6159]">Base Fine ({violation.category})</dt>
                <dd className="font-semibold tabular-nums">{formatBDT(fineBreakdown.baseFine)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4B6159]">Severity Multiplier ({violation.severity})</dt>
                <dd className="font-semibold tabular-nums">× {fineBreakdown.severityMultiplier}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4B6159]">Repeat-Offender Rule (90d)</dt>
                <dd className="font-semibold tabular-nums">
                  {fineBreakdown.isRepeatOffender ? "× 2 (Flagged)" : "× 1 (Standard)"}
                </dd>
              </div>
              {fineBreakdown.waivedAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Committee Appeal Waiver</dt>
                  <dd className="font-bold tabular-nums">− {formatBDT(fineBreakdown.waivedAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-[#0B3D2E]/15 pt-2.5 text-base font-bold text-[#0B3D2E]">
                <dt>Net Scheduled Fine</dt>
                <dd className="tabular-nums">{formatBDT(fineBreakdown.netPayable)}</dd>
              </div>
              <div className="flex justify-between text-xs text-[#4B6159]">
                <dt>Collected to Date</dt>
                <dd className="font-bold tabular-nums text-emerald-800">
                  {formatBDT(violation.fineCollected)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Audit Timeline for this Violation */}
          <div className="civic-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B3D2E]">Case Audit Timeline</h2>
              <Link href="/audit" className="text-xs font-bold text-[#0B3D2E] hover:underline">
                Full log →
              </Link>
            </div>
            <ol className="mt-4 space-y-4 border-l-2 border-[#0B3D2E]/15 pl-4">
              {auditEvents.map((ev) => (
                <li key={ev.id} className="relative">
                  <span className="absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-white bg-[#0B3D2E]" />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <RoleBadge role={ev.role} />
                    <span className="text-[11px] font-semibold text-[#4B6159]">
                      {formatDateTime(ev.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#0B3D2E]">{ev.actor}</p>
                  <p className="mt-0.5 text-xs text-[#11241E]">{ev.summary}</p>
                  <p className="mt-1 text-[11px] text-[#4B6159]">
                    {ev.oldValue} → <strong className="text-[#0B3D2E]">{ev.newValue}</strong>
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
