import {
  APPEAL_WINDOW_DAYS,
  addDaysIso,
  calculateFineBreakdown,
  formatBDT,
  formatDisplayDate,
  getRelativeDeadlineInfo,
  isPropertyRepeatOffender,
} from "@/lib/domain/rules";
import type {
  BlockId,
  BlockInfo,
  Property,
  Resident,
  Severity,
  Violation,
  ViolationCategory,
} from "@/lib/domain/types";

export interface SeveritySuggestion {
  severity: Severity;
  reason: string;
  confidence: "High" | "Medium";
  engine: "local-rules" | "llm";
}

const HIGH_KEYWORDS = [
  "blocked main drain",
  "main drain",
  "culvert",
  "fire",
  "hazard",
  "danger",
  "emergency",
  "collapse",
  "structural",
  "sewage",
  "repeat",
  "permanent",
  "concrete",
  "ambulance",
  "flood",
  "unsafe",
  "illegal construction",
  "footpath completely",
];

const MEDIUM_KEYWORDS = [
  "footpath",
  "debris",
  "construction",
  "midnight",
  "11:",
  "loud",
  "generator",
  "garbage",
  "waste",
  "encroach",
  "overflow",
  "sand",
  "double-parked",
  "sidewalk",
  "scaffolding",
];

const CATEGORY_DEFAULT_SEVERITY: Record<ViolationCategory, Severity> = {
  "Illegal Extension": "High",
  Encroachment: "High",
  "Blocked Drain/Footpath": "Medium",
  "Construction Debris": "Medium",
  "Waste Dumping": "Medium",
  Noise: "Medium",
  "Water Wastage": "Low",
  "Illegal Parking": "Low",
  "Unapproved Signage": "Low",
  Other: "Low",
};

/**
 * Local zero-API-key AI severity suggestion engine.
 */
export function suggestSeverityLocal(
  category: ViolationCategory,
  description: string,
  isRepeatProperty = false
): SeveritySuggestion {
  const text = description.toLowerCase().trim();

  if (isRepeatProperty) {
    return {
      severity: "High",
      reason: "Property is a flagged repeat offender within 90 days — escalated severity recommended.",
      confidence: "High",
      engine: "local-rules",
    };
  }

  for (const kw of HIGH_KEYWORDS) {
    if (text.includes(kw)) {
      return {
        severity: "High",
        reason: `Detected high-risk keyword "${kw}" indicating public safety, drainage, or structural hazard.`,
        confidence: "High",
        engine: "local-rules",
      };
    }
  }

  for (const kw of MEDIUM_KEYWORDS) {
    if (text.includes(kw)) {
      return {
        severity: "Medium",
        reason: `Detected community-impact keyword "${kw}" matching a 7-day cure enforcement tier.`,
        confidence: "High",
        engine: "local-rules",
      };
    }
  }

  const fallback = CATEGORY_DEFAULT_SEVERITY[category];
  return {
    severity: fallback,
    reason: `Standard bylaw baseline for "${category}" violations (${fallback === "High" ? "3-day" : fallback === "Medium" ? "7-day" : "14-day"} cure window).`,
    confidence: text.length > 15 ? "Medium" : "High",
    engine: "local-rules",
  };
}

export interface DraftedNotice {
  noticeRef: string;
  banglaGreeting: string;
  subjectLine: string;
  openingParagraph: string;
  violationSummary: string;
  cureRequirement: string;
  fineClause: string;
  appealInstructions: string;
  closingLine: string;
  appealDeadline: string;
  engine: "local-rules" | "llm";
}

/**
 * Smart Notice Drafting Engine (English formal notice + Bangla greeting line).
 */
