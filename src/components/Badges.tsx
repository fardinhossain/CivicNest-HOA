"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Clock, FileText, Gavel, Scale, ShieldAlert, XCircle } from "lucide-react";
import type { Severity, UserRole, ViolationStatus } from "@/lib/domain/types";

export function CivicLogo({
  size = 32,
  light = false,
}: {
  size?: number;
  light?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill={light ? "#13533F" : "#0B3D2E"} />
        <path
          d="M32 11L13 24V50C13 51.6569 14.3431 53 16 53H48C49.6569 53 51 51.6569 51 50V24L32 11Z"
          stroke="#FAF6EE"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M23 36L29.5 42.5L42 29"
          stroke="#E8A33D"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="leading-tight">
        <span
          className={`block text-[17px] font-bold tracking-tight ${
            light ? "text-[#FAF6EE]" : "text-[#0B3D2E]"
          }`}
        >
          CivicNest <span className="text-[#E8A33D]">HOA</span>
        </span>
      </span>
    </span>
  );
}

const STATUS_STYLES: Record<
  ViolationStatus,
  { bg: string; text: string; border: string; dot: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Detected: {
    bg: "bg-slate-100",
    text: "text-slate-800",
    border: "border-slate-200",
    dot: "bg-slate-500",
    icon: AlertTriangle,
  },
  "Notice Sent": {
    bg: "bg-sky-50",
    text: "text-sky-900",
    border: "border-sky-200",
    dot: "bg-sky-600",
    icon: FileText,
  },
  "Cure Period": {
    bg: "bg-amber-50",
    text: "text-amber-950",
    border: "border-amber-200",
    dot: "bg-amber-500",
    icon: Clock,
  },
  "Fine Issued": {
    bg: "bg-rose-50",
    text: "text-rose-900",
    border: "border-rose-200",
    dot: "bg-rose-600",
    icon: Gavel,
  },
  Appealed: {
    bg: "bg-violet-50",
    text: "text-violet-900",
    border: "border-violet-200",
    dot: "bg-violet-600",
    icon: Scale,
  },
  Resolved: {
    bg: "bg-emerald-50",
    text: "text-emerald-900",
    border: "border-emerald-200",
    dot: "bg-emerald-600",
    icon: CheckCircle2,
  },
  Dismissed: {
    bg: "bg-stone-100",
    text: "text-stone-700",
    border: "border-stone-300",
    dot: "bg-stone-500",
    icon: XCircle,
  },
};

export function StatusBadge({
  status,
  showIcon = false,
}: {
  status: ViolationStatus;
  showIcon?: boolean;
}) {
  const cfg = STATUS_STYLES[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      {showIcon ? (
        <Icon className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      )}
      {status}
    </span>
  );
}

const SEVERITY_STYLES: Record<Severity, string> = {
  Low: "bg-emerald-50 text-emerald-900 border-emerald-200",
  Medium: "bg-amber-50 text-amber-950 border-amber-300",
  High: "bg-rose-100 text-rose-950 border-rose-300",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${SEVERITY_STYLES[severity]}`}
    >
      {severity === "High" && <ShieldAlert className="h-3 w-3" />}
      {severity}
    </span>
  );
}

export function RepeatOffenderBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8A33D] px-2.5 py-0.5 text-xs font-bold text-[#0B3D2E] shadow-xs whitespace-nowrap">
      <AlertTriangle className="h-3 w-3 shrink-0" />
      {compact ? "Repeat 2×" : "Repeat offender"}
    </span>
  );
}

const ROLE_STYLES: Record<UserRole | "System", string> = {
  Admin: "bg-[#0B3D2E] text-[#FAF6EE]",
  Inspector: "bg-sky-900 text-sky-50",
  Resident: "bg-[#E8A33D] text-[#0B3D2E]",
  Reviewer: "bg-stone-700 text-stone-50",
  System: "bg-slate-200 text-slate-800",
};

export function RoleBadge({ role }: { role: UserRole | "System" }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase ${ROLE_STYLES[role]}`}
    >
      {role}
    </span>
  );
}
