"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, Building2, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RepeatOffenderBadge, SeverityBadge, StatusBadge } from "@/components/Badges";
import { EmptyState } from "@/components/EmptyState";
import { NewViolationModal } from "@/components/NewViolationModal";
import {
  formatBDT,
  formatDisplayDate,
  isPropertyRepeatOffender,
  ROLE_PERMISSIONS,
} from "@/lib/domain/rules";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export default function PropertyDetailPage() {
  const params = useParams<{ id: string }>();
  const propId = params?.id ?? "";
  const { data, role, referenceDate } = useCivicStore();
  const [modalOpen, setModalOpen] = useState(false);

  const property = data.properties.find((p) => p.id === propId);
  const resident = data.residents.find((r) => r.id === property?.residentId);

  const history = useMemo(
    () => data.violations.filter((v) => v.propertyId === propId),
    [data.violations, propId]
  );

  if (!property || !resident) {
    return (
      <AppShell title="Property Not Found">
        <EmptyState
          title="Property not found"
          description="Return to the property registry to browse all 24 seeded plots."
          action={
            <Link href="/properties" className="civic-btn-primary inline-flex px-5 py-2.5 text-sm">
              Back to Properties
            </Link>
          }
        />
      </AppShell>
    );
  }

  const repeatInfo = isPropertyRepeatOffender(property.id, data.violations, referenceDate);
  const totalFines = history
    .filter((v) => v.status !== "Dismissed")
    .reduce((s, v) => s + Math.max(0, v.fineAmount - v.waivedAmount), 0);
  const totalCollected = history.reduce((s, v) => s + v.fineCollected, 0);
  const openCount = history.filter(
    (v) => v.status !== "Resolved" && v.status !== "Dismissed"
  ).length;

  return (
    <AppShell
      title={`Plot ${property.code} — ${property.block}`}
      subtitle={property.address}
      actions={
        <>
          <Link
            href="/properties"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#0B3D2E]/20 bg-white px-3.5 text-xs font-bold text-[#0B3D2E] hover:bg-[#FAF6EE]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Properties
          </Link>
          {ROLE_PERMISSIONS[role].canCreateViolation && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="civic-btn-primary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Log Violation for {property.code}
            </button>
          )}
        </>
      }
    >
      {repeatInfo.isRepeat && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#E8A33D] bg-[#FDF3E1] p-4 text-sm text-[#0B3D2E]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5600]" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-bold">Property Flagged: Repeat Offender</p>
              <RepeatOffenderBadge />
            </div>
            <p className="mt-1 text-xs text-[#11241E]">
              {repeatInfo.recentCount} documented violations recorded within the rolling 90-day
              window. Any subsequent violation automatically incurs the published 2× fine rule.
            </p>
          </div>
        </div>
      )}

      {/* Property Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="civic-card p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#4B6159] uppercase">
            <Building2 className="h-4 w-4 text-[#0B3D2E]" />
            Homeowner
          </div>
          <p className="mt-2 text-lg font-bold text-[#0B3D2E]">{resident.name}</p>
          <p className="text-xs text-[#4B6159]">{resident.email}</p>
        </div>
        <div className="civic-card p-5">
          <p className="text-xs font-bold text-[#4B6159] uppercase">Unit Profile</p>
          <p className="mt-2 text-lg font-bold text-[#0B3D2E]">{property.unitType}</p>
          <p className="text-xs text-[#4B6159]">{property.areaSqFt.toLocaleString()} sq ft · {property.road}</p>
        </div>
        <div className="civic-card p-5">
          <p className="text-xs font-bold text-[#4B6159] uppercase">Violations</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0B3D2E]">
            {history.length}{" "}
            <span className="text-sm font-semibold text-[#4B6159]">({openCount} open)</span>
          </p>
        </div>
        <div className="civic-card p-5">
          <p className="text-xs font-bold text-[#4B6159] uppercase">Total Scheduled Fines</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0B3D2E]">
            {formatBDT(totalFines)}
          </p>
          <p className="text-xs text-emerald-800">Collected: {formatBDT(totalCollected)}</p>
        </div>
      </section>

      {/* Full Violation History */}
      <section className="civic-card mt-6 overflow-hidden">
        <div className="border-b border-[#0B3D2E]/10 px-6 py-4">
          <h2 className="text-base font-bold text-[#0B3D2E]">
            Full Property Violation History ({history.length})
          </h2>
        </div>

        {history.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B6159]">
            Plot {property.code} has a spotless compliance record with zero violations.
          </div>
        ) : (
          <div className="divide-y divide-[#0B3D2E]/8">
            {history.map((v) => (
              <Link
                key={v.id}
                href={`/violations/${v.id}`}
                className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-[#FAF6EE]/70 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#0B3D2E]">{v.id}</span>
                    <span className="font-semibold text-[#11241E]">{v.category}</span>
                    <SeverityBadge severity={v.severity} />
                    {v.isRepeatOffense && <RepeatOffenderBadge compact />}
                  </div>
                  <p className="mt-1 text-xs text-[#4B6159]">{v.description}</p>
                  <p className="mt-1 text-[11px] text-[#4B6159]">
                    Logged {formatDisplayDate(v.createdAt)} · Cure deadline{" "}
                    {formatDisplayDate(v.cureDeadline)}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <StatusBadge status={v.status} />
                  <span className="text-sm font-bold tabular-nums text-[#0B3D2E]">
                    {formatBDT(v.fineAmount)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <NewViolationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialPropertyId={property.id}
      />
    </AppShell>
  );
}
