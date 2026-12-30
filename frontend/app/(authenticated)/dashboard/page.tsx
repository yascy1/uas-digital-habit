"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  IconActivity,
  IconArrowDownRight,
  IconArrowUpRight,
  IconCalendar,
  IconCalendarEvent,
  IconCalendarMonth,
  IconCategory,
  IconChartBar,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconInfoCircle,
  IconPlus,
  IconTrendingUp,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { SupportingFeaturesSection } from "@/components/dashboard/supporting-features-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { extractApiErrorMessage } from "@/lib/api-client";
import {
  getCategoryLabel,
  getDeviceLabel,
} from "@/lib/constants/activity";
import {
  fetchDashboardSummary,
  type DashboardPeriod,
  type DashboardSummaryResponse,
} from "@/lib/dashboard-api";
import {
  cn,
  formatDateLongId,
  formatDurationSeconds,
  getTodayLocalDateStr,
} from "@/lib/utils";

const PERIOD_TABS: ReadonlyArray<{
  key: DashboardPeriod;
  label: string;
  icon: typeof IconCalendar;
}> = [
  { key: "daily", label: "Harian", icon: IconCalendar },
  { key: "weekly", label: "Mingguan", icon: IconCalendarEvent },
  { key: "monthly", label: "Bulanan", icon: IconCalendarMonth },
];

function shiftAnchorDate(
  dateStr: string,
  period: DashboardPeriod,
  direction: -1 | 1,
): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (period === "daily") {
    dt.setDate(dt.getDate() + direction);
  } else if (period === "weekly") {
    dt.setDate(dt.getDate() + direction * 7);
  } else {
    dt.setDate(1);
    dt.setMonth(dt.getMonth() + direction);
  }
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, "0");
  const nd = String(dt.getDate()).padStart(2, "0");
  return `${ny}-${nm}-${nd}`;
}

