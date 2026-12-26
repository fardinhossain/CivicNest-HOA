import {
  addDaysIso,
  calculateCureDeadline,
  calculateFineBreakdown,
  getFineScheduleEntry,
} from "@/lib/domain/rules";
import type {
  AppealRecord,
  AuditEntry,
  BlockInfo,
  CivicStoreData,
  Property,
  Resident,
  Severity,
  Violation,
  ViolationCategory,
  ViolationStatus,
} from "@/lib/domain/types";

export const STORE_VERSION = 1;
export const SEED_REFERENCE_DATE = "2026-12-26T10:00:00.000Z";

function daysAgoIso(days: number, hourUtc = 6): string {
  const d = new Date(SEED_REFERENCE_DATE);
  d.setUTCDate(d.getUTCDate() - days);
  d.setUTCHours(hourUtc, 15, 0, 0);
  return d.toISOString();
}

export const SEED_BLOCKS: BlockInfo[] = [
  {
    id: "Block A",
    name: "Gulshan North Enclave",
    zone: "DNCC Ward 19 · North Sector",
    inspectorName: "Insp. Mahmud Karim",
    totalPlots: 6,
  },
  {
    id: "Block B",
    name: "Lakeview Crescent",
    zone: "DNCC Ward 19 · Lakeside",
    inspectorName: "Insp. Farzana Haque",
    totalPlots: 6,
  },
  {
    id: "Block C",
    name: "Parkside Avenue",
    zone: "DNCC Ward 19 · Central Park",
    inspectorName: "Insp. Tanvir Ahmed",
    totalPlots: 6,
  },
  {
    id: "Block D",
    name: "East Bazaar Perimeter",
    zone: "DNCC Ward 19 · Commercial Edge",
    inspectorName: "Insp. Mahmud Karim",
    totalPlots: 6,
  },
];

export const SEED_RESIDENTS: Resident[] = [
  {
    id: "RES-01",
    name: "Tariqul Islam",
    email: "tariqul.islam@example-hoa.bd",
    phone: "+880 1700-000101",
    memberSince: "2019-03-15",
    propertyIds: ["PROP-A101", "PROP-B202"],
  },
  {
    id: "RES-02",
    name: "Farhana Rahman",
    email: "farhana.rahman@example-hoa.bd",
    phone: "+880 1700-000102",
    memberSince: "2020-07-01",
    propertyIds: ["PROP-A102", "PROP-C301"],
  },
  {
    id: "RES-03",
    name: "Mahmudul Hasan",
    email: "mahmudul.hasan@example-hoa.bd",
    phone: "+880 1700-000103",
    memberSince: "2018-11-20",
    propertyIds: ["PROP-A103", "PROP-D401"],
  },
  {
    id: "RES-04",
    name: "Nusrat Jahan",
    email: "nusrat.jahan@example-hoa.bd",
    phone: "+880 1700-000104",
    memberSince: "2021-02-10",
    propertyIds: ["PROP-A104", "PROP-B201"],
  },
  {
    id: "RES-05",
    name: "Kamrul Ahsan",
    email: "kamrul.ahsan@example-hoa.bd",
    phone: "+880 1700-000105",
    memberSince: "2017-08-05",
    propertyIds: ["PROP-B204", "PROP-A105"],
  },
  {
    id: "RES-06",
    name: "Sadia Afrin",
    email: "sadia.afrin@example-hoa.bd",
    phone: "+880 1700-000106",
    memberSince: "2022-01-12",
    propertyIds: ["PROP-A106", "PROP-C302"],
  },
  {
    id: "RES-07",
    name: "Rafiqul Alam",
    email: "rafiqul.alam@example-hoa.bd",
    phone: "+880 1700-000107",
    memberSince: "2019-09-25",
    propertyIds: ["PROP-B203", "PROP-C303"],
  },
  {
    id: "RES-08",
    name: "Tahmina Akter",
    email: "tahmina.akter@example-hoa.bd",
    phone: "+880 1700-000108",
    memberSince: "2021-06-18",
    propertyIds: ["PROP-B205", "PROP-D403"],
  },
  {
    id: "RES-09",
    name: "Shahriar Kabir",
    email: "shahriar.kabir@example-hoa.bd",
    phone: "+880 1700-000109",
    memberSince: "2018-04-30",
    propertyIds: ["PROP-D402", "PROP-B206"],
  },
  {
    id: "RES-10",
    name: "Nasreen Sultana",
    email: "nasreen.sultana@example-hoa.bd",
    phone: "+880 1700-000110",
    memberSince: "2020-10-14",
    propertyIds: ["PROP-C304", "PROP-D404"],
  },
  {
    id: "RES-11",
    name: "Ziaur Chowdhury",
    email: "ziaur.chowdhury@example-hoa.bd",
    phone: "+880 1700-000111",
    memberSince: "2023-03-08",
    propertyIds: ["PROP-C305", "PROP-D405"],
  },
  {
    id: "RES-12",
    name: "Rubina Yasmin",
    email: "rubina.yasmin@example-hoa.bd",
    phone: "+880 1700-000112",
    memberSince: "2022-05-22",
    propertyIds: ["PROP-C306", "PROP-D406"],
  },
];

