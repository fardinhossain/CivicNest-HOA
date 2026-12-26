"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertOctagon,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RepeatOffenderBadge, SeverityBadge, StatusBadge } from "@/components/Badges";
import { HorizontalBarChart, Sparkline, StatusDonutChart } from "@/components/Charts";
import { NewViolationModal } from "@/components/NewViolationModal";
import { computeBlockRiskInsights } from "@/lib/ai/engine";
import {
  formatBDT,
  formatDisplayDate,
  getRelativeDeadlineInfo,
  ROLE_PERMISSIONS,
} from "@/lib/domain/rules";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export default function DashboardPage() {
  const { data, metrics, role, referenceDate } = useCivicStore();
  const [newModalOpen, setNewModalOpen] = useState(false);

  const canCreate = ROLE_PERMISSIONS[role].canCreateViolation;

  const propMap = useMemo(
    () => new Map(data.properties.map((p) => [p.id, p])),
    [data.properties]
  );
  const resMap = useMemo(
    () => new Map(data.residents.map((r) => [r.id, r])),
    [data.residents]
  );

  const blockInsights = useMemo(
    () => computeBlockRiskInsights(data.blocks, data.properties, data.violations, referenceDate),
    [data.blocks, data.properties, data.violations, referenceDate]
  );

  const overdueViolations = useMemo(() => {
    return data.violations.filter((v) => {
      if (v.status === "Resolved" || v.status === "Dismissed") return false;
      return getRelativeDeadlineInfo(v.cureDeadline, v.status, referenceDate).isOverdue;
    });
  }, [data.violations, referenceDate]);

  const statusSlices = useMemo(() => {
    const counts = (s: string) => data.violations.filter((v) => v.status === s).length;
    return [
      { label: "Detected", value: counts("Detected"), color: "#64748B" },
      { label: "Notice Sent", value: counts("Notice Sent"), color: "#0284C7" },
      { label: "Cure Period", value: counts("Cure Period"), color: "#D97706" },
      { label: "Fine Issued", value: counts("Fine Issued"), color: "#E11D48" },
      { label: "Appealed", value: counts("Appealed"), color: "#7C3AED" },
      { label: "Resolved", value: counts("Resolved"), color: "#059669" },
      { label: "Dismissed", value: counts("Dismissed"), color: "#78716C" },
    ];
  }, [data.violations]);

  const blockComplianceBars = useMemo(() => {
    return data.blocks.map((b) => {
      const bProps = data.properties.filter((p) => p.block === b.id);
      const openPropIds = new Set(
        data.violations
          .filter((v) => v.block === b.id && v.status !== "Resolved" && v.status !== "Dismissed")
          .map((v) => v.propertyId)
      );
      const pct = bProps.length > 0 ? Math.round(((bProps.length - openPropIds.size) / bProps.length) * 100) : 100;
      return {
        label: `${b.id} (${b.name})`,
        value: pct,
        sublabel: `${bProps.length - openPropIds.size}/${bProps.length} compliant`,
        color: pct < 55 ? "#E11D48" : pct < 75 ? "#E8A33D" : "#0B3D2E",
      };
    });
  }, [data.blocks, data.properties, data.violations]);

  const kpiCards = [
    {
      label: "Open Violations",
      value: String(metrics.openViolations),
      sub: `${metrics.totalViolations} total recorded`,
      icon: AlertOctagon,
      spark: [10, 12, 11, 15, 13, metrics.openViolations],
      color: "#0B3D2E",
    },
    {
      label: "Fines Issued",
      value: formatBDT(metrics.finesIssuedTotal),
      sub: `${metrics.pendingAppealsCount} appeal(s) paused`,
      icon: Banknote,
      spark: [22, 34, 41, 48, 56, Math.max(10, Math.round(metrics.finesIssuedTotal / 1000))],
      color: "#0B3D2E",
    },
    {
      label: "Fines Collected",
      value: formatBDT(metrics.finesCollectedTotal),
      sub: "Paid & settled on record",
      icon: CheckCircle2,
      spark: [3, 6, 8, 12, 14, Math.max(5, Math.round(metrics.finesCollectedTotal / 1000))],
      color: "#059669",
    },
    {
      label: "Overdue Cases",
      value: String(metrics.overdueCount),
      sub: `${metrics.repeatOffenderPropertiesCount} repeat-offender plots`,
      icon: Clock,
      spark: [2, 3, 4, 3, 5, metrics.overdueCount],
      color: "#E11D48",
    },
    {
      label: "Compliance Rate",
      value: `${metrics.compliancePct}%`,
      sub: `${data.properties.length} properties monitored`,
      icon: ShieldCheck,
      spark: [62, 58, 65, 60, 56, metrics.compliancePct],
      color: "#0B3D2E",
    },
  ];

  return (
    <AppShell
      title="Operations Dashboard"
      subtitle="Live society compliance KPIs, overdue cure tracking, and AI block-risk prioritization."
      actions={
        <>
          <Link
            href="/reports"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#0B3D2E]/20 bg-white px-4 text-sm font-semibold text-[#0B3D2E] hover:bg-[#E6F0EC]"
          >
            Full Reports
          </Link>
          {canCreate && (
            <button
              type="button"
              onClick={() => setNewModalOpen(true)}
              className="civic-btn-primary inline-flex min-h-[44px] items-center gap-2 px-4 text-sm"
            >
              <Plus className="h-4 w-4" />
              New Violation
            </button>
          )}
        </>
      }
    >
      {/* 5 Live KPI Cards */}
      <section aria-label="Key Performance Indicators" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="civic-card civic-card-hover p-5">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F0EC] text-[#0B3D2E]">
                  <Icon className="h-5 w-5" />
                </div>
                <Sparkline values={kpi.spark} color={kpi.color} />
              </div>
              <p className="mt-3 text-xs font-semibold text-[#4B6159]">{kpi.label}</p>
              <p className="mt-0.5 text-2xl font-bold tabular-nums text-[#0B3D2E]">{kpi.value}</p>
              <p className="mt-1 text-[11px] text-[#4B6159]">{kpi.sub}</p>
            </div>
          );
        })}
      </section>

      {/* AI Risk Insight + Overdue List */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* AI Blocks Needing Attention */}
        <div className="civic-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF3E1] px-2.5 py-0.5 text-[11px] font-bold text-[#8A5600]">
                <Sparkles className="h-3.5 w-3.5" />
                AI Risk Insight · Zero-Key Local Engine
              </span>
              <h2 className="mt-1.5 text-lg font-bold text-[#0B3D2E]">
                Blocks Needing Attention
              </h2>
            </div>
            <Link href="/properties" className="text-xs font-bold text-[#0B3D2E] hover:underline">
              Inspect properties →
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {blockInsights.map((b, index) => (
              <div
                key={b.block}
                className="rounded-xl border border-[#0B3D2E]/10 bg-[#FAF6EE]/65 p-4 transition-colors hover:bg-[#FAF6EE]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B3D2E] text-xs font-bold text-[#E8A33D]">
                      #{index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0B3D2E]">
                        {b.block} — {b.blockName}
                      </p>
                      <p className="text-[11px] text-[#4B6159]">{b.inspectorName}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                    <span
                      className={`rounded-full px-2.5 py-0.5 ${
                        b.riskLevel === "Critical"
                          ? "bg-rose-100 text-rose-900"
                          : b.riskLevel === "Elevated"
                            ? "bg-[#E8A33D] text-[#0B3D2E]"
                            : "bg-emerald-100 text-emerald-900"
                      }`}
                    >
                      {b.riskLevel} (Score {b.riskScore})
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[#4B6159]">
                      {b.overdueCount} overdue · {b.repeatPropertyCount} repeat
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs text-[#11241E]">
                  <strong className="text-[#0B3D2E]">Suggested next action:</strong>{" "}
                  {b.suggestedAction}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Overdue Violations Watchlist */}
        <div className="civic-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#0B3D2E]">Overdue Watchlist</h2>
              <p className="text-xs text-[#4B6159]">
                Cure deadline passed — ready for fine issuance or escalation.
              </p>
            </div>
            <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold tabular-nums text-rose-900">
              {overdueViolations.length} overdue
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {overdueViolations.slice(0, 6).map((v) => {
              const prop = propMap.get(v.propertyId);
              const rel = getRelativeDeadlineInfo(v.cureDeadline, v.status, referenceDate);
              return (
                <Link
                  key={v.id}
                  href={`/violations/${v.id}`}
                  className="flex items-start justify-between gap-3 rounded-xl border border-rose-200/70 bg-rose-50/40 p-3 transition-colors hover:bg-rose-50"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-700" />
                      <span className="text-xs font-bold text-[#0B3D2E]">
                        {prop?.code} · {v.category}
                      </span>
                      {v.isRepeatOffense && <RepeatOffenderBadge compact />}
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-rose-800">
                      {rel.label} (Deadline {formatDisplayDate(v.cureDeadline)})
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StatusBadge status={v.status} />
                    <p className="mt-1 text-xs font-bold tabular-nums text-[#0B3D2E]">
                      {formatBDT(v.fineAmount)}
                    </p>
                  </div>
                </Link>
              );
            })}
            {overdueViolations.length === 0 && (
              <p className="rounded-xl bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
                All active cases are currently within their statutory cure periods.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Mini Charts Row */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="civic-card p-6">
          <h2 className="text-base font-bold text-[#0B3D2E]">Violations by Pipeline Stage</h2>
          <p className="mb-4 text-xs text-[#4B6159]">Hover any stage to inspect live counts.</p>
          <StatusDonutChart
            slices={statusSlices}
            centerLabel="Total Cases"
            centerValue={String(metrics.totalViolations)}
          />
        </div>

        <div className="civic-card p-6">
          <h2 className="text-base font-bold text-[#0B3D2E]">Compliance % by Block</h2>
          <p className="mb-4 text-xs text-[#4B6159]">
            Share of properties in each block with zero active open violations.
          </p>
          <HorizontalBarChart data={blockComplianceBars} unit="%" maxValue={100} />
        </div>
      </section>

      {/* Recent Violations Table */}
      <section className="civic-card mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0B3D2E]/10 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#0B3D2E]">Recent Violations</h2>
            <p className="text-xs text-[#4B6159]">Click any row to open pipeline, notice generator, and audit log.</p>
          </div>
          <Link
            href="/violations"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0B3D2E] hover:underline"
          >
            View all {data.violations.length} violations <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-[#FAF6EE] text-xs font-bold text-[#4B6159] uppercase">
              <tr>
                <th className="px-6 py-3">Case &amp; Plot</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Cure Deadline</th>
                <th className="px-6 py-3 text-right">Fine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B3D2E]/8">
              {data.violations.slice(0, 8).map((v) => {
                const prop = propMap.get(v.propertyId);
                const res = resMap.get(v.residentId);
                const rel = getRelativeDeadlineInfo(v.cureDeadline, v.status, referenceDate);
                return (
                  <tr key={v.id} className="transition-colors hover:bg-[#FAF6EE]/70">
                    <td className="px-6 py-3.5">
                      <Link href={`/violations/${v.id}`} className="font-bold text-[#0B3D2E] hover:underline">
                        {v.id} · {prop?.code}
                      </Link>
                      <p className="text-xs text-[#4B6159]">
                        {res?.name} · {v.block}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-medium text-[#11241E]">{v.category}</span>
                      {v.isRepeatOffense && (
                        <div className="mt-1">
                          <RepeatOffenderBadge compact />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <SeverityBadge severity={v.severity} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-[#11241E]">{formatDisplayDate(v.cureDeadline)}</p>
                      <p className={rel.isOverdue ? "font-bold text-rose-700" : "text-[#4B6159]"}>
                        {rel.label}
                      </p>
                    </td>
                    <td className="px-6 py-3.5 text-right font-bold tabular-nums text-[#0B3D2E]">
                      {formatBDT(v.fineAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <NewViolationModal open={newModalOpen} onClose={() => setNewModalOpen(false)} />
    </AppShell>
  );
}