export function draftFormalNoticeLocal(
  violation: Violation,
  property: Property,
  resident: Resident
): DraftedNotice {
  const noticeRef = violation.noticeRef ?? `CN-NTC-${violation.id.slice(-3)}`;
  const fine = calculateFineBreakdown(
    violation.category,
    violation.severity,
    violation.isRepeatOffense,
    violation.waivedAmount
  );
  const appealDeadline = formatDisplayDate(
    addDaysIso(violation.fineIssuedAt ?? violation.cureDeadline, APPEAL_WINDOW_DAYS)
  );

  const banglaGreeting = `আসসালামু আলাইকুম, সম্মানিত ${resident.name} (প্লট ${property.code}, ${property.block}),`;

  const subjectLine = `OFFICIAL VIOLATION NOTICE [${noticeRef}]: ${violation.category} — ${property.code}`;

  const openingParagraph =
    violation.severity === "High"
      ? `Following an on-site field inspection on ${formatDisplayDate(violation.createdAt)} by ${violation.reportedBy}, the CivicNest Housing Society Committee has recorded a High-severity property compliance violation at ${property.address}. Because this matter impacts shared safety or municipal infrastructure, immediate corrective action is required.`
      : `Following a routine society inspection on ${formatDisplayDate(violation.createdAt)} by ${violation.reportedBy}, the CivicNest Housing Society Committee respectfully brings to your attention a documented compliance violation at ${property.address}. We request your prompt cooperation to uphold our shared neighborhood standards.`;

  const violationSummary = `Recorded Category: ${violation.category} (${violation.severity} Severity). Location: ${violation.locationNote || property.address}. Details: ${violation.description} Applicable Governance Reference: ${violation.bylawRef}.`;

  const cureRequirement = `You are granted a statutory cure period of ${violation.cureDays} days, ending on ${formatDisplayDate(violation.cureDeadline)}, to rectify this condition completely and notify the HOA Estate Office for verification inspection.`;

  const fineClause = violation.isRepeatOffense
    ? `REPEAT-OFFENDER NOTICE: Because this property has a prior documented violation within the past 90 days, the published HOA Repeat-Offender Rule (2× penalty) applies. Failure to cure by ${formatDisplayDate(violation.cureDeadline)}${violation.severity === "High" ? " (or immediately for High-severity infractions)" : ""} results in a scheduled fine of ${formatBDT(fine.finalFine)} (${fine.formulaText}).`
    : `Failure to rectify the violation by ${formatDisplayDate(violation.cureDeadline)}${violation.severity === "High" ? " (or immediately under High-severity provisions)" : ""} will trigger an enforceable fine of ${formatBDT(fine.finalFine)} calculated transparently from the published HOA Fine Schedule (${fine.formulaText}).`;

  const appealInstructions = `Right to Appeal: If you believe this notice was issued in error or require a hardship review, you may submit a formal written appeal with supporting reasons through the CivicNest Resident Portal (/resident) on or before ${appealDeadline} (within ${APPEAL_WINDOW_DAYS} days of fine issuance). Submitting an appeal immediately pauses further fine escalation until the HOA Committee issues a written human-reviewed decision.`;

  const closingLine =
    "Thank you for helping keep our society clean, safe, and fair for every family. No fine is finalized without human committee approval.";

  return {
    noticeRef,
    banglaGreeting,
    subjectLine,
    openingParagraph,
    violationSummary,
    cureRequirement,
    fineClause,
    appealInstructions,
    closingLine,
    appealDeadline,
    engine: "local-rules",
  };
}

export interface ResidentAssistantMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}

/**
 * Grounded Resident Assistant answering questions strictly from the resident's live records.
 */
export function answerResidentQuery(
  query: string,
  resident: Resident,
  properties: Property[],
  violations: Violation[],
  referenceNow: Date = new Date()
): string {
  const q = query.toLowerCase();
  const myProps = properties.filter((p) => p.residentId === resident.id);
  const myPropMap = new Map(myProps.map((p) => [p.id, p]));
  const myViolations = violations.filter((v) => v.residentId === resident.id);
  const openViolations = myViolations.filter(
    (v) => v.status !== "Resolved" && v.status !== "Dismissed"
  );
  const finedViolations = myViolations.filter((v) => v.status === "Fine Issued");
  const appealedViolations = myViolations.filter((v) => v.status === "Appealed");

  const totalDue = finedViolations.reduce(
    (sum, v) => sum + Math.max(0, v.fineAmount - v.waivedAmount - v.fineCollected),
    0
  );

  if (q.includes("fine") || q.includes("pay") || q.includes("amount") || q.includes("how much") || q.includes("taka")) {
    if (finedViolations.length === 0 && appealedViolations.length === 0) {
      return `Assalamu Alaikum ${resident.name}. Good news — you currently have ৳0 in active unpaid fines across your ${myProps.length} properties (${myProps.map((p) => p.code).join(", ")}).`;
    }
    const lines = finedViolations.map((v) => {
      const prop = myPropMap.get(v.propertyId);
      const net = v.fineAmount - v.waivedAmount - v.fineCollected;
      return `• ${v.id} (${prop?.code ?? v.propertyId} — ${v.category}): ${formatBDT(net)}${v.isRepeatOffense ? " [includes 2× repeat-offender rule]" : ""}`;
    });
    const appealNote =
      appealedViolations.length > 0
        ? ` Additionally, ${appealedViolations.length} case (${appealedViolations.map((v) => v.id).join(", ")}) is currently Appealed with fine escalation paused.`
        : "";
    return `You have ${finedViolations.length} fined violation(s) totaling ${formatBDT(totalDue)} currently payable:\n${lines.join("\n")}${appealNote}`;
  }

  if (q.includes("deadline") || q.includes("when") || q.includes("cure") || q.includes("due")) {
    if (openViolations.length === 0) {
      return `You have no active compliance deadlines right now — all recorded items for ${myProps.map((p) => p.code).join(", ")} are closed.`;
    }
    const lines = openViolations.map((v) => {
      const prop = myPropMap.get(v.propertyId);
      const rel = getRelativeDeadlineInfo(v.cureDeadline, v.status, referenceNow);
      return `• ${v.id} (${prop?.code ?? v.propertyId} · ${v.status}): Cure deadline ${formatDisplayDate(v.cureDeadline)} (${rel.label}).`;
    });
    return `Here are your active compliance deadlines:\n${lines.join("\n")}\nRemember: appeals must be submitted within ${APPEAL_WINDOW_DAYS} days of fine issuance.`;
  }

  if (q.includes("appeal") || q.includes("contest") || q.includes("dispute") || q.includes("waive")) {
    if (finedViolations.length > 0) {
      return `To file an appeal: click the "Submit Appeal" button next to ${finedViolations[0].id} (or any Fine Issued case) right here on your Resident Portal, write your explanation, and submit. Filing immediately moves the status to "Appealed" and pauses fine escalation until an HOA Committee Admin approves (waiving/reducing the fine) or rejects it with a written audit record.`;
    }
    if (appealedViolations.length > 0) {
      return `Your appeal on ${appealedViolations.map((v) => v.id).join(", ")} is already submitted and under HOA Committee Admin review. Fine escalation is paused while pending.`;
    }
    return `You don't currently have a fined violation requiring an appeal. Whenever a fine is issued, a "Submit Appeal" button appears directly on that violation card — filing pauses escalation and sends your case straight to the HOA Committee Admin queue.`;
  }

  if (q.includes("why") || q.includes("reason") || q.includes("bylaw") || q.includes("repeat")) {
    if (openViolations.length === 0) {
      return `You have no active open violations. Your past closed record count is ${myViolations.length}.`;
    }
    const lines = openViolations.map((v) => {
      const prop = myPropMap.get(v.propertyId);
      const breakdown = calculateFineBreakdown(v.category, v.severity, v.isRepeatOffense, v.waivedAmount);
      return `• ${v.id} (${prop?.code} — ${v.category}, ${v.severity}): "${v.description}" Cited under ${v.bylawRef}. Formula: ${breakdown.formulaText}.`;
    });
    return `Here is why your active notices/fines were issued:\n${lines.join("\n")}`;
  }

  return `Assalamu Alaikum ${resident.name}. You own ${myProps.map((p) => p.code).join(" & ")}. Summary: ${openViolations.length} open violation(s), ${finedViolations.length} fined (${formatBDT(totalDue)} payable), and ${appealedViolations.length} appeal(s) pending. Try asking "What is my fine?", "What is my deadline?", "Why was I fined?", or "How do I appeal?".`;
}

