# PRD-02: Screen Activity Tracking (Manual & Timer)

## 1. Informasi Dokumen
- **ID Dokumen:** PRD-02
- **Nama Fitur:** Screen Activity Tracking (Input Manual & Screen Session Timer)
- **Produk:** Digital Habit (Personal Digital Activity Tracker)
- **Versi:** 1.0 (Baseline Tugas Mata Kuliah Semester 5 — Pak Fathir)
- **Tanggal Penyusunan:** 13 Desember 2026
- **Status Implementasi Saat Ini:** Fitur Input Manual dan Mode Timer telah diimplementasikan berdampingan dalam satu halaman `/input-aktivitas` (termasuk mekanisme pemulihan sesi tertunda berbasis *heartbeat* saat tab/browser tertutup), terintegrasi ke satu entitas `screen_activities` pada arsitektur PostgreSQL via NestJS + Prisma + Docker.
- **Catatan Bagian Monitoring/Logging:** Tidak diwajibkan untuk tugas ini.

## 2. Ringkasan Fitur
Fitur ini memungkinkan pengguna mencatat sesi penggunaan perangkat digital melalui dua metode dalam satu sistem aktivitas yang sama: **Input Manual** (untuk aktivitas yang sudah selesai dengan mengisi jam dan menit serta tanggal) dan **Screen Session Timer** (untuk sesi yang berjalan secara langsung dengan kontrol mulai, *pause/resume*, dan akhiri sesi berbasis *timestamp* dikurangi waktu jeda). Durasi aktivitas diseragamkan dalam satuan detik untuk disimpan dan digunakan oleh Riwayat, Dashboard, dan laporan PDF.

## 3. Latar Belakang & Masalah
- **Latar Belakang:** Pada pengembangan awal semester 4, pencatatan durasi dilakukan secara manual saja, sedangkan implementasi pembaruan sempat lebih menonjolkan timer. Selain itu, terdapat temuan inkonsistensi kontrol durasi, format tampilan durasi, serta perbedaan kolom jeda antar-metode pada riwayat.
- **Masalah Pengguna:**
  1. Pengguna tidak selalu membuka aplikasi tepat saat mulai menggunakan perangkat (misalnya saat memakai *smartphone* atau beraktivitas di luar tab browser), sehingga membutuhkan **Input Manual** setelah aktivitas selesai.
  2. Pengguna yang ingin mencatat durasi sesi kerja/belajar secara langsung membutuhkan **Mode Timer** agar durasi terukur lebih akurat tanpa menebak-nebak.
  3. Jika data manual dan timer dipisah secara tidak konsisten, riwayat dan rekap statistik akan terpecah atau membingungkan.

## 4. Tujuan Fitur
1. Menyediakan pencatatan aktivitas secara **Input Manual** dan **Mode Timer** pada halaman `/input-aktivitas` secara terpadu.
2. Menghitung durasi sesi timer secara objektif berdasarkan *timestamp* mulai dan selesai dikurangi durasi jeda (*pause*).
3. Menyimpan seluruh catatan aktivitas ke struktur data tunggal (`screen_activities`) pada PostgreSQL agar muncul tanpa duplikasi di Riwayat dan teragregasi dengan benar di Dashboard.
4. Menjaga alur pencatatan tetap ringkas tanpa mencampur seluruh data ergonomi atau klaim kesehatan ke dalam form aktivitas.

## 5. Scope (Batasan Fitur)
### Dalam Cakupan (In-Scope)
- Pemilihan metode pencatatan pada `/input-aktivitas`: **Input Manual** atau **Mode Timer**.
- Pilihan kategori aktivitas: `Belajar / Kerja`, `Media Sosial`, `Hiburan`, `Gaming`, `Lainnya`.
- Pilihan jenis perangkat: `Laptop`, `Desktop / PC`, `Smartphone`, `Tablet`, `Lainnya`.
- **Mode Input Manual:** pengisian kategori, perangkat, durasi (jam dan menit, termasuk *preset* cepat bila tersedia), tanggal aktivitas (maksimal hari ini), dan catatan opsional.
- **Mode Timer:** pemilihan kategori, perangkat, dan catatan opsional sebelum mulai; kontrol mulai, *pause*, *resume*, dan akhiri sesi; perhitungan durasi aktif bersih; pemulihan sesi tertunda berbasis *heartbeat*; serta transisi ke *check-in* kenyamanan fisik opsional setelah sesi selesai.
- Penyimpanan catatan ke satu entitas aktivitas terpadu (`screen_activities`).

