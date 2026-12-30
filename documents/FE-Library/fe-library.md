# Dokumentasi Library & Panduan Teknis Frontend — Digital Habit

Dokumen ini menjadi acuan tunggal (*baseline*) pemilihan library, standar tampilan, dan aturan pencegahan bug (**Anti-Bug Frontend**) sebelum tahap implementasi aplikasi **Digital Habit** (Next.js App Router + TypeScript).

---

## 1. Daftar Library Frontend

| Kategori | Library / Paket | Fungsi & Penerapan di Digital Habit |
| :--- | :--- | :--- |
| **Validasi Skema** | `zod` | Definisi skema validasi *type-safe* (`z.infer`) untuk seluruh form: Register/Login/Reset Password, Input Manual (`durasi > 0`, `tanggal <= hari ini`), Physical Comfort Check-in (skala `0–3`), validasi foto profil (`JPG/PNG/WEBP <= 1 MB`), serta Target & Interval Pengingat (`> 0` menit). |
| **Manajemen Form** | `react-hook-form` + `@hookform/resolvers` | Pengelolaan state form, *inline validation* per field lewat `zodResolver`, minim *re-render*, serta pemisahan pola **Simpan Eksplisit** (Identitas Profil, Input Manual, Auth) vs **Auto-Save** & **Reset ke Default** (Target & Preferensi Pengingat di `/profil`). |
| **HTTP Client** | `axios` | Instance API terpusat (`apiClient`) dengan `withCredentials: true` agar **JWT via HTTP-only Cookie** otomatis terkirim ke backend NestJS, mendukung `multipart/form-data` untuk upload foto profil, serta *response interceptor* untuk penanganan error terstandar & `401 Unauthorized`. |
| **UX Pencarian & Input** | `use-debounce` | Menunda eksekusi request pencarian kata kunci di `/riwayat` (`300–400 ms`) agar tidak memicu API call pada setiap ketikan huruf (*keystroke*), serta opsional untuk menunda *auto-save* input numerik preferensi di `/profil`. |
| **UI System & Preset** | `shadcn/ui` + `Tailwind CSS` | Komponen UI terstruktur (*clean*, minimalis) berbasis Radix UI dengan konfigurasi token warna & tipografi seragam sesuai `designsystem.md`. |
| **Ikon & Ilustrasi** | `@tabler/icons-react` + **Tabler Illustrations** | Ikon konsisten dari Tabler Icons untuk navigasi, kategori, perangkat, dan status sesi, dipadukan dengan **Tabler Illustrations** untuk *empty state*, halaman publik/autentikasi, dan pendukung visual yang ringan. |
| **Visualisasi Grafik** | `recharts` | Grafik distribusi kategori/perangkat dan grafik tren durasi pada halaman `/dashboard` (Harian, Mingguan, Bulanan) dengan tooltip & label sumbu berformat durasi seragam. |
| **Animasi UI** | `framer-motion` | Transisi halaman, kemunculan banner *Break Reminder*, dan interaksi kartu secara halus & fungsional tanpa mengganggu fokus pengguna. |
| **Ekspor Laporan PDF** | `jspdf` + `jspdf-autotable` | Pembuatan dan pengunduhan laporan aktivitas `.pdf` langsung di sisi client dari data terfilter API backend (judul/periode, ringkasan statistik, distribusi kategori/perangkat, dan tabel rincian aktivitas). |

---

## 2. Preset & Standar Visual `shadcn/ui` (Anti-AI Slop)

Seluruh halaman dan komponen wajib mematuhi arah desain berikut agar konsisten dengan `documents/DESIGN SYSTEM/designsystem.md`:

* **Gaya Visual:** *Clean*, minimalis, terstruktur, dan fungsional — **anti-AI slop** (hindari gradien neon berlebihan, *glow* dekoratif yang tidak perlu, ilustrasi kartun acak, kartu metrik yang diulang-ulang identik, atau tampilan *gamified* berupa skor kesehatan 0–100).
* **Palet Warna Utama & Netral:**
  * **Primary / Aksen Utama:** Biru `#2563EB` (hover/aktif `#1D4ED8`) untuk tombol aksi utama, indikator navigasi aktif, dan aksen visual utama.
  * **Netral Terang:** Latar belakang `#FFFFFF` / `#F8FAFC` / `#F1F5F9`, border halus, teks utama `#0F172A`, dan teks sekunder `#64748B`.
  * **Semantik:** Hijau (sukses/aktif), Amber (peringatan/tunda/sedang), Merah (akhiri/hapus/keluhan berat).
