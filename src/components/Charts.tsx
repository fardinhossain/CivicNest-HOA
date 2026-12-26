"use client";

import React, { useState } from "react";
import { formatBDT } from "@/lib/domain/rules";

export function Sparkline({
  values,
  color = "#0B3D2E",
}: {
  values: number[];
  color?: string;
}) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  const width = 96;
  const height = 28;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * (width - 4) + 2;
      const y = height - 4 - ((v - min) / range) * (height - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export interface BarDatum {
  label: string;
  value: number;
  sublabel?: string;
  color?: string;
}

export function HorizontalBarChart({
  data,
  unit = "",
  maxValue,
}: {
  data: BarDatum[];
  unit?: string;
  maxValue?: number;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const max = maxValue ?? Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const pct = Math.max(4, Math.round((item.value / max) * 100));
        const isHovered = hovered === item.label;
        return (
          <div
            key={item.label}
            onMouseEnter={() => setHovered(item.label)}
            onMouseLeave={() => setHovered(null)}
            className="group rounded-xl p-1.5 transition-colors hover:bg-[#FAF6EE]"
          >
            <div className="mb-1 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#11241E]">{item.label}</span>
              <span className="font-bold tabular-nums text-[#0B3D2E]">
                {item.value}
                {unit}
                {item.sublabel && (
                  <span className="ml-1.5 font-normal text-[#4B6159]">({item.sublabel})</span>
                )}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#0B3D2E]/8">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  backgroundColor: item.color ?? (isHovered ? "#E8A33D" : "#0B3D2E"),
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function StatusDonutChart({
  slices,
  centerLabel,
  centerValue,
}: {
  slices: DonutSlice[];
  centerLabel: string;
  centerValue: string;
}) {
  const [activeSlice, setActiveSlice] = useState<string | null>(null);
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = slices.reduce<
    Array<DonutSlice & { dash: number; offset: number }>
  >((acc, slice) => {
    const prevUsed = acc.reduce((sum, item) => sum + item.dash, 0);
    const dash = (slice.value / total) * circumference;
    acc.push({ ...slice, dash, offset: -prevUsed });
    return acc;
  }, []);

  const hoveredObj = slices.find((s) => s.label === activeSlice);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#EDE9DE"
            strokeWidth="18"
          />
          {segments.map((seg) => (
            <circle
              key={seg.label}
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={activeSlice === seg.label ? "22" : "18"}
              strokeDasharray={`${Math.max(0, seg.dash - 2)} ${circumference}`}
              strokeDashoffset={seg.offset}
              strokeLinecap="butt"
              className="cursor-pointer transition-all duration-200"
              onMouseEnter={() => setActiveSlice(seg.label)}
              onMouseLeave={() => setActiveSlice(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold tabular-nums text-[#0B3D2E]">
            {hoveredObj ? hoveredObj.value : centerValue}
          </span>
          <span className="max-w-[85px] text-[11px] font-semibold text-[#4B6159]">
            {hoveredObj ? hoveredObj.label : centerLabel}
          </span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2 text-xs">
        {slices.map((s) => (
          <div
            key={s.label}
            onMouseEnter={() => setActiveSlice(s.label)}
            onMouseLeave={() => setActiveSlice(null)}
            className={`flex cursor-default items-center justify-between rounded-xl border px-2.5 py-2 transition-colors ${
              activeSlice === s.label
                ? "border-[#0B3D2E]/30 bg-[#FAF6EE]"
                : "border-transparent bg-[#FAF6EE]/50"
            }`}
          >
            <span className="flex items-center gap-2 truncate">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              <span className="truncate font-medium text-[#11241E]">{s.label}</span>
            </span>
            <span className="font-bold tabular-nums text-[#0B3D2E]">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface MonthlyFineDatum {
  month: string;
  issued: number;
  collected: number;
}

export function GroupedMonthlyBarChart({ data }: { data: MonthlyFineDatum[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.flatMap((d) => [d.issued, d.collected]), 1000);

  return (
    <div>
      <div className="mb-4 flex items-center gap-5 text-xs font-semibold">
        <span className="flex items-center gap-1.5 text-[#0B3D2E]">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#0B3D2E]" /> Fines Issued (৳)
        </span>
        <span className="flex items-center gap-1.5 text-[#11241E]">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#E8A33D]" /> Fines Collected (৳)
        </span>
      </div>

      <div className="grid grid-cols-6 items-end gap-2 pt-4 sm:gap-4" style={{ height: 210 }}>
        {data.map((d, idx) => {
          const issuedH = Math.max(8, Math.round((d.issued / maxVal) * 145));
          const collectedH = Math.max(8, Math.round((d.collected / maxVal) * 145));
          const isHov = hoveredIdx === idx;
          return (
            <div
              key={d.month}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative flex flex-col items-center"
            >
              {isHov && (
                <div className="absolute -top-14 z-10 w-36 rounded-xl bg-[#0B3D2E] p-2 text-[11px] text-[#FAF6EE] shadow-lg">
                  <p className="font-bold text-[#E8A33D]">{d.month}</p>
                  <p className="tabular-nums">Issued: {formatBDT(d.issued)}</p>
                  <p className="tabular-nums">Collected: {formatBDT(d.collected)}</p>
                </div>
              )}
              <div className="flex h-[155px] items-end gap-1.5">
                <div
                  className="w-4 rounded-t-md bg-[#0B3D2E] transition-all duration-300 sm:w-6"
                  style={{ height: issuedH }}
                  title={`${d.month} Issued: ${formatBDT(d.issued)}`}
                />
                <div
                  className="w-4 rounded-t-md bg-[#E8A33D] transition-all duration-300 sm:w-6"
                  style={{ height: collectedH }}
                  title={`${d.month} Collected: ${formatBDT(d.collected)}`}
                />
              </div>
              <span className="mt-2 text-xs font-semibold text-[#4B6159]">{d.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
