"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Building2, CheckCircle2, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RepeatOffenderBadge } from "@/components/Badges";
import { EmptyState } from "@/components/EmptyState";
import { BLOCK_IDS, formatBDT, isPropertyRepeatOffender } from "@/lib/domain/rules";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

function PropertiesContent() {
  const searchParams = useSearchParams();
  const { data, referenceDate } = useCivicStore();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [blockFilter, setBlockFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const resMap = useMemo(() => new Map(data.residents.map((r) => [r.id, r])), [data.residents]);

  const enriched = useMemo(() => {
    return data.properties.map((p) => {
      const resident = resMap.get(p.residentId);
      const pViolations = data.violations.filter((v) => v.propertyId === p.id);
      const openCount = pViolations.filter(
        (v) => v.status !== "Resolved" && v.status !== "Dismissed"
      ).length;
      const totalFines = pViolations
        .filter((v) => v.status !== "Dismissed")
        .reduce((sum, v) => sum + Math.max(0, v.fineAmount - v.waivedAmount), 0);
      const repeat = isPropertyRepeatOffender(p.id, data.violations, referenceDate);
      const statusLabel = repeat.isRepeat
        ? "Repeat Offender"
        : openCount > 0
          ? "Active Violations"
          : "Compliant";
      return {
        property: p,
        resident,
        totalCount: pViolations.length,
        openCount,
        totalFines,
        isRepeat: repeat.isRepeat,
        statusLabel,
      };
    });
  }, [data.properties, data.violations, referenceDate, resMap]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched.filter((item) => {
      if (blockFilter !== "All" && item.property.block !== blockFilter) return false;
      if (statusFilter !== "All" && item.statusLabel !== statusFilter) return false;
      if (q) {
        const hay = [
          item.property.code,
          item.property.block,
          item.property.address,
          item.resident?.name,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [blockFilter, enriched, query, statusFilter]);

  return (
    <AppShell
      title="Property Registry"
      subtitle="All 24 plots across Blocks A–D with live compliance status, fine totals, and 90-day repeat-offender flags."
    >
      <section className="civic-card p-4">
        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B6159]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plot code (A-101), resident name, or road..."
              aria-label="Search properties"
              className="h-11 w-full rounded-xl border border-[#0B3D2E]/15 bg-[#FAF6EE]/50 pr-3 pl-9 text-sm"
            />
          </div>
          <select
            aria-label="Filter by block"
            value={blockFilter}
            onChange={(e) => setBlockFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#0B3D2E]/15 bg-white px-3 py-0 text-xs leading-normal font-semibold text-[#0B3D2E] sm:col-span-3"
          >
            <option value="All">All Blocks (A–D)</option>
            {BLOCK_IDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by compliance status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#0B3D2E]/15 bg-white px-3 py-0 text-xs leading-normal font-semibold text-[#0B3D2E] sm:col-span-3"
          >
            <option value="All">All Statuses</option>
            <option value="Repeat Offender">Repeat Offender</option>
            <option value="Active Violations">Active Violations</option>
            <option value="Compliant">Compliant</option>
          </select>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No matching properties"
            description="Adjust your search term or block/status filters."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setBlockFilter("All");
                  setStatusFilter("All");
                }}
                className="civic-btn-primary px-5 py-2.5 text-sm"
              >
                Show all 24 properties
              </button>
            }
          />
        </div>
      ) : (
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.property.id}
              href={`/properties/${item.property.id}`}
              className="civic-card civic-card-hover flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F0EC] text-[#0B3D2E]">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0B3D2E]">{item.property.code}</h3>
                      <p className="text-xs font-semibold text-[#4B6159]">
                        {item.property.block} · {item.property.unitType}
                      </p>
                    </div>
                  </div>
                  {item.isRepeat ? (
                    <RepeatOffenderBadge compact />
                  ) : item.openCount > 0 ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                      {item.openCount} Open
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                      <CheckCircle2 className="h-3 w-3" /> Compliant
                    </span>
                  )}
                </div>

                <p className="mt-3 text-xs text-[#4B6159]">{item.property.address}</p>
                <p className="mt-1 text-xs font-semibold text-[#11241E]">
                  Homeowner: {item.resident?.name}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#0B3D2E]/8 pt-3 text-xs">
                <div>
                  <span className="text-[#4B6159]">History:</span>{" "}
                  <strong className="text-[#0B3D2E]">{item.totalCount} cases</strong>
                  <span className="mx-1.5 text-[#4B6159]">·</span>
                  <strong className="tabular-nums text-[#0B3D2E]">
                    {formatBDT(item.totalFines)}
                  </strong>
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-[#0B3D2E]">
                  Details <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </section>
      )}
    </AppShell>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <AppShell title="Property Registry" subtitle="Loading properties...">
          <div className="skeleton-shimmer h-64 rounded-2xl" />
        </AppShell>
      }
    >
      <PropertiesContent />
    </Suspense>
  );
}
