"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RoleBadge } from "@/components/Badges";
import { formatDateTime } from "@/lib/domain/rules";
import type { AuditAction } from "@/lib/domain/types";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

const ACTION_OPTIONS: AuditAction[] = [
  "VIOLATION_CREATED",
  "STATUS_CHANGED",
  "NOTICE_GENERATED",
  "FINE_ISSUED",
  "FINE_COLLECTED",
  "APPEAL_SUBMITTED",
  "APPEAL_APPROVED",
  "APPEAL_REJECTED",
  "VIOLATION_DISMISSED",
  "VIOLATION_DELETED",
  "DATA_RESET",
];

export default function AuditTrailPage() {
  const { data } = useCivicStore();
  const [actionFilter, setActionFilter] = useState<string>("All");
  const [roleFilter, setRoleFilter] = useState<string>("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.auditLog.filter((entry) => {
      if (actionFilter !== "All" && entry.action !== actionFilter) return false;
      if (roleFilter !== "All" && entry.role !== roleFilter) return false;
      if (q) {
        const hay = [
          entry.actor,
          entry.entityId,
          entry.action,
          entry.summary,
          entry.oldValue,
          entry.newValue,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [actionFilter, data.auditLog, roleFilter, search]);

  return (
    <AppShell
      title="Immutable Audit Trail"
      subtitle="Every create, status transition, notice dispatch, appeal, committee decision, and deletion logged newest-first."
    >
      {/* Filters */}
      <section className="civic-card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B6159]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actor, violation ID, or summary..."
              aria-label="Search audit trail"
              className="h-11 w-full rounded-xl border border-[#0B3D2E]/15 bg-[#FAF6EE]/50 pr-3 pl-9 text-sm"
            />
          </div>
          <select
            aria-label="Filter by action type"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="h-11 rounded-xl border border-[#0B3D2E]/15 bg-white px-3 py-2 text-xs font-semibold text-[#0B3D2E] sm:col-span-4"
          >
            <option value="All">All Action Types</option>
            {ACTION_OPTIONS.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by actor role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-11 rounded-xl border border-[#0B3D2E]/15 bg-white px-3 py-2 text-xs font-semibold text-[#0B3D2E] sm:col-span-3"
          >
            <option value="All">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Inspector">Inspector</option>
            <option value="Resident">Resident</option>
            <option value="Reviewer">Reviewer</option>
          </select>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#4B6159]">
          <ClipboardCheck className="h-3.5 w-3.5 text-[#0B3D2E]" />
          Showing {filtered.length} of {data.auditLog.length} append-only audit entries (newest first)
        </p>
      </section>

      {/* Audit Entries List */}
      <section className="civic-card mt-6 overflow-hidden">
        <div className="divide-y divide-[#0B3D2E]/8">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-[#FAF6EE]/60 sm:flex-row sm:items-start"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#E6F0EC] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0B3D2E]">
                    {entry.action}
                  </span>
                  <RoleBadge role={entry.role} />
                  <span className="text-xs font-bold text-[#0B3D2E]">{entry.actor}</span>
                  {entry.entityType === "Violation" || entry.entityType === "Appeal" ? (
                    <Link
                      href={`/violations/${entry.entityId}`}
                      className="text-xs font-bold text-[#8A5600] hover:underline"
                    >
                      {entry.entityId}
                    </Link>
                  ) : (
                    <span className="text-xs font-semibold text-[#4B6159]">{entry.entityId}</span>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-[#11241E]">{entry.summary}</p>
                <p className="mt-1 text-xs text-[#4B6159]">
                  State diff: <span className="font-mono">{entry.oldValue}</span> →{" "}
                  <strong className="font-mono text-[#0B3D2E]">{entry.newValue}</strong>
                </p>
              </div>
              <div className="shrink-0 text-xs font-semibold tabular-nums text-[#4B6159] sm:text-right">
                <p>{formatDateTime(entry.timestamp)}</p>
                <p className="mt-0.5 font-mono text-[10px] text-[#4B6159]/75">{entry.id}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