export interface BlockRiskInsight {
  block: BlockId;
  blockName: string;
  inspectorName: string;
  riskScore: number;
  riskLevel: "Critical" | "Elevated" | "Stable";
  openCount: number;
  overdueCount: number;
  repeatPropertyCount: number;
  highSeverityOpen: number;
  suggestedAction: string;
}

/**
 * Dashboard AI Risk Insight ranking blocks by overdue + repeat + high-severity violations.
 */
export function computeBlockRiskInsights(
  blocks: BlockInfo[],
  properties: Property[],
  violations: Violation[],
  referenceNow: Date = new Date()
): BlockRiskInsight[] {
  return blocks
    .map((block) => {
      const blockProps = properties.filter((p) => p.block === block.id);
      const blockViolations = violations.filter((v) => v.block === block.id);
      const open = blockViolations.filter(
        (v) => v.status !== "Resolved" && v.status !== "Dismissed"
      );
      const overdue = open.filter(
        (v) => getRelativeDeadlineInfo(v.cureDeadline, v.status, referenceNow).isOverdue
      );
      const highOpen = open.filter((v) => v.severity === "High");
      const repeatProps = blockProps.filter(
        (p) => isPropertyRepeatOffender(p.id, violations, referenceNow).isRepeat
      );

      const riskScore =
        overdue.length * 30 + repeatProps.length * 25 + highOpen.length * 20 + open.length * 8;

      const riskLevel: BlockRiskInsight["riskLevel"] =
        riskScore >= 85 ? "Critical" : riskScore >= 45 ? "Elevated" : "Stable";

      let suggestedAction = "Continue weekly preventive walkthroughs with block inspector.";
      if (overdue.length > 0 && repeatProps.length > 0) {
        suggestedAction = `Dispatch ${block.inspectorName} to ${repeatProps.map((p) => p.code).join(", ")} and escalate ${overdue.length} overdue case(s) for fine issuance.`;
      } else if (overdue.length > 0) {
        suggestedAction = `Review ${overdue.length} overdue cure deadline(s) in ${block.id} and issue formal follow-up notices today.`;
      } else if (highOpen.length > 0) {
        suggestedAction = `Prioritize ${highOpen.length} High-severity inspection(s) in ${block.id} for immediate safety clearance.`;
      } else if (open.length > 0) {
        suggestedAction = `Send friendly cure-period reminders to ${open.length} resident(s) ahead of upcoming deadlines.`;
      }

      return {
        block: block.id,
        blockName: block.name,
        inspectorName: block.inspectorName,
        riskScore,
        riskLevel,
        openCount: open.length,
        overdueCount: overdue.length,
        repeatPropertyCount: repeatProps.length,
        highSeverityOpen: highOpen.length,
        suggestedAction,
      };
    })
    .sort((a, b) => b.riskScore - a.riskScore);
}
