# Entity Relationship Diagram (ERD) — Digital Habit

## Arsitektur & Aturan Normalisasi
- **Database:** PostgreSQL (dikelola melalui NestJS REST API dan Prisma ORM dalam kontainer Docker).
- **Normalisasi:** Bentuk normal ketiga (3NF), dengan denormalisasi terkendali pada kolom `applied_count` di tabel `ergonomic_assessments` untuk efisiensi pembacaan riwayat dan ringkasan Dashboard.
- **Prinsip Utama:** Aktivitas `MANUAL` dan `TIMER` disatukan dalam satu tabel `screen_activities` dengan satuan seragam `duration_seconds`.

---

## Skema Entitas & Atribut

### 1. `users`
Menyimpan data profil dasar dan kredensial akun pengguna.
- `id_user` : `UUID` — **PK**
- `full_name` : `VARCHAR(100)` — NOT NULL
- `email` : `VARCHAR(150)` — **UK**, NOT NULL (lowercase)
- `password_hash` : `VARCHAR(255)` — NOT NULL
- `avatar_url` : `TEXT` — NULL
- `banner_theme` : `VARCHAR(50)` — NOT NULL
- `created_at` : `TIMESTAMPTZ` — NOT NULL
- `updated_at` : `TIMESTAMPTZ` — NOT NULL

### 2. `user_preferences`
Menyimpan satu sumber konfigurasi (*single source of truth*) untuk target durasi harian dan pengingat istirahat. Otomatis diinisialisasi saat akun dibuat.
- `id_preference` : `UUID` — **PK**
- `id_user` : `UUID` — **FK, UK** -> `users(id_user)`
- `daily_target_enabled` : `BOOLEAN` — NOT NULL
- `daily_target_minutes` : `INT` — NULL
- `eye_reminder_enabled` : `BOOLEAN` — NOT NULL
- `eye_reminder_interval_min` : `INT` — NOT NULL
- `stretch_reminder_enabled` : `BOOLEAN` — NOT NULL
- `stretch_reminder_interval_min` : `INT` — NOT NULL
- `snooze_duration_min` : `INT` — NOT NULL
- `sound_enabled` : `BOOLEAN` — NOT NULL
- `updated_at` : `TIMESTAMPTZ` — NOT NULL

### 3. `password_reset_tokens`
Menyimpan token pemulihan kata sandi, masa berlaku, dan status pemakaian sekali pakai.
- `id_token` : `UUID` — **PK**
- `id_user` : `UUID` — **FK** -> `users(id_user)`
- `token_hash` : `VARCHAR(255)` — **UK**, NOT NULL
- `expires_at` : `TIMESTAMPTZ` — NOT NULL
- `used_at` : `TIMESTAMPTZ` — NULL
- `created_at` : `TIMESTAMPTZ` — NOT NULL

### 4. `screen_activities`
Tabel tunggal terpadu untuk menampung pencatatan Input Manual dan sesi Mode Timer.
- `id_activity` : `UUID` — **PK**
- `id_user` : `UUID` — **FK** -> `users(id_user)`
- `entry_method` : `ENUM('MANUAL', 'TIMER')` — NOT NULL
- `session_status` : `ENUM('ACTIVE', 'PAUSED', 'COMPLETED')` — NOT NULL
- `category` : `VARCHAR(50)` — NOT NULL
- `device` : `VARCHAR(50)` — NOT NULL
- `activity_date` : `DATE` — NOT NULL
- `started_at` : `TIMESTAMPTZ` — NULL
- `ended_at` : `TIMESTAMPTZ` — NULL
- `paused_at` : `TIMESTAMPTZ` — NULL *(terisi saat sesi timer berstatus `PAUSED` untuk menghitung akumulasi jeda)*
- `last_heartbeat_at` : `TIMESTAMPTZ` — NULL *(stempel waktu aktivitas terakhir untuk pemulihan sesi tertunda saat tab/browser tertutup — BR-02.8)*
- `paused_seconds` : `INT` — NOT NULL
- `duration_seconds` : `INT` — NOT NULL
- `notes` : `TEXT` — NULL
- `created_at` : `TIMESTAMPTZ` — NOT NULL
- `updated_at` : `TIMESTAMPTZ` — NOT NULL

### 5. `break_reminders`
Mencatat waktu kemunculan pengingat istirahat dan respons pengguna selama sesi timer berlangsung.
- `id_reminder` : `UUID` — **PK**
- `id_activity` : `UUID` — **FK** -> `screen_activities(id_activity)`
- `reminder_type` : `ENUM('EYE_20_20_20', 'STRETCH')` — NOT NULL
- `triggered_at` : `TIMESTAMPTZ` — NOT NULL
- `responded_at` : `TIMESTAMPTZ` — NULL
- `response_status` : `ENUM('COMPLETED', 'SNOOZED', 'SKIPPED', 'IGNORED')` — NOT NULL

### 6. `physical_comfort_checkins`
Mencatat laporan subjektif keluhan fisik (opsional dan non-medis) setelah aktivitas layar.
- `id_checkin` : `UUID` — **PK**
- `id_activity` : `UUID` — **FK, UK** -> `screen_activities(id_activity)`
- `eye_discomfort` : `SMALLINT` (0–3) — NOT NULL
- `neck_discomfort` : `SMALLINT` (0–3) — NOT NULL
- `back_discomfort` : `SMALLINT` (0–3) — NOT NULL
- `notes` : `TEXT` — NULL
- `created_at` : `TIMESTAMPTZ` — NOT NULL

### 7. `ergonomic_assessments`
Menyimpan daftar periksa 8 kebiasaan ergonomi ruang kerja secara mandiri di luar sesi layar.
- `id_assessment` : `UUID` — **PK**
- `id_user` : `UUID` — **FK** -> `users(id_user)`
- `monitor_distance_ok` : `BOOLEAN` — NOT NULL
- `monitor_height_ok` : `BOOLEAN` — NOT NULL
- `back_support_ok` : `BOOLEAN` — NOT NULL
- `feet_flat_ok` : `BOOLEAN` — NOT NULL
- `shoulder_elbow_ok` : `BOOLEAN` — NOT NULL
- `room_lighting_ok` : `BOOLEAN` — NOT NULL
- `screen_brightness_ok` : `BOOLEAN` — NOT NULL
- `wrist_neutral_ok` : `BOOLEAN` — NOT NULL
- `applied_count` : `SMALLINT` (0–8) — NOT NULL
- `notes` : `TEXT` — NULL
- `assessed_at` : `TIMESTAMPTZ` — NOT NULL

---

## Ringkasan Kardinalitas Relasi
- `users` **1 : 1** `user_preferences` (wajib ada saat akun dibuat)
- `users` **1 : N** `password_reset_tokens`
- `users` **1 : N** `screen_activities`
- `users` **1 : N** `ergonomic_assessments` (berdiri sendiri, tidak terikat sesi layar)
- `screen_activities` **1 : N** `break_reminders` (0 atau banyak pengingat per sesi timer)
- `screen_activities` **1 : 0..1** `physical_comfort_checkins` (opsional per aktivitas)