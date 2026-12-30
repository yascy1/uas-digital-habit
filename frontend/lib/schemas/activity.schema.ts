import { z } from "zod";
import {
  ACTIVITY_CATEGORIES,
  ACTIVITY_DEVICES,
} from "@/lib/constants/activity";
import { getTodayLocalDateStr } from "@/lib/utils";

export const manualActivitySchema = z
  .object({
    category: z.enum(ACTIVITY_CATEGORIES, {
      message: "Pilih kategori aktivitas terlebih dahulu",
    }),
    device: z.enum(ACTIVITY_DEVICES, {
      message: "Pilih jenis perangkat terlebih dahulu",
    }),
    durationHours: z
      .number({ message: "Jam harus berupa angka" })
      .int("Jam harus berupa bilangan bulat")
      .min(0, "Jam minimal 0")
      .max(24, "Jam maksimal 24"),
    durationMinutes: z
      .number({ message: "Menit harus berupa angka" })
      .int("Menit harus berupa bilangan bulat")
      .min(0, "Menit minimal 0")
      .max(59, "Menit antara 0 hingga 59"),
    activityDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal aktivitas wajib diisi")
      .refine((val) => val <= getTodayLocalDateStr(), {
        message: "Tanggal aktivitas tidak boleh melewati hari ini",
      }),
    notes: z
      .string()
      .max(1000, "Catatan maksimal 1000 karakter")
      .optional(),
  })
  .refine(
    (data) => {
      const total = data.durationHours * 60 + data.durationMinutes;
      return total > 0 && total <= 24 * 60;
    },
    {
      message: "Total durasi harus lebih dari 0 menit (maksimal 24 jam)",
      path: ["durationMinutes"],
    },
  );

export type ManualActivityFormValues = z.infer<typeof manualActivitySchema>;
