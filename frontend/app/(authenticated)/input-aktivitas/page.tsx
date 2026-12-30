"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IconArrowLeft,
  IconBook,
  IconCheck,
  IconClock,
  IconDeviceDesktop,
  IconDeviceFloppy,
  IconDeviceGamepad2,
  IconDeviceLaptop,
  IconDeviceMobile,
  IconDeviceTablet,
  IconDots,
  IconEdit,
  IconGhost,
  IconHistory,
  IconPlayerPlay,
  IconUsers,
} from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createManualActivity,
  fetchActivities,
  type ActivityItem,
} from "@/lib/activities-api";
import { extractApiErrorMessage } from "@/lib/api-client";
import {
  ACTIVITY_CATEGORY_OPTIONS,
  ACTIVITY_DEVICE_OPTIONS,
  ENTRY_METHOD_LABELS,
  getCategoryLabel,
  getCategoryStyle,
  getDeviceLabel,
  type ActivityCategory,
  type ActivityDevice,
} from "@/lib/constants/activity";
import {
  manualActivitySchema,
  type ManualActivityFormValues,
} from "@/lib/schemas/activity.schema";
import {
  cn,
  formatClockTime,
  formatDateLongId,
  formatDurationSeconds,
  getTodayLocalDateStr,
} from "@/lib/utils";

const CATEGORY_ICONS: Record<ActivityCategory, typeof IconBook> = {
  BELAJAR_KERJA: IconBook,
  MEDIA_SOSIAL: IconUsers,
  HIBURAN: IconGhost,
  GAMING: IconDeviceGamepad2,
  LAINNYA: IconDots,
};

const DEVICE_ICONS: Record<ActivityDevice, typeof IconDeviceLaptop> = {
  LAPTOP: IconDeviceLaptop,
  DESKTOP_PC: IconDeviceDesktop,
  SMARTPHONE: IconDeviceMobile,
  TABLET: IconDeviceTablet,
  LAINNYA: IconDots,
};

const DURATION_PRESETS = [
  { label: "15 menit", hours: 0, minutes: 15 },
  { label: "30 menit", hours: 0, minutes: 30 },
  { label: "1 jam", hours: 1, minutes: 0 },
  { label: "2 jam", hours: 2, minutes: 0 },
];

