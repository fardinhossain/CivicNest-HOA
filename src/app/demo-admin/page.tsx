"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, ShieldCheck, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export default function DemoAdminPage() {
  const router = useRouter();
  const { role, setRole, metrics } = useCivicStore();

  useEffect(() => {
    if (role !== "Admin") setRole("Admin");
  }, [role, setRole]);

  const enterNow = () => {
    if (role !== "Admin") setRole("Admin");
    router.push("/admin");
  };

  return (
    <AppShell
      title="One-Click HOA Admin Demo"
      subtitle="Zero password required. Enter directly as HOA Committee Admin with full appeal decision, record deletion, and audit privileges."
    >
      <div className="mx-auto max-w-2xl">
        <div className="civic-card overflow-hidden">
          <div className="bg-[#0B3D2E] p-6 text-[#FAF6EE]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8A33D] px-3 py-1 text-xs font-bold text-[#0B3D2E]">
              <ShieldCheck className="h-3.5 w-3.5" /> HOA Admin Role Active
            </span>
            <h2 className="mt-3 text-2xl font-bold">Committee Chair Console Ready</h2>
            <p className="mt-1 text-sm text-[#FAF6EE]/80">
              {metrics.pendingAppealsCount} pending resident appeal(s) and {metrics.openViolations}{" "}
              open violation(s) are currently awaiting committee oversight.
            </p>
          </div>

          <div className="space-y-4 p-6">
            <ul className="space-y-2.5 text-sm text-[#11241E]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>Approve pending appeals (Waive 100% or Reduce 50%) or Reject to reinstate fines.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Trash2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                <span>Delete violation records safely with confirmation dialog and permanent audit trail entry.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3D2E]" />
                <span>Inspect all 24 properties, fine schedule summary, and restore pristine demo seed data anytime.</span>
              </li>
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={enterNow}
                className="civic-btn-primary inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 px-6 text-sm"
              >
                Enter Admin Console Now
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="/demo-user"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#0B3D2E]/20 px-4 text-xs font-bold text-[#0B3D2E] hover:bg-[#FAF6EE]"
              >
                Switch to Resident Demo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
