export type ViolationCategory =
  | "Illegal Extension"
  | "Blocked Drain/Footpath"
  | "Waste Dumping"
  | "Noise"
  | "Unapproved Signage"
  | "Illegal Parking"
  | "Construction Debris"
  | "Encroachment"
  | "Water Wastage"
  | "Other";

export type Severity = "Low" | "Medium" | "High";

export type ViolationStatus =
  | "Detected"
  | "Notice Sent"
  | "Cure Period"
  | "Fine Issued"
  | "Appealed"
  | "Resolved"
  | "Dismissed";

export type UserRole = "Admin" | "Inspector" | "Resident" | "Reviewer";

export type BlockId = "Block A" | "Block B" | "Block C" | "Block D";

export interface BlockInfo {
  id: BlockId;
  name: string;
  zone: string;
  inspectorName: string;
  totalPlots: number;
}

export interface Resident {
  id: string;
  name: string;
  email: string;
  phone: string;
  memberSince: string;
  propertyIds: string[];
}

export interface Property {
  id: string;
  code: string;
  block: BlockId;
  address: string;
  road: string;
  unitType: "Residential Villa" | "Apartment Unit" | "Duplex" | "Corner Plot";
  residentId: string;
  areaSqFt: number;
}

export interface FineScheduleEntry {
  category: ViolationCategory;
  baseFine: number;
  lowFine: number;
  mediumFine: number;
  highFine: number;
  bylawRef: string;
  description: string;
}

export interface FineBreakdown {
  baseFine: number;
  severity: Severity;
  severityMultiplier: number;
  subtotal: number;
  isRepeatOffender: boolean;
  repeatMultiplier: number;
  finalFine: number;
  waivedAmount: number;
  netPayable: number;
  formulaText: string;
}

export interface AppealRecord {
  id: string;
  violationId: string;
  propertyId: string;
  residentId: string;
  residentName: string;
  reason: string;
  submittedAt: string;
  status: "Pending" | "Approved" | "Rejected";
  decisionNote?: string;
  decidedBy?: string;
  decidedAt?: string;
  resolutionType?: "Waived 100%" | "Reduced 50%" | "Rejected";
}

export interface Violation {
  id: string;
  propertyId: string;
  residentId: string;
  block: BlockId;
  category: ViolationCategory;
  severity: Severity;
  status: ViolationStatus;
  description: string;
  locationNote: string;
  bylawRef: string;
  createdAt: string;
  cureDays: number;
  cureDeadline: string;
  noticeSentAt?: string;
  noticeRef?: string;
  fineIssuedAt?: string;
  resolvedAt?: string;
  dismissedAt?: string;
  dismissReason?: string;
  baseFine: number;
  severityMultiplier: number;
  isRepeatOffense: boolean;
  repeatMultiplier: number;
  fineAmount: number;
  waivedAmount: number;
  fineCollected: number;
  reportedBy: string;
  aiSuggestedSeverity?: Severity;
  aiSeverityReason?: string;
  appealId?: string;
}

export type AuditAction =
  | "VIOLATION_CREATED"
  | "STATUS_CHANGED"
  | "NOTICE_GENERATED"
  | "FINE_ISSUED"
  | "FINE_COLLECTED"
  | "APPEAL_SUBMITTED"
  | "APPEAL_APPROVED"
  | "APPEAL_REJECTED"
  | "VIOLATION_DISMISSED"
  | "VIOLATION_DELETED"
  | "DATA_RESET";

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole | "System";
  action: AuditAction;
  entityType: "Violation" | "Appeal" | "Property" | "System";
  entityId: string;
  summary: string;
  oldValue: string;
  newValue: string;
}

export interface CivicStoreData {
  version: number;
  seededAt: string;
  blocks: BlockInfo[];
  properties: Property[];
  residents: Resident[];
  violations: Violation[];
  appeals: AppealRecord[];
  auditLog: AuditEntry[];
}