export default function InputAktivitasPage() {
  const [mode, setMode] = useState<"manual" | "timer">("manual");
  const [recentActivities, setRecentActivities] = useState<ActivityItem[]>([]);
  const [recentRefreshKey, setRecentRefreshKey] = useState(0);
  const [loadedRefreshKey, setLoadedRefreshKey] = useState(-1);
  const [lastSaved, setLastSaved] = useState<ActivityItem | null>(null);
  const todayStr = getTodayLocalDateStr();
  const loadingRecent = loadedRefreshKey !== recentRefreshKey;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ManualActivityFormValues>({
    resolver: zodResolver(manualActivitySchema),
    defaultValues: {
      category: undefined as unknown as ActivityCategory,
      device: undefined as unknown as ActivityDevice,
      durationHours: 0,
      durationMinutes: 0,
      activityDate: todayStr,
      notes: "",
    },
  });

  const watchedCategory = useWatch({ control, name: "category" });
  const watchedDevice = useWatch({ control, name: "device" });
  const watchedHours = useWatch({ control, name: "durationHours" }) ?? 0;
  const watchedMinutes = useWatch({ control, name: "durationMinutes" }) ?? 0;
  const watchedDate = useWatch({ control, name: "activityDate" }) ?? todayStr;

  const previewSeconds =
    Math.max(0, Number.isFinite(watchedHours) ? watchedHours : 0) * 3600 +
    Math.max(0, Number.isFinite(watchedMinutes) ? watchedMinutes : 0) * 60;

  useEffect(() => {
    let active = true;
    const key = recentRefreshKey;
    void fetchActivities({ page: 1, limit: 5 })
      .then((res) => {
        if (!active) return;
        setRecentActivities(res.data);
        setLoadedRefreshKey(key);
      })
      .catch(() => {
        if (!active) return;
        setLoadedRefreshKey(key);
      });
    return () => {
      active = false;
    };
  }, [recentRefreshKey]);

  function applyPreset(hours: number, minutes: number) {
    setValue("durationHours", hours, { shouldValidate: true });
    setValue("durationMinutes", minutes, { shouldValidate: true });
  }

  async function onSubmit(values: ManualActivityFormValues) {
    try {
      const res = await createManualActivity({
        category: values.category,
        device: values.device,
        durationHours: values.durationHours,
        durationMinutes: values.durationMinutes,
        activityDate: values.activityDate,
        notes: values.notes?.trim() || undefined,
      });
      setLastSaved(res.activity);
      toast.success("Aktivitas manual berhasil disimpan.");
      reset({
        category: undefined as unknown as ActivityCategory,
        device: undefined as unknown as ActivityDevice,
        durationHours: 0,
        durationMinutes: 0,
        activityDate: getTodayLocalDateStr(),
        notes: "",
      });
      setRecentRefreshKey((k) => k + 1);
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Gagal menyimpan aktivitas manual."),
      );
    }
  }

  const canQuickSubmit =
    Boolean(watchedCategory) && Boolean(watchedDevice) && previewSeconds > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* Top Header + Mode Toggle (sesuai input-manual.png) */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <Link
            href="/dashboard"
            className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
          >
            <IconArrowLeft size={15} stroke={2.4} />
            <span>Kembali ke Dashboard</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Input Aktivitas
          </h1>
          <p className="text-sm text-slate-500">
            Catat aktivitas digitalmu secara manual atau gunakan timer sesi
            secara langsung.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-slate-200/90 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setMode("manual")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all",
              mode === "manual"
                ? "bg-[#2563EB] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            <IconEdit size={15} />
            <span>Input Manual</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("timer")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all",
              mode === "timer"
                ? "bg-[#2563EB] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            <IconPlayerPlay size={15} />
            <span>Gunakan Timer</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <AnimatePresence mode="wait">
        {mode === "manual" ? (
          <motion.form
            key="manual-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            onSubmit={handleSubmit(onSubmit)}
            className="grid items-start gap-6 lg:grid-cols-12"
            noValidate
          >
            {/* Left Main Form Card */}
            <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)] lg:col-span-8">
              <CardContent className="space-y-6 p-6">
                {/* 1. Kategori Aktivitas */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#0F172A]">
                      1. Kategori Aktivitas{" "}
                      <span className="text-red-500">*</span>
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      Wajib dipilih
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {ACTIVITY_CATEGORY_OPTIONS.map((opt) => {
                      const Icon = CATEGORY_ICONS[opt.value];
                      const style = getCategoryStyle(opt.value);
                      const selected = watchedCategory === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setValue("category", opt.value, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all",
                            selected
                              ? "border-[#2563EB] bg-blue-50/50 ring-2 ring-[#2563EB]/15"
                              : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/60",
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-lg",
                              style.iconBg,
                            )}
                          >
                            <Icon size={18} />
                          </span>
                          <span className="text-sm font-semibold text-slate-800">
                            {opt.label}
                          </span>
                          {selected && (
                            <IconCheck
                              size={16}
                              className="ml-auto text-[#2563EB]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {errors.category && (
                    <p className="text-xs font-medium text-red-500">
                      {errors.category.message}
                    </p>
                  )}
                </div>

                {/* 2. Perangkat Digunakan */}
                <div className="space-y-3 border-t border-slate-100 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#0F172A]">
                      2. Perangkat Digunakan{" "}
                      <span className="text-red-500">*</span>
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      Wajib dipilih
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {ACTIVITY_DEVICE_OPTIONS.map((opt) => {
                      const Icon = DEVICE_ICONS[opt.value];
                      const selected = watchedDevice === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setValue("device", opt.value, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all",
                            selected
                              ? "border-[#2563EB] bg-blue-50/50 text-[#2563EB] ring-2 ring-[#2563EB]/15"
                              : "border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/60",
                          )}
                        >
                          <Icon size={17} className="shrink-0" />
                          <span className="truncate text-xs font-semibold">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.device && (
                    <p className="text-xs font-medium text-red-500">
                      {errors.device.message}
                    </p>
                  )}
                </div>

                {/* 3. Durasi & 4. Tanggal Aktivitas */}
                <div className="grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  {/* Durasi */}
                  <div className="space-y-3">
                    <span className="block text-sm font-bold text-[#0F172A]">
                      3. Durasi Aktivitas{" "}
                      <span className="text-red-500">*</span>
                    </span>
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center gap-2">
                        <Input
                          id="durationHours"
                          type="number"
                          min={0}
                          max={24}
                          className="h-10 w-20 text-center font-semibold tabular-nums"
                          {...register("durationHours", {
                            setValueAs: (v: unknown) =>
                              v === "" || v === null || v === undefined
                                ? 0
                                : Number(v),
                          })}
                        />
                        <span className="text-xs font-medium text-slate-500">
                          jam
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          id="durationMinutes"
                          type="number"
                          min={0}
                          max={59}
                          className="h-10 w-20 text-center font-semibold tabular-nums"
                          {...register("durationMinutes", {
                            setValueAs: (v: unknown) =>
                              v === "" || v === null || v === undefined
                                ? 0
                                : Number(v),
                          })}
                        />
                        <span className="text-xs font-medium text-slate-500">
                          menit
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {DURATION_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            applyPreset(preset.hours, preset.minutes)
                          }
                          className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[#2563EB]/40 hover:bg-blue-50 hover:text-[#2563EB]"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    {(errors.durationHours || errors.durationMinutes) && (
                      <p className="text-xs font-medium text-red-500">
                        {errors.durationHours?.message ??
                          errors.durationMinutes?.message}
                      </p>
                    )}
                  </div>

                  {/* Tanggal */}
                  <div className="space-y-3">
                    <label
                      htmlFor="activityDate"
                      className="block text-sm font-bold text-[#0F172A]"
                    >
                      4. Tanggal Aktivitas{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="activityDate"
                      type="date"
                      max={todayStr}
                      className="h-10 tabular-nums"
                      {...register("activityDate")}
                    />
                    <p className="text-[11px] text-slate-400">
                      Maksimal tanggal hari ini.
                    </p>
                    {errors.activityDate && (
                      <p className="text-xs font-medium text-red-500">
                        {errors.activityDate.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Catatan (opsional) */}
                <div className="space-y-2 border-t border-slate-100 pt-5">
                  <label
                    htmlFor="notes"
                    className="block text-sm font-bold text-[#0F172A]"
                  >
                    Catatan{" "}
                    <span className="font-normal text-slate-400">
                      (opsional)
                    </span>
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    placeholder="Tulis ringkasan singkat aktivitas yang kamu lakukan..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                    {...register("notes")}
                  />
                  {errors.notes && (
                    <p className="text-xs font-medium text-red-500">
                      {errors.notes.message}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Right Sticky Summary Card */}
            <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)] lg:sticky lg:top-6 lg:col-span-4">
              <CardContent className="space-y-5 p-6">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <IconClock size={20} />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      Ringkasan Aktivitas
                    </h2>
                    <p className="text-xs text-slate-500">
                      Disimpan langsung sebagai aktivitas selesai
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 rounded-xl bg-[#F8FAFC] p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Kategori</span>
                    <span className="font-semibold text-slate-800">
                      {watchedCategory
                        ? getCategoryLabel(watchedCategory)
                        : "Belum dipilih"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Perangkat</span>
                    <span className="font-semibold text-slate-800">
                      {watchedDevice
                        ? getDeviceLabel(watchedDevice)
                        : "Belum dipilih"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Durasi</span>
                    <span className="font-bold tabular-nums text-[#0F172A]">
                      {previewSeconds > 0
                        ? formatDurationSeconds(previewSeconds)
                        : "0 menit"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Tanggal</span>
                    <span className="font-semibold tabular-nums text-slate-800">
                      {formatDateLongId(watchedDate)}
                    </span>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={cn(
                    "h-10 w-full rounded-xl font-semibold transition-all",
                    canQuickSubmit
                      ? "bg-[#2563EB] text-white shadow-sm shadow-blue-600/20 hover:bg-[#1D4ED8]"
                      : "bg-slate-200 text-slate-500 hover:bg-[#2563EB] hover:text-white",
                  )}
                >
                  <IconDeviceFloppy size={17} />
                  <span>
                    {isSubmitting ? "Menyimpan..." : "Simpan Aktivitas"}
                  </span>
                </Button>

                <p className="text-[11px] leading-relaxed text-slate-400">
                  Pencatatan manual tidak membuat pengingat istirahat otomatis.
                  Check-in kenyamanan fisik bersifat opsional dan non-medis.
                </p>
              </CardContent>
            </Card>
          </motion.form>
        ) : (
          <motion.div
            key="timer-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
              <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <Badge>Segera Hadir di DH-17 &amp; DH-18</Badge>
                  <h2 className="pt-1 text-base font-bold text-[#0F172A]">
                    Mode Screen Session Timer
                  </h2>
                  <p className="max-w-xl text-xs leading-relaxed text-slate-500">
                    Kontrol Mulai, Pause/Resume, pemulihan sesi tertunda
                    berbasis heartbeat, serta Break Reminder (20-20-20 &amp;
                    peregangan) akan diaktifkan pada card <strong>DH-17</strong>
                    –<strong>DH-20</strong>. Sementara ini gunakan tab{" "}
                    <strong>Input Manual</strong>.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => setMode("manual")}
                  className="shrink-0 rounded-xl"
                >
                  Kembali ke Input Manual
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Post-save Banner */}
      <AnimatePresence>
        {lastSaved && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-5 py-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <IconCheck size={18} />
              </span>
              <div className="text-xs">
                <p className="font-bold text-emerald-900">
                  Aktivitas berhasil dicatat ({getCategoryLabel(lastSaved.category)} ·{" "}
                  {getDeviceLabel(lastSaved.device)} ·{" "}
                  <span className="tabular-nums">
                    {formatDurationSeconds(lastSaved.durationSeconds)}
                  </span>
                  )
                </p>
                <p className="text-emerald-700">
                  Data tersimpan pada PostgreSQL dan langsung muncul pada daftar
                  riwayat terpadu.
                </p>
              </div>
            </div>
            <Link href="/riwayat" className="shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50"
              >
                Lihat di Riwayat
              </Button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Aktivitas Terbaru (5) dari GET /api/activities?limit=5 */}
      <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <IconHistory size={18} />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Aktivitas Terbaru ({recentActivities.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Menampilkan pencatatan manual dan sesi timer terbaru akunmu.
                </p>
              </div>
            </div>
            <Link
              href="/riwayat"
              className="text-xs font-bold text-[#2563EB] hover:underline"
            >
              Lihat Semua Riwayat
            </Link>
          </div>

          {loadingRecent ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-16 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : recentActivities.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
              Belum ada aktivitas yang tercatat. Simpan aktivitas pertamamu di
              formulir atas.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentActivities.map((item) => {
                const catStyle = getCategoryStyle(item.category);
                const startClock = formatClockTime(item.startedAt);
                const endClock = formatClockTime(item.endedAt);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/70 bg-white px-4 py-3 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            catStyle.badge,
                          )}
                        >
                          {getCategoryLabel(item.category)}
                        </span>
                        <Badge variant="secondary">
                          {ENTRY_METHOD_LABELS[item.entryMethod]}
                        </Badge>
                        <span className="text-xs font-semibold text-slate-700">
                          {getDeviceLabel(item.device)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-[#2563EB]">
                          <IconClock size={13} />
                          {formatDurationSeconds(item.durationSeconds)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {formatDateLongId(item.activityDate)}
                        {startClock && endClock
                          ? ` · ${startClock}–${endClock}`
                          : " · Input manual"}
                        {item.notes ? ` · ${item.notes}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.hasCheckin ? (
                        <Badge variant="success">Sudah check-in</Badge>
                      ) : (
                        <Badge variant="warning">Belum check-in</Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
