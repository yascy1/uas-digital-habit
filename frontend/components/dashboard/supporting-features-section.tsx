"use client";

import Link from "next/link";
import {
  IconArmchair,
  IconArrowRight,
  IconBellRinging,
  IconHeartRateMonitor,
  IconInfoCircle,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCategoryLabel } from "@/lib/constants/activity";
import type {
  DashboardSummaryResponse,
  DiscomfortAreaStat,
} from "@/lib/dashboard-api";

function formatIsoDateLongLocal(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso.slice(0, 10);
  return dt.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDiscomfortBreakdown(stat: DiscomfortAreaStat): string {
  const parts: string[] = [];
  if (stat.mild > 0) parts.push(`${stat.mild} Ringan`);
  if (stat.moderate > 0) parts.push(`${stat.moderate} Sedang`);
  if (stat.severe > 0) parts.push(`${stat.severe} Berat`);
  return parts.length > 0 ? `(${parts.join(", ")})` : "(Tidak ada keluhan)";
}

export function SupportingFeaturesSection({
  summary,
}: {
  summary: DashboardSummaryResponse;
}) {
  const { activeSession, preferences, reminders, comfortCheckins, latestErgonomic } =
    summary.supporting;

  const remPct = (count: number) =>
    reminders.total > 0 ? Math.round((count / reminders.total) * 100) : 0;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-bold text-[#0F172A]">
          Fitur Pendukung Opsional (Pengingat &amp; Ergonomi)
        </h2>
        <span
          title="Pengingat berjalan saat tab aktif. Check-in & ergonomi bersifat opsional, subjektif, dan non-medis."
          className="text-slate-400"
        >
          <IconInfoCircle size={16} />
        </span>
      </div>

      {/* Active Session & Preferences Strip */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/75 bg-white px-5 py-3.5 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
          <span
            className={
              activeSession
                ? "size-2.5 animate-pulse rounded-full bg-emerald-500"
                : "size-2 rounded-full bg-slate-300"
            }
          />
          {activeSession ? (
            <span>
              Sesi timer sedang{" "}
              {activeSession.status === "ACTIVE" ? "berjalan" : "dijeda"} (
              {getCategoryLabel(activeSession.category)})
            </span>
          ) : (
            <span>Belum ada sesi timer aktif</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={preferences.eyeReminderEnabled ? "default" : "secondary"}>
            20-20-20:{" "}
            {preferences.eyeReminderEnabled
              ? `Aktif (${preferences.eyeReminderIntervalMin} mnt)`
              : "Nonaktif"}
          </Badge>
          <Badge
            variant={preferences.stretchReminderEnabled ? "default" : "secondary"}
          >
            Peregangan:{" "}
            {preferences.stretchReminderEnabled
              ? `Aktif (${preferences.stretchReminderIntervalMin} mnt)`
              : "Nonaktif"}
          </Badge>
        </div>
      </div>

      {/* Two Supporting Cards: Break Reminders & Physical Comfort Check-in */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Respons Pengingat Istirahat */}
        <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
          <CardContent className="space-y-4 p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <IconBellRinging size={20} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Respons Pengingat Istirahat
                </h3>
                <p className="text-xs text-slate-500 tabular-nums">
                  {reminders.total} pengingat ditampilkan · {reminders.responded}{" "}
                  direspons
                </p>
              </div>
            </div>

            {!reminders.meetsThreshold ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-4 text-xs text-slate-500">
                <p className="font-semibold text-slate-700 tabular-nums">
                  Data belum memenuhi ambang ringkasan ({reminders.total}/
                  {reminders.minRequired} pengingat minimum)
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Ringkasan proporsi respons akan ditampilkan setelah minimal{" "}
                  {reminders.minRequired} pengingat muncul pada periode ini.
                </p>
              </div>
            ) : (
              <>
                {/* Segmented Bar */}
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  {reminders.completed > 0 && (
                    <div
                      className="bg-emerald-500"
                      style={{ width: `${remPct(reminders.completed)}%` }}
                    />
                  )}
                  {reminders.snoozed > 0 && (
                    <div
                      className="bg-amber-400"
                      style={{ width: `${remPct(reminders.snoozed)}%` }}
                    />
                  )}
                  {reminders.skipped > 0 && (
                    <div
                      className="bg-slate-400"
                      style={{ width: `${remPct(reminders.skipped)}%` }}
                    />
                  )}
                  {reminders.ignored > 0 && (
                    <div
                      className="bg-slate-200"
                      style={{ width: `${remPct(reminders.ignored)}%` }}
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                  {[
                    {
                      label: "Sudah istirahat",
                      count: reminders.completed,
                      dot: "bg-emerald-500",
                    },
                    {
                      label: "Ditunda",
                      count: reminders.snoozed,
                      dot: "bg-amber-400",
                    },
                    {
                      label: "Dilewati",
                      count: reminders.skipped,
                      dot: "bg-slate-400",
                    },
                    {
                      label: "Tidak direspons",
                      count: reminders.ignored,
                      dot: "bg-slate-300",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3 py-2"
                    >
                      <span className="flex items-center gap-2 text-slate-600">
                        <span className={`size-2 rounded-full ${item.dot}`} />
                        {item.label}
                      </span>
                      <span className="font-bold text-slate-800">
                        {item.count}/{reminders.total} ({remPct(item.count)}%)
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-medium text-slate-600 tabular-nums">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                    Pengingat 20-20-20: {reminders.eyeCompleted}/
                    {reminders.eyeTotal} istirahat
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                    Pengingat Peregangan: {reminders.stretchCompleted}/
                    {reminders.stretchTotal} istirahat
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Laporan Kenyamanan Fisik */}
        <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
          <CardContent className="space-y-4 p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <IconHeartRateMonitor size={20} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Laporan Kenyamanan Fisik
                </h3>
                <p className="text-xs text-slate-500 tabular-nums">
                  {comfortCheckins.total} / {comfortCheckins.completedSessions}{" "}
                  sesi selesai ({comfortCheckins.coveragePercent}%) · Cakupan:
                  mata, leher, punggung
                </p>
              </div>
            </div>

            {!comfortCheckins.meetsThreshold ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-4 text-xs text-slate-500">
                <p className="font-semibold text-slate-700 tabular-nums">
                  Data belum memenuhi ambang ringkasan ({comfortCheckins.total}/
                  {comfortCheckins.minRequired} check-in minimum)
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Ringkasan laporan subjektif mata, leher, dan punggung tampil
                  setelah minimal {comfortCheckins.minRequired} check-in pada
                  periode ini (opsional &amp; non-medis).
                </p>
              </div>
            ) : (
              <div className="space-y-3.5 pt-1">
                {[
                  { label: "Mata", stat: comfortCheckins.areas.eye },
                  { label: "Leher", stat: comfortCheckins.areas.neck },
                  { label: "Punggung", stat: comfortCheckins.areas.back },
                ].map((area) => {
                  const pct =
                    comfortCheckins.total > 0
                      ? Math.round(
                          (area.stat.reported / comfortCheckins.total) * 100,
                        )
                      : 0;
                  return (
                    <div key={area.label} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-700">
                          {area.label}
                        </span>
                        <span className="tabular-nums text-slate-500">
                          <strong className="text-slate-800">
                            {area.stat.reported}/{comfortCheckins.total} check-in
                          </strong>{" "}
                          {formatDiscomfortBreakdown(area.stat)}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-purple-500 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Latest Ergonomic Self-Assessment Strip */}
      <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
        <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <IconArmchair size={20} />
            </span>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Ergonomic Self-Assessment
                </h3>
                {latestErgonomic ? (
                  <Badge variant="success" className="tabular-nums">
                    {latestErgonomic.appliedCount} dari{" "}
                    {latestErgonomic.totalItems} item diterapkan (
                    {latestErgonomic.percentage}%)
                  </Badge>
                ) : (
                  <Badge variant="secondary">Belum pernah diisi</Badge>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {latestErgonomic
                  ? `Terakhir diisi ${formatIsoDateLongLocal(latestErgonomic.assessedAt)}. Evaluasi mandiri non-medis.`
                  : "Checklist 8 kebiasaan ergonomi ruang kerja (OSHA), opsional dan terpisah dari sesi layar."}
              </p>
            </div>
          </div>

          <Link href="/ergonomi" className="shrink-0">
            <Button variant="outline" size="sm" className="rounded-full px-4">
              <span>Lihat &amp; Perbarui</span>
              <IconArrowRight size={15} />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </section>
  );
}
