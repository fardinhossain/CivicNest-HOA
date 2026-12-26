import type {
  BlockId,
  FineBreakdown,
  FineScheduleEntry,
  Severity,
  UserRole,
  Violation,
  ViolationCategory,
  ViolationStatus,
} from "./types";

export const VIOLATION_CATEGORIES: ViolationCategory[] = [
  "Illegal Extension",
  "Blocked Drain/Footpath",
  "Waste Dumping",
  "Noise",
  "Unapproved Signage",
  "Illegal Parking",
  "Construction Debris",
  "Encroachment",
  "Water Wastage",
  "Other",
];

export const SEVERITY_LEVELS: Severity[] = ["Low", "Medium", "High"];

export const PIPELINE_STAGES: ViolationStatus[] = [
  "Detected",
  "Notice Sent",
  "Cure Period",
  "Fine Issued",
  "Appealed",
  "Resolved",
];

export const ALL_STATUSES: ViolationStatus[] = [...PIPELINE_STAGES, "Dismissed"];

export const BLOCK_IDS: BlockId[] = ["Block A", "Block B", "Block C", "Block D"];

export const CURE_DAYS_BY_SEVERITY: Record<Severity, number> = {
  Low: 14,
  Medium: 7,
  High: 3,
};

export const SEVERITY_MULTIPLIER: Record<Severity, number> = {
  Low: 1.0,
  Medium: 1.5,
  High: 2.5,
};

export const REPEAT_WINDOW_DAYS = 90;
export const REPEAT_MULTIPLIER = 2;
export const APPEAL_WINDOW_DAYS = 7;

const BASE_FINE_SCHEDULE: Array<{
  category: ViolationCategory;
  baseFine: number;
  bylawRef: string;
  description: string;
}> = [
  {
    category: "Illegal Extension",
    baseFine: 6000,
    bylawRef: "HOA Bylaw 4.1 / RAJUK Building Construction Rules §12",
    description: "Unapproved structural projection, balcony enclosure, or setback violation.",
  },
  {
    category: "Blocked Drain/Footpath",
    baseFine: 3000,
    bylawRef: "HOA Bylaw 4.2 / Dhaka City Corporation Act 2009 §104",
    description: "Obstruction of stormwater drainage channels or pedestrian walkways.",
  },
  {
    category: "Waste Dumping",
    baseFine: 2000,
    bylawRef: "HOA Bylaw 5.1 / Solid Waste Management Rules §8",
    description: "Improper disposal of household, commercial, or hazardous waste in common areas.",
  },
  {
    category: "Noise",
    baseFine: 1500,
    bylawRef: "HOA Bylaw 6.3 / Noise Pollution (Control) Rules §6",
    description: "Excessive generator, event, or construction noise during quiet hours (10 PM–7 AM).",
  },
  {
    category: "Unapproved Signage",
    baseFine: 1800,
    bylawRef: "HOA Bylaw 7.2 / City Corporation Advertisement Bylaw §5",
    description: "Unauthorized commercial banners, neon boards, or exterior facade signage.",
  },
  {
    category: "Illegal Parking",
    baseFine: 1200,
    bylawRef: "HOA Bylaw 3.4 / Internal Road & Emergency Access Code",
    description: "Blocking fire lanes, neighbor driveways, or designated pedestrian crossings.",
  },
  {
    category: "Construction Debris",
    baseFine: 3500,
    bylawRef: "HOA Bylaw 4.5 / Municipal Environmental Sanitation Code §14",
    description: "Uncovered sand, brick, or demolition rubble left on streets or adjacent plots.",
  },
  {
    category: "Encroachment",
    baseFine: 5000,
    bylawRef: "HOA Bylaw 4.8 / Dhaka City Corporation Act 2009 §92",
    description: "Unauthorized occupation of society common land, park perimeter, or road reserve.",
  },
  {
    category: "Water Wastage",
    baseFine: 1500,
    bylawRef: "HOA Bylaw 8.1 / DWASA Conservation Guideline §3",
    description: "Continuous overhead tank overflow, unaddressed leaks, or hose washing of streets.",
  },
  {
    category: "Other",
    baseFine: 1000,
    bylawRef: "HOA Bylaw 9.0 / General Community Standards Clause",
    description: "General breach of registered housing society covenants not listed above.",
  },
];

export const FINE_SCHEDULE: FineScheduleEntry[] = BASE_FINE_SCHEDULE.map((item) => ({
  ...item,
  lowFine: Math.round(item.baseFine * SEVERITY_MULTIPLIER.Low),
  mediumFine: Math.round(item.baseFine * SEVERITY_MULTIPLIER.Medium),
  highFine: Math.round(item.baseFine * SEVERITY_MULTIPLIER.High),
}));

export function getFineScheduleEntry(category: ViolationCategory): FineScheduleEntry {
  return (
    FINE_SCHEDULE.find((entry) => entry.category === category) ??
    FINE_SCHEDULE[FINE_SCHEDULE.length - 1]
  );
}

