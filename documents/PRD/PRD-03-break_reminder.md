# PRD-03: Break Reminder

## 1. Informasi Dokumen
- **ID Dokumen:** PRD-03
- **Nama Fitur:** Break Reminder (Pengingat Istirahat Mata & Peregangan)
- **Produk:** Digital Habit (Personal Digital Activity Tracker)
- **Versi:** 1.0 (Baseline Tugas Mata Kuliah Semester 5 — Pak Fathir)
- **Tanggal Penyusunan:** 13 Desember 2026
- **Status Implementasi Saat Ini:** Antarmuka Next.js (App Router) pada `/input-aktivitas` (Mode Timer) dan `/profil` telah mengimplementasikan pemicu pengingat saat halaman aktif serta pencatatan respons pengguna, dengan rancangan penyimpanan persisten pada PostgreSQL via NestJS + Prisma + Docker.
- **Catatan Bagian Monitoring/Logging:** Tidak diwajibkan untuk tugas ini.

## 2. Ringkasan Fitur
Fitur ini memberikan pengingat berkala untuk istirahat mata (dengan opsi aturan 20-20-20) dan peregangan selama sesi timer aktif, serta mencatat respons pengguna (`Sudah Istirahat`, `Tunda`, `Lewati`, atau `Tidak Direspons`). Pengingat bersifat opsional, dapat dikonfigurasi sesuai preferensi pengguna, dan hanya dijamin berjalan ketika halaman aplikasi aktif.

## 3. Latar Belakang & Masalah
- **Latar Belakang:** Sesi penggunaan perangkat digital yang berlangsung lama sering membuat pengguna lupa mengambil jeda singkat. Namun, memaksakan aturan istirahat sebagai terapi medis atau menganggap respons tombol sebagai bukti istirahat yang terverifikasi secara fisik merupakan klaim yang tidak tepat.
- **Masalah Pengguna:**
  1. Pengguna yang fokus bekerja atau belajar di depan layar sering lupa beristirahat sejenak secara berkala.
  2. Pengguna memiliki preferensi interval jeda yang berbeda-beda dan terkadang perlu menunda atau melewati pengingat karena sedang berada di bagian krusial tugas.
  3. Diperlukan pencatatan respons pengingat yang jelas dan jujur tanpa mengklaim terapi atau verifikasi fisik.

## 4. Tujuan Fitur
1. Menyediakan pengingat istirahat mata (opsi 20-20-20, merujuk literatur seperti Talens-Estarelles et al., 2023 sebagai salah satu opsi jeda) dan peregangan selama sesi timer berjalan pada halaman aktif.
2. Mendukung konfigurasi status aktif dan interval pengingat serta durasi tunda (*snooze*) sebagai preferensi pribadi pengguna.
3. Mencatat setiap pengingat yang tampil beserta respons pengguna ke dalam `break_reminders` yang terhubung dengan sesi aktivitas (`screen_activities`) di PostgreSQL.
4. Menjaga batasan non-medis dan transparansi keterbatasan pemantauan saat tab/halaman tidak aktif.

## 5. Scope (Batasan Fitur)
### Dalam Cakupan (In-Scope)
- Pengingat istirahat mata (opsi 20-20-20) dan pengingat peregangan selama sesi timer berlangsung (`ACTIVE`).
- Pencatatan waktu pengingat tampil (`triggered_at`), waktu respons (`responded_at`), jenis pengingat (`EYE_20_20_20` atau `STRETCH`), dan status respons (`COMPLETED`, `SNOOZED`, `SKIPPED`, `IGNORED`).
- Respons pengguna saat notifikasi/banner pengingat tampil: **Sudah Istirahat** (`COMPLETED`), **Tunda** (`SNOOZED`), atau **Lewati** (`SKIPPED`).
- Penandaan `IGNORED` bila pengingat terlewat/tidak direspons hingga kondisi tertentu (misalnya sesi berakhir atau pengingat baru/penutupan sesi tanpa respons).
- Tampilan status/riwayat pengingat pada sesi yang sedang berjalan maupun detail sesi setelah selesai.

### Di Luar Cakupan (Out-of-Scope)
- Pemantauan aktivitas layar di luar halaman/tab web Digital Habit atau di latar belakang OS saat browser ditutup.
- Klaim bahwa pengingat istirahat merupakan terapi medis atau pengobatan gangguan mata/otot.
- Verifikasi otomatis bahwa pengguna benar-benar melakukan peregangan atau melihat objek 20 kaki.
- Skor kesehatan atau skor ergonomi komposit.

## 6. Pengguna & Hak Akses
| Tipe Pengguna | Hak Akses & Batasan |
| :--- | :--- |
| **Pengunjung / Belum Terautentikasi** | Tidak dapat mengakses fitur pengingat maupun menyimpan log respons. |
| **Pengguna Terdaftar & Terautentikasi** | Dapat menerima pengingat selama sesi timer aktif miliknya, memilih respons pengingat, melihat log pengingat pada sesi miliknya, serta mengatur preferensi pengingat di Profil (PRD-08). |

