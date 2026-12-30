"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import {
  getCategoryLabel,
  getDeviceLabel,
} from "@/lib/constants/activity";
import type { DashboardSummaryResponse } from "@/lib/dashboard-api";
import { cn, formatClockTime, formatDurationSeconds } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, string> = {
  BELAJAR_KERJA: "#10B981",
  MEDIA_SOSIAL: "#2563EB",
  HIBURAN: "#F59E0B",
  GAMING: "#8B5CF6",
  LAINNYA: "#64748B",
};

const DEVICE_COLORS: Record<string, string> = {
  LAPTOP: "#2563EB",
  DESKTOP_PC: "#10B981",
  SMARTPHONE: "#F59E0B",
  TABLET: "#8B5CF6",
  LAINNYA: "#64748B",
};

function formatYAxisMinutes(minutes: number): string {
  const safeMinutes = Math.max(0, Math.round(minutes));
  if (safeMinutes <= 0) return "0";
  return formatDurationSeconds(safeMinutes * 60);
}

export function DashboardCharts({
  summary,
  periodLabel,
}: {
  summary: DashboardSummaryResponse;
  periodLabel: string;
}) {
  const [distTab, setDistTab] = useState<"category" | "device">("category");

  const slices =
    distTab === "category"
      ? summary.distributions.byCategory.map((s) => ({
          ...s,
          label: getCategoryLabel(s.code),
          color: CATEGORY_COLORS[s.code] ?? "#64748B",
        }))
      : summary.distributions.byDevice.map((s) => ({
          ...s,
          label: getDeviceLabel(s.code),
          color: DEVICE_COLORS[s.code] ?? "#64748B",
        }));

  const targetDailyMin = summary.kpi.target.enabled
    ? summary.kpi.target.dailyTargetMinutes
    : null;

  const sessionChartPoints =
    summary.trend.mode === "sessions"
      ? summary.trend.points.map((point) => ({
          ...point,
          label: formatClockTime(point.startedAt ?? null) ?? point.label,
        }))
      : [];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Left: Donut Distribution Chart */}
      <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
        <CardContent className="p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Distribusi Aktivitas
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                {periodLabel} · Total{" "}
                {formatDurationSeconds(summary.kpi.totalDurationSeconds)} (
                {summary.kpi.totalActivities} sesi)
              </p>
            </div>
            <div className="inline-flex rounded-full border border-slate-200/80 bg-[#F4F7FC] p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setDistTab("category")}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 transition-all",
                  distTab === "category"
                    ? "bg-white text-[#2563EB] shadow-xs"
                    : "text-slate-500 hover:text-slate-800",
                )}
              >
                Kategori
              </button>
              <button
                type="button"
                onClick={() => setDistTab("device")}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 transition-all",
                  distTab === "device"
                    ? "bg-white text-[#2563EB] shadow-xs"
                    : "text-slate-500 hover:text-slate-800",
                )}
              >
                Perangkat
              </button>
            </div>
          </div>

          {slices.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
              Belum ada aktivitas tercatat pada periode ini.
            </div>
          ) : (
            <div className="grid items-center gap-5 sm:grid-cols-12">
              <div className="h-52 w-full sm:col-span-5">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={slices}
                      dataKey="durationSeconds"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {slices.map((entry) => (
                        <Cell key={entry.code} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) =>
                        formatDurationSeconds(Number(val ?? 0))
                      }
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e2e8f0",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3 sm:col-span-7">
                {slices.map((s) => (
                  <div key={s.code} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: s.color }}
                        />
                        <span className="truncate font-semibold text-slate-800">
                          {s.label}
                        </span>
                        <span className="shrink-0 text-[11px] text-slate-400">
                          ({s.count} sesi)
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
                        <span className="font-bold" style={{ color: s.color }}>
                          {s.percentage}%
                        </span>
                        <span className="font-semibold text-slate-700">
                          {formatDurationSeconds(s.durationSeconds)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(4, s.percentage)}%`,
                          backgroundColor: s.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Right: Daily Session BarChart OR Weekly/Monthly Trend LineChart */}
      <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
        <CardContent className="p-6">
          <div className="mb-5">
            <h2 className="text-base font-bold text-[#0F172A]">
              {summary.trend.mode === "sessions"
                ? "Pola Sesi Hari Ini"
                : "Tren Durasi Layar"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {summary.trend.mode === "sessions"
                ? "Durasi aktif bersih per sesi berdasarkan waktu mulai tercatat"
                : `${periodLabel}${
                    targetDailyMin
                      ? ` · Garis putus-putus: target harian ${formatDurationSeconds(targetDailyMin * 60)}`
                      : ""
                  }${
                    summary.period.type === "monthly" &&
                    summary.period.isOngoing
                      ? " · Tanggal mendatang dikosongkan"
                      : ""
                  }`}
            </p>
          </div>

          {summary.trend.mode === "sessions" ? (
            summary.trend.points.length === 0 ? (
              <div className="flex h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
                <p className="font-semibold text-slate-700">
                  Belum ada sesi timer dengan waktu mulai tercatat
                </p>
                {summary.trend.unplottedManualCount > 0 && (
                  <p className="mt-1 max-w-sm text-[11px] text-slate-400">
                    Catatan: {summary.trend.unplottedManualCount} aktivitas
                    input manual tanpa waktu mulai tidak diplot pada grafik per
                    jam, namun tetap masuk total durasi dan distribusi.
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={sessionChartPoints}
                      margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#e2e8f0"
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tickFormatter={formatYAxisMinutes}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(_v, _n, item) => {
                          const payload = item?.payload as
                            | { durationSeconds?: number; category?: string }
                            | undefined;
                          const dur = formatDurationSeconds(
                            payload?.durationSeconds ?? 0,
                          );
                          const cat = payload?.category
                            ? getCategoryLabel(payload.category)
                            : "";
                          return [dur, cat || "Durasi"];
                        }}
                        contentStyle={{
                          borderRadius: "12px",
                          border: "1px solid #e2e8f0",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="durationMinutes"
                        fill="#10B981"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={42}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {summary.trend.unplottedManualCount > 0 && (
                  <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                    Catatan: {summary.trend.unplottedManualCount} aktivitas
                    input manual tanpa waktu mulai tidak diplot pada grafik per
                    jam, namun tetap masuk total durasi dan distribusi.
                  </p>
                )}
              </>
            )
          ) : summary.kpi.totalActivities === 0 ? (
            <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
              Belum ada aktivitas tercatat pada periode ini.
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={summary.trend.points}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    interval={summary.period.type === "monthly" ? 4 : 0}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickFormatter={formatYAxisMinutes}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(_v, _n, item) => {
                      const payload = item?.payload as
                        | { durationSeconds?: number | null; date?: string }
                        | undefined;
                      if (
                        payload?.durationSeconds === null ||
                        payload?.durationSeconds === undefined
                      ) {
                        return ["-", "Belum tercatat"];
                      }
                      return [
                        formatDurationSeconds(payload.durationSeconds),
                        payload.date ?? "Durasi",
                      ];
                    }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  {targetDailyMin !== null && (
                    <ReferenceLine
                      y={targetDailyMin}
                      stroke="#94a3b8"
                      strokeDasharray="4 4"
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="durationMinutes"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: "#2563EB", strokeWidth: 0 }}
                    activeDot={{ r: 5.5 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
