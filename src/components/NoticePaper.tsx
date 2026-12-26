"use client";

import React, { useState } from "react";
import { Check, Copy, Printer, ShieldCheck } from "lucide-react";
import { draftFormalNoticeLocal } from "@/lib/ai/engine";
import { calculateFineBreakdown, formatBDT, formatDisplayDate } from "@/lib/domain/rules";
import type { Property, Resident, Violation } from "@/lib/domain/types";

export function NoticePaper({
  violation,
  property,
  resident,
}: {
  violation: Violation;
  property: Property;
  resident: Resident;
}) {
  const [copied, setCopied] = useState(false);
  const draft = draftFormalNoticeLocal(violation, property, resident);
  const fine = calculateFineBreakdown(
    violation.category,
    violation.severity,
    violation.isRepeatOffense,
    violation.waivedAmount
  );

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleCopy = async () => {
    const plain = [
      "CIVICNEST HOA — OFFICIAL PROPERTY COMPLIANCE NOTICE",
      `Reference: ${draft.noticeRef} | Date: ${formatDisplayDate(violation.noticeSentAt ?? violation.createdAt)}`,
      `To: ${resident.name}, ${property.address} (${property.code})`,
      "",
      draft.banglaGreeting,
      "",
      draft.subjectLine,
      "",
      draft.openingParagraph,
      draft.violationSummary,
      draft.cureRequirement,
      draft.fineClause,
      draft.appealInstructions,
      "",
      draft.closingLine,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(plain);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0B3D2E]">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          Formal Bilingual Notice Ready · Ref {draft.noticeRef}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#0B3D2E]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B3D2E] hover:bg-[#FAF6EE]"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied text" : "Copy text"}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="civic-btn-primary inline-flex min-h-[40px] items-center gap-1.5 px-4 py-2 text-xs"
          >
            <Printer className="h-4 w-4" />
            Print Notice
          </button>
        </div>
      </div>

      {/* Formal Printable Paper Sheet */}
      <article className="print-only-notice relative overflow-hidden rounded-2xl border-2 border-[#0B3D2E]/20 bg-white p-6 shadow-md sm:p-10">
        {/* Top Letterhead Bar */}
        <div className="flex flex-col justify-between gap-4 border-b-2 border-[#0B3D2E] pb-5 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#4B6159] uppercase">
              Gulshan-Banani Model Housing Society · Dhaka 1212
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0B3D2E]">
              CivicNest HOA Compliance Office
            </h2>
            <p className="text-xs text-[#4B6159]">
              Official Record of Property Violation &amp; Statutory Cure Notice
            </p>
          </div>
          <div className="rounded-xl border border-[#0B3D2E]/15 bg-[#FAF6EE] px-4 py-2.5 text-xs sm:text-right">
            <p className="font-bold text-[#0B3D2E]">Notice Ref: {draft.noticeRef}</p>
            <p className="text-[#4B6159]">Case ID: {violation.id}</p>
            <p className="text-[#4B6159]">
              Date: {formatDisplayDate(violation.noticeSentAt ?? violation.createdAt)}
            </p>
          </div>
        </div>

        {/* Recipient & Property Metadata Grid */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[#0B3D2E]/10 bg-[#FAF6EE]/70 p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold text-[#4B6159] uppercase">Resident / Homeowner</p>
            <p className="mt-0.5 text-sm font-bold text-[#0B3D2E]">{resident.name}</p>
            <p className="text-[#4B6159]">{resident.email}</p>
          </div>
          <div>
            <p className="font-semibold text-[#4B6159] uppercase">Property Address</p>
            <p className="mt-0.5 text-sm font-bold text-[#0B3D2E]">
              Plot {property.code} · {property.block}
            </p>
            <p className="text-[#4B6159]">{property.address}</p>
          </div>
        </div>

        {/* Bangla Greeting + Formal English Body */}
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#11241E]">
          <p className="rounded-xl border-l-4 border-[#E8A33D] bg-[#FAF6EE] px-4 py-2.5 text-base font-semibold text-[#0B3D2E]">
            {draft.banglaGreeting}
          </p>

          <p className="font-bold text-[#0B3D2E]">{draft.subjectLine}</p>

          <p>{draft.openingParagraph}</p>

          {/* Key Legal & Fine Summary Box */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#0B3D2E]/15 bg-white p-4 sm:grid-cols-2">
            <div>
              <span className="text-[11px] font-bold text-[#4B6159] uppercase">Violation Category</span>
              <p className="font-bold text-[#0B3D2E]">
                {violation.category} ({violation.severity} Severity)
              </p>
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#4B6159] uppercase">Rule / Bylaw Reference</span>
              <p className="font-semibold text-[#11241E]">{violation.bylawRef}</p>
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#4B6159] uppercase">Statutory Cure Deadline</span>
              <p className="font-bold text-rose-800">
                {formatDisplayDate(violation.cureDeadline)} ({violation.cureDays}-day window)
              </p>
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#4B6159] uppercase">Fine If Not Cured</span>
              <p className="font-bold tabular-nums text-[#0B3D2E]">
                {formatBDT(fine.finalFine)}
                {violation.isRepeatOffense ? " (Includes 2× Repeat-Offender Rule)" : ""}
              </p>
            </div>
          </div>

          <p>
            <strong className="text-[#0B3D2E]">Violation Description:</strong> {violation.description}
          </p>

          <p>{draft.cureRequirement}</p>
          <p>{draft.fineClause}</p>

          <div className="rounded-xl border border-[#0B3D2E]/15 bg-[#E6F0EC]/60 p-4 text-xs leading-relaxed">
            <p className="font-bold text-[#0B3D2E] uppercase">
              Appeal Rights &amp; Instructions (Deadline: {draft.appealDeadline})
            </p>
            <p className="mt-1 text-[#11241E]">{draft.appealInstructions}</p>
          </div>

          <p className="text-xs text-[#4B6159] italic">{draft.closingLine}</p>
        </div>

        {/* Footer Signature & Official Seal */}
        <div className="mt-8 flex flex-col items-start justify-between gap-6 border-t border-[#0B3D2E]/15 pt-5 sm:flex-row sm:items-end">
          <div className="text-xs">
            <p className="font-bold text-[#0B3D2E]">Authorized Signatory (Human-Approved)</p>
            <p className="mt-1 text-[#4B6159]">Estate Enforcement Committee · CivicNest HOA</p>
            <p className="text-[#4B6159]">Field Inspector: {violation.reportedBy}</p>
          </div>

          {/* Official SVG Seal */}
          <div className="flex items-center gap-3">
            <svg width="64" height="64" viewBox="0 0 80 80" aria-label="CivicNest Official HOA Seal">
              <circle cx="40" cy="40" r="36" fill="none" stroke="#0B3D2E" strokeWidth="2.5" strokeDasharray="4 2" />
              <circle cx="40" cy="40" r="29" fill="#FAF6EE" stroke="#0B3D2E" strokeWidth="1.5" />
              <text x="40" y="34" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0B3D2E">
                CIVICNEST
              </text>
              <text x="40" y="45" textAnchor="middle" fontSize="7" fontWeight="700" fill="#8A5600">
                ON RECORD
              </text>
              <text x="40" y="55" textAnchor="middle" fontSize="6" fill="#4B6159">
                DHAKA HOA
              </text>
            </svg>
          </div>
        </div>
      </article>
    </div>
  );
}
