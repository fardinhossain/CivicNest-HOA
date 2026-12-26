"use client";

import React, { useMemo } from "react";
import { Download } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  GroupedMonthlyBarChart,
  HorizontalBarChart,
  StatusDonutChart,
} from "@/components/Charts";
import { ALL_STATUSES, formatBDT, VIOLATION_CATEGORIES } from "@/lib/domain/rules";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export default function ReportsPage() {
  const { data, metrics, pushToast } = useCivicStore();

  const byCategory = useMemo(() => {
    return VIOLATION_CATEGORIES.map((cat) => {
      const count = data.violations.filter((v) => v.category === cat).length;
      const total = data.violations
        .filter((v) => v.category === cat && v.status !== "Dismissed")
        .reduce((s, v) => s + v.fineAmount, 0);
      return {
        label: cat,
        value: count,
        sublabel: formatBDT(total),
        color: count >= 3 ? "#0B3D2E" : count === 2 ? "#13533F" : "#E8A33D",
      };
    }).sort((a, b) => b.value - a.value);
  }, [data.violations]);

  const byStatus = useMemo(() => {
    const palette: Record<string, string> = {
      Detected: "#64748B",
      "Notice Sent": "#0284C7",
      "Cure Period": "#D97706",
      "Fine Issued": "#E11D48",
      Appealed: "#7C3AED",
      Resolved: "#059669",
      Dismissed: "#78716C",
    };
    return ALL_STATUSES.map((st) => ({
      label: st,
      value: data.violations.filter((v) => v.status === st).length,
      color: palette[st] ?? "#0B3D2E",
    }));
  }, [data.violations]);

  const complianceByBlock = useMemo(() => {
    return data.blocks.map((b) => {
      const blockProps = data.properties.filter((p) => p.block === b.id);
      const openProps = new Set(
        data.violations
          .filter((v) => v.block === b.id && v.status !== "Resolved" && v.status !== "Dismissed")
          .map((v) => v.propertyId)
      );
      const compliant = blockProps.length - openProps.size;
      const pct = blockProps.length ? Math.round((compliant / blockProps.length) * 100) : 100;
      return {
        label: `${b.id} — ${b.name}`,
        value: pct,
        sublabel: `${compliant}/${blockProps.length} plots compliant`,
        color: pct >= 70 ? "#0B3D2E" : pct >= 50 ? "#E8A33D" : "#E11D48",
      };
    });
  }, [data.blocks, data.properties, data.violations]);

  // 6-month trend combining historical synthetic baseline with live Dec 2026 store totals
  const finesByMonth = useMemo(() => {
    const currentMonthIssued = Math.max(18000, metrics.finesIssuedTotal);
    const currentMonthCollected = Math.max(4000, metrics.finesCollectedTotal);
    return [
      { month: "Jul", issued: 28000, collected: 24000 },
      { month: "Aug", issued: 35500, collected: 29000 },
      { month: "Sep", issued: 31000, collected: 27500 },
      { month: "Oct", issued: 44000, collected: 36000 },
      { month: "Nov", issued: 52000, collected: 39500 },
      { month: "Dec", issued: currentMonthIssued, collected: currentMonthCollected },
    ];
  }, [metrics.finesCollectedTotal, metrics.finesIssuedTotal]);

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Property",
      "Block",
      "Category",
      "Severity",
      "Status",
      "RepeatOffense",
      "FineBDT",
      "CollectedBDT",
      "CureDeadline",
    ];
    const propMap = new Map(data.properties.map((p) => [p.id, p.code]));
    const rows = data.violations.map((v) => [
      v.id,
      propMap.get(v.propertyId) ?? v.propertyId,
      v.block,
      `"${v.category}"`,
      v.severity,
      `"${v.status}"`,
      v.isRepeatOffense ? "Yes" : "No",
      v.fineAmount,
      v.fineCollected,
      v.cureDeadline.slice(0, 10),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "civicnest-compliance-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: "CSV Report Exported",
      description: `Downloaded ${data.violations.length} violation records for committee or municipal filing.`,
      tone: "success",
    });
  };

  return (
    <AppShell
      title="Compliance & Municipal Reports"
      subtitle="Live analytical breakdown of violations by category, pipeline status, monthly fine enforcement, and block compliance."
      actions={
        <button
          type="button"
          onClick={handleExportCsv}
          className="civic-btn-primary inline-flex min-h-[44px] items-center gap-2 px-4 text-xs sm:text-sm"
        >
          <Download className="h-4 w-4" />
          Export CSV Report
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="civic-card p-6">
          <h2 className="text-base font-bold text-[#0B3D2E]">Violations by Category</h2>
          <p className="mb-4 text-xs text-[#4B6159]">
            Live count across all 10 HOA &amp; municipal violation categories with cumulative fine exposure.
          </p>
          <HorizontalBarChart data={byCategory} />
        </section>

        <section className="civic-card p-6">
          <h2 className="text-base font-bold text-[#0B3D2E]">Violations by Status</h2>
          <p className="mb-4 text-xs text-[#4B6159]">
            Pipeline distribution across Detected, Notice Sent, Cure Period, Fine Issued, Appealed, Resolved &amp; Dismissed.
          </p>
          <StatusDonutChart
            slices={byStatus}
            centerLabel="Total Records"
            centerValue={String(metrics.totalViolations)}
          />
        </section>

        <section className="civic-card p-6">
          <h2 className="text-base font-bold text-[#0B3D2E]">Fines Issued vs. Collected by Month</h2>
          <p className="mb-4 text-xs text-[#4B6159]">
            6-month collection performance in Bangladeshi Taka (৳); Dec reflects live store totals.
          </p>
          <GroupedMonthlyBarChart data={finesByMonth} />
        </section>

        <section className="civic-card p-6">
          <h2 className="text-base font-bold text-[#0B3D2E]">Compliance % per Block</h2>
          <p className="mb-4 text-xs text-[#4B6159]">
            Percentage of properties in Blocks A–D currently free of active open violations.
          </p>
          <HorizontalBarChart data={complianceByBlock} unit="%" maxValue={100} />

          <div className="mt-6 rounded-xl bg-[#FAF6EE] p-4 text-xs text-[#4B6159]">
            <strong className="text-[#0B3D2E]">Society-Wide Compliance Score:</strong>{" "}
            <span className="font-bold text-[#0B3D2E]">{metrics.compliancePct}%</span> across{" "}
            {data.properties.length} properties · {metrics.repeatOffenderPropertiesCount} properties
            currently flagged under the 90-day repeat-offender rule.
          </div>
        </section>
      </div>
    </AppShell>
  );
}