export function addDaysIso(isoDate: string, days: number): string {
  const d = new Date(isoDate);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

export function daysBetween(startIso: string, endIso: string): number {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export function calculateCureDeadline(createdAt: string, severity: Severity): {
  cureDays: number;
  cureDeadline: string;
} {
  const cureDays = CURE_DAYS_BY_SEVERITY[severity];
  return {
    cureDays,
    cureDeadline: addDaysIso(createdAt, cureDays),
  };
}

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `৳${safe.toLocaleString("en-IN")}`;
}

export function formatDisplayDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "—";
  const day = d.getUTCDate().toString().padStart(2, "0");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function formatDateTime(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "—";
  const datePart = formatDisplayDate(isoDate);
  const hours = d.getUTCHours().toString().padStart(2, "0");
  const mins = d.getUTCMinutes().toString().padStart(2, "0");
  return `${datePart}, ${hours}:${mins}`;
}

export function getRelativeDeadlineInfo(
  cureDeadline: string,
  status: ViolationStatus,
  referenceNow: Date = new Date()
): {
  label: string;
  isOverdue: boolean;
  daysDiff: number;
} {
  if (status === "Resolved") {
    return { label: "Resolved", isOverdue: false, daysDiff: 0 };
  }
  if (status === "Dismissed") {
    return { label: "Dismissed", isOverdue: false, daysDiff: 0 };
  }
  const diffMs = new Date(cureDeadline).getTime() - referenceNow.getTime();
  const daysDiff = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    return {
      label: `Overdue by ${overdueDays} ${overdueDays === 1 ? "day" : "days"}`,
      isOverdue: true,
      daysDiff,
    };
  }
  if (daysDiff === 0) {
    return { label: "Due today", isOverdue: false, daysDiff: 0 };
  }
  return {
    label: `${daysDiff} ${daysDiff === 1 ? "day" : "days"} left`,
    isOverdue: false,
    daysDiff,
  };
}

/**
 * Checks whether a new or existing violation triggers the 90-day repeat-offender rule.
 * A property with 1+ prior non-dismissed violations within 90 days triggers a 2x fine.
 */
export function countPriorViolationsIn90Days(
  propertyId: string,
  referenceDateIso: string,
  allViolations: Violation[],
  excludeViolationId?: string
): number {
  const refMs = new Date(referenceDateIso).getTime();
  const windowMs = REPEAT_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return allViolations.filter((v) => {
    if (v.propertyId !== propertyId) return false;
    if (excludeViolationId && v.id === excludeViolationId) return false;
    if (v.status === "Dismissed") return false;
    const vMs = new Date(v.createdAt).getTime();
    return vMs <= refMs && refMs - vMs <= windowMs;
  }).length;
}

/**
 * Determines if a property is currently flagged as a Repeat Offender (2+ non-dismissed violations within any 90-day window up to referenceNow).
 */
export function isPropertyRepeatOffender(
  propertyId: string,
  allViolations: Violation[],
  referenceNow: Date = new Date()
): { isRepeat: boolean; recentCount: number } {
  const refMs = referenceNow.getTime();
  const windowMs = REPEAT_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const recent = allViolations.filter((v) => {
    if (v.propertyId !== propertyId) return false;
    if (v.status === "Dismissed") return false;
    const vMs = new Date(v.createdAt).getTime();
    return refMs - vMs <= windowMs;
  });
  return {
    isRepeat: recent.length >= 2,
    recentCount: recent.length,
  };
}

export function calculateFineBreakdown(
  category: ViolationCategory,
  severity: Severity,
  isRepeatOffender: boolean,
  waivedAmount = 0
): FineBreakdown {
  const entry = getFineScheduleEntry(category);
  const baseFine = entry.baseFine;
  const severityMultiplier = SEVERITY_MULTIPLIER[severity];
  const subtotal = Math.round(baseFine * severityMultiplier);
  const repeatMultiplier = isRepeatOffender ? REPEAT_MULTIPLIER : 1;
  const finalFine = subtotal * repeatMultiplier;
  const safeWaived = Math.min(Math.max(0, waivedAmount), finalFine);
  const netPayable = finalFine - safeWaived;

  const formulaText = isRepeatOffender
    ? `Base fine ${formatBDT(baseFine)} × ${severityMultiplier} (${severity}) × 2 (Repeat offender) = ${formatBDT(finalFine)}`
    : `Base fine ${formatBDT(baseFine)} × ${severityMultiplier} (${severity}) = ${formatBDT(finalFine)}`;

  return {
    baseFine,
    severity,
    severityMultiplier,
    subtotal,
    isRepeatOffender,
    repeatMultiplier,
    finalFine,
    waivedAmount: safeWaived,
    netPayable,
    formulaText,
  };
}

/**
 * Enforces the domain rule:
 * A fine can ONLY be issued after the cure period expires, OR immediately if severity is High.
 */
