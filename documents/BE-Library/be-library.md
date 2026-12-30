# Dokumentasi Library & Panduan Teknis Backend — Digital Habit

Dokumen ini menjadi acuan tunggal (*baseline*) arsitektur backend, daftar library, strategi kerja paralel (**Anti-Bottleneck**), dan aturan pencegahan bug (**Anti-Bug Backend**) sebelum tahap implementasi **Digital Habit**.

---

## 1. Stack & Daftar Library Backend

> **Catatan Arsitektur Database:** Arsitektur proyek Digital Habit (PRD-01 s.d. PRD-08 & `ERD.md`) menggunakan **PostgreSQL dalam Docker Compose** (menggantikan saran default SQLite agar tipe data `UUID`, `ENUM`, `TIMESTAMPTZ`, `DATE`, dan relasi `ON DELETE CASCADE` sepenuhnya sesuai dengan ERD serta siap lingkungan produksi/kontainer).

| Kategori | Teknologi / Library | Fungsi & Penerapan di Digital Habit |
| :--- | :--- | :--- |
| **Framework API** | `NestJS` | Struktur REST API modular per domain (`auth`, `activities`, `reminders`, `comfort-checkins`, `ergonomics`, `dashboard`, `profile`, `preferences`). |
| **ORM & Migrasi** | `Prisma ORM` (`prisma`, `@prisma/client`) | Pemodelan 7 tabel ERD (`users`, `user_preferences`, `password_reset_tokens`, `screen_activities` + `paused_at` & `last_heartbeat_at`, `break_reminders`, `physical_comfort_checkins`, `ergonomic_assessments`), migrasi terversi, dan *seeding* data dummy (`prisma/seed.ts`). |
| **Database & Kontainer** | `PostgreSQL` + `Docker Compose` | Database relasional utama 3NF di dalam kontainer Docker bersama layanan NestJS, volume persisten `/uploads` untuk foto profil, serta log dev / Mailpit untuk pengujian tautan reset password lokal. |
| **Hashing Kredensial** | `argon2` atau `bcrypt` | Hashing *password* pengguna (`users.password_hash`) dan *token reset* (`password_reset_tokens.token_hash`) secara kriptografis aman — dilarang menyimpan teks polos (*plaintext*). |
| **Autentikasi JWT** | `@nestjs/jwt` | Penerbitan dan verifikasi token JWT sesi pengguna untuk seluruh endpoint terproteksi serta isolasi data berdasarkan `id_user`. |
| **Cookie Sesi** | `cookie-parser` | Membaca dan mengelola **JWT via HTTP-only Cookie** (`HttpOnly`, `SameSite=Lax`, `Secure` di production) pada setiap request yang masuk bersama CORS `credentials: true`. |
| **Validasi DTO** | `class-validator` *(+ `class-transformer`)* | Validasi ketat seluruh payload request di sisi server via global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`): format email, durasi `> 0`, tanggal `<= hari ini`, skala check-in `0–3`, dan nilai preferensi `> 0`. |
| **Upload File** | `multer` *(via `@nestjs/platform-express`)* | Penanganan unggah foto profil (`PATCH /api/profile`, `multipart/form-data`) ke direktori volume Docker **`/uploads`** dengan validasi tipe file (`JPG`, `PNG`, `WEBP`) dan batas ukuran maksimal **`1 MB`**, lalu menyimpan path-nya di `users.avatar_url`. |

---

## 2. Catatan Langkah 17 — Anti-Bottleneck (Strategi Seed Data)

> **"Pekerjaan ini jangan sampai ter-block / tergantung dengan pekerjaan developer lain. Jika ada data yang diperlukan dari fitur lain, buat data dummy-nya dulu melalui `prisma/seed.ts`."**

**Penerapan Praktis pada `prisma/seed.ts`:**
* Sediakan skrip `prisma/seed.ts` yang **idempoten** (aman dijalankan berulang tanpa duplikasi) berisi data dummy realistis lintas fitur:
  1. Akun pengguna uji di `users` lengkap dengan `user_preferences` default.
  2. Sampel `screen_activities` mencakup metode `MANUAL` dan `TIMER` (`COMPLETED`) tersebar di rentang harian, mingguan, dan bulanan, termasuk berbagai kategori & perangkat.
  3. Sampel `break_reminders` (`COMPLETED`, `SNOOZED`, `SKIPPED`, `IGNORED`) dan `physical_comfort_checkins` (skala `0–3`) yang terhubung ke aktivitas uji (memenuhi ambang minimum insight Dashboard: `>= 3` sesi, `>= 3` pengingat, `>= 2` check-in).
  4. Sampel riwayat `ergonomic_assessments` (`0–8` item diterapkan).
* Dengan `prisma/seed.ts`, fitur **Dashboard (`PRD-07`)**, **Riwayat & PDF (`PRD-05`)**, **Ergonomi (`PRD-06`)**, dan **Profil (`PRD-08`)** dapat langsung dikembangkan dan diuji secara mandiri tanpa harus menunggu modul input fitur lain selesai terlebih dahulu.

---

## 3. Aturan Anti-Bug Backend (Wajib Dipatuhi Saat Implementasi)

### 1. Opsi Waktu Akhir Sesi Timer Saat Pemulihan Heartbeat (`DH-18`)
* Pada **DH-18** (Pemulihan Sesi Tertunda berbasis *Heartbeat* — BR-02.8), endpoint `POST /api/activities/timer/:id/finish` **wajib mendukung opsi untuk mengakhiri sesi pada stempel waktu `paused_at ?? last_heartbeat_at`** (mis. melalui flag/mode pada request body seperti `finishMode: 'NOW' | 'LAST_ACTIVE'` atau `useLastHeartbeat: true`), **bukan selalu memakai `new Date()`**.
* **Alasan:** Ketika tab/browser tertutup lama dan pengguna memilih **"Akhiri Sesi pada Waktu Jeda"** pada modal pemulihan, `ended_at` efektif harus menggunakan `paused_at ?? last_heartbeat_at` agar waktu saat browser tertutup **tidak ikut terhitung** ke dalam `duration_seconds` (`max(0, (effectiveEndedAt - started_at) - paused_seconds)`).

### 2. Larangan Mengubah `duration_seconds` Manual pada Aktivitas `TIMER` (`DH-23`)
* Pada **DH-23** (`PATCH /api/activities/:id`), backend wajib memeriksa nilai `entry_method` dari catatan `screen_activities` yang akan diedit:
  * **Jika `entry_method === 'TIMER'`:** **Tidak boleh mengubah `duration_seconds`** (maupun `started_at`, `ended_at`, `paused_seconds`, `activity_date`) secara manual. Hanya field **`category`**, **`device`**, dan **`notes`** yang diizinkan untuk diperbarui; field durasi yang ikut terkirim harus ditolak atau diabaikan secara tegas demi menjaga objektivitas pengukuran berbasis timestamp.
  * **Jika `entry_method === 'MANUAL'`:** Boleh memperbarui `category`, `device`, `activity_date` (`<= hari ini`), `duration_seconds` (`> 0` menit), dan `notes`.

---

## 4. Referensi Instalasi Paket Utama (Tahap Coding Nanti)

```bash
pnpm add @prisma/client @nestjs/jwt cookie-parser class-validator class-transformer argon2
pnpm add -D prisma @types/cookie-parser @types/multer
```