### Di Luar Cakupan (Out-of-Scope)
- Pelacakan otomatis seluruh aktivitas layar atau aplikasi di luar halaman web Digital Habit.
- Deteksi postur menggunakan kamera atau integrasi otomatis dengan Android Digital Wellbeing / Apple Screen Time.
- Skor kesehatan, skor ergonomi, atau prediksi/diagnosis medis.
- Pengaturan detail interval pengingat di dalam form pencatatan (pengaturan preferensi pengingat dikelola di Profil; logika *trigger* pengingat saat sesi aktif dirinci di PRD-03).

## 6. Pengguna & Hak Akses
| Tipe Pengguna | Hak Akses & Batasan |
| :--- | :--- |
| **Pengunjung / Belum Terautentikasi** | Tidak dapat mengakses `/input-aktivitas` maupun menyimpan data aktivitas. |
| **Pengguna Terdaftar & Terautentikasi** | Dapat membuat, melihat sesi aktif miliknya, mengakhiri sesi miliknya, serta mengirimkan data aktivitas ke riwayat miliknya sendiri. |

## 7. User Story
1. **Input Manual:** Sebagai mahasiswa, saya ingin mencatat aktivitas layar yang sudah selesai dengan memilih kategori, perangkat, jam/menit, dan tanggal agar durasi aktivitas saya tetap tercatat meski saya lupa menyalakan timer.
2. **Mode Timer:** Sebagai mahasiswa, saya ingin menjalankan timer saat sesi belajar/kerja dengan fitur *pause* dan *resume* agar durasi aktif bersih saya tercatat berdasarkan waktu mulai dan selesai.
3. **Satu Sistem Terpadu:** Sebagai pengguna, saya ingin aktivitas manual dan timer tersimpan dalam satu format catatan yang sama agar rekap durasi dan riwayat saya konsisten.

## 8. Kebutuhan Fungsional
- **FR-02.1 Pemilihan Kategori & Perangkat:** Sistem mewajibkan pengguna memilih satu kategori aktivitas dan satu jenis perangkat sebelum menyimpan aktivitas manual atau memulai sesi timer.
- **FR-02.2 Pencatatan Input Manual:** Sistem menyediakan input durasi (jam dan menit) dan tanggal aktivitas (tidak melebihi tanggal hari ini) serta catatan opsional, memvalidasi input, lalu menyimpan aktivitas dengan status selesai (`COMPLETED`) dan metode `MANUAL`.
- **FR-02.3 Kontrol Screen Session Timer:** Sistem mencatat waktu mulai sesi (`started_at`), menjalankan hitungan waktu, mendukung jeda (*pause*) dan lanjutkan (*resume*) dengan mengakumulasi durasi jeda (`paused_seconds`), serta mencatat waktu selesai (`ended_at`) saat sesi diakhiri.
- **FR-02.4 Perhitungan Durasi Bersih Timer:** Saat sesi timer diakhiri, sistem menghitung durasi aktif bersih berdasarkan selisih waktu mulai dan selesai dikurangi total waktu jeda yang terakumulasi.
- **FR-02.5 Penyimpanan Terpadu & Alur Pasca-Selesai:** Sistem menyimpan aktivitas ke `screen_activities`, menampilkan ringkasan sesi/aktivitas yang tersimpan, serta menyediakan akses opsional ke *Physical Comfort Check-in* (PRD-04) tanpa mengharuskan pengisiannya.