export const SEED_PROPERTIES: Property[] = [
  // Block A (6)
  { id: "PROP-A101", code: "A-101", block: "Block A", road: "Road 104", address: "House 14, Road 104, Block A, Gulshan North, Dhaka 1212", unitType: "Residential Villa", residentId: "RES-01", areaSqFt: 4200 },
  { id: "PROP-A102", code: "A-102", block: "Block A", road: "Road 104", address: "House 16, Road 104, Block A, Gulshan North, Dhaka 1212", unitType: "Duplex", residentId: "RES-02", areaSqFt: 3400 },
  { id: "PROP-A103", code: "A-103", block: "Block A", road: "Road 106", address: "Apt 4B, House 22, Road 106, Block A, Dhaka 1212", unitType: "Apartment Unit", residentId: "RES-03", areaSqFt: 2450 },
  { id: "PROP-A104", code: "A-104", block: "Block A", road: "Road 106", address: "House 28, Road 106, Block A, Gulshan North, Dhaka 1212", unitType: "Corner Plot", residentId: "RES-04", areaSqFt: 5100 },
  { id: "PROP-A105", code: "A-105", block: "Block A", road: "Road 108", address: "Apt 7A, House 09, Road 108, Block A, Dhaka 1212", unitType: "Apartment Unit", residentId: "RES-05", areaSqFt: 2600 },
  { id: "PROP-A106", code: "A-106", block: "Block A", road: "Road 108", address: "House 11, Road 108, Block A, Gulshan North, Dhaka 1212", unitType: "Duplex", residentId: "RES-06", areaSqFt: 3250 },

  // Block B (6)
  { id: "PROP-B201", code: "B-201", block: "Block B", road: "Lake Drive 2", address: "House 04, Lake Drive 2, Block B, Dhaka 1212", unitType: "Residential Villa", residentId: "RES-04", areaSqFt: 4600 },
  { id: "PROP-B202", code: "B-202", block: "Block B", road: "Lake Drive 2", address: "Apt 3C, House 08, Lake Drive 2, Block B, Dhaka 1212", unitType: "Apartment Unit", residentId: "RES-01", areaSqFt: 2300 },
  { id: "PROP-B203", code: "B-203", block: "Block B", road: "Lake Drive 4", address: "House 15, Lake Drive 4, Block B, Dhaka 1212", unitType: "Duplex", residentId: "RES-07", areaSqFt: 3500 },
  { id: "PROP-B204", code: "B-204", block: "Block B", road: "Lake Drive 4", address: "House 19, Lake Drive 4, Block B, Dhaka 1212", unitType: "Corner Plot", residentId: "RES-05", areaSqFt: 5400 },
  { id: "PROP-B205", code: "B-205", block: "Block B", road: "Lake Drive 6", address: "Apt 5D, House 23, Lake Drive 6, Block B, Dhaka 1212", unitType: "Apartment Unit", residentId: "RES-08", areaSqFt: 2150 },
  { id: "PROP-B206", code: "B-206", block: "Block B", road: "Lake Drive 6", address: "House 27, Lake Drive 6, Block B, Dhaka 1212", unitType: "Residential Villa", residentId: "RES-09", areaSqFt: 4050 },

  // Block C (6)
  { id: "PROP-C301", code: "C-301", block: "Block C", road: "Park Lane 1", address: "House 03, Park Lane 1, Block C, Dhaka 1212", unitType: "Duplex", residentId: "RES-02", areaSqFt: 3100 },
  { id: "PROP-C302", code: "C-302", block: "Block C", road: "Park Lane 1", address: "Apt 2A, House 07, Park Lane 1, Block C, Dhaka 1212", unitType: "Apartment Unit", residentId: "RES-06", areaSqFt: 2200 },
  { id: "PROP-C303", code: "C-303", block: "Block C", road: "Park Lane 3", address: "House 12, Park Lane 3, Block C, Dhaka 1212", unitType: "Residential Villa", residentId: "RES-07", areaSqFt: 4400 },
  { id: "PROP-C304", code: "C-304", block: "Block C", road: "Park Lane 3", address: "Apt 6B, House 18, Park Lane 3, Block C, Dhaka 1212", unitType: "Apartment Unit", residentId: "RES-10", areaSqFt: 2550 },
  { id: "PROP-C305", code: "C-305", block: "Block C", road: "Park Lane 5", address: "House 24, Park Lane 5, Block C, Dhaka 1212", unitType: "Duplex", residentId: "RES-11", areaSqFt: 3300 },
  { id: "PROP-C306", code: "C-306", block: "Block C", road: "Park Lane 5", address: "House 30, Park Lane 5, Block C, Dhaka 1212", unitType: "Corner Plot", residentId: "RES-12", areaSqFt: 4850 },

  // Block D (6)
  { id: "PROP-D401", code: "D-401", block: "Block D", road: "Bazaar Link 1", address: "House 02, Bazaar Link 1, Block D, Dhaka 1212", unitType: "Corner Plot", residentId: "RES-03", areaSqFt: 4900 },
  { id: "PROP-D402", code: "D-402", block: "Block D", road: "Bazaar Link 1", address: "House 06, Bazaar Link 1, Block D, Dhaka 1212", unitType: "Residential Villa", residentId: "RES-09", areaSqFt: 4300 },
  { id: "PROP-D403", code: "D-403", block: "Block D", road: "Bazaar Link 2", address: "Apt 1B, House 10, Bazaar Link 2, Block D, Dhaka 1212", unitType: "Apartment Unit", residentId: "RES-08", areaSqFt: 2050 },
  { id: "PROP-D404", code: "D-404", block: "Block D", road: "Bazaar Link 2", address: "House 14, Bazaar Link 2, Block D, Dhaka 1212", unitType: "Duplex", residentId: "RES-10", areaSqFt: 3600 },
  { id: "PROP-D405", code: "D-405", block: "Block D", road: "Bazaar Link 3", address: "Apt 4A, House 20, Bazaar Link 3, Block D, Dhaka 1212", unitType: "Apartment Unit", residentId: "RES-11", areaSqFt: 2400 },
  { id: "PROP-D406", code: "D-406", block: "Block D", road: "Bazaar Link 3", address: "House 26, Bazaar Link 3, Block D, Dhaka 1212", unitType: "Corner Plot", residentId: "RES-12", areaSqFt: 5200 },
];

