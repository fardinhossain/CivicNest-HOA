"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Home, Scale, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

export default function DemoUserPage() {
  const router = useRouter();
  const { role, setRole, setActiveResidentId } = useCivicStore();

  useEffect(() => {
    if (role !== "Resident") setRole("Resident");
    setActiveResidentId("RES-01");
  }, [role, setActiveResidentId, setRole]);

  const enterNow = () => {
    if (role !== "Resident") setRole("Resident");
    setActiveResidentId("RES-01");
    router.push("/resident");
  };

  return (
    <AppShell
      title="One-Click Resident Demo"
      subtitle="Zero password required. Enter directly as homeowner Tariqul Islam (Plots A-101 & B-202) with active fined violations ready to inspect and appeal."
    >
      <div className="mx-auto max-w-2xl">
        <div className="civic-card overflow-hidden">
          <div className="bg-[#0B3D2E] p-6 text-[#FAF6EE]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8A33D] px-3 py-1 text-xs font-bold text-[#0B3D2E]">
              <Home className="h-3.5 w-3.5" /> Resident Role Active
            </span>
            <h2 className="mt-3 text-2xl font-bold">Welcome, Tariqul Islam</h2>
            <p className="mt-1 text-sm text-[#FAF6EE]/80">
              Your demo resident session is already activated with 2 active fined cases
              (<code>VIO-2026-002</code> and <code>VIO-2026-003</code>) ready to test appeals,
              printable notices, and the AI Resident Assistant.
            </p>
          </div>

          <div className="space-y-4 p-6">
            <ul className="space-y-2.5 text-sm text-[#11241E]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>View your plots (<strong>A-101</strong> repeat offender &amp; <strong>B-202</strong>), fine amounts, and cure deadlines.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3D2E]" />
                <span>Click <strong>File Appeal</strong> on a fined violation — status immediately becomes <em>Appealed</em> and enters the Admin queue.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5600]" />
                <span>Ask the built-in <strong>Resident AI Assistant</strong> &ldquo;What is my fine?&rdquo; or &ldquo;How do I appeal?&rdquo;.</span>
              </li>
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={enterNow}
                className="civic-btn-accent inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 px-6 text-sm"
              >
                Enter Resident Portal Now
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="/demo-admin"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#0B3D2E]/20 px-4 text-xs font-bold text-[#0B3D2E] hover:bg-[#FAF6EE]"
              >
                Switch to Admin Demo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