## 9. Business Rules (Aturan Bisnis)
- **BR-02.1 Kategori & Perangkat Wajib:** Aktivitas baru (manual maupun timer) tidak dapat disimpan/dimulai tanpa kategori dan perangkat yang valid.
- **BR-02.2 Validasi Durasi & Tanggal Input Manual:** Pada Input Manual, total durasi harus lebih besar dari `0` menit (jam $\ge 0$, menit $\ge 0$, dan total $> 0$) dan tanggal aktivitas tidak boleh melewati tanggal hari ini (`activity_date <= tanggal_hari_ini`).
- **BR-02.3 Perhitungan Durasi Timer:** Durasi aktif bersih dihitung dari `(ended_at - started_at) - paused_seconds` (dalam detik, dengan batas bawah `0` bila terjadi penyimpangan jam sistem). Waktu jeda yang dicatat pada Input Manual adalah `0` detik.
- **BR-02.4 Sesi Aktif Belum Dihitung Selesai:** Sesi timer yang masih berstatus `ACTIVE` atau `PAUSED` tidak dihitung sebagai sesi selesai pada rekap aktivitas selesai hingga pengguna mengakhiri sesi.
- **BR-02.5 Satu Sesi Aktif per Pengguna:** Pada waktu yang bersamaan, pengguna hanya memiliki maksimal satu sesi timer yang sedang berjalan/dijeda (`ACTIVE` atau `PAUSED`).
- **BR-02.6 Standar Format Durasi Tampilan:** Untuk konsistensi antarmuka di seluruh aplikasi, durasi diformat secara seragam: `< 60 detik` ditampilkan dalam detik (`Xd`), `< 60 menit` ditampilkan dalam menit (`Xm`), dan `>= 60 menit` ditampilkan dalam jam dan menit (`Xj Ym`, misalnya `3j 30m`, bukan `210m`).
- **BR-02.7 Tanpa Skor Komposit:** Pencatatan durasi tidak menghasilkan skor kesehatan maupun skor ergonomi.
- **BR-02.8 Pemulihan Sesi Tertunda (Heartbeat):** Selama sesi timer aktif atau dijeda, sistem memperbarui stempel waktu aktivitas terakhir (*heartbeat*). Apabila browser atau tab ditutup sebelum sesi diakhiri, sistem mendeteksi sesi tertunda saat pengguna kembali membuka halaman dan menampilkan modal **Sesi Sebelumnya Masih Dijeda** dengan dua pilihan eksplisit: (1) mengakhiri sesi pada waktu jeda/*heartbeat* terakhir (tanpa menghitung waktu saat browser tertutup), atau (2) melanjutkan sesi sekarang (selisih waktu tertutup dicatat sebagai jeda `paused_seconds`).

## 10. Alur Proses
### Alur Input Manual
1. Pengguna membuka `/input-aktivitas` dan memilih tab/mode **Input Manual**.
2. Pengguna memilih kategori aktivitas, jenis perangkat, mengisi durasi (jam & menit), memilih tanggal ($\le$ hari ini), dan mengisi catatan opsional.
3. Pengguna menekan tombol simpan; sistem memvalidasi data.
4. Jika valid, sistem menyimpan catatan (`entry_method = MANUAL`, `session_status = COMPLETED`, `duration_seconds` terhitung) ke `screen_activities`, menampilkan konfirmasi beserta opsi *check-in* kenyamanan fisik opsional, dan memperbarui data riwayat/Dashboard.

### Alur Screen Session Timer
1. Pengguna memilih mode **Gunakan Timer**, memilih kategori, perangkat, dan catatan opsional, lalu menekan **Mulai Sesi**.
2. Sistem mencatat `started_at`, menetapkan status sesi `ACTIVE`, dan menjalankan timer serta pembaruan *heartbeat* berkala.
3. Selama sesi berlangsung, pengguna dapat menekan **Pause** (menjeda hitungan aktif dan mencatat durasi jeda) lalu **Resume** (melanjutkan sesi), atau merespons pengingat istirahat yang muncul (sesuai PRD-03). Jika tab/browser sempat tertutup, sistem menampilkan modal pemulihan sesi saat halaman dibuka kembali.
4. Pengguna menekan **Akhiri Sesi**; sistem mencatat `ended_at`, menghitung durasi aktif bersih, menyimpan catatan berstatus `COMPLETED` ke `screen_activities`, dan menampilkan ringkasan sesi beserta opsi *Physical Comfort Check-in* (PRD-04).

## 11. Struktur Data & Kontrak API
### Entitas Utama (Sesuai ERD — `screen_activities`)
- `id_activity`: `UUID` (PK)
- `id_user`: `UUID` (FK ke `users.id_user`)
- `entry_method`: `ENUM('MANUAL', 'TIMER')`
- `session_status`: `ENUM('ACTIVE', 'PAUSED', 'COMPLETED')`
- `category`: `VARCHAR(50)('BELAJAR_KERJA', 'MEDIA_SOSIAL', 'HIBURAN', 'GAMING', 'LAINNYA')`
- `device`: `VARCHAR(50)('LAPTOP', 'DESKTOP_PC', 'SMARTPHONE', 'TABLET', 'LAINNYA')`
- `activity_date`: `DATE`
- `started_at`: `TIMESTAMPTZ` (nullable; terisi untuk mode `TIMER`)
- `ended_at`: `TIMESTAMPTZ` (nullable; terisi saat sesi `TIMER` selesai)
- `paused_seconds`: `INT` (default `0`)
- `duration_seconds`: `INT` (durasi aktif bersih dalam detik)
- `notes`: `TEXT` (nullable)
- `created_at`, `updated_at`: `TIMESTAMPTZ`

### Kontrak API Target (Backend NestJS + Prisma + PostgreSQL)
- `POST /api/activities/manual` — Membuat catatan aktivitas manual berstatus `COMPLETED`.
- `POST /api/activities/timer/start` — Memulai sesi timer baru (`session_status = ACTIVE`).
- `PATCH /api/activities/timer/:id/pause` — Menjeda sesi timer aktif (`session_status = PAUSED`).
- `PATCH /api/activities/timer/:id/resume` — Melanjutkan sesi timer yang dijeda (`session_status = ACTIVE`).
- `POST /api/activities/timer/:id/finish` — Mengakhiri sesi timer, menghitung `duration_seconds`, dan mengubah status menjadi `COMPLETED`.
- `GET /api/activities/timer/active` — Mengambil sesi timer aktif/dijeda milik pengguna (bila ada).

## 12. Gambaran Tampilan (UI / UX)
- **Toggle Mode Jelas:** Pemisah tegas antara **Input Manual** dan **Gunakan Timer** di bagian atas area form agar pengguna tidak kebingungan antara pengisian durasi manual dan kontrol timer langsung.
- **Mode Input Manual:** Pilihan kategori & perangkat yang jelas, input jam & menit (dengan *preset* durasi singkat opsional), pemilih tanggal dengan batas maksimal hari ini, catatan opsional, dan tombol simpan utama.
- **Mode Timer:** Ringkasan kategori/perangkat terpilih sebelum mulai; saat sesi berjalan, menampilkan waktu berjalan (`tabular-nums`), waktu mulai, total waktu jeda, tombol *Pause/Resume*, tombol *Akhiri Sesi*, serta catatan singkat bahwa pemantauan hanya berjalan pada halaman aplikasi aktif.
- **Modal Pemulihan Sesi Tertunda:** Menampilkan durasi sebelum jeda/penutupan beserta dua tombol jelas (**Akhiri Sesi pada Waktu Jeda** dan **Lanjutkan Sesi Sekarang**).
- **Ringkasan Pasca-Simpan:** Menampilkan ringkasan aktivitas/sesi yang baru tersimpan dan tombol opsional untuk mengisi *Physical Comfort Check-in* atau kembali ke Dashboard/Riwayat.

## 13. Edge Cases (Kasus Tidak Normal)
1. **Durasi Manual 0 Jam 0 Menit:** Sistem menolak penyimpanan dan meminta pengguna memasukkan durasi minimal lebih dari 0 menit.
2. **Tanggal Aktivitas di Masa Depan:** Sistem menolak tanggal setelah tanggal hari ini dan menampilkan pesan validasi yang jelas.
3. **Kategori atau Perangkat Belum Dipilih:** Tombol simpan/mulai tidak memproses data kosong dan menyorot bagian yang wajib dipilih.
4. **Refresh atau Pindah Halaman Saat Timer Aktif:** Sesi aktif tidak hilang begitu saja; sistem memulihkan status sesi dari penyimpanan aktif dan memungkinkan pengguna melanjutkan atau mengakhiri sesi dengan durasi yang wajar.
5. **Pengguna Menekan Akhiri Sesi Saat Timer Sedang Di-Pause:** Sistem mengakumulasi jeda terakhir hingga saat sesi diakhiri, mencatat `ended_at`, menghitung durasi bersih secara akurat, dan mengubah status menjadi `COMPLETED`.
6. **Sinkronisasi Jam Sistem Bergeser:** Jika selisih waktu menghasilkan nilai negatif, `duration_seconds` dibatasi minimal `0` agar tidak menghasilkan durasi negatif.
7. **Pemulihan Sesi Tertunda:** Jika browser atau tab ditutup saat sesi timer sedang dijeda/berjalan, sistem mendeteksi sesi belum selesai menggunakan stempel waktu terakhir (*heartbeat*) saat pengguna kembali membuka halaman. Sistem menampilkan modal **Sesi Sebelumnya Masih Dijeda** dengan dua pilihan eksplisit: (1) **Akhiri Sesi pada Waktu Jeda** (menyimpan durasi aktif bersih tanpa menghitung waktu saat browser tertutup), atau (2) **Lanjutkan Sesi Sekarang** (selisih waktu tertutup dicatat sebagai jeda).

## 14. Kebutuhan Nonfungsional (NFR)
- **Akurasi Perhitungan Waktu:** Perhitungan durasi timer menggunakan selisih *timestamp* (`ended_at - started_at - paused_seconds`) agar tidak meleset signifikan akibat *re-render* UI.
- **Responsivitas Tampilan:** Timer (`tabular-nums`) dan form input mudah digunakan di layar desktop, tablet, maupun mobile tanpa *overflow* horizontal.
- **Konsistensi Data:** Setiap aktivitas yang tersimpan langsung tersedia untuk dibaca oleh Riwayat dan agregasi Dashboard tanpa perlu pencatatan ganda.

## 15. Strategi Pengujian
- **Pengujian Input Manual:** Menguji penyimpanan data valid, penolakan durasi `0`, penolakan tanggal masa depan, serta kemunculan data di Riwayat dengan `entry_method = MANUAL`.
- **Pengujian Alur Timer:** Menguji mulai sesi, *pause* & *resume* berkali-kali, akhiri sesi, dan memastikan durasi tersimpan sesuai rumus `(ended_at - started_at) - paused_seconds`.
- **Pengujian Pemulihan Sesi (Heartbeat):** Menguji penutupan tab/browser saat sesi berjalan atau dijeda, membuka kembali aplikasi, serta memverifikasi kedua opsi pada modal pemulihan sesi.
- **Pengujian Integrasi Riwayat & Dashboard:** Memastikan aktivitas manual dan timer sama-sama masuk ke satu daftar Riwayat tanpa duplikasi dan menambah total durasi/jumlah aktivitas di Dashboard.

## 16. Acceptance Criteria (Kriteria Penerimaan)
- **AC-02.1:** Pengguna dapat menyimpan aktivitas manual dengan kategori, perangkat, durasi (`> 0` menit), dan tanggal (`<= hari ini`), sehingga tercatat sebagai aktivitas selesai dengan metode `MANUAL`.
- **AC-02.2:** Upaya menyimpan aktivitas manual dengan durasi `0` menit, tanggal di masa depan, atau tanpa kategori/perangkat ditolak dengan pesan kesalahan yang jelas.
- **AC-02.3:** Pengguna dapat memulai sesi timer, melakukan *pause* dan *resume*, lalu mengakhiri sesi sehingga tersimpan sebagai aktivitas selesai dengan metode `TIMER` dan durasi bersih yang sesuai.
- **AC-02.4:** Sesi timer yang masih aktif/dijeda belum dihitung sebagai sesi selesai sebelum diakhiri oleh pengguna, dan sesi tertunda akibat penutupan browser dipulihkan melalui modal konfirmasi berbasis *heartbeat*.
- **AC-02.5:** Aktivitas dari Input Manual maupun Mode Timer muncul dalam satu daftar riwayat terpadu tanpa duplikasi dan menggunakan format durasi yang konsisten.
