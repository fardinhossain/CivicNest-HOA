"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createSeedStore, SEED_REFERENCE_DATE, STORE_VERSION } from "@/lib/data/seed";
import {
  calculateCureDeadline,
  calculateFineBreakdown,
  canIssueFine,
  countPriorViolationsIn90Days,
  formatBDT,
  getFineScheduleEntry,
  getRelativeDeadlineInfo,
  isPropertyRepeatOffender,
} from "@/lib/domain/rules";
import type {
  AppealRecord,
  AuditAction,
  AuditEntry,
  CivicStoreData,
  Severity,
  UserRole,
  Violation,
  ViolationCategory,
  ViolationStatus,
} from "@/lib/domain/types";

const STORAGE_KEY = "civicnest_hoa_store_v1";
const ROLE_STORAGE_KEY = "civicnest_hoa_role_v1";
const RESIDENT_STORAGE_KEY = "civicnest_hoa_resident_v1";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: "success" | "info" | "warning" | "error";
}

export interface CreateViolationInput {
  propertyId: string;
  category: ViolationCategory;
  severity: Severity;
  description: string;
  locationNote: string;
  aiSuggestedSeverity?: Severity;
  aiSeverityReason?: string;
}

export interface DashboardMetrics {
  totalViolations: number;
  openViolations: number;
  finesIssuedTotal: number;
  finesCollectedTotal: number;
  overdueCount: number;
  pendingAppealsCount: number;
  compliancePct: number;
  repeatOffenderPropertiesCount: number;
}

interface CivicStoreContextValue {
  data: CivicStoreData;
  isHydrated: boolean;
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeResidentId: string;
  setActiveResidentId: (residentId: string) => void;
  referenceDate: Date;
  metrics: DashboardMetrics;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  createViolation: (input: CreateViolationInput) => Violation | null;
  advanceViolationStatus: (
    violationId: string,
    targetStatus: ViolationStatus,
    options?: { collectFine?: boolean }
  ) => { ok: boolean; error?: string };
  dismissViolation: (violationId: string, reason: string) => { ok: boolean; error?: string };
  markNoticeGenerated: (violationId: string) => void;
  submitAppeal: (violationId: string, reason: string) => { ok: boolean; error?: string };
  decideAppeal: (
    appealId: string,
    decision: "waive" | "reduce" | "reject",
    decisionNote: string
  ) => { ok: boolean; error?: string };
  deleteViolation: (violationId: string) => { ok: boolean; error?: string };
  resetDemoData: () => void;
  exportAllDataJson: () => string;
}

const CivicStoreContext = createContext<CivicStoreContextValue | null>(null);

function getActorName(role: UserRole, residentName?: string): string {
  switch (role) {
    case "Admin":
      return "Committee Chair (Dr. M. Rahman)";
    case "Inspector":
      return "Insp. Mahmud Karim";
    case "Resident":
      return residentName ?? "Tariqul Islam";
    case "Reviewer":
      return "DNCC Compliance Reviewer";
  }
}