export function canIssueFine(
  violation: Pick<Violation, "severity" | "cureDeadline" | "status">,
  referenceNow: Date = new Date()
): { allowed: boolean; reason: string } {
  if (violation.status === "Resolved" || violation.status === "Dismissed") {
    return { allowed: false, reason: `Violation is already ${violation.status}.` };
  }
  if (violation.severity === "High") {
    return {
      allowed: true,
      reason: "High-severity violations qualify for immediate fine issuance without waiting for cure expiry.",
    };
  }
  const deadlineMs = new Date(violation.cureDeadline).getTime();
  if (referenceNow.getTime() > deadlineMs) {
    return {
      allowed: true,
      reason: "Cure period has expired; eligible for formal fine issuance.",
    };
  }
  const daysLeft = Math.max(
    1,
    Math.ceil((deadlineMs - referenceNow.getTime()) / (1000 * 60 * 60 * 24))
  );
  return {
    allowed: false,
    reason: `Fine cannot be issued yet: ${daysLeft} ${daysLeft === 1 ? "day" : "days"} remain in the ${violation.severity}-severity cure period (deadline ${formatDisplayDate(violation.cureDeadline)}). Only High-severity cases can be fined immediately.`,
  };
}

export interface NextPipelineAction {
  targetStatus: ViolationStatus;
  label: string;
  description: string;
  allowed: boolean;
  blockedReason?: string;
  requiresCollectFine?: boolean;
}

export function getAvailablePipelineActions(
  violation: Violation,
  role: UserRole,
  referenceNow: Date = new Date()
): NextPipelineAction[] {
  if (role === "Reviewer") return [];

  const actions: NextPipelineAction[] = [];

  if (role === "Admin" || role === "Inspector") {
    if (violation.status === "Detected") {
      actions.push({
        targetStatus: "Notice Sent",
        label: "Send Official Notice",
        description: "Issue formal notice letter and record delivery timestamp.",
        allowed: true,
      });
    } else if (violation.status === "Notice Sent") {
      actions.push({
        targetStatus: "Cure Period",
        label: "Start Cure Period Tracking",
        description: `Monitor compliance until ${formatDisplayDate(violation.cureDeadline)}.`,
        allowed: true,
      });
    } else if (violation.status === "Cure Period") {
      const fineCheck = canIssueFine(violation, referenceNow);
      actions.push({
        targetStatus: "Fine Issued",
        label: "Issue Fine",
        description: `Enforce ${formatBDT(violation.fineAmount)} penalty under ${violation.bylawRef.split("/")[0].trim()}.`,
        allowed: fineCheck.allowed,
        blockedReason: fineCheck.allowed ? undefined : fineCheck.reason,
      });
      actions.push({
        targetStatus: "Resolved",
        label: "Mark Cured & Resolved",
        description: "Property cured violation before fine escalation (৳0 fine).",
        allowed: true,
      });
    } else if (violation.status === "Fine Issued") {
      actions.push({
        targetStatus: "Resolved",
        label: "Record Payment & Resolve",
        description: `Mark ${formatBDT(violation.fineAmount - violation.waivedAmount)} collected and close case.`,
        allowed: true,
        requiresCollectFine: true,
      });
    }
  }

  return actions;
}

export const ROLE_PERMISSIONS: Record<
  UserRole,
  {
    label: string;
    shortDesc: string;
    canCreateViolation: boolean;
    canAdvanceStatus: boolean;
    canGenerateNotice: boolean;
    canSubmitAppeal: boolean;
    canDecideAppeal: boolean;
    canDeleteRecord: boolean;
    canExportReports: boolean;
  }
> = {
  Admin: {
    label: "HOA Committee Admin",
    shortDesc: "Full oversight: approve/reject appeals, manage violations, export & delete.",
    canCreateViolation: true,
    canAdvanceStatus: true,
    canGenerateNotice: true,
    canSubmitAppeal: false,
    canDecideAppeal: true,
    canDeleteRecord: true,
    canExportReports: true,
  },
  Inspector: {
    label: "Field Inspector",
    shortDesc: "Log violations on rounds, advance pipeline status, generate formal notices.",
    canCreateViolation: true,
    canAdvanceStatus: true,
    canGenerateNotice: true,
    canSubmitAppeal: false,
    canDecideAppeal: false,
    canDeleteRecord: false,
    canExportReports: true,
  },
  Resident: {
    label: "Resident / Homeowner",
    shortDesc: "View own property notices, deadlines & fines, download notices, submit appeals.",
    canCreateViolation: false,
    canAdvanceStatus: false,
    canGenerateNotice: true,
    canSubmitAppeal: true,
    canDecideAppeal: false,
    canDeleteRecord: false,
    canExportReports: false,
  },
  Reviewer: {
    label: "Municipality Reviewer",
    shortDesc: "Read-only compliance & audit oversight for city corporation verification.",
    canCreateViolation: false,
    canAdvanceStatus: false,
    canGenerateNotice: true,
    canSubmitAppeal: false,
    canDecideAppeal: false,
    canDeleteRecord: false,
    canExportReports: true,
  },
};