function formatPeriodRangeLabel(
  period: DashboardPeriod,
  startStr: string,
  endStr: string,
): string {
  if (period === "daily") {
    return formatDateLongId(startStr);
  }
  if (period === "weekly") {
    const s = new Date(`${startStr}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    });
    const e = new Date(`${endStr}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `${s} – ${e}`;
  }
  return new Date(`${startStr}T00:00:00`).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const todayStr = getTodayLocalDateStr();

  const [period, setPeriod] = useState<DashboardPeriod>("daily");
  const [anchorDate, setAnchorDate] = useState<string>(todayStr);
  const [summary, setSummary] = useState<DashboardSummaryResponse | null>(null);
  const [loadedKey, setLoadedKey] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const queryKey = `${period}:${anchorDate}`;
  const loading = loadedKey !== queryKey;

  useEffect(() => {
    let active = true;
    const key = queryKey;
    void fetchDashboardSummary({ period, date: anchorDate })
      .then((data) => {
        if (!active) return;
        setSummary(data);
        setErrorMsg(null);
        setLoadedKey(key);
      })
      .catch((error) => {
        if (!active) return;
        setErrorMsg(
          extractApiErrorMessage(error, "Gagal memuat ringkasan dashboard."),
        );
        setLoadedKey(key);
      });
    return () => {
      active = false;
    };
  }, [period, anchorDate, queryKey]);

  const firstName = user?.fullName?.split(" ")[0] ?? "Pengguna";

  const canGoNext = summary ? summary.period.endDate < todayStr : false;

  function handlePeriodChange(next: DashboardPeriod) {
    setPeriod(next);
    setAnchorDate(todayStr);
  }

  function handleShift(dir: -1 | 1) {
    const nextDate = shiftAnchorDate(anchorDate, period, dir);
    if (dir === 1 && nextDate > todayStr) {
      setAnchorDate(todayStr);
      return;
    }
    setAnchorDate(nextDate);
  }

  const periodLabel = summary
    ? formatPeriodRangeLabel(
        summary.period.type,
        summary.period.startDate,
        summary.period.endDate,
      )
    : formatDateLongId(anchorDate);

  const targetNoun =
    period === "daily"
      ? "harian"
      : period === "weekly"
        ? "mingguan"
        : "bulanan";

  const prevLabel =
    period === "daily"
      ? "kemarin"
      : period === "weekly"
        ? "minggu lalu"
        : "bulan lalu";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Halo, {firstName}!
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau durasi, kategori, dan pola aktivitas digitalmu sehari-hari.
          </p>
        </div>

        <Link href="/input-aktivitas" className="shrink-0">
          <Button className="h-10 rounded-full bg-[#2563EB] px-5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-[#1D4ED8]">
            <IconPlus size={16} />
            <span>Catat Aktivitas</span>
          </Button>
        </Link>
      </div>

      {/* Period Selector & Date Navigation */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {PERIOD_TABS.map((tab) => {
            const isActive = period === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handlePeriodChange(tab.key)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all",
                  isActive
                    ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm shadow-blue-600/20"
                    : "border-slate-200/80 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                )}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-slate-200/80 bg-white p-1 shadow-xs sm:self-auto">
          <button
            type="button"
            aria-label="Periode sebelumnya"
            onClick={() => handleShift(-1)}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <IconChevronLeft size={16} />
          </button>
          <span className="min-w-[140px] px-2 text-center text-xs font-bold text-slate-800">
            {periodLabel}
          </span>
          <button
            type="button"
            aria-label="Periode berikutnya"
            disabled={!canGoNext}
            onClick={() => handleShift(1)}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <IconChevronRight size={16} />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {loading && !summary ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-36 animate-pulse rounded-2xl bg-white/80"
              />
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="h-72 animate-pulse rounded-2xl bg-white/80" />
            <div className="h-72 animate-pulse rounded-2xl bg-white/80" />
          </div>
        </div>
      ) : summary ? (
        <div className={cn("space-y-6 transition-opacity", loading && "opacity-70")}>
          {/* Row 1: 4 KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* KPI 1: Total Durasi */}
            <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <IconClock size={18} />
                  </span>
                  <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Total Durasi Aktivitas
                  </span>
                </div>

                <p className="text-2xl font-extrabold tabular-nums text-[#0F172A]">
                  {formatDurationSeconds(summary.kpi.totalDurationSeconds)}
                </p>

                {summary.kpi.target.enabled &&
                summary.kpi.target.periodTargetSeconds ? (
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#2563EB] transition-all"
                        style={{
                          width: `${Math.min(100, summary.kpi.target.percentUsed ?? 0)}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] font-medium tabular-nums text-slate-600">
                      {formatDurationSeconds(summary.kpi.totalDurationSeconds)}{" "}
                      dari target {targetNoun}{" "}
                      {formatDurationSeconds(
                        summary.kpi.target.periodTargetSeconds,
                      )}{" "}
                      ({summary.kpi.target.percentUsed}% terpakai)
                    </p>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Target pribadi belum diaktifkan di{" "}
                    <Link
                      href="/profil"
                      className="font-semibold text-[#2563EB] hover:underline"
                    >
                      Profil
                    </Link>
                    .
                  </p>
                )}

                {summary.period.isOngoing && (
                  <p className="text-[11px] font-semibold text-[#2563EB] tabular-nums">
                    {summary.period.type === "daily"
                      ? "Hari ini (periode masih berjalan)"
                      : `Periode masih berjalan (hari ke-${summary.period.elapsedDays} dari ${summary.period.totalDays})`}
                  </p>
                )}

                <div className="flex items-center gap-1 text-[11px] text-slate-500 tabular-nums">
                  {summary.kpi.comparison.direction === "up" ? (
                    <>
                      <IconArrowUpRight size={14} className="text-amber-600" />
                      <span>
                        Naik{" "}
                        {formatDurationSeconds(
                          Math.abs(summary.kpi.comparison.deltaSeconds),
                        )}{" "}
                        dari {prevLabel}
                      </span>
                    </>
                  ) : summary.kpi.comparison.direction === "down" ? (
                    <>
                      <IconArrowDownRight
                        size={14}
                        className="text-emerald-600"
                      />
                      <span>
                        Turun{" "}
                        {formatDurationSeconds(
                          Math.abs(summary.kpi.comparison.deltaSeconds),
                        )}{" "}
                        dari {prevLabel}
                      </span>
                    </>
                  ) : summary.kpi.comparison.direction === "same" ? (
                    <span>Sama dengan {prevLabel}</span>
                  ) : (
                    <span>Belum ada data pembanding ({prevLabel})</span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* KPI 2: Jumlah Aktivitas / Sesi */}
            <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <IconActivity size={18} />
                  </span>
                  <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Jumlah Aktivitas / Sesi
                  </span>
                </div>

                <p className="text-2xl font-extrabold tabular-nums text-[#0F172A]">
                  {summary.kpi.totalActivities} aktivitas
                </p>

                <p className="text-xs font-semibold tabular-nums text-slate-600">
                  {summary.kpi.manualCount} manual · {summary.kpi.timerCount}{" "}
                  timer
                </p>

                <p className="text-[11px] text-slate-500">
                  {summary.kpi.dominantDevice
                    ? `Perangkat tersering: ${getDeviceLabel(summary.kpi.dominantDevice.code)} (${summary.kpi.dominantDevice.count}/${summary.kpi.totalActivities})`
                    : "Belum ada perangkat tercatat"}
                </p>
              </CardContent>
            </Card>

            {/* KPI 3: Kategori Terbesar */}
            <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <IconCategory size={18} />
                  </span>
                  <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Kategori Terbesar
                  </span>
                </div>

                <p className="truncate text-xl font-extrabold text-[#0F172A]">
                  {summary.kpi.dominantCategory
                    ? getCategoryLabel(summary.kpi.dominantCategory.code)
                    : "Belum ada"}
                </p>

                {summary.kpi.dominantCategory ? (
                  <div className="space-y-0.5 text-[11px] text-slate-500 tabular-nums">
                    <p className="font-semibold text-slate-700">
                      {formatDurationSeconds(
                        summary.kpi.dominantCategory.durationSeconds,
                      )}{" "}
                      ({summary.kpi.dominantCategory.percentage}% dari total)
                    </p>
                    <p>
                      Tercatat pada {summary.kpi.dominantCategory.count} dari{" "}
                      {summary.kpi.totalActivities} aktivitas
                    </p>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Catat aktivitas untuk melihat kategori dominan.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* KPI 4: Rata-rata / Hari Aktif */}
            <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <IconTrendingUp size={18} />
                  </span>
                  <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Rata-rata / Hari Aktif
                  </span>
                </div>

                <p className="text-2xl font-extrabold tabular-nums text-[#0F172A]">
                  {formatDurationSeconds(
                    summary.kpi.avgDurationPerActiveDaySeconds,
                  )}
                </p>

                <p className="text-xs font-semibold tabular-nums text-slate-600">
                  {period === "daily"
                    ? `Rata-rata ${formatDurationSeconds(summary.kpi.avgDurationPerActivitySeconds)} / aktivitas`
                    : `Dari ${summary.kpi.activeDaysCount} hari aktif tercatat`}
                </p>

                <p className="text-[11px] text-slate-500">
                  {summary.kpi.target.enabled
                    ? "Target pribadi aktif di Profil"
                    : "Durasi aktual terukur"}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Row 2: Distribution Donut & Trend/Session Charts (Recharts) */}
          <DashboardCharts summary={summary} periodLabel={periodLabel} />

          {/* Row 3: Ringkasan Deskriptif (Transparan Ambang Minimum 3 Sesi) */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#0F172A]">
                Ringkasan Deskriptif {periodLabel}
              </h2>
              <span
                title={summary.insights.limitationNote}
                className="text-slate-400"
              >
                <IconInfoCircle size={16} />
              </span>
            </div>

            {summary.insights.thresholds.sessions.met &&
            summary.insights.items.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {summary.insights.items.map((item, idx) => (
                  <Card
                    key={item.id}
                    className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]"
                  >
                    <CardContent className="space-y-3 p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "flex size-9 items-center justify-center rounded-xl",
                            idx === 0
                              ? "bg-blue-50 text-[#2563EB]"
                              : "bg-emerald-50 text-emerald-600",
                          )}
                        >
                          {idx === 0 ? (
                            <IconChartBar size={18} />
                          ) : (
                            <IconTrendingUp size={18} />
                          )}
                        </span>
                        <Badge
                          variant={idx === 0 ? "default" : "success"}
                          className="tabular-nums"
                        >
                          {item.badge}
                        </Badge>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {item.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="rounded-2xl border-dashed border-slate-200 bg-white/80">
                <CardContent className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-800 tabular-nums">
                      Data periode ini masih terbatas (
                      {summary.insights.thresholds.sessions.current}/
                      {summary.insights.thresholds.sessions.minimum} sesi
                      minimum)
                    </p>
                    <p className="text-xs text-slate-500">
                      Ringkasan pola deskriptif ditampilkan setelah minimal{" "}
                      {summary.insights.thresholds.sessions.minimum} aktivitas
                      tercatat pada periode terpilih.{" "}
                      {summary.insights.limitationNote}
                    </p>
                  </div>
                  <Link href="/input-aktivitas" className="shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full px-4"
                    >
                      Catat Aktivitas
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </section>

          {/* Row 4: Supporting Features (Break Reminders, Comfort Check-in, Ergonomic) */}
          <SupportingFeaturesSection summary={summary} />

          <p className="pt-1 text-center text-[11px] text-slate-400">
            Pengingat istirahat berjalan selama halaman terbuka. Target harian
            merupakan preferensi pribadi, bukan standar kesehatan universal.
            Check-in kenyamanan fisik &amp; self-assessment bersifat opsional,
            subjektif, dan bukan diagnosis medis.
          </p>
        </div>
      ) : null}
    </motion.div>
  );
}