function makeAuditEntry(
  partial: Omit<AuditEntry, "id" | "timestamp"> & { timestamp?: string }
): AuditEntry {
  return {
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`,
    timestamp: partial.timestamp ?? new Date().toISOString(),
    actor: partial.actor,
    role: partial.role,
    action: partial.action,
    entityType: partial.entityType,
    entityId: partial.entityId,
    summary: partial.summary,
    oldValue: partial.oldValue,
    newValue: partial.newValue,
  };
}

function safeReadStore(): CivicStoreData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CivicStoreData;
    if (
      parsed &&
      parsed.version === STORE_VERSION &&
      Array.isArray(parsed.properties) &&
      parsed.properties.length > 0 &&
      Array.isArray(parsed.violations)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function safeWriteStore(store: CivicStoreData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function CivicStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<CivicStoreData>(() => createSeedStore());
  const [isHydrated, setIsHydrated] = useState(false);
  const [role, setRoleState] = useState<UserRole>("Admin");
  const [activeResidentId, setActiveResidentIdState] = useState<string>("RES-01");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Anchor relative deadline display cleanly to the seeded reference date when viewing today
  const referenceDate = useMemo(() => new Date(SEED_REFERENCE_DATE), []);

  useEffect(() => {
    const existing = safeReadStore();
    if (existing) {
      setData(existing);
    } else {
      const fresh = createSeedStore();
      safeWriteStore(fresh);
      setData(fresh);
    }

    try {
      const savedRole = window.localStorage.getItem(ROLE_STORAGE_KEY) as UserRole | null;
      if (savedRole && ["Admin", "Inspector", "Resident", "Reviewer"].includes(savedRole)) {
        setRoleState(savedRole);
      }
      const savedRes = window.localStorage.getItem(RESIDENT_STORAGE_KEY);
      if (savedRes) {
        setActiveResidentIdState(savedRes);
      }
    } catch {
      // Ignore storage access restrictions
    }
    setIsHydrated(true);
  }, []);

  const updateStore = useCallback((updater: (prev: CivicStoreData) => CivicStoreData) => {
    setData((prev) => {
      const next = updater(prev);
      safeWriteStore(next);
      return next;
    });
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => {
      if (prev.some((t) => t.title === toast.title && t.description === toast.description)) {
        return prev;
      }
      return [...prev.slice(-3), { ...toast, id }];
    });
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setRole = useCallback(
    (nextRole: UserRole) => {
      setRoleState((prev) => {
        if (prev === nextRole) return prev;
        try {
          window.localStorage.setItem(ROLE_STORAGE_KEY, nextRole);
        } catch {
          // ignore
        }
        return nextRole;
      });
      pushToast({
        title: `Switched role to ${nextRole}`,
        description:
          nextRole === "Reviewer"
            ? "Read-only municipality oversight mode active."
            : nextRole === "Resident"
              ? "Viewing resident permissions and appeal tools."
              : `Active permissions updated for ${nextRole}.`,
        tone: "info",
      });
    },
    [pushToast]
  );

  const setActiveResidentId = useCallback((residentId: string) => {
    setActiveResidentIdState(residentId);
    try {
      window.localStorage.setItem(RESIDENT_STORAGE_KEY, residentId);
    } catch {
      // ignore
    }
  }, []);

  const createViolation = useCallback(
    (input: CreateViolationInput): Violation | null => {
      const property = data.properties.find((p) => p.id === input.propertyId);
      if (!property) {
        pushToast({ title: "Property not found", tone: "error" });
        return null;
      }
      const nowIso = new Date().toISOString();
      const priorCount = countPriorViolationsIn90Days(property.id, nowIso, data.violations);
      const isRepeat = priorCount >= 1;
      const schedule = getFineScheduleEntry(input.category);
      const { cureDays, cureDeadline } = calculateCureDeadline(nowIso, input.severity);
      const fine = calculateFineBreakdown(input.category, input.severity, isRepeat, 0);

      const nextSeq =
        data.violations.reduce((max, v) => {
          const num = parseInt(v.id.split("-").pop() ?? "0", 10);
          return Number.isFinite(num) ? Math.max(max, num) : max;
        }, 18) + 1;

      const id = `VIO-2026-${String(nextSeq).padStart(3, "0")}`;
      const actor = getActorName(role === "Admin" ? "Admin" : "Inspector");

      const newViolation: Violation = {
        id,
        propertyId: property.id,
        residentId: property.residentId,
        block: property.block,
        category: input.category,
        severity: input.severity,
        status: "Detected",
        description: input.description.trim(),
        locationNote: input.locationNote.trim() || property.road,
        bylawRef: schedule.bylawRef,
        createdAt: nowIso,
        cureDays,
        cureDeadline,
        baseFine: fine.baseFine,
        severityMultiplier: fine.severityMultiplier,
        isRepeatOffense: isRepeat,
        repeatMultiplier: fine.repeatMultiplier,
        fineAmount: fine.finalFine,
        waivedAmount: 0,
        fineCollected: 0,
        reportedBy: actor,
        aiSuggestedSeverity: input.aiSuggestedSeverity,
        aiSeverityReason: input.aiSeverityReason,
      };

      const audit = makeAuditEntry({
        actor,
        role: role === "Admin" ? "Admin" : "Inspector",
        action: "VIOLATION_CREATED",
        entityType: "Violation",
        entityId: id,
        summary: `Logged ${input.severity} ${input.category} at ${property.code}${isRepeat ? " (Repeat offender — 2× fine applied)" : ""}`,
        oldValue: "—",
        newValue: `Detected · ${formatBDT(fine.finalFine)}`,
      });

      updateStore((prev) => ({
        ...prev,
        violations: [newViolation, ...prev.violations],
        auditLog: [audit, ...prev.auditLog],
      }));

      pushToast({
        title: `Violation ${id} logged`,
        description: `${property.code} · ${formatBDT(fine.finalFine)} (${cureDays}-day cure period)${isRepeat ? " · Repeat offender 2× applied" : ""}`,
        tone: "success",
      });

      return newViolation;
    },
    [data.properties, data.violations, pushToast, role, updateStore]
  );

  const advanceViolationStatus = useCallback(
    (
      violationId: string,
      targetStatus: ViolationStatus,
      options?: { collectFine?: boolean }
    ): { ok: boolean; error?: string } => {
      const target = data.violations.find((v) => v.id === violationId);
      if (!target) return { ok: false, error: "Violation not found." };

      if (targetStatus === "Fine Issued") {
        const check = canIssueFine(target, new Date());
        if (!check.allowed) {
          pushToast({
            title: "Fine issuance blocked by cure-period rule",
            description: check.reason,
            tone: "warning",
          });
          return { ok: false, error: check.reason };
        }
      }

      const nowIso = new Date().toISOString();
      const actor = getActorName(role);
      const oldStatus = target.status;

      let action: AuditAction = "STATUS_CHANGED";
      let summary = `Advanced ${violationId} status from ${oldStatus} to ${targetStatus}`;

      const updated: Violation = { ...target, status: targetStatus };

      if (targetStatus === "Notice Sent") {
        updated.noticeSentAt = nowIso;
        updated.noticeRef = target.noticeRef ?? `CN-NTC-${target.id.slice(-3)}`;
        action = "NOTICE_GENERATED";
        summary = `Sent formal notice ${updated.noticeRef} for ${violationId}`;
      } else if (targetStatus === "Fine Issued") {
        updated.fineIssuedAt = nowIso;
        action = "FINE_ISSUED";
        summary = `Issued fine of ${formatBDT(target.fineAmount)} for ${violationId}`;
      } else if (targetStatus === "Resolved") {
        updated.resolvedAt = nowIso;
        if (options?.collectFine) {
          const payable = Math.max(0, target.fineAmount - target.waivedAmount);
          updated.fineCollected = payable;
          action = "FINE_COLLECTED";
          summary = `Recorded ${formatBDT(payable)} payment and resolved ${violationId}`;
        } else {
          summary = `Verified violation cured before fine and resolved ${violationId}`;
        }
      }

      const audit = makeAuditEntry({
        actor,
        role,
        action,
        entityType: "Violation",
        entityId: violationId,
        summary,
        oldValue: oldStatus,
        newValue: targetStatus,
      });

      updateStore((prev) => ({
        ...prev,
        violations: prev.violations.map((v) => (v.id === violationId ? updated : v)),
        auditLog: [audit, ...prev.auditLog],
      }));

      pushToast({
        title: `${violationId} updated to ${targetStatus}`,
        description: summary,
        tone: "success",
      });

      return { ok: true };
    },
    [data.violations, pushToast, role, updateStore]
  );

  const dismissViolation = useCallback(
    (violationId: string, reason: string): { ok: boolean; error?: string } => {
      const target = data.violations.find((v) => v.id === violationId);
      if (!target) return { ok: false, error: "Violation not found." };
      if (!reason.trim()) return { ok: false, error: "Dismissal reason is required." };

      const nowIso = new Date().toISOString();
      const actor = getActorName(role);
      const oldStatus = target.status;

      const updated: Violation = {
        ...target,
        status: "Dismissed",
        dismissedAt: nowIso,
        dismissReason: reason.trim(),
      };

      const audit = makeAuditEntry({
        actor,
        role,
        action: "VIOLATION_DISMISSED",
        entityType: "Violation",
        entityId: violationId,
        summary: `Dismissed ${violationId}: ${reason.trim()}`,
        oldValue: oldStatus,
        newValue: "Dismissed",
      });

      updateStore((prev) => ({
        ...prev,
        violations: prev.violations.map((v) => (v.id === violationId ? updated : v)),
        auditLog: [audit, ...prev.auditLog],
      }));

      pushToast({
        title: `${violationId} dismissed`,
        description: reason.trim(),
        tone: "info",
      });

      return { ok: true };
    },
    [data.violations, pushToast, role, updateStore]
  );

  const markNoticeGenerated = useCallback(
    (violationId: string) => {
      const target = data.violations.find((v) => v.id === violationId);
      if (!target) return;

      const nowIso = new Date().toISOString();
      const noticeRef = target.noticeRef ?? `CN-NTC-${target.id.slice(-3)}`;
      const actor = getActorName(role);
      const shouldAdvance = target.status === "Detected" && (role === "Admin" || role === "Inspector");

      const updated: Violation = {
        ...target,
        noticeRef,
        noticeSentAt: target.noticeSentAt ?? nowIso,
        status: shouldAdvance ? "Notice Sent" : target.status,
      };

      const audit = makeAuditEntry({
        actor,
        role,
        action: "NOTICE_GENERATED",
        entityType: "Violation",
        entityId: violationId,
        summary: `Generated official printable notice ${noticeRef} for ${violationId}`,
        oldValue: target.status,
        newValue: updated.status,
      });

      updateStore((prev) => ({
        ...prev,
        violations: prev.violations.map((v) => (v.id === violationId ? updated : v)),
        auditLog: [audit, ...prev.auditLog],
      }));

      pushToast({
        title: `Official Notice ${noticeRef} ready`,
        description: "Formal Bangla-English notice drafted and logged in audit trail.",
        tone: "success",
      });
    },
    [data.violations, pushToast, role, updateStore]
  );

  const submitAppeal = useCallback(
    (violationId: string, reason: string): { ok: boolean; error?: string } => {
      const target = data.violations.find((v) => v.id === violationId);
      if (!target) return { ok: false, error: "Violation not found." };
      if (!reason.trim()) return { ok: false, error: "Please provide a reason for your appeal." };

      const resident = data.residents.find((r) => r.id === target.residentId);
      const residentName = resident?.name ?? "Resident";
      const nowIso = new Date().toISOString();
      const appealId = `APL-2026-${String(data.appeals.length + 1).padStart(3, "0")}`;

      const newAppeal: AppealRecord = {
        id: appealId,
        violationId: target.id,
        propertyId: target.propertyId,
        residentId: target.residentId,
        residentName,
        reason: reason.trim(),
        submittedAt: nowIso,
        status: "Pending",
      };

      const updatedViolation: Violation = {
        ...target,
        status: "Appealed",
        appealId,
      };

      const audit = makeAuditEntry({
        actor: residentName,
        role: "Resident",
        action: "APPEAL_SUBMITTED",
        entityType: "Appeal",
        entityId: target.id,
        summary: `${residentName} filed appeal ${appealId} pausing fine escalation on ${target.id}`,
        oldValue: target.status,
        newValue: "Appealed",
      });

      updateStore((prev) => ({
        ...prev,
        violations: prev.violations.map((v) => (v.id === violationId ? updatedViolation : v)),
        appeals: [newAppeal, ...prev.appeals],
        auditLog: [audit, ...prev.auditLog],
      }));

      pushToast({
        title: `Appeal ${appealId} submitted`,
        description: "Fine escalation is paused and the HOA Committee Admin queue has been notified.",
        tone: "success",
      });

      return { ok: true };
    },
    [data.appeals.length, data.residents, data.violations, pushToast, updateStore]
  );

  const decideAppeal = useCallback(
    (
      appealId: string,
      decision: "waive" | "reduce" | "reject",
      decisionNote: string
    ): { ok: boolean; error?: string } => {
      const appeal = data.appeals.find((a) => a.id === appealId);
      if (!appeal) return { ok: false, error: "Appeal not found." };
      const violation = data.violations.find((v) => v.id === appeal.violationId);
      if (!violation) return { ok: false, error: "Linked violation not found." };

      const nowIso = new Date().toISOString();
      const actor = getActorName("Admin");
      const cleanNote =
        decisionNote.trim() ||
        (decision === "reject"
          ? "Appeal reviewed by committee; original fine upheld per published HOA bylaws."
          : decision === "waive"
            ? "Appeal approved by committee; fine waived 100% upon verification."
            : "Appeal partially approved by committee; fine reduced by 50%.");

      let nextViolation: Violation;
      let nextAppeal: AppealRecord;
      let auditAction: AuditAction;
      let newValue: string;

      if (decision === "reject") {
        nextViolation = {
          ...violation,
          status: "Fine Issued",
        };
        nextAppeal = {
          ...appeal,
          status: "Rejected",
          resolutionType: "Rejected",
          decisionNote: cleanNote,
          decidedBy: actor,
          decidedAt: nowIso,
        };
        auditAction = "APPEAL_REJECTED";
        newValue = "Fine Issued (Appeal Rejected)";
      } else {
        const waivedAmount =
          decision === "waive" ? violation.fineAmount : Math.round(violation.fineAmount * 0.5);
        const reducedPayable = violation.fineAmount - waivedAmount;
        nextViolation = {
          ...violation,
          status: "Resolved",
          waivedAmount,
          fineCollected: decision === "reduce" ? reducedPayable : 0,
          resolvedAt: nowIso,
        };
        nextAppeal = {
          ...appeal,
          status: "Approved",
          resolutionType: decision === "waive" ? "Waived 100%" : "Reduced 50%",
          decisionNote: cleanNote,
          decidedBy: actor,
          decidedAt: nowIso,
        };
        auditAction = "APPEAL_APPROVED";
        newValue =
          decision === "waive"
            ? "Resolved (Fine Waived 100%)"
            : `Resolved (Fine Reduced 50% to ${formatBDT(reducedPayable)})`;
      }

      const audit = makeAuditEntry({
        actor,
        role: "Admin",
        action: auditAction,
        entityType: "Appeal",
        entityId: violation.id,
        summary: `${actor} ${decision === "reject" ? "rejected" : "approved"} appeal ${appeal.id} (${violation.id}): ${cleanNote}`,
        oldValue: "Appealed",
        newValue,
      });

      updateStore((prev) => ({
        ...prev,
        violations: prev.violations.map((v) => (v.id === violation.id ? nextViolation : v)),
        appeals: prev.appeals.map((a) => (a.id === appeal.id ? nextAppeal : a)),
        auditLog: [audit, ...prev.auditLog],
      }));

      pushToast({
        title: `Appeal ${appeal.id} ${decision === "reject" ? "rejected" : "approved"}`,
        description: newValue,
        tone: decision === "reject" ? "warning" : "success",
      });

      return { ok: true };
    },
    [data.appeals, data.violations, pushToast, updateStore]
  );

  const deleteViolation = useCallback(
    (violationId: string): { ok: boolean; error?: string } => {
      const target = data.violations.find((v) => v.id === violationId);
      if (!target) return { ok: false, error: "Violation not found." };

      const actor = getActorName("Admin");
      const audit = makeAuditEntry({
        actor,
        role: "Admin",
        action: "VIOLATION_DELETED",
        entityType: "Violation",
        entityId: violationId,
        summary: `Deleted violation record ${violationId} (${target.category}) via Admin Console`,
        oldValue: `${target.status} · ${formatBDT(target.fineAmount)}`,
        newValue: "Deleted",
      });

      updateStore((prev) => ({
        ...prev,
        violations: prev.violations.filter((v) => v.id !== violationId),
        appeals: prev.appeals.filter((a) => a.violationId !== violationId),
        auditLog: [audit, ...prev.auditLog],
      }));

      pushToast({
        title: `Deleted ${violationId}`,
        description: "Record removed and deletion recorded in immutable audit trail.",
        tone: "info",
      });

      return { ok: true };
    },
    [data.violations, pushToast, updateStore]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedStore();
    const audit = makeAuditEntry({
      actor: getActorName(role),
      role,
      action: "DATA_RESET",
      entityType: "System",
      entityId: "SEED-STORE",
      summary: "Restored pristine synthetic demo dataset (4 blocks, 24 properties, 18 violations)",
      oldValue: "Modified demo state",
      newValue: "Seed v1 restored",
    });
    const next: CivicStoreData = {
      ...fresh,
      auditLog: [audit, ...fresh.auditLog],
    };
    safeWriteStore(next);
    setData(next);
    pushToast({
      title: "Demo data restored",
      description: "All 24 properties, 18 violations, and audit logs reset to pristine seed state.",
      tone: "info",
    });
  }, [pushToast, role]);

  const exportAllDataJson = useCallback(() => {
    return JSON.stringify(data, null, 2);
  }, [data]);

  const metrics: DashboardMetrics = useMemo(() => {
    const active = data.violations.filter(
      (v) => v.status !== "Resolved" && v.status !== "Dismissed"
    );
    const overdue = active.filter(
      (v) => getRelativeDeadlineInfo(v.cureDeadline, v.status, referenceDate).isOverdue
    );
    const finesIssuedTotal = data.violations
      .filter((v) => v.fineIssuedAt || v.status === "Fine Issued" || v.status === "Appealed")
      .reduce((sum, v) => sum + Math.max(0, v.fineAmount - v.waivedAmount), 0);
    const finesCollectedTotal = data.violations.reduce((sum, v) => sum + v.fineCollected, 0);
    const pendingAppealsCount = data.appeals.filter((a) => a.status === "Pending").length;

    const propertiesWithOpenViolations = new Set(active.map((v) => v.propertyId));
    const compliantProperties = data.properties.length - propertiesWithOpenViolations.size;
    const compliancePct =
      data.properties.length > 0
        ? Math.round((compliantProperties / data.properties.length) * 100)
        : 100;

    const repeatOffenderPropertiesCount = data.properties.filter(
      (p) => isPropertyRepeatOffender(p.id, data.violations, referenceDate).isRepeat
    ).length;

    return {
      totalViolations: data.violations.length,
      openViolations: active.length,
      finesIssuedTotal,
      finesCollectedTotal,
      overdueCount: overdue.length,
      pendingAppealsCount,
      compliancePct,
      repeatOffenderPropertiesCount,
    };
  }, [data.appeals, data.properties, data.violations, referenceDate]);

  const value: CivicStoreContextValue = {
    data,
    isHydrated,
    role,
    setRole,
    activeResidentId,
    setActiveResidentId,
    referenceDate,
    metrics,
    toasts,
    dismissToast,
    pushToast,
    createViolation,
    advanceViolationStatus,
    dismissViolation,
    markNoticeGenerated,
    submitAppeal,
    decideAppeal,
    deleteViolation,
    resetDemoData,
    exportAllDataJson,
  };

  return <CivicStoreContext.Provider value={value}>{children}</CivicStoreContext.Provider>;
}

export function useCivicStore(): CivicStoreContextValue {
  const ctx = useContext(CivicStoreContext);
  if (!ctx) {
    throw new Error("useCivicStore must be used inside CivicStoreProvider");
  }
  return ctx;
}
