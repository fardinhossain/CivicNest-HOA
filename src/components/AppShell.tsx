"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertOctagon,
  BarChart3,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  Home,
  Info,
  Layers,
  LayoutDashboard,
  Menu,
  Presentation,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { CivicLogo } from "@/components/Badges";
import { ROLE_PERMISSIONS } from "@/lib/domain/rules";
import type { UserRole } from "@/lib/domain/types";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export function AppShell({
  children,
  title,
  subtitle,
  actions,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, setRole, metrics, toasts, dismissToast } = useCivicStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const opsNav: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      href: "/violations",
      label: "Violations",
      icon: AlertOctagon,
      badge: String(metrics.openViolations),
    },
    { href: "/properties", label: "Properties", icon: Building2 },
    { href: "/resident", label: "Resident Portal", icon: Home },
    { href: "/reports", label: "Reports", icon: BarChart3 },
    { href: "/fine-schedule", label: "Fine Schedule", icon: FileSpreadsheet },
  ];

  const govNav: NavItem[] = [
    {
      href: "/admin",
      label: "Admin Console",
      icon: ShieldCheck,
      badge: metrics.pendingAppealsCount > 0 ? String(metrics.pendingAppealsCount) : undefined,
    },
    { href: "/audit", label: "Audit Trail", icon: ClipboardCheck },
    { href: "/features", label: "Feature Claims", icon: Sparkles },
    { href: "/security", label: "Security", icon: Shield },
    { href: "/data", label: "Data & Privacy", icon: Database },
    { href: "/architecture", label: "Architecture", icon: Layers },
  ];

  const launchNav: NavItem[] = [
    { href: "/presentation", label: "GTM & Pricing", icon: BookOpenCheck },
    { href: "/pitchdeck", label: "Pitch Deck", icon: Presentation },
  ];

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    if (/^[A-D]-\d+/i.test(q)) {
      router.push(`/properties?q=${encodeURIComponent(q)}`);
    } else {
      router.push(`/violations?q=${encodeURIComponent(q)}`);
    }
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavGroup = (heading: string, items: NavItem[]) => (
    <div className="mb-5">
      <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-[#FAF6EE]/55 uppercase">
        {heading}
      </p>
      <ul className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex min-h-[42px] items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-[#FAF6EE]/14 text-[#FAF6EE] shadow-xs ring-1 ring-[#E8A33D]/40"
                    : "text-[#FAF6EE]/78 hover:bg-[#FAF6EE]/8 hover:text-[#FAF6EE]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? "text-[#E8A33D]" : "text-[#FAF6EE]/65"}`} />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active ? "bg-[#E8A33D] text-[#0B3D2E]" : "bg-[#FAF6EE]/15 text-[#FAF6EE]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#11241E]">
      {/* Desktop Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#0B3D2E] text-[#FAF6EE] shadow-xl lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/" className="focus-visible:outline-[#E8A33D]">
            <CivicLogo size={32} light />
          </Link>
          <span className="rounded-md bg-[#E8A33D] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0B3D2E]">
            LIVE
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
          {renderNavGroup("Operations", opsNav)}
          {renderNavGroup("Governance & Trust", govNav)}
          {renderNavGroup("Scale & Launch", launchNav)}
        </nav>

        <div className="border-t border-white/10 p-3.5">
          <div className="rounded-xl bg-[#072A1F] p-3 text-xs">
            <div className="flex items-center justify-between text-[#FAF6EE]/90">
              <span className="font-semibold">Dhaka Enclave Demo</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#FAF6EE]/65">
              Zero login wall · Synthetic data · Persists locally
            </p>
            <div className="mt-2.5 flex gap-1.5">
              <Link
                href="/demo-user"
                className="flex-1 rounded-lg bg-white/10 px-2 py-1.5 text-center text-[11px] font-semibold text-[#FAF6EE] hover:bg-white/20"
              >
                Resident Demo
              </Link>
              <Link
                href="/demo-admin"
                className="flex-1 rounded-lg bg-[#E8A33D] px-2 py-1.5 text-center text-[11px] font-bold text-[#0B3D2E] hover:brightness-95"
              >
                Admin Demo
              </Link>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#072A1F]/65 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#0B3D2E] text-[#FAF6EE] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <CivicLogo size={30} light />
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[#FAF6EE] hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              {renderNavGroup("Operations", opsNav)}
              {renderNavGroup("Governance & Trust", govNav)}
              {renderNavGroup("Scale & Launch", launchNav)}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-20 border-b border-[#0B3D2E]/10 bg-[#FAF6EE]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileMenuOpen(true)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#0B3D2E]/15 bg-white text-[#0B3D2E] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <form onSubmit={handleGlobalSearch} className="relative hidden sm:block">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B6159]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search violation ID, plot A-101, category..."
                  aria-label="Global search"
                  className="h-10 w-64 rounded-xl border border-[#0B3D2E]/15 bg-white pr-3 pl-9 text-sm text-[#11241E] placeholder:text-[#4B6159]/70 focus:border-[#0B3D2E] md:w-80"
                />
              </form>
            </div>

            {/* Live Role Switcher */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-[#0B3D2E]/15 bg-white px-2.5 py-1.5 shadow-2xs">
                <UserCheck className="h-4 w-4 shrink-0 text-[#0B3D2E]" />
                <label htmlFor="role-switcher" className="hidden text-xs font-semibold text-[#4B6159] sm:inline">
                  Role:
                </label>
                <select
                  id="role-switcher"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="cursor-pointer bg-transparent text-xs font-bold text-[#0B3D2E] focus:outline-none sm:text-sm"
                >
                  <option value="Admin">HOA Admin</option>
                  <option value="Inspector">Field Inspector</option>
                  <option value="Resident">Resident</option>
                  <option value="Reviewer">Reviewer (Read-only)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Subtle role permission strip when read-only or resident */}
          {(role === "Reviewer" || role === "Resident") && (
            <div className="border-t border-[#0B3D2E]/10 bg-[#0B3D2E]/5 px-4 py-1.5 text-center text-xs font-medium text-[#0B3D2E]">
              <span className="font-bold">{ROLE_PERMISSIONS[role].label}:</span>{" "}
              {ROLE_PERMISSIONS[role].shortDesc}
            </div>
          )}
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 lg:pb-12">
          {(title || actions) && (
            <div className="no-print mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                {title && (
                  <h1 className="text-2xl font-bold tracking-tight text-[#0B3D2E] sm:text-3xl">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="mt-1 max-w-2xl text-sm text-[#4B6159]">{subtitle}</p>
                )}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav (thumb-friendly 48px touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed right-0 bottom-0 left-0 z-30 border-t border-[#0B3D2E]/12 bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5">
          {[
            { href: "/dashboard", label: "Home", icon: LayoutDashboard },
            { href: "/violations", label: "Cases", icon: AlertOctagon },
            { href: "/properties", label: "Plots", icon: Building2 },
            { href: "/resident", label: "Resident", icon: Home },
            { href: "/admin", label: "Admin", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                  active ? "text-[#0B3D2E]" : "text-[#4B6159]"
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full ${
                    active ? "bg-[#0B3D2E] text-[#E8A33D]" : ""
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed right-4 bottom-20 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 lg:bottom-5"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-lg backdrop-blur-md ${
              toast.tone === "success"
                ? "border-emerald-200 bg-white text-[#11241E]"
                : toast.tone === "warning"
                  ? "border-amber-300 bg-amber-50 text-amber-950"
                  : toast.tone === "error"
                    ? "border-rose-300 bg-rose-50 text-rose-950"
                    : "border-[#0B3D2E]/20 bg-white text-[#11241E]"
            }`}
          >
            {toast.tone === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3D2E]" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#4B6159]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-[#4B6159] hover:bg-black/5"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