## 7. User Story
1. **Pengingat Berkala:** Sebagai mahasiswa yang sedang mengerjakan tugas dengan timer, saya ingin menerima pengingat istirahat mata dan peregangan secara berkala agar saya ingat untuk memberi jeda singkat.
2. **Fleksibilitas Respons:** Sebagai pengguna, saya ingin memilih *Sudah Istirahat*, *Tunda*, atau *Lewati* saat pengingat muncul agar alur kerja saya tetap fleksibel.
3. **Transparansi & Kejujuran:** Sebagai pengguna, saya ingin ringkasan respons pengingat menampilkan data secara jujur dan jelas bahwa fitur ini hanya berjalan saat halaman aktif dan bukan terapi medis.

## 8. Kebutuhan Fungsional
- **FR-03.1 Pemicu Pengingat Saat Timer Aktif:** Ketika sesi timer berstatus `ACTIVE` dan interval pengingat yang aktif tercapai saat halaman aplikasi aktif, sistem menampilkan pengingat istirahat mata atau peregangan beserta waktu tampilnya.
- **FR-03.2 Pencatatan Respons Pengguna:** Sistem menyediakan aksi *Sudah Istirahat*, *Tunda*, dan *Lewati* pada pengingat yang muncul, mencatat waktu respons, dan menyimpan status ke `break_reminders` terkait `id_activity` sesi tersebut.
- **FR-03.3 Penundaan (Snooze):** Ketika pengguna memilih *Tunda*, sistem mencatat status `SNOOZED` dan menjadwalkan kemunculan ulang pengingat setelah durasi *snooze* yang dikonfigurasi.
- **FR-03.4 Penyelesaian / Pelewatan:** Ketika pengguna memilih *Sudah Istirahat* (`COMPLETED`) atau *Lewati* (`SKIPPED`), sistem mencatat respons tersebut tanpa mengklaim istirahat terverifikasi secara fisik, dan melanjutkan alur sesi sesuai aturan.
- **FR-03.5 Ringkasan pada Sesi & Riwayat:** Sistem menampilkan jumlah pengingat yang muncul dan rincian responsnya pada ringkasan sesi serta detail aktivitas.

## 9. Business Rules (Aturan Bisnis)
- **BR-03.1 Hanya Selama Halaman Aktif:** Pengingat hanya dijamin muncul dan dihitung selama sesi timer berjalan dan halaman aplikasi aktif; aplikasi tidak mendeteksi aktivitas di luar halaman ini.
- **BR-03.2 Opsional & Preferensi Pribadi:** Pengingat mata dan peregangan bersifat opsional dan mengikuti preferensi pengguna; aturan 20-20-20 disediakan sebagai salah satu opsi jeda, bukan standar terapi wajib.
- **BR-03.3 Makna Status "Sudah Istirahat":** Memilih *Sudah Istirahat* mencatat bahwa pengguna merespons pengingat dengan status selesai/istirahat, dan **tidak** dianggap sebagai bukti bahwa istirahat telah diverifikasi secara fisik atau medis.
- **BR-03.4 Keterkaitan dengan Aktivitas:** Setiap baris pada `break_reminders` wajib merujuk pada satu `id_activity` di `screen_activities` (relasi `1:N` dari aktivitas ke pengingat).
- **BR-03.5 Nilai Status Respons Konsisten:** Status respons menggunakan nilai baku `COMPLETED` (Sudah Istirahat), `SNOOZED` (Tunda), `SKIPPED` (Lewati), dan `IGNORED` (Tidak Direspons).
- **BR-03.6 Non-Medis:** Fitur pengingat tidak menampilkan klaim pencegahan, penyembuhan, atau diagnosis medis.

## 10. Alur Proses
1. Pengguna menjalankan sesi timer pada `/input-aktivitas` dengan preferensi pengingat aktif.
2. Selama halaman aktif dan timer berjalan (`ACTIVE`), penghitung waktu interval mencapai batas interval pengingat mata atau peregangan.
3. Sistem membuat catatan pengingat (`triggered_at`, `reminder_type`) dan menampilkan banner/notifikasi pengingat beserta waktu tampilnya.
4. Pengguna memilih *Sudah Istirahat*, *Tunda*, atau *Lewati* (atau membiarkannya hingga tercatat `IGNORED` sesuai aturan).
5. Sistem menyimpan `response_status` dan `responded_at` ke `break_reminders` untuk `id_activity` aktif, lalu melanjutkan sesi (atau menjadwalkan ulang bila *Tunda*).

