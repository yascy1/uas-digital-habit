/**
 * Single source of truth mapping enum API/database <-> label tampilan UI.
 * Digunakan bersama oleh Input Manual, Mode Timer, filter/tabel Riwayat,
 * Dashboard, dan Ekspor PDF agar payload & label selalu identik.
 */

export const ACTIVITY_CATEGORIES = [
  "BELAJAR_KERJA",
  "MEDIA_SOSIAL",
  "HIBURAN",
  "GAMING",
  "LAINNYA",
] as const;

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

export const ACTIVITY_CATEGORY_LABELS: Record<ActivityCategory, string> = {
  BELAJAR_KERJA: "Belajar / Kerja",
  MEDIA_SOSIAL: "Media Sosial",
  HIBURAN: "Hiburan",
  GAMING: "Gaming",
  LAINNYA: "Lainnya",
};

export const ACTIVITY_CATEGORY_STYLES: Record<
  ActivityCategory,
  { badge: string; iconBg: string }
> = {
  BELAJAR_KERJA: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    iconBg: "bg-emerald-50 text-emerald-600",
  },
  MEDIA_SOSIAL: {
    badge: "bg-blue-50 text-[#2563EB] border-blue-200/70",
    iconBg: "bg-blue-50 text-[#2563EB]",
  },
  HIBURAN: {
    badge: "bg-amber-50 text-amber-700 border-amber-200/70",
    iconBg: "bg-amber-50 text-amber-600",
  },
  GAMING: {
    badge: "bg-purple-50 text-purple-700 border-purple-200/70",
    iconBg: "bg-purple-50 text-purple-600",
  },
  LAINNYA: {
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    iconBg: "bg-slate-100 text-slate-600",
  },
};

export function getCategoryStyle(category: string) {
  return (
    ACTIVITY_CATEGORY_STYLES[category as ActivityCategory] ??
    ACTIVITY_CATEGORY_STYLES.LAINNYA
  );
}

export const ACTIVITY_CATEGORY_OPTIONS: ReadonlyArray<{
  value: ActivityCategory;
  label: string;
}> = ACTIVITY_CATEGORIES.map((value) => ({
  value,
  label: ACTIVITY_CATEGORY_LABELS[value],
}));

export const ACTIVITY_DEVICES = [
  "LAPTOP",
  "DESKTOP_PC",
  "SMARTPHONE",
  "TABLET",
  "LAINNYA",
] as const;

export type ActivityDevice = (typeof ACTIVITY_DEVICES)[number];

export const ACTIVITY_DEVICE_LABELS: Record<ActivityDevice, string> = {
  LAPTOP: "Laptop",
  DESKTOP_PC: "Desktop / PC",
  SMARTPHONE: "Smartphone",
  TABLET: "Tablet",
  LAINNYA: "Lainnya",
};

export const ACTIVITY_DEVICE_OPTIONS: ReadonlyArray<{
  value: ActivityDevice;
  label: string;
}> = ACTIVITY_DEVICES.map((value) => ({
  value,
  label: ACTIVITY_DEVICE_LABELS[value],
}));

export const ENTRY_METHOD_LABELS = {
  MANUAL: "Manual",
  TIMER: "Timer",
} as const;

export type EntryMethod = keyof typeof ENTRY_METHOD_LABELS;

export const REMINDER_STATUS_LABELS = {
  COMPLETED: "Sudah Istirahat",
  SNOOZED: "Tunda",
  SKIPPED: "Lewati",
  IGNORED: "Tidak Direspons",
} as const;

export type ReminderResponseStatus = keyof typeof REMINDER_STATUS_LABELS;

export const DISCOMFORT_LEVEL_LABELS: Record<0 | 1 | 2 | 3, string> = {
  0: "Tidak ada",
  1: "Ringan",
  2: "Sedang",
  3: "Berat",
};

export function getCategoryLabel(category: string): string {
  return (
    ACTIVITY_CATEGORY_LABELS[category as ActivityCategory] ?? category
  );
}

export function getDeviceLabel(device: string): string {
  return ACTIVITY_DEVICE_LABELS[device as ActivityDevice] ?? device;
}
