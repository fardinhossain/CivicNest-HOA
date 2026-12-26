"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Filter, Plus, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RepeatOffenderBadge, SeverityBadge, StatusBadge } from "@/components/Badges";
import { EmptyState } from "@/components/EmptyState";
import { NewViolationModal } from "@/components/NewViolationModal";
import {
  ALL_STATUSES,
  BLOCK_IDS,
  formatBDT,
  formatDisplayDate,
  getRelativeDeadlineInfo,
  ROLE_PERMISSIONS,
  SEVERITY_LEVELS,
  VIOLATION_CATEGORIES,
} from "@/lib/domain/rules";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

function ViolationsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const { data, role, referenceDate } = useCivicStore();

  const [query, setQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [severityFilter, setSeverityFilter] = useState<string>("All");
  const [blockFilter, setBlockFilter] = useState<string>("All");
  const [modalOpen, setModalOpen] = useState(false);

  const canCreate = ROLE_PERMISSIONS[role].canCreateViolation;
  const propMap = useMemo(() => new Map(data.properties.map((p) => [p.id, p])), [data.properties]);
  const resMap = useMemo(() => new Map(data.residents.map((r) => [r.id, r])), [data.residents]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.violations.filter((v) => {
      if (statusFilter !== "All" && v.status !== statusFilter) return false;
      if (categoryFilter !== "All" && v.category !== categoryFilter) return false;
      if (severityFilter !== "All" && v.severity !== severityFilter) return false;
      if (blockFilter !== "All" && v.block !== blockFilter) return false;
      if (q) {
        const prop = propMap.get(v.propertyId);
        const res = resMap.get(v.residentId);
        const haystack = [
          v.id,
          v.category,
          v.description,
          v.block,
          prop?.code,
          prop?.address,
          res?.name,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [blockFilter, categoryFilter, data.violations, propMap, query, resMap, severityFilter, statusFilter]);

  const resetFilters = () => {
    setQuery("");
    setStatusFilter("All");
    setCategoryFilter("All");
    setSeverityFilter("All");
    setBlockFilter("All");
  };

  return (
    <AppShell
      title="Violations Registry"
      subtitle="Search, filter, log new property violations, and inspect pipeline enforcement status."
      actions={
        canCreate ? (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="civic-btn-primary inline-flex min-h-[46px] items-center gap-2 px-5 text-sm"
          >
            <Plus className="h-4 w-4" />
            New Violation
          </button>
        ) : (
          <span className="rounded-xl border border-[#0B3D2E]/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#4B6159]">
            Switch role to Admin or Inspector to log new violations
          </span>
        )
      }
    >
      {/* Filter Bar */}
      <section className="civic-card p-4">
        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B6159]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, plot, resident, description..."
              aria-label="Search violations"
              className="h-11 w-full rounded-xl border border-[#0B3D2E]/15 bg-[#FAF6EE]/50 pr-3 pl-9 text-sm"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#0B3D2E]/15 bg-white px-3 py-0 text-xs leading-normal font-semibold text-[#0B3D2E] md:col-span-2"
          >
            <option value="All">All Statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#0B3D2E]/15 bg-white px-3 py-0 text-xs leading-normal font-semibold text-[#0B3D2E] md:col-span-2"
          >
            <option value="All">All Categories</option>
            {VIOLATION_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#0B3D2E]/15 bg-white px-3 py-0 text-xs leading-normal font-semibold text-[#0B3D2E] md:col-span-2"
          >
            <option value="All">All Severities</option>
            {SEVERITY_LEVELS.map((sev) => (
              <option key={sev} value={sev}>
                {sev}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by block"
            value={blockFilter}
            onChange={(e) => setBlockFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#0B3D2E]/15 bg-white px-3 py-0 text-xs leading-normal font-semibold text-[#0B3D2E] md:col-span-2"
          >
            <option value="All">All Blocks</option>
            {BLOCK_IDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[#4B6159]">
          <span className="flex items-center gap-1.5 font-semibold">
            <Filter className="h-3.5 w-3.5" />
            Showing {filtered.length} of {data.violations.length} violations
          </span>
          {(query || statusFilter !== "All" || categoryFilter !== "All" || severityFilter !== "All" || blockFilter !== "All") && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-bold text-[#0B3D2E] underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No matching violations"
            description="Try adjusting your search or filter criteria, or log a new field violation."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="civic-btn-primary px-5 py-2.5 text-sm"
              >
                Reset all filters
              </button>
            }
          />
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="civic-card mt-6 hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF6EE] text-xs font-bold text-[#4B6159] uppercase">
                  <tr>
                    <th className="px-5 py-3.5">ID &amp; Property</th>
                    <th className="px-4 py-3.5">Category &amp; Details</th>
                    <th className="px-4 py-3.5">Severity</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Cure Deadline</th>
                    <th className="px-5 py-3.5 text-right">Fine</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B3D2E]/8">
                  {filtered.map((v) => {
                    const prop = propMap.get(v.propertyId);
                    const res = resMap.get(v.residentId);
                    const rel = getRelativeDeadlineInfo(v.cureDeadline, v.status, referenceDate);
                    return (
                      <tr key={v.id} className="transition-colors hover:bg-[#FAF6EE]/70">
                        <td className="px-5 py-4 align-top">
                          <Link
                            href={`/violations/${v.id}`}
                            className="font-bold text-[#0B3D2E] hover:underline"
                          >
                            {v.id}
                          </Link>
                          <p className="mt-0.5 text-xs font-semibold text-[#11241E]">
                            {prop?.code} · {v.block}
                          </p>
                          <p className="text-xs text-[#4B6159]">{res?.name}</p>
                        </td>
                        <td className="max-w-xs px-4 py-4 align-top">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-[#0B3D2E]">{v.category}</span>
                            {v.isRepeatOffense && <RepeatOffenderBadge compact />}
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-[#4B6159]">{v.description}</p>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <SeverityBadge severity={v.severity} />
                        </td>
                        <td className="px-4 py-4 align-top">
                          <StatusBadge status={v.status} />
                        </td>
                        <td className="px-4 py-4 align-top text-xs">
                          <p className="font-semibold text-[#11241E]">{formatDisplayDate(v.cureDeadline)}</p>
                          <p className={rel.isOverdue ? "font-bold text-rose-700" : "text-[#4B6159]"}>
                            {rel.label}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-right align-top">
                          <p className="font-bold tabular-nums text-[#0B3D2E]">
                            {formatBDT(v.fineAmount)}
                          </p>
                          <Link
                            href={`/violations/${v.id}`}
                            className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#0B3D2E] hover:underline"
                          >
                            Inspect <ArrowRight className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card Layout */}
          <div className="mt-5 grid grid-cols-1 gap-3.5 md:hidden">
            {filtered.map((v) => {
              const prop = propMap.get(v.propertyId);
              const res = resMap.get(v.residentId);
              const rel = getRelativeDeadlineInfo(v.cureDeadline, v.status, referenceDate);
              return (
                <Link
                  key={v.id}
                  href={`/violations/${v.id}`}
                  className="civic-card block p-4 active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#4B6159]">
                        {v.id} · {prop?.code} ({v.block})
                      </p>
                      <h3 className="mt-0.5 text-base font-bold text-[#0B3D2E]">{v.category}</h3>
                    </div>
                    <StatusBadge status={v.status} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-[#4B6159]">{v.description}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#0B3D2E]/8 pt-3 text-xs">
                    <div className="flex items-center gap-1.5">
                      <SeverityBadge severity={v.severity} />
                      {v.isRepeatOffense && <RepeatOffenderBadge compact />}
                    </div>
                    <div className="text-right">
                      <span className="font-bold tabular-nums text-[#0B3D2E]">
                        {formatBDT(v.fineAmount)}
                      </span>
                      <span className={`ml-2 ${rel.isOverdue ? "font-bold text-rose-700" : "text-[#4B6159]"}`}>
                        · {rel.label}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#4B6159]">Resident: {res?.name}</p>
                </Link>
              );
            })}
          </div>
        </>
      )}

      <NewViolationModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </AppShell>
  );
}

export default function ViolationsPage() {
  return (
    <Suspense
      fallback={
        <AppShell title="Violations Registry" subtitle="Loading violation records...">
          <div className="skeleton-shimmer h-64 rounded-2xl" />
        </AppShell>
      }
    >
      <ViolationsContent />
    </Suspense>
  );
}