interface ViolationSeedSpec {
  id: string;
  propertyId: string;
  category: ViolationCategory;
  severity: Severity;
  status: ViolationStatus;
  description: string;
  locationNote: string;
  daysAgo: number;
  reportedBy: string;
  isRepeat: boolean;
  waivedAmount?: number;
  collected?: boolean;
  dismissReason?: string;
  appeal?: {
    id: string;
    reason: string;
    daysAgoSubmitted: number;
    status: "Pending" | "Approved" | "Rejected";
    decisionNote?: string;
    decidedBy?: string;
  };
}

const VIOLATION_SPECS: ViolationSeedSpec[] = [
  // 1. PROP-A101 (Tariqul Islam) - Earlier resolved violation (establishes 90-day repeat history!)
  {
    id: "VIO-2026-001",
    propertyId: "PROP-A101",
    category: "Illegal Parking",
    severity: "Low",
    status: "Resolved",
    description: "SUV parked overnight across shared fire hydrant access gate on Road 104.",
    locationNote: "Front east gate, Road 104",
    daysAgo: 42,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: false,
    collected: true,
  },
  // 2. PROP-A101 (Tariqul Islam) - Repeat offense! Fine Issued -> Demo resident can appeal immediately!
  {
    id: "VIO-2026-002",
    propertyId: "PROP-A101",
    category: "Blocked Drain/Footpath",
    severity: "High",
    status: "Fine Issued",
    description: "Stacked paving tiles and garden planters completely blocking main stormwater drain inlet and footpath.",
    locationNote: "South-west drainage grate along Road 104",
    daysAgo: 6,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: true,
  },
  // 3. PROP-B202 (Tariqul Islam) - Fine Issued -> Second appealable case for Demo Resident!
  {
    id: "VIO-2026-003",
    propertyId: "PROP-B202",
    category: "Noise",
    severity: "Medium",
    status: "Fine Issued",
    description: "Unmuffled standby diesel generator operated past 11:30 PM for three consecutive nights exceeding 75 dB.",
    locationNote: "Ground floor generator bay, House 08",
    daysAgo: 12,
    reportedBy: "Insp. Farzana Haque",
    isRepeat: false,
  },
  // 4. PROP-B204 (Kamrul Ahsan) - Earlier violation (repeat history)
  {
    id: "VIO-2026-004",
    propertyId: "PROP-B204",
    category: "Waste Dumping",
    severity: "Medium",
    status: "Resolved",
    description: "Commercial packaging cartons dumped beside lakeside community bench outside scheduled collection hours.",
    locationNote: "Lake Drive 4 corner verge",
    daysAgo: 35,
    reportedBy: "Insp. Farzana Haque",
    isRepeat: false,
    collected: true,
  },
  // 5. PROP-B204 (Kamrul Ahsan) - Repeat offense! Appealed (Pending Admin decision!)
  {
    id: "VIO-2026-005",
    propertyId: "PROP-B204",
    category: "Construction Debris",
    severity: "High",
    status: "Appealed",
    description: "Uncovered brick chips and wet mortar left on public carriageway after rooftop renovation, causing drainage siltation.",
    locationNote: "Lake Drive 4 carriageway outside main gate",
    daysAgo: 9,
    reportedBy: "Insp. Farzana Haque",
    isRepeat: true,
    appeal: {
      id: "APL-2026-001",
      reason: "Our contractor experienced a 48-hour truck breakdown during rain. All debris was cleared on Dec 22 and receipts from DNCC haulage are ready for inspection.",
      daysAgoSubmitted: 2,
      status: "Pending",
    },
  },
  // 6. PROP-D402 (Shahriar Kabir) - Earlier violation (repeat history)
  {
    id: "VIO-2026-006",
    propertyId: "PROP-D402",
    category: "Unapproved Signage",
    severity: "Low",
    status: "Resolved",
    description: "Illuminated commercial LED signboard mounted on residential perimeter wall without HOA architectural clearance.",
    locationNote: "North compound wall facing Bazaar Link 1",
    daysAgo: 50,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: false,
    collected: true,
  },
  // 7. PROP-D402 (Shahriar Kabir) - Repeat offense! Overdue in Cure Period (eligible to Issue Fine!)
  {
    id: "VIO-2026-007",
    propertyId: "PROP-D402",
    category: "Illegal Extension",
    severity: "Medium",
    status: "Cure Period",
    description: "Steel-frame awning and covered storage room extended 4.5 ft beyond approved building setback onto side lane.",
    locationNote: "East setback corridor, House 06",
    daysAgo: 11,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: true,
  },
  // 8. PROP-D401 (Mahmudul Hasan) - Appealed (Second Pending Appeal for Admin!)
  {
    id: "VIO-2026-008",
    propertyId: "PROP-D401",
    category: "Encroachment",
    severity: "High",
    status: "Appealed",
    description: "Private security guard booth constructed 3 feet onto society pedestrian footpath reserve.",
    locationNote: "Main entrance corner, Bazaar Link 1",
    daysAgo: 14,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: false,
    appeal: {
      id: "APL-2026-002",
      reason: "The temporary fiberglass booth was positioned after last month's break-in alert while awaiting committee approval. We commit to relocating it inside the gate within 5 days.",
      daysAgoSubmitted: 1,
      status: "Pending",
    },
  },
  // 9. PROP-A104 (Nusrat Jahan) - Cure Period (ACTIVE, NOT overdue -> tests guardrail!)
  {
    id: "VIO-2026-009",
    propertyId: "PROP-A104",
    category: "Water Wastage",
    severity: "Medium",
    status: "Cure Period",
    description: "Overhead water reservoir overflowing onto Road 106 daily between 7 AM and 9 AM due to faulty float valve.",
    locationNote: "North-east roof drainpipe",
    daysAgo: 3,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: false,
  },
  // 10. PROP-C303 (Rafiqul Alam) - Cure Period (ACTIVE Low severity, 11 days left -> tests guardrail!)
  {
    id: "VIO-2026-010",
    propertyId: "PROP-C303",
    category: "Unapproved Signage",
    severity: "Low",
    status: "Cure Period",
    description: "Oversized tutoring banner hung across front boundary railings facing Park Lane 3.",
    locationNote: "Front boundary grille",
    daysAgo: 3,
    reportedBy: "Insp. Tanvir Ahmed",
    isRepeat: false,
  },
  // 11. PROP-D404 (Nasreen Sultana) - Cure Period OVERDUE (Medium, created 10 days ago, 7-day cure expired!)
  {
    id: "VIO-2026-011",
    propertyId: "PROP-D404",
    category: "Waste Dumping",
    severity: "Medium",
    status: "Cure Period",
    description: "Open organic kitchen waste bags placed beside transformer enclosure attracting stray animals and odor.",
    locationNote: "Bazaar Link 2 transformer bay",
    daysAgo: 10,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: false,
  },
  // 12. PROP-B205 (Tahmina Akter) - Fine Issued (Overdue unpaid fine)
  {
    id: "VIO-2026-012",
    propertyId: "PROP-B205",
    category: "Illegal Parking",
    severity: "Medium",
    status: "Fine Issued",
    description: "Two commercial delivery vans regularly double-parked in emergency ambulance turning bay.",
    locationNote: "Lake Drive 6 cul-de-sac",
    daysAgo: 16,
    reportedBy: "Insp. Farzana Haque",
    isRepeat: false,
  },
  // 13. PROP-D406 (Rubina Yasmin) - Fine Issued (High severity immediate fine)
  {
    id: "VIO-2026-013",
    propertyId: "PROP-D406",
    category: "Blocked Drain/Footpath",
    severity: "High",
    status: "Fine Issued",
    description: "Concrete ramp poured directly over municipal stormwater culvert blocking water runoff during rain.",
    locationNote: "Driveway apron, Bazaar Link 3",
    daysAgo: 8,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: false,
  },
  // 14. PROP-A102 (Farhana Rahman) - Notice Sent (fresh)
  {
    id: "VIO-2026-014",
    propertyId: "PROP-A102",
    category: "Construction Debris",
    severity: "Medium",
    status: "Notice Sent",
    description: "Sand pile and scaffolding planks occupying half of pedestrian sidewalk without safety barricades.",
    locationNote: "Front sidewalk, Road 104",
    daysAgo: 2,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: false,
  },
  // 15. PROP-C305 (Ziaur Chowdhury) - Notice Sent (High severity)
  {
    id: "VIO-2026-015",
    propertyId: "PROP-C305",
    category: "Encroachment",
    severity: "High",
    status: "Notice Sent",
    description: "Permanent concrete planter wall erected 2.5 ft into community park jogging strip.",
    locationNote: "West park boundary, Park Lane 5",
    daysAgo: 4,
    reportedBy: "Insp. Tanvir Ahmed",
    isRepeat: false,
  },
  // 16. PROP-B201 (Nusrat Jahan) - Detected (brand new)
  {
    id: "VIO-2026-016",
    propertyId: "PROP-B201",
    category: "Water Wastage",
    severity: "Low",
    status: "Detected",
    description: "Staff observed washing driveway and street pavement with pressurized hose for over 40 minutes.",
    locationNote: "Front driveway, Lake Drive 2",
    daysAgo: 1,
    reportedBy: "Insp. Farzana Haque",
    isRepeat: false,
  },
  // 17. PROP-D405 (Ziaur Chowdhury) - Detected (brand new)
  {
    id: "VIO-2026-017",
    propertyId: "PROP-D405",
    category: "Other",
    severity: "Low",
    status: "Detected",
    description: "External AC condenser unit dripping continuously directly onto pedestrian walkway below.",
    locationNote: "4th floor south wall, House 20",
    daysAgo: 1,
    reportedBy: "Insp. Mahmud Karim",
    isRepeat: false,
  },
  // 18. PROP-C302 (Sadia Afrin) - Dismissed (with documented reason)
  {
    id: "VIO-2026-018",
    propertyId: "PROP-C302",
    category: "Noise",
    severity: "Low",
    status: "Dismissed",
    description: "Reported daytime drilling sound from 2nd floor apartment during afternoon hours.",
    locationNote: "Apt 2A, Park Lane 1",
    daysAgo: 19,
    reportedBy: "Insp. Tanvir Ahmed",
    isRepeat: false,
    dismissReason: "Verified pre-approved society maintenance permit (#MNT-882) within permitted 10 AM–4 PM window.",
  },
];

