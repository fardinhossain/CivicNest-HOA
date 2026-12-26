"use client";

import React from "react";
import { Database, Download, Globe2, RotateCcw, Shield } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export default function DataGovernancePage() {
  const { data, exportAllDataJson, resetDemoData, pushToast } = useCivicStore();

  const handleJsonExport = () => {
    const json = exportAllDataJson();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "civicnest-hoa-data-export.json";
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: "Full JSON Export Downloaded",
      description: "Exported properties, residents, violations, appeals, and audit trail.",
      tone: "success",
    });
  };

  return (
    <AppShell
      title="Data Architecture, Privacy & Sovereignty"
      subtitle="Clear visibility into what data CivicNest HOA stores, where it lives, retention rules, and your live export/delete controls."
      actions={
        <>
          <button
            type="button"
            onClick={handleJsonExport}
            className="civic-btn-primary inline-flex min-h-[44px] items-center gap-1.5 px-4 text-xs sm:text-sm"
          >
            <Download className="h-4 w-4" />
            Export My Data (JSON)
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#0B3D2E]/20 bg-white px-4 text-xs font-bold text-[#0B3D2E] hover:bg-[#FAF6EE]"
          >
            <RotateCcw className="h-4 w-4" />
            Clear &amp; Reset Local Store
          </button>
        </>
      }
    >
      {/* Live Entity Inventory */}
      <section className="civic-card overflow-hidden">
        <div className="border-b border-[#0B3D2E]/10 px-6 py-4">
          <h2 className="text-base font-bold text-[#0B3D2E]">What Data Is Stored Right Now</h2>
          <p className="text-xs text-[#4B6159]">
            Live counts from your browser&apos;s persisted demo store (<code>civicnest_hoa_store_v1</code>).
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#FAF6EE] text-xs font-bold text-[#4B6159] uppercase">
              <tr>
                <th className="px-6 py-3">Entity</th>
                <th className="px-4 py-3 text-right">Current Count</th>
                <th className="px-4 py-3">Fields Stored</th>
                <th className="px-6 py-3">Retention Policy (Production)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B3D2E]/8 text-xs">
              <tr>
                <td className="px-6 py-3.5 font-bold text-[#0B3D2E]">Blocks &amp; Properties</td>
                <td className="px-4 py-3.5 text-right font-bold tabular-nums">
                  {data.blocks.length} / {data.properties.length}
                </td>
                <td className="px-4 py-3.5 text-[#4B6159]">Plot code, block, road address, unit type, area sq ft</td>
                <td className="px-6 py-3.5">Active while society subscription is active + 1 yr archive</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-[#0B3D2E]">Residents</td>
                <td className="px-4 py-3.5 text-right font-bold tabular-nums">{data.residents.length}</td>
                <td className="px-4 py-3.5 text-[#4B6159]">Name, synthetic contact email/phone, linked plot IDs</td>
                <td className="px-6 py-3.5">Updated on property transfer; PII purged within 30 days of exit</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-[#0B3D2E]">Violations &amp; Notices</td>
                <td className="px-4 py-3.5 text-right font-bold tabular-nums">{data.violations.length}</td>
                <td className="px-4 py-3.5 text-[#4B6159]">Category, severity, bylaw ref, cure deadline, fine math, status</td>
                <td className="px-6 py-3.5">5 years (aligned with municipal dispute &amp; audit statute)</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-[#0B3D2E]">Appeals</td>
                <td className="px-4 py-3.5 text-right font-bold tabular-nums">{data.appeals.length}</td>
                <td className="px-4 py-3.5 text-[#4B6159]">Resident reason, committee decision, waive/reduce outcome</td>
                <td className="px-6 py-3.5">5 years alongside linked violation record</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-[#0B3D2E]">Audit Trail</td>
                <td className="px-4 py-3.5 text-right font-bold tabular-nums">{data.auditLog.length}</td>
                <td className="px-4 py-3.5 text-[#4B6159]">Actor, role, timestamp, action enum, old/new value diff</td>
                <td className="px-6 py-3.5">7 years append-only immutable compliance archive</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Storage, Sovereignty & Privacy Cards */}
      <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="civic-card p-6">
          <Database className="h-5 w-5 text-[#0B3D2E]" />
          <h3 className="mt-3 text-base font-bold text-[#0B3D2E]">Where Demo Data Lives</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#4B6159]">
            In this public live demo, all mutations are saved exclusively inside your browser&apos;s{" "}
            <code>localStorage</code>. Nothing is sent to third-party trackers. Clearing site data or
            clicking <strong>Clear &amp; Reset Local Store</strong> deletes your edits immediately.
          </p>
        </div>

        <div className="civic-card border-[#0B3D2E]/25 bg-[#E6F0EC]/50 p-6">
          <Globe2 className="h-5 w-5 text-[#0B3D2E]" />
          <h3 className="mt-3 text-base font-bold text-[#0B3D2E]">Bangladesh Data Sovereignty</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#11241E]">
            In production deployments for Dhaka housing societies and City Corporations, all
            resident records, inspection photos, and municipal audit trails remain pinned to{" "}
            <strong>Bangladesh regional data centers (Tier-3/Tier-4 Dhaka / Kaliakoir)</strong>{" "}
            with row-level tenant isolation per society and ward.
          </p>
        </div>

        <div className="civic-card p-6">
          <Shield className="h-5 w-5 text-[#0B3D2E]" />
          <h3 className="mt-3 text-base font-bold text-[#0B3D2E]">Privacy-by-Design Principles</h3>
          <ul className="mt-2 space-y-1.5 text-xs text-[#4B6159]">
            <li>• Minimum necessary fields only (no NID/passport numbers in violation notices).</li>
            <li>• Resident portal scopes visibility strictly to that resident&apos;s own plots.</li>
            <li>• One-click full JSON/CSV portability and verified deletion paths.</li>
          </ul>
        </div>
      </section>
    </AppShell>
  );
}