## 11. Struktur Data & Kontrak API
### Entitas Utama (Sesuai ERD — `break_reminders`)
- `id_reminder`: `UUID` (PK)
- `id_activity`: `UUID` (FK ke `screen_activities.id_activity`)
- `reminder_type`: `ENUM('EYE_20_20_20', 'STRETCH')`
- `triggered_at`: `TIMESTAMPTZ`
- `responded_at`: `TIMESTAMPTZ` (nullable)
- `response_status`: `ENUM('COMPLETED', 'SNOOZED', 'SKIPPED', 'IGNORED')`

### Kontrak API Target (Backend NestJS + Prisma + PostgreSQL)
- `POST /api/activities/:activityId/reminders` — Mencatat kemunculan pengingat (`triggered_at`, `reminder_type`) pada sesi aktif.
- `PATCH /api/reminders/:reminderId/respond` — Menyimpan respons pengguna (`COMPLETED`, `SNOOZED`, `SKIPPED`, atau `IGNORED`) beserta `responded_at`.

## 12. Gambaran Tampilan (UI / UX)
- **Notifikasi / Banner Pengingat Jelas namun Tidak Mengganggu Secara Berlebihan:** Menampilkan jenis pengingat (Istirahat Mata 20-20-20 atau Peregangan), waktu tampil, panduan singkat non-medis, dan tiga tombol respons yang mudah ditekan (*Sudah Istirahat*, *Tunda*, *Lewati*).
- **Panel Status Sesi Berjalan:** Menampilkan jumlah pengingat pada sesi tersebut, hitungan mundur pengingat berikutnya, dan catatan transparan bahwa pengingat hanya berjalan saat halaman aplikasi aktif.
- **Hindari Duplikasi Pengaturan:** Interval pengingat tidak perlu diedit ulang di tengah form sesi; cukup tampilkan informasi interval aktif dan tautan ke Profil bila ingin mengubahnya.

## 13. Edge Cases (Kasus Tidak Normal)
1. **Interval Pengingat Dinonaktifkan di Preferensi:** Sistem tidak memicu pengingat untuk jenis yang dimatikan.
2. **Sesi Di-Pause:** Saat sesi dijeda (`PAUSED`), waktu sesi aktif tidak berjalan sehingga pengingat sesi aktif tidak terpicu saat jeda berlangsung.
3. **Pengguna Menutup Tab atau Pindah ke Aplikasi Lain:** Sistem tidak mengklaim pengingat berjalan di luar halaman aktif; pengingat yang belum direspons saat sesi diakhiri dapat ditandai `IGNORED`.
4. **Durasi Sesi Lebih Singkat dari Interval Pengingat:** Sesi berakhir normal dengan `0` pengingat yang tampil pada sesi tersebut.
5. **Pengguna Menekan Tombol Respons Ganda Cepat:** Sistem mencegah penyimpanan duplikat respons untuk satu kemunculan pengingat yang sama.

## 14. Kebutuhan Nonfungsional (NFR)
- **Ketepatan Waktu Pemicu:** Pemicu interval pada halaman aktif berjalan konsisten tanpa menumpuk *interval timer* ganda saat komponen me-*render* ulang.
- **Keterbacaan & Aksesibilitas:** Teks pengingat dan tombol respons memiliki kontras yang jelas dan nyaman diakses di layar desktop maupun mobile.
- **Kejujuran Informasi:** Seluruh label dan ringkasan menggunakan istilah deskriptif yang selaras dengan aturan bisnis.

## 15. Strategi Pengujian
- **Pengujian Pemicu & Respons:** Menguji kemunculan pengingat saat interval tercapai pada sesi aktif, lalu menguji masing-masing respons (*Sudah Istirahat*, *Tunda*, *Lewati*) dan memastikan status tersimpan dengan benar.
- **Pengujian Kondisi Pause & Sesi Tanpa Pengingat:** Memastikan tidak ada duplikasi *timer* saat *pause/resume* dan sesi singkat tetap tersimpan normal tanpa pengingat.
- **Pengujian Integrasi Ringkasan:** Memastikan jumlah pengingat tampil dan persentase respons pada ringkasan sesi/Dashboard sesuai dengan data `break_reminders`.

## 16. Acceptance Criteria (Kriteria Penerimaan)
- **AC-03.1:** Saat sesi timer berstatus `ACTIVE` pada halaman aktif dan interval pengingat aktif tercapai, pengingat mata atau peregangan muncul dan tercatat dengan `triggered_at`.
- **AC-03.2:** Pengguna dapat memilih *Sudah Istirahat* (`COMPLETED`), *Tunda* (`SNOOZED`), atau *Lewati* (`SKIPPED`), dan sistem menyimpan status respons beserta `responded_at` untuk aktivitas terkait.
- **AC-03.3:** Memilih *Tunda* menjadwalkan pengingat muncul kembali sesuai durasi *snooze* yang ditetapkan.
- **AC-03.4:** Pengingat tidak diklaim berjalan di luar halaman aplikasi aktif maupun diklaim sebagai terapi medis.
- **AC-03.5:** Sesi timer yang berakhir sebelum interval pengingat tercapai tetap dapat disimpan tanpa kendala.