export function createSeedStore(): CivicStoreData {
  const propMap = new Map(SEED_PROPERTIES.map((p) => [p.id, p]));
  const resMap = new Map(SEED_RESIDENTS.map((r) => [r.id, r]));

  const violations: Violation[] = [];
  const appeals: AppealRecord[] = [];
  const auditLog: AuditEntry[] = [];
  let auditCounter = 1;

  const pushAudit = (entry: Omit<AuditEntry, "id">) => {
    auditLog.push({
      id: `AUD-2026-${String(auditCounter++).padStart(4, "0")}`,
      ...entry,
    });
  };

  for (const spec of VIOLATION_SPECS) {
    const prop = propMap.get(spec.propertyId)!;
    const resident = resMap.get(prop.residentId)!;
    const schedule = getFineScheduleEntry(spec.category);
    const createdAt = daysAgoIso(spec.daysAgo, 5);
    const { cureDays, cureDeadline } = calculateCureDeadline(createdAt, spec.severity);
    const fine = calculateFineBreakdown(spec.category, spec.severity, spec.isRepeat, spec.waivedAmount ?? 0);

    const hasNotice = spec.status !== "Detected" && spec.status !== "Dismissed";
    const noticeSentAt = hasNotice ? addDaysIso(createdAt, 0) : undefined;
    const noticeRef = hasNotice ? `CN-NTC-${spec.id.slice(-3)}` : undefined;
    const fineIssuedAt =
      spec.status === "Fine Issued" || spec.status === "Appealed" || (spec.status === "Resolved" && spec.collected)
        ? addDaysIso(createdAt, spec.severity === "High" ? 1 : cureDays)
        : undefined;
    const resolvedAt = spec.status === "Resolved" ? addDaysIso(createdAt, cureDays + 4) : undefined;
    const dismissedAt = spec.status === "Dismissed" ? addDaysIso(createdAt, 1) : undefined;

    const violation: Violation = {
      id: spec.id,
      propertyId: prop.id,
      residentId: resident.id,
      block: prop.block,
      category: spec.category,
      severity: spec.severity,
      status: spec.status,
      description: spec.description,
      locationNote: spec.locationNote,
      bylawRef: schedule.bylawRef,
      createdAt,
      cureDays,
      cureDeadline,
      noticeSentAt,
      noticeRef,
      fineIssuedAt,
      resolvedAt,
      dismissedAt,
      dismissReason: spec.dismissReason,
      baseFine: fine.baseFine,
      severityMultiplier: fine.severityMultiplier,
      isRepeatOffense: spec.isRepeat,
      repeatMultiplier: fine.repeatMultiplier,
      fineAmount: fine.finalFine,
      waivedAmount: spec.waivedAmount ?? 0,
      fineCollected: spec.collected ? fine.netPayable : 0,
      reportedBy: spec.reportedBy,
      appealId: spec.appeal?.id,
    };

    violations.push(violation);

    // Creation audit
    pushAudit({
      timestamp: createdAt,
      actor: spec.reportedBy,
      role: "Inspector",
      action: "VIOLATION_CREATED",
      entityType: "Violation",
      entityId: spec.id,
      summary: `Logged ${spec.severity} ${spec.category} at ${prop.code}${spec.isRepeat ? " (Repeat offender — 2× fine applied)" : ""}`,
      oldValue: "—",
      newValue: `Detected · ৳${fine.finalFine.toLocaleString("en-IN")}`,
    });

    if (hasNotice && noticeSentAt) {
      pushAudit({
        timestamp: new Date(new Date(noticeSentAt).getTime() + 2 * 3600 * 1000).toISOString(),
        actor: spec.reportedBy,
        role: "Inspector",
        action: "NOTICE_GENERATED",
        entityType: "Violation",
        entityId: spec.id,
        summary: `Formal notice ${noticeRef} generated and dispatched to ${resident.name} (${prop.code})`,
        oldValue: "Detected",
        newValue: "Notice Sent",
      });
    }

    if (fineIssuedAt) {
      pushAudit({
        timestamp: fineIssuedAt,
        actor: "Committee Secretary (A. Salam)",
        role: "Admin",
        action: "FINE_ISSUED",
        entityType: "Violation",
        entityId: spec.id,
        summary: `Fine of ৳${fine.finalFine.toLocaleString("en-IN")} issued for ${prop.code} under ${schedule.bylawRef.split("/")[0].trim()}`,
        oldValue: "Cure Period",
        newValue: `Fine Issued (৳${fine.finalFine.toLocaleString("en-IN")})`,
      });
    }

    if (spec.appeal) {
      const submittedAt = daysAgoIso(spec.appeal.daysAgoSubmitted, 9);
      appeals.push({
        id: spec.appeal.id,
        violationId: spec.id,
        propertyId: prop.id,
        residentId: resident.id,
        residentName: resident.name,
        reason: spec.appeal.reason,
        submittedAt,
        status: spec.appeal.status,
        decisionNote: spec.appeal.decisionNote,
        decidedBy: spec.appeal.decidedBy,
      });

      pushAudit({
        timestamp: submittedAt,
        actor: resident.name,
        role: "Resident",
        action: "APPEAL_SUBMITTED",
        entityType: "Appeal",
        entityId: spec.id,
        summary: `${resident.name} filed appeal ${spec.appeal.id} pausing fine escalation on ${prop.code}`,
        oldValue: "Fine Issued",
        newValue: "Appealed",
      });
    }

    if (spec.status === "Resolved" && resolvedAt) {
      pushAudit({
        timestamp: resolvedAt,
        actor: "Committee Treasurer (R. Chowdhury)",
        role: "Admin",
        action: "FINE_COLLECTED",
        entityType: "Violation",
        entityId: spec.id,
        summary: `Collected ৳${fine.netPayable.toLocaleString("en-IN")} and resolved ${spec.id} (${prop.code})`,
        oldValue: "Fine Issued",
        newValue: "Resolved",
      });
    }

    if (spec.status === "Dismissed" && dismissedAt) {
      pushAudit({
        timestamp: dismissedAt,
        actor: "Committee Chair (Dr. M. Rahman)",
        role: "Admin",
        action: "VIOLATION_DISMISSED",
        entityType: "Violation",
        entityId: spec.id,
        summary: `Dismissed ${spec.id} at ${prop.code}: ${spec.dismissReason}`,
        oldValue: "Detected",
        newValue: "Dismissed",
      });
    }
  }

  // Sort audit log newest first
  auditLog.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Sort violations newest first
  violations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    version: STORE_VERSION,
    seededAt: SEED_REFERENCE_DATE,
    blocks: SEED_BLOCKS,
    properties: SEED_PROPERTIES,
    residents: SEED_RESIDENTS,
    violations,
    appeals,
    auditLog,
  };
}
