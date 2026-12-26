"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Sparkles, X } from "lucide-react";
import { suggestSeverityLocal } from "@/lib/ai/engine";
import {
  calculateCureDeadline,
  calculateFineBreakdown,
  countPriorViolationsIn90Days,
  formatBDT,
  formatDisplayDate,
  SEVERITY_LEVELS,
  VIOLATION_CATEGORIES,
} from "@/lib/domain/rules";
import type { Severity, Violation, ViolationCategory } from "@/lib/domain/types";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export function NewViolationModal({
  open,
  onClose,
  initialPropertyId,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  initialPropertyId?: string;
  onCreated?: (violation: Violation) => void;
}) {
  const { data, createViolation } = useCivicStore();
  const [propertyId, setPropertyId] = useState(initialPropertyId ?? data.properties[0]?.id ?? "");
  const [category, setCategory] = useState<ViolationCategory>("Blocked Drain/Footpath");
  const [severity, setSeverity] = useState<Severity>("Medium");
  const [hasManuallySetSeverity, setHasManuallySetSeverity] = useState(false);
  const [locationNote, setLocationNote] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const priorCount90d = useMemo(() => {
    if (!propertyId) return 0;
    return countPriorViolationsIn90Days(propertyId, new Date().toISOString(), data.violations);
  }, [data.violations, propertyId]);

  const isRepeat = priorCount90d >= 1;

  const aiSuggestion = useMemo(
    () => suggestSeverityLocal(category, description, isRepeat),
    [category, description, isRepeat]
  );

  const effectiveSeverity = hasManuallySetSeverity ? severity : aiSuggestion.severity;

  const previewFine = useMemo(
    () => calculateFineBreakdown(category, effectiveSeverity, isRepeat, 0),
    [category, effectiveSeverity, isRepeat]
  );

  const previewCure = useMemo(
    () => calculateCureDeadline(new Date().toISOString(), effectiveSeverity),
    [effectiveSeverity]
  );

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId) {
      setError("Please choose a property.");
      return;
    }
    if (description.trim().length < 10) {
      setError("Please enter a clear violation description (at least 10 characters).");
      return;
    }
    setError("");
    const created = createViolation({
      propertyId,
      category,
      severity: effectiveSeverity,
      description,
      locationNote,
      aiSuggestedSeverity: aiSuggestion.severity,
      aiSeverityReason: aiSuggestion.reason,
    });
    if (created) {
      setDescription("");
      setLocationNote("");
      setHasManuallySetSeverity(false);
      onCreated?.(created);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#072A1F]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-violation-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#0B3D2E]/10 pb-4">
          <div>
            <h2 id="new-violation-title" className="text-xl font-bold text-[#0B3D2E]">
              Log New Property Violation
            </h2>
            <p className="mt-0.5 text-xs text-[#4B6159]">
              Auto-calculates statutory fine, cure deadline, and 90-day repeat-offender multiplier.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#4B6159] hover:bg-[#FAF6EE]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Property Selection */}
          <div>
            <label htmlFor="vio-property" className="mb-1.5 block text-xs font-bold text-[#0B3D2E]">
              Property &amp; Resident
            </label>
            <select
              id="vio-property"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              className="h-12 w-full rounded-xl border border-[#0B3D2E]/20 bg-[#FAF6EE]/50 px-3 text-sm font-medium text-[#11241E]"
            >
              {data.properties.map((p) => {
                const res = data.residents.find((r) => r.id === p.residentId);
                return (
                  <option key={p.id} value={p.id}>
                    {p.code} · {p.block} — {res?.name ?? "Resident"} ({p.road})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Repeat Offender Live Alert */}
          {isRepeat && (
            <div className="flex items-start gap-3 rounded-xl border border-[#E8A33D] bg-[#FDF3E1] p-3.5 text-xs text-[#0B3D2E]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5600]" />
              <div>
                <p className="font-bold">Repeat-Offender Rule Triggered (2× Fine)</p>
                <p className="mt-0.5 text-[#11241E]">
                  This property already has {priorCount90d} recorded violation(s) within the last 90 days.
                  The scheduled fine will automatically double and the property will remain flagged as{" "}
                  <strong>Repeat offender</strong>.
                </p>
              </div>
            </div>
          )}

          {/* Category + Location */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="vio-category" className="mb-1.5 block text-xs font-bold text-[#0B3D2E]">
                Violation Category
              </label>
              <select
                id="vio-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ViolationCategory)}
                className="h-12 w-full rounded-xl border border-[#0B3D2E]/20 bg-[#FAF6EE]/50 px-3 text-sm font-medium text-[#11241E]"
              >
                {VIOLATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="vio-location" className="mb-1.5 block text-xs font-bold text-[#0B3D2E]">
                Exact Location Note (optional)
              </label>
              <input
                id="vio-location"
                type="text"
                value={locationNote}
                onChange={(e) => setLocationNote(e.target.value)}
                placeholder="e.g., Front footpath drain grate"
                className="h-12 w-full rounded-xl border border-[#0B3D2E]/20 bg-white px-3 text-sm text-[#11241E]"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="vio-desc" className="mb-1.5 block text-xs font-bold text-[#0B3D2E]">
              Inspector Observation &amp; Description
            </label>
            <textarea
              id="vio-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder='Describe what was observed (e.g., "Blocked main drain with construction rubble causing standing water")'
              className="w-full rounded-xl border border-[#0B3D2E]/20 bg-white p-3 text-sm text-[#11241E]"
              required
            />
          </div>

          {/* AI Severity Suggestion Box */}
          <div className="rounded-xl border border-[#0B3D2E]/15 bg-[#E6F0EC]/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0B3D2E]">
                <Sparkles className="h-4 w-4 text-[#8A5600]" />
                AI Severity Suggestion:{" "}
                <span className="rounded-md bg-[#0B3D2E] px-2 py-0.5 text-[#FAF6EE]">
                  {aiSuggestion.severity}
                </span>
              </div>
              {hasManuallySetSeverity && severity !== aiSuggestion.severity && (
                <button
                  type="button"
                  onClick={() => {
                    setSeverity(aiSuggestion.severity);
                    setHasManuallySetSeverity(false);
                  }}
                  className="text-xs font-bold text-[#0B3D2E] underline hover:text-[#13533F]"
                >
                  Apply suggestion
                </button>
              )}
            </div>
            <p className="mt-1 text-xs text-[#11241E]">{aiSuggestion.reason}</p>
          </div>

          {/* Severity Selector (Inspector can override) */}
          <div>
            <span className="mb-1.5 block text-xs font-bold text-[#0B3D2E]">
              Severity Level (Inspector Override Supported)
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {SEVERITY_LEVELS.map((lvl) => {
                const selected = effectiveSeverity === lvl;
                const days = lvl === "Low" ? 14 : lvl === "Medium" ? 7 : 3;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setSeverity(lvl);
                      setHasManuallySetSeverity(true);
                    }}
                    className={`min-h-[52px] rounded-xl border p-2.5 text-left transition-all ${
                      selected
                        ? "border-[#0B3D2E] bg-[#0B3D2E] text-[#FAF6EE] shadow-sm"
                        : "border-[#0B3D2E]/15 bg-white text-[#11241E] hover:bg-[#FAF6EE]"
                    }`}
                  >
                    <p className="text-sm font-bold">{lvl}</p>
                    <p className={`text-[11px] ${selected ? "text-[#E8A33D]" : "text-[#4B6159]"}`}>
                      {days}-day cure
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Auto-Calculated Fine & Cure Preview */}
          <div className="rounded-2xl border border-[#0B3D2E]/15 bg-[#FAF6EE] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-[#4B6159] uppercase">
                  Auto-Calculated Fine
                </p>
                <p className="text-2xl font-bold tabular-nums text-[#0B3D2E]">
                  {formatBDT(previewFine.finalFine)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold text-[#4B6159] uppercase">
                  Cure Deadline ({previewCure.cureDays} days)
                </p>
                <p className="text-sm font-bold text-[#0B3D2E]">
                  {formatDisplayDate(previewCure.cureDeadline)}
                </p>
              </div>
            </div>
            <p className="mt-2 border-t border-[#0B3D2E]/10 pt-2 text-xs font-medium text-[#4B6159]">
              {previewFine.formulaText}
            </p>
          </div>

          {error && <p className="text-xs font-semibold text-rose-700">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-xl border border-[#0B3D2E]/20 px-4 text-sm font-semibold text-[#0B3D2E] hover:bg-[#FAF6EE]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="civic-btn-primary min-h-[46px] px-6 text-sm"
            >
              Submit Violation Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
