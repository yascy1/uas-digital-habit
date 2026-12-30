"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  IconCalendar,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconDownload,
  IconEye,
  IconHistory,
  IconPlayerPlay,
  IconRefresh,
  IconSearch,
  IconSelector,
  IconX,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useDebounce } from "use-debounce";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  fetchActivities,
  type ActivityItem,
  type ActivityListMeta,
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
  cn,
  formatClockTime,
  formatDateLongId,
  formatDurationSeconds,
  getTodayLocalDateStr,
} from "@/lib/utils";

type SortByField = "activity_date" | "duration_seconds" | "category";

const PAGE_LIMIT = 10;

export default function RiwayatPage() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 350);

  const [category, setCategory] = useState<ActivityCategory | "">("");
  const [device, setDevice] = useState<ActivityDevice | "">("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState<SortByField>("activity_date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<ActivityItem[]>([]);
  const [meta, setMeta] = useState<ActivityListMeta>({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  });
  const [loadedQueryKey, setLoadedQueryKey] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const todayStr = getTodayLocalDateStr();

  const hasActiveFilter = Boolean(
    searchInput.trim() || category || device || startDate || endDate,
  );
  const invalidDateRange = Boolean(
    startDate && endDate && startDate > endDate,
  );
  const queryKey = JSON.stringify({
    search: debouncedSearch,
    category,
    device,
    startDate,
    endDate,
    sortBy,
    sortOrder,
    page,
  });
  const loading = !invalidDateRange && loadedQueryKey !== queryKey;

  useEffect(() => {
    if (invalidDateRange) return;
    let active = true;
    const currentKey = queryKey;
    void fetchActivities({
      search: debouncedSearch,
      category,
      device,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      sortBy,
      sortOrder,
      page,
      limit: PAGE_LIMIT,
    })
      .then((res) => {
        if (!active) return;
        if (
          res.meta.total > 0 &&
          res.data.length === 0 &&
          page > res.meta.totalPages
        ) {
          setPage(res.meta.totalPages);
          return;
        }
        setItems(res.data);
        setMeta(res.meta);
        setErrorMsg(null);
        setLoadedQueryKey(currentKey);
      })
      .catch((error) => {
        if (!active) return;
        setErrorMsg(
          extractApiErrorMessage(
            error,
            "Gagal memuat daftar riwayat aktivitas.",
          ),
        );
        setLoadedQueryKey(currentKey);
      });

    return () => {
      active = false;
    };
  }, [
    invalidDateRange,
    queryKey,
    debouncedSearch,
    category,
    device,
    startDate,
    endDate,
    sortBy,
    sortOrder,
    page,
  ]);

  function toggleSort(field: SortByField) {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    setPage(1);
  }

  function resetFilters() {
    setSearchInput("");
    setCategory("");
    setDevice("");
    setStartDate("");
    setEndDate("");
    setSortBy("activity_date");
    setSortOrder("desc");
    setPage(1);
  }

  const startIdx = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endIdx = Math.min(meta.total, meta.page * meta.limit);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* Header (sesuai riwayat.png) */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Riwayat Sesi &amp; Aktivitas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Menampilkan seluruh pencatatan aktivitas manual dan sesi timer
            akunmu secara terpadu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-full border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700"
            onClick={() =>
              toast.info(
                "Ekspor laporan PDF seluruh data terfilter akan diaktifkan pada card DH-24.",
              )
            }
          >
            <IconDownload size={15} />
            <span>Ekspor PDF</span>
          </Button>

          <Link href="/input-aktivitas">
            <Button className="h-10 rounded-full bg-[#2563EB] px-5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-[#1D4ED8]">
              <IconPlayerPlay size={15} />
              <span>Catat Aktivitas</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar Card */}
      <Card className="rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            {/* Search with useDebounce (350ms) */}
            <div className="relative md:col-span-4">
              <IconSearch
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
              />
              <Input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari catatan, kategori, perangkat..."
                aria-label="Cari aktivitas"
                className="h-10 rounded-full border-slate-200 bg-[#F8FAFC] pr-9 pl-10 text-xs"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setPage(1);
                  }}
                  aria-label="Hapus pencarian"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                >
                  <IconX size={14} />
                </button>
              )}
            </div>

            {/* Filter Kategori (dari konstanta bersama) */}
            <div className="md:col-span-2">
              <select
                aria-label="Filter kategori"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as ActivityCategory | "");
                  setPage(1);
                }}
                className="h-10 w-full cursor-pointer rounded-full border border-slate-200 bg-[#F8FAFC] px-3.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              >
                <option value="">Semua Kategori</option>
                {ACTIVITY_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Perangkat (dari konstanta bersama) */}
            <div className="md:col-span-2">
              <select
                aria-label="Filter perangkat"
                value={device}
                onChange={(e) => {
                  setDevice(e.target.value as ActivityDevice | "");
                  setPage(1);
                }}
                className="h-10 w-full cursor-pointer rounded-full border border-slate-200 bg-[#F8FAFC] px-3.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              >
                <option value="">Semua Perangkat</option>
                {ACTIVITY_DEVICE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Rentang Tanggal */}
            <div className="grid grid-cols-2 gap-2 md:col-span-4">
              <Input
                type="date"
                aria-label="Tanggal mulai"
                value={startDate}
                max={endDate || todayStr}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-full border-slate-200 bg-[#F8FAFC] px-3 text-xs tabular-nums"
              />
              <Input
                type="date"
                aria-label="Tanggal selesai"
                value={endDate}
                min={startDate || undefined}
                max={todayStr}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-full border-slate-200 bg-[#F8FAFC] px-3 text-xs tabular-nums"
              />
            </div>
          </div>

          {hasActiveFilter && (
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
              <span className="text-slate-500">
                Menampilkan hasil sesuai filter aktif ({meta.total} aktivitas)
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#2563EB] hover:underline"
              >
                <IconRefresh size={13} />
                <span>Reset Filter</span>
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Error State */}
      {(invalidDateRange || errorMsg) && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {invalidDateRange
            ? "Tanggal mulai tidak boleh melebihi tanggal selesai."
            : errorMsg}
        </div>
      )}

      {/* Unified Activity Table Card */}
      <Card className="overflow-hidden rounded-2xl border-slate-200/75 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.04)]">
        {loading ? (
          <CardContent className="space-y-3 p-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </CardContent>
        ) : items.length === 0 ? (
          <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
              <IconHistory size={24} />
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              {hasActiveFilter
                ? "Tidak ada aktivitas yang cocok"
                : "Belum ada aktivitas tercatat"}
            </h2>
            <p className="max-w-sm text-xs text-slate-500">
              {hasActiveFilter
                ? "Coba ubah kata kunci pencarian atau reset filter untuk melihat seluruh catatan."
                : "Mulai catat sesi layar pertamamu melalui Input Manual atau Mode Timer."}
            </p>
            {hasActiveFilter ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="mt-1 rounded-xl"
              >
                Reset Filter
              </Button>
            ) : (
              <Link href="/input-aktivitas" className="mt-1">
                <Button size="sm" className="rounded-xl">
                  Catat Aktivitas Sekarang
                </Button>
              </Link>
            )}
          </CardContent>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-white text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  <tr>
                    <th className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => toggleSort("activity_date")}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-slate-700"
                      >
                        <span>Tanggal &amp; Waktu</span>
                        <IconSelector
                          size={14}
                          className={
                            sortBy === "activity_date" ? "text-[#2563EB]" : ""
                          }
                        />
                      </button>
                    </th>
                    <th className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => toggleSort("category")}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-slate-700"
                      >
                        <span>Kategori</span>
                        <IconSelector
                          size={14}
                          className={
                            sortBy === "category" ? "text-[#2563EB]" : ""
                          }
                        />
                      </button>
                    </th>
                    <th className="px-4 py-4">Perangkat</th>
                    <th className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => toggleSort("duration_seconds")}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-slate-700"
                      >
                        <span>Durasi Aktif</span>
                        <IconSelector
                          size={14}
                          className={
                            sortBy === "duration_seconds"
                              ? "text-[#2563EB]"
                              : ""
                          }
                        />
                      </button>
                    </th>
                    <th className="px-4 py-4">Jeda</th>
                    <th className="px-4 py-4">Check-in</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => {
                    const catStyle = getCategoryStyle(item.category);
                    const startClock = formatClockTime(item.startedAt);
                    const endClock = formatClockTime(item.endedAt);
                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-slate-50/75"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                              <IconCalendar size={17} />
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-[#0F172A]">
                                  {formatDateLongId(item.activityDate)}
                                </span>
                                <Badge
                                  variant={
                                    item.entryMethod === "TIMER"
                                      ? "default"
                                      : "secondary"
                                  }
                                  className="px-2 py-0 text-[10px]"
                                >
                                  {ENTRY_METHOD_LABELS[item.entryMethod]}
                                </Badge>
                              </div>
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                {item.entryMethod === "TIMER" &&
                                startClock &&
                                endClock
                                  ? `${startClock} – ${endClock}`
                                  : "Input manual"}
                                {item.notes ? ` · ${item.notes}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                              catStyle.badge,
                            )}
                          >
                            {getCategoryLabel(item.category)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs font-semibold text-slate-700">
                          {getDeviceLabel(item.device)}
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold tabular-nums text-[#0F172A]">
                            <IconClock size={14} className="text-[#2563EB]" />
                            {formatDurationSeconds(item.durationSeconds)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs font-medium tabular-nums text-slate-500">
                          {formatDurationSeconds(item.pausedSeconds)}
                        </td>
                        <td className="px-4 py-4">
                          {item.hasCheckin ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                              <IconCheck size={12} />
                              Sudah check-in
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                              Belum check-in
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 rounded-full border-blue-200/80 bg-blue-50/40 px-3 text-xs font-semibold text-[#2563EB] hover:bg-blue-50"
                            onClick={() =>
                              toast.info(
                                "Halaman detail, edit & hapus (cascade) akan diaktifkan pada card DH-23.",
                              )
                            }
                          >
                            <IconEye size={14} />
                            <span>Detail</span>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 md:hidden">
              {items.map((item) => {
                const catStyle = getCategoryStyle(item.category);
                const startClock = formatClockTime(item.startedAt);
                const endClock = formatClockTime(item.endedAt);
                return (
                  <div key={item.id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#0F172A]">
                          {formatDateLongId(item.activityDate)}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {item.entryMethod === "TIMER" &&
                          startClock &&
                          endClock
                            ? `${startClock} – ${endClock}`
                            : "Input manual"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-[#2563EB]">
                        <IconClock size={14} />
                        {formatDurationSeconds(item.durationSeconds)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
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
                      <Badge variant="secondary">
                        {getDeviceLabel(item.device)}
                      </Badge>
                      {item.hasCheckin ? (
                        <Badge variant="success">Sudah check-in</Badge>
                      ) : (
                        <Badge variant="warning">Belum check-in</Badge>
                      )}
                    </div>

                    {item.notes && (
                      <p className="text-xs text-slate-500">{item.notes}</p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-3.5 text-xs sm:flex-row">
              <p className="text-slate-500 tabular-nums">
                Menampilkan <strong>{startIdx}</strong>–<strong>{endIdx}</strong>{" "}
                dari <strong>{meta.total}</strong> aktivitas
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 rounded-lg px-2.5"
                >
                  <IconChevronLeft size={15} />
                  <span>Sebelumnya</span>
                </Button>
                <span className="px-2 font-semibold tabular-nums text-slate-700">
                  Hal. {meta.page} / {meta.totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(meta.totalPages, p + 1))
                  }
                  className="h-8 rounded-lg px-2.5"
                >
                  <span>Berikutnya</span>
                  <IconChevronRight size={15} />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </motion.div>
  );
}
