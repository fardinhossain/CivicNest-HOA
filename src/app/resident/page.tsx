"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Home,
  MessageSquare,
  Scale,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RepeatOffenderBadge, SeverityBadge, StatusBadge } from "@/components/Badges";
import { NoticePaper } from "@/components/NoticePaper";
import { answerResidentQuery, type ResidentAssistantMessage } from "@/lib/ai/engine";
import { formatBDT, formatDisplayDate, getRelativeDeadlineInfo } from "@/lib/domain/rules";
import type { Violation } from "@/lib/domain/types";
import { useCivicStore } from "@/lib/store/CivicStoreContext";

const QUICK_QUESTIONS = [
  "What is my fine?",
  "What is my deadline?",
  "How do I appeal?",
  "Why was I fined?",
];

export default function ResidentPortalPage() {
  const {
    data,
    activeResidentId,
    setActiveResidentId,
    referenceDate,
    submitAppeal,
    markNoticeGenerated,
  } = useCivicStore();

  const resident =
    data.residents.find((r) => r.id === activeResidentId) ?? data.residents[0];

  const myProperties = useMemo(
    () => data.properties.filter((p) => p.residentId === resident.id),
    [data.properties, resident.id]
  );

  const propMap = useMemo(
    () => new Map(myProperties.map((p) => [p.id, p])),
    [myProperties]
  );

  const myViolations = useMemo(
    () => data.violations.filter((v) => v.residentId === resident.id),
    [data.violations, resident.id]
  );

  const [appealingViolation, setAppealingViolation] = useState<Violation | null>(null);
  const [appealReason, setAppealReason] = useState("");
  const [noticeViolation, setNoticeViolation] = useState<Violation | null>(null);

  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ResidentAssistantMessage[]>([
    {
      id: "welcome",
      sender: "assistant",
      text: `Assalamu Alaikum ${resident.name}. Ask me anything about your fines, cure deadlines, bylaw citations, or how to submit an appeal.`,
      timestamp: "Now",
    },
  ]);

  const openViolations = myViolations.filter(
    (v) => v.status !== "Resolved" && v.status !== "Dismissed"
  );
  const payableTotal = myViolations
    .filter((v) => v.status === "Fine Issued")
    .reduce((sum, v) => sum + Math.max(0, v.fineAmount - v.waivedAmount - v.fineCollected), 0);
  const pendingAppeals = myViolations.filter((v) => v.status === "Appealed").length;

  const askAssistant = (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;
    const reply = answerResidentQuery(
      clean,
      resident,
      data.properties,
      data.violations,
      referenceDate
    );
    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: clean, timestamp: nowLabel },
      { id: `a-${Date.now() + 1}`, sender: "assistant", text: reply, timestamp: nowLabel },
    ]);
    setChatInput("");
  };

  const handleAppealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appealingViolation) return;
    const res = submitAppeal(appealingViolation.id, appealReason);
    if (res.ok) {
      setAppealReason("");
      setAppealingViolation(null);
    }
  };

  return (
    <AppShell
      title="Resident Portal"
      subtitle="View your property notices, statutory cure deadlines, fines, appeal status, and ask the Resident Assistant."
      actions={
        <div className="flex items-center gap-2 rounded-xl border border-[#0B3D2E]/15 bg-white px-3 py-2 text-xs">
          <Home className="h-4 w-4 text-[#0B3D2E]" />
          <label htmlFor="resident-select" className="font-bold text-[#4B6159]">
            Viewing as:
          </label>
          <select
            id="resident-select"
            value={resident.id}
            onChange={(e) => {
              const nextId = e.target.value;
              const nextRes = data.residents.find((r) => r.id === nextId);
              setActiveResidentId(nextId);
              setMessages([
                {
                  id: `welcome-${nextId}`,
                  sender: "assistant",
                  text: `Assalamu Alaikum ${nextRes?.name ?? "Resident"}. Ask me about your fines, cure deadlines, or how to file an appeal.`,
                  timestamp: "Now",
                },
              ]);
            }}
            className="cursor-pointer bg-transparent font-bold text-[#0B3D2E] focus:outline-none"
          >
            {data.residents.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.propertyIds.map((pid) => pid.replace("PROP-", "")).join(", ")})
              </option>
            ))}
          </select>
        </div>
      }
    >
      {/* Resident Summary Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="civic-card p-5">
          <p className="text-xs font-bold text-[#4B6159] uppercase">My Properties</p>
          <p className="mt-1 text-xl font-bold text-[#0B3D2E]">
            {myProperties.map((p) => p.code).join(" · ")}
          </p>
          <p className="mt-1 text-xs text-[#4B6159]">{resident.email}</p>
        </div>
        <div className="civic-card p-5">
          <p className="text-xs font-bold text-[#4B6159] uppercase">Current Payable Fines</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#0B3D2E]">
            {formatBDT(payableTotal)}
          </p>
          <p className="mt-1 text-xs text-[#4B6159]">
            {openViolations.length} open case(s) · {pendingAppeals} appeal(s) paused
          </p>
        </div>
        <div className="civic-card bg-[#0B3D2E] p-5 text-[#FAF6EE]">
          <p className="text-xs font-bold text-[#E8A33D] uppercase">Fairness Guarantee</p>
          <p className="mt-1 text-sm font-semibold">
            Filing an appeal immediately pauses fine escalation until a human HOA committee member
            reviews your case.
          </p>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Resident's Own Violations */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0B3D2E]">
              My Property Violations ({myViolations.length})
            </h2>
            <Link href="/fine-schedule" className="text-xs font-bold text-[#0B3D2E] hover:underline">
              View published fine schedule →
            </Link>
          </div>

          {myViolations.length === 0 ? (
            <div className="civic-card p-8 text-center">
              <p className="text-base font-bold text-[#0B3D2E]">Zero violations on record!</p>
              <p className="mt-1 text-xs text-[#4B6159]">
                Thank you for keeping your plots compliant with society bylaws.
              </p>
            </div>
          ) : (
            myViolations.map((v) => {
              const prop = propMap.get(v.propertyId);
              const rel = getRelativeDeadlineInfo(v.cureDeadline, v.status, referenceDate);
              const appeal = data.appeals.find((a) => a.violationId === v.id);

              return (
                <div key={v.id} className="civic-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/violations/${v.id}`}
                          className="text-sm font-bold text-[#0B3D2E] hover:underline"
                        >
                          {v.id} · Plot {prop?.code}
                        </Link>
                        <SeverityBadge severity={v.severity} />
                        {v.isRepeatOffense && <RepeatOffenderBadge compact />}
                      </div>
                      <h3 className="mt-1 text-base font-bold text-[#11241E]">{v.category}</h3>
                    </div>
                    <StatusBadge status={v.status} showIcon />
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#4B6159]">{v.description}</p>

                  <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-[#FAF6EE] p-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-[#4B6159]">Scheduled Fine</span>
                      <p className="font-bold tabular-nums text-[#0B3D2E]">
                        {formatBDT(v.fineAmount - v.waivedAmount)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#4B6159]">Cure Deadline</span>
                      <p className="font-bold text-[#11241E]">
                        {formatDisplayDate(v.cureDeadline)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#4B6159]">Status Window</span>
                      <p className={`font-bold ${rel.isOverdue ? "text-rose-700" : "text-[#0B3D2E]"}`}>
                        {rel.label}
                      </p>
                    </div>
                  </div>

                  {appeal && (
                    <div className="mt-3 rounded-xl border border-violet-200 bg-violet-50/70 p-3 text-xs">
                      <p className="font-bold text-violet-950">
                        Appeal {appeal.id} · {appeal.status}
                        {appeal.resolutionType ? ` (${appeal.resolutionType})` : ""}
                      </p>
                      <p className="mt-0.5 text-[#11241E]">&ldquo;{appeal.reason}&rdquo;</p>
                      {appeal.decisionNote && (
                        <p className="mt-1 font-semibold text-[#0B3D2E]">
                          Committee note: {appeal.decisionNote}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        markNoticeGenerated(v.id);
                        setNoticeViolation(v);
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#0B3D2E]/20 bg-white px-3.5 text-xs font-bold text-[#0B3D2E] hover:bg-[#FAF6EE]"
                    >
                      <FileText className="h-4 w-4" />
                      Download / Print Notice
                    </button>

                    {v.status === "Fine Issued" && (
                      <button
                        type="button"
                        onClick={() => {
                          setAppealingViolation(v);
                          setAppealReason("");
                        }}
                        className="civic-btn-accent inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs"
                      >
                        <Scale className="h-4 w-4" />
                        File Appeal
                      </button>
                    )}

                    <Link
                      href={`/violations/${v.id}`}
                      className="ml-auto text-xs font-bold text-[#0B3D2E] hover:underline"
                    >
                      Full details →
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Resident AI Assistant Chat Box */}
        <aside className="lg:col-span-5">
          <div className="civic-card sticky top-24 flex flex-col overflow-hidden">
            <div className="bg-[#0B3D2E] p-4 text-[#FAF6EE]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#E8A33D]" />
                <h2 className="text-base font-bold">Resident AI Assistant</h2>
              </div>
              <p className="mt-0.5 text-xs text-[#FAF6EE]/75">
                Answers strictly from {resident.name}&apos;s live property records · Works offline with zero API keys.
              </p>
            </div>

            {/* Quick-question chips */}
            <div className="flex flex-wrap gap-1.5 border-b border-[#0B3D2E]/10 bg-[#FAF6EE] p-3">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => askAssistant(q)}
                  className="rounded-full border border-[#0B3D2E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] transition-colors hover:bg-[#0B3D2E] hover:text-[#FAF6EE]"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Conversation Stream */}
            <div className="max-h-[360px] space-y-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                      m.sender === "user"
                        ? "bg-[#0B3D2E] text-[#FAF6EE]"
                        : "border border-[#0B3D2E]/10 bg-[#FAF6EE] text-[#11241E]"
                    }`}
                  >
                    <p>{m.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                askAssistant(chatInput);
              }}
              className="flex items-center gap-2 border-t border-[#0B3D2E]/10 bg-white p-3"
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-[#4B6159]" />
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about your fine, deadline, or appeal..."
                aria-label="Ask resident assistant"
                className="h-10 flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="civic-btn-primary flex h-10 w-10 items-center justify-center"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </aside>
      </div>

      {/* Inline Appeal Modal */}
      {appealingViolation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#072A1F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#0B3D2E]">
                  Submit Appeal for {appealingViolation.id}
                </h3>
                <p className="text-xs text-[#4B6159]">
                  {appealingViolation.category} · Scheduled fine {formatBDT(appealingViolation.fineAmount)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close appeal dialog"
                onClick={() => setAppealingViolation(null)}
                className="rounded-lg p-1.5 text-[#4B6159] hover:bg-[#FAF6EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAppealSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="res-appeal-reason" className="block text-xs font-bold text-[#0B3D2E]">
                  Reason for Appeal &amp; Evidence Summary
                </label>
                <textarea
                  id="res-appeal-reason"
                  rows={4}
                  required
                  value={appealReason}
                  onChange={(e) => setAppealReason(e.target.value)}
                  placeholder="Describe why this fine should be waived or reduced (e.g., violation already cured, emergency repair, contractor delay)..."
                  className="mt-1.5 w-full rounded-xl border border-[#0B3D2E]/20 p-3 text-sm"
                />
              </div>

              <div className="rounded-xl bg-[#E6F0EC] p-3 text-xs text-[#0B3D2E]">
                Once submitted, status immediately becomes <strong>Appealed</strong>, fine
                escalation pauses, and the appeal enters the <code>/admin</code> queue for HOA
                Committee decision.
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAppealingViolation(null)}
                  className="min-h-[44px] rounded-xl border border-[#0B3D2E]/20 px-4 text-xs font-bold text-[#0B3D2E]"
                >
                  Cancel
                </button>
                <button type="submit" className="civic-btn-primary min-h-[44px] px-5 text-xs font-bold">
                  Submit Appeal Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Notice Modal */}
      {noticeViolation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#072A1F]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#FAF6EE] p-5 shadow-2xl">
            <div className="no-print mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setNoticeViolation(null)}
                className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#0B3D2E] shadow-xs"
              >
                <X className="h-4 w-4" /> Close Preview
              </button>
            </div>
            <NoticePaper
              violation={noticeViolation}
              property={
                data.properties.find((p) => p.id === noticeViolation.propertyId) ?? myProperties[0]
              }
              resident={resident}
            />
          </div>
        </div>
      )}
    </AppShell>
  );
}