* **Tipografi:** Font sans-serif **`Inter`** atau **`Plus Jakarta Sans`** dengan kelas **`tabular-nums`** wajib pada tampilan timer dan angka metrik agar digit tidak bergeser saat angka berubah.
* **Ikon & Ilustrasi:** Gunakan **`@tabler/icons-react`** secara konsisten di seluruh aplikasi serta **Tabler Illustrations** yang selaras dengan warna aksen biru `#2563EB` untuk *empty state* dan ilustrasi pendukung.
* **Kejujuran Produk (Non-Medis):** Dilarang menampilkan *Digital Wellness Score* / skor komposit kesehatan atau klaim diagnosis medis. Keterangan batasan ditempatkan ringkas melalui ikon info (`ⓘ`) atau catatan proporsional.

---

## 3. Aturan Anti-Bug Frontend (Wajib Dipatuhi Saat Implementasi)

### 1. Satu File Konstanta Mapping Bersama (`category` & `device`)
* Buat **1 file konstanta mapping tunggal** (mis. `src/lib/constants/activity.ts`) yang menjadi *single source of truth* untuk konversi antara nilai enum API/database dan label tampilan UI:
  * **`category`:**
    * `BELAJAR_KERJA` ↔ `"Belajar / Kerja"`
    * `MEDIA_SOSIAL` ↔ `"Media Sosial"`
    * `HIBURAN` ↔ `"Hiburan"`
    * `GAMING` ↔ `"Gaming"`
    * `LAINNYA` ↔ `"Lainnya"`
  * **`device`:**
    * `LAPTOP` ↔ `"Laptop"`
    * `DESKTOP_PC` ↔ `"Desktop / PC"`
    * `SMARTPHONE` ↔ `"Smartphone"`
    * `TABLET` ↔ `"Tablet"`
    * `LAINNYA` ↔ `"Lainnya"`
* Seluruh fitur (**Input Manual**, **Mode Timer**, **filter & tabel Riwayat**, **agregasi/grafik Dashboard**, dan **Ekspor PDF**) wajib mengimpor mapping dari file yang sama agar payload request dan label tampilan selalu identik tanpa *mismatch* string.

### 2. Validasi Sesi Sebelum Redirect di Landing Page (`DH-12`)
* Pada **DH-12** (Landing Page `/` & proteksi rute internal), redirect otomatis dari `/` ke `/dashboard` **hanya boleh dilakukan jika permintaan validasi sesi `GET /api/auth/me` mengembalikan `200 OK`**.
* **Larangan:** Jangan melakukan redirect hanya berdasarkan keberadaan flag `localStorage` atau cek cookie mentah tanpa verifikasi server, guna mencegah **infinite redirect loop** (`/` → `/dashboard` → `401` → `/login` atau bolak-balik) ketika cookie JWT sudah kedaluwarsa atau tidak valid.

### 3. Ekspor PDF Wajib Mengambil Seluruh Data Terfilter (`DH-24`)
* Pada **DH-24** (Ekspor Laporan PDF menggunakan `jspdf` + `jspdf-autotable`), proses ekspor **wajib mengambil seluruh data aktivitas yang sesuai filter/periode aktif** dari backend (bukan hanya 10 baris data yang sedang tampil pada halaman paginasi tabel saat itu).
* Seluruh angka durasi di dokumen PDF wajib memakai utilitas format durasi seragam yang sama dengan tabel & Dashboard (`Xd` untuk `< 60 detik`, `Xm` untuk `< 60 menit`, `Xj Ym` untuk `>= 60 menit`, mis. `3j 30m`, bukan `210m`).

---

## 4. Referensi Instalasi Paket (Tahap Coding Nanti)

```bash
pnpm add zod react-hook-form @hookform/resolvers axios use-debounce @tabler/icons-react recharts framer-motion jspdf jspdf-autotable
```
