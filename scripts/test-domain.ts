import assert from "node:assert/strict";
import {
  calculateCureDeadline,
  calculateFineBreakdown,
  canIssueFine,
  FINE_SCHEDULE,
  VIOLATION_CATEGORIES,
  isPropertyRepeatOffender,
} from "../src/lib/domain/rules.ts";
import { createSeedStore, SEED_REFERENCE_DATE } from "../src/lib/data/seed.ts";
import {
  answerResidentQuery,
  computeBlockRiskInsights,
  draftFormalNoticeLocal,
  suggestSeverityLocal,
} from "../src/lib/ai/engine.ts";

console.log("Running CivicNest HOA domain & AI verification suite...");

// 1. Seed completeness
const store = createSeedStore();
assert.equal(store.blocks.length, 4, "Expected 4 blocks");
assert.equal(store.properties.length, 24, "Expected 24 properties");
assert.equal(store.residents.length, 12, "Expected 12 residents");
assert.equal(store.violations.length, 18, "Expected 18 violations");
assert.equal(FINE_SCHEDULE.length, 10, "Expected 10 fine schedule categories");

const seededCategories = new Set(store.violations.map((v) => v.category));
for (const cat of VIOLATION_CATEGORIES) {
  assert.ok(seededCategories.has(cat), `Missing seeded category: ${cat}`);
}

const seededStatuses = new Set(store.violations.map((v) => v.status));
for (const st of ["Detected", "Notice Sent", "Cure Period", "Fine Issued", "Appealed", "Resolved", "Dismissed"]) {
  assert.ok(seededStatuses.has(st as never), `Missing seeded status: ${st}`);
}

const pendingAppeals = store.appeals.filter((a) => a.status === "Pending");
assert.ok(pendingAppeals.length >= 2, "Expected at least 2 pending appeals");

// 2. Cure periods
const ref = new Date(SEED_REFERENCE_DATE);
assert.equal(calculateCureDeadline(SEED_REFERENCE_DATE, "Low").cureDays, 14);
assert.equal(calculateCureDeadline(SEED_REFERENCE_DATE, "Medium").cureDays, 7);
assert.equal(calculateCureDeadline(SEED_REFERENCE_DATE, "High").cureDays, 3);

// 3. Fine calculation & repeat-offender 2x rule
const normalFine = calculateFineBreakdown("Blocked Drain/Footpath", "Medium", false);
assert.equal(normalFine.baseFine, 3000);
assert.equal(normalFine.finalFine, 4500);
const repeatFine = calculateFineBreakdown("Blocked Drain/Footpath", "Medium", true);
assert.equal(repeatFine.finalFine, 9000);
assert.ok(repeatFine.formulaText.includes("× 2 (Repeat offender)"));

// 4. Fine issuance guardrail
const futureDeadline = new Date(ref.getTime() + 5 * 86400_000).toISOString();
const pastDeadline = new Date(ref.getTime() - 2 * 86400_000).toISOString();
assert.equal(
  canIssueFine({ severity: "Low", cureDeadline: futureDeadline, status: "Cure Period" }, ref).allowed,
  false,
  "Low severity within cure period must block fine issuance"
);
assert.equal(
  canIssueFine({ severity: "High", cureDeadline: futureDeadline, status: "Cure Period" }, ref).allowed,
  true,
  "High severity must allow immediate fine issuance"
);
assert.equal(
  canIssueFine({ severity: "Medium", cureDeadline: pastDeadline, status: "Cure Period" }, ref).allowed,
  true,
  "Expired cure period must allow fine issuance"
);

// 5. Repeat-offender property detection
assert.equal(isPropertyRepeatOffender("PROP-A101", store.violations, ref).isRepeat, true);
assert.equal(isPropertyRepeatOffender("PROP-B204", store.violations, ref).isRepeat, true);

// 6. AI local engines
const highSuggestion = suggestSeverityLocal("Blocked Drain/Footpath", "Blocked main drain causing street flood");
assert.equal(highSuggestion.severity, "High");

const v2 = store.violations.find((v) => v.id === "VIO-2026-002")!;
const pA101 = store.properties.find((p) => p.id === "PROP-A101")!;
const r01 = store.residents.find((r) => r.id === "RES-01")!;
const notice = draftFormalNoticeLocal(v2, pA101, r01);
assert.ok(notice.banglaGreeting.includes("আসসালামু আলাইকুম"));
assert.ok(notice.fineClause.includes("REPEAT-OFFENDER"));

const answer = answerResidentQuery("What is my fine?", r01, store.properties, store.violations, ref);
assert.ok(answer.includes("৳"), "Resident assistant should quote live BDT fine");

const risks = computeBlockRiskInsights(store.blocks, store.properties, store.violations, ref);
assert.equal(risks.length, 4);
assert.ok(risks[0].riskScore >= risks[3].riskScore);

console.log("ALL DOMAIN & AI TESTS PASSED!");
