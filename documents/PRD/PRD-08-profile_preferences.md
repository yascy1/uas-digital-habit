# PRD-08: Profile & Preferences

## 1. Informasi Dokumen

* **ID Dokumen:** PRD-08
* **Nama Fitur:** Profile & Preferences (Profil Pengguna, Target Durasi Pribadi, & Preferensi Pengingat Istirahat)
* **Produk:** Digital Habit (Personal Digital Activity Tracker)
* **Versi:** 1.0 (Baseline Tugas Mata Kuliah Semester 5 — Pak Fathir)
* **Tanggal Penyusunan:** 13 Desember 2026
* **Status Implementasi Saat Ini:** Antarmuka Next.js (App Router) pada `/profil` telah memisahkan pengelolaan identitas profil (nama, foto profil, tema banner) melalui tombol simpan eksplisit dengan pengaturan target durasi harian serta pengingat istirahat melalui mekanisme *auto-save* dan tombol reset bawaan, dengan rancangan penyimpanan persisten pada PostgreSQL via NestJS + Prisma + Docker.
* **Catatan Bagian Monitoring/Logging:** Tidak diwajibkan untuk tugas ini.

## 2. Ringkasan Fitur

Fitur ini memungkinkan pengguna mengelola informasi profil akun (nama lengkap, foto profil, tema banner) dengan tombol **Simpan Profil** eksplisit, menetapkan atau menonaktifkan target durasi penggunaan perangkat harian secara pribadi, serta mengonfigurasi preferensi pengingat istirahat (pengingat mata/20-20-20, pengingat peregangan, durasi tunda/*snooze*, dan suara pengingat) yang tersimpan otomatis (*auto-save*) dan dapat dikembalikan ke nilai bawaan melalui tombol **Reset ke Default**. Seluruh target dan preferensi bersifat preferensi pribadi pengguna dan langsung memengaruhi perilaku Dashboard serta Mode Timer.

## 3. Latar Belakang & Masalah

* **Latar Belakang:** Setiap mahasiswa memiliki beban kuliah, jadwal, dan kenyamanan jeda yang berbeda-beda sehingga target durasi maupun interval pengingat tidak tepat jika diseragamkan secara kaku atau diklaim sebagai standar medis. Selain itu, pada evaluasi UI sebelumnya terlihat adanya pengaturan pengingat yang muncul di lebih dari satu tempat (Profil dan Mode Timer), serta kebutuhan membedakan antara penyimpanan identitas profil (yang butuh konfirmasi tombol simpan) dengan pengaturan preferensi target/pengingat (yang lebih nyaman tersimpan otomatis dan memiliki opsi reset bawaan).
* **Masalah Pengguna:**
  1. Pengguna membutuhkan ruang untuk menyesuaikan identitas profil serta mengatur target durasi harian dan interval pengingat sesuai kebutuhan pribadinya.
  2. Target durasi yang dipaksakan sebagai standar kesehatan universal dapat terasa tidak realistis atau menyesatkan.
  3. Pengguna membutuhkan kejelasan kapan perubahan profil disimpan (tombol simpan eksplisit) versus perubahan target/pengingat (auto-save dengan opsi reset bawaan) agar tidak terjadi kebingungan atau perubahan yang tidak tersimpan.

## 4. Tujuan Fitur

1. Menyediakan pengelolaan informasi profil pengguna (nama lengkap, foto profil, tema banner) dengan tombol **Simpan Profil** eksplisit.
2. Menyediakan pengaturan target durasi layar harian dan preferensi pengingat istirahat sebagai satu sumber konfigurasi utama yang tersimpan otomatis (*auto-save*) saat diubah.
3. Menyediakan tombol **Reset ke Default** pada pengaturan target dan pengingat untuk mengembalikan nilai preferensi bawaan dengan cepat.
4. Memastikan perubahan preferensi langsung diterapkan pada Dashboard (PRD-07) dan Mode Timer/Break Reminder (PRD-02 & PRD-03).

## 5. Scope (Batasan Fitur)

### Dalam Cakupan (In-Scope)

* Halaman `/profil` untuk mengubah nama lengkap, foto profil (unggah/hapus dengan batas format dan ukuran yang jelas), serta tema banner menggunakan tombol **Simpan Profil**.
* Pengaturan **Target Durasi Layar Harian**: mengaktifkan/menonaktifkan target dan menentukan nilai target durasi harian (jam/menit, termasuk pilihan cepat bila tersedia) dengan penyimpanan otomatis (*auto-save*).
* Pengaturan **Preferensi Pengingat Istirahat**: mengaktifkan/menonaktifkan dan mengatur interval pengingat istirahat mata (opsi 20-20-20), mengaktifkan/menonaktifkan dan mengatur interval pengingat peregangan, mengatur durasi tunda (*snooze*), serta mengatur suara pengingat dengan penyimpanan otomatis (*auto-save*).
* Aksi **Reset ke Default** untuk mengembalikan konfigurasi target durasi harian dan preferensi pengingat istirahat ke nilai bawaan sistem.
* Tampilan informasi akun dasar dan ringkasan akun secara proporsional.

### Di Luar Cakupan (Out-of-Scope)

* Penetapan target durasi sebagai standar kesehatan atau diagnosis medis.
* Perubahan alamat email/password langsung di dalam form profil dasar tanpa alur autentikasi/verifikasi yang sesuai (pengelolaan kredensial/pemulihan mengacu PRD-01).
* Skor kesehatan atau skor ergonomi komposit.

## 6. Pengguna & Hak Akses

| Tipe Pengguna | Hak Akses & Batasan |
| :--- | :--- |
| **Pengunjung / Belum Terautentikasi** | Tidak dapat mengakses `/profil` maupun mengubah data profil atau preferensi pengguna. |
| **Pengguna Terdaftar & Terautentikasi** | Dapat melihat dan mengubah profil serta preferensi target/pengingat miliknya sendiri. |

## 7. User Story

1. **Kelola Profil:** Sebagai pengguna, saya ingin mengubah nama, foto profil, dan tema banner saya lalu menyimpannya secara eksplisit agar tampilan akun terasa personal dan rapi.
2. **Target Pribadi & Auto-Save:** Sebagai mahasiswa, saya ingin mengatur atau menonaktifkan target durasi layar harian saya sendiri dengan penyimpanan otomatis agar saya dapat langsung membandingkan durasi harian di Dashboard.
3. **Preferensi Pengingat & Reset Default:** Sebagai pengguna, saya ingin mengatur interval pengingat mata, peregangan, durasi *snooze*, dan suara di satu tempat (serta dapat meresetnya ke pengaturan bawaan kapan saja) agar perilaku pengingat saat sesi timer sesuai dengan kenyamanan saya.

## 8. Kebutuhan Fungsional

* **FR-08.1 Pembaruan Profil (Simpan Eksplisit):** Sistem memungkinkan pengguna mengubah nama lengkap, memilih tema banner, serta mengunggah atau menghapus foto profil sesuai format dan batas ukuran yang diizinkan, lalu menyimpannya ke `users` saat pengguna menekan tombol **Simpan Profil**.
* **FR-08.2 Pengaturan Target Durasi Harian (Auto-Save):** Sistem memungkinkan pengguna mengaktifkan atau menonaktifkan target durasi harian dan menetapkan durasi target (dalam jam/menit, `> 0` menit saat diaktifkan), yang langsung disimpan secara otomatis (*auto-save*) ke `user_preferences` disertai umpan balik status tersimpan.
* **FR-08.3 Pengaturan Preferensi Pengingat (Auto-Save):** Sistem memungkinkan pengguna mengatur status aktif dan interval pengingat mata, status aktif dan interval peregangan, durasi *snooze* (`> 0` menit), serta opsi suara pengingat, yang langsung disimpan secara otomatis (*auto-save*) ke `user_preferences`.
* **FR-08.4 Reset ke Default Target & Pengingat:** Sistem menyediakan tombol **Reset ke Default** pada bagian preferensi untuk mengembalikan seluruh pengaturan target durasi harian dan pengingat istirahat ke nilai bawaan sistem setelah konfirmasi.
* **FR-08.5 Penerapan Langsung ke Fitur Terkait:** Perubahan target durasi dan preferensi pengingat yang tersimpan langsung digunakan oleh Dashboard (PRD-07) dan Mode Timer/Break Reminder (PRD-02 & PRD-03).

## 9. Business Rules (Aturan Bisnis)

* **BR-08.1 Target Sebagai Preferensi Pribadi:** Target durasi harian/mingguan merupakan preferensi pribadi pengguna, bukan standar kesehatan universal maupun rekomendasi klinis.
* **BR-08.2 Satu Sumber Pengaturan Preferensi:** Halaman `/profil` menjadi pusat pengaturan target durasi dan interval pengingat; halaman Mode Timer tidak menyediakan form pengaturan terpisah yang bertabrakan dengan preferensi akun.
* **BR-08.3 Validasi Nilai Target & Interval:** Saat target harian diaktifkan, nilai target durasi harus lebih besar dari `0` menit; nilai interval pengingat dan durasi *snooze* yang diaktifkan harus berupa bilangan bulat positif (`> 0` menit).
* **BR-08.4 Validasi Foto Profil:** Foto profil hanya menerima format gambar yang diizinkan (seperti JPG, PNG, atau WEBP) dengan batas ukuran maksimal yang ditentukan (misalnya maksimal `1 MB`).
* **BR-08.5 Relasi Satu-ke-Satu (`1:1`) Preferensi:** Setiap pengguna (`users.id_user`) memiliki tepat satu set preferensi (`user_preferences`) yang diperbarui saat disimpan.
* **BR-08.6 Pemisahan Simpan Profil vs Auto-Save Preferensi & Reset Default:** Perubahan identitas profil (`full_name`, `avatar_url`, `banner_theme`) hanya disimpan ke basis data ketika pengguna menekan tombol **Simpan Profil** secara eksplisit. Sebaliknya, perubahan pada target durasi harian dan preferensi pengingat istirahat langsung disimpan otomatis (*auto-save*) setelah validasi nilai terpenuhi, dan dapat dikembalikan ke nilai bawaan melalui tombol **Reset ke Default** (target harian nonaktif, interval pengingat mata 20 menit, interval peregangan 45 menit, *snooze* 5 menit, suara aktif).

## 10. Alur Proses

1. Pengguna yang sudah *login* membuka menu **Profil** (`/profil`).
2. Sistem memuat data profil pengguna (`users`) dan preferensi aktif (`user_preferences`).
3. Pada bagian **Identitas Profil**, pengguna mengubah nama, foto profil, atau tema banner lalu menekan tombol **Simpan Profil**; sistem memvalidasi format/ukuran berkas serta kelengkapan nama, menyimpan perubahan ke `users`, dan menampilkan konfirmasi.
4. Pada bagian **Target Durasi Harian & Preferensi Pengingat**, setiap perubahan toggle, interval, durasi *snooze*, atau suara langsung divalidasi dan disimpan otomatis (*auto-save*) ke `user_preferences` disertai indikator status tersimpan. Pengguna juga dapat menekan tombol **Reset ke Default** untuk mengembalikan nilai target dan pengingat ke pengaturan bawaan.
5. Saat pengguna membuka `/dashboard` atau menjalankan Mode Timer pada `/input-aktivitas`, sistem membaca preferensi terbaru tersebut.

## 11. Struktur Data & Kontrak API

### Entitas Terkait (Sesuai ERD)

* **`users`:** `id_user`, `full_name`, `email`, `password_hash`, `avatar_url` (nullable), `banner_theme`, `created_at`, `updated_at`.
* **`user_preferences`:** `id_preference`, `id_user` (FK & UK ke `users.id_user`), `daily_target_enabled` (`BOOLEAN`), `daily_target_minutes` (`INT`, nullable), `eye_reminder_enabled` (`BOOLEAN`), `eye_reminder_interval_min` (`INT`), `stretch_reminder_enabled` (`BOOLEAN`), `stretch_reminder_interval_min` (`INT`), `snooze_duration_min` (`INT`), `sound_enabled` (`BOOLEAN`), `updated_at` (`TIMESTAMPTZ`).

### Kontrak API Target (Backend NestJS + Prisma + PostgreSQL)

* `GET /api/profile` — Mengambil data profil dan preferensi pengguna aktif.
* `PATCH /api/profile` — Memperbarui data profil (`full_name`, `avatar_url`, `banner_theme`) saat tombol **Simpan Profil** ditekan.
* `PATCH /api/preferences` — Memperbarui target durasi harian dan preferensi pengingat istirahat secara otomatis (*auto-save*) maupun saat **Reset ke Default** dijalankan.

## 12. Gambaran Tampilan (UI / UX)

* **Pemisahan Kontrol Simpan yang Jelas:** Bagian informasi/edit profil dilengkapi tombol **Simpan Profil** eksplisit, sedangkan bagian target durasi harian dan pengingat istirahat menampilkan indikator status **Tersimpan otomatis** (*auto-save*) serta tombol **Reset ke Default**.
* **Indikator Target yang Jelas:** Menampilkan status target harian (aktif beserta ekuivalen jam/menit atau belum diatur/nonaktif) dengan bahasa preferensi pribadi yang jelas.
* **Keterangan Batasan Ringkas:** Menyertakan informasi ringkas bahwa target dan interval pengingat merupakan preferensi pribadi serta pengingat hanya berjalan saat halaman aplikasi aktif.

## 13. Edge Cases (Kasus Tidak Normal)

1. **File Foto Profil Melebihi Batas Ukuran atau Format Tidak Didukung:** Sistem menolak unggahan file dan menampilkan pesan kesalahan yang jelas tanpa merusak data profil yang sudah ada.
2. **Pengguna Menghapus Foto Profil:** Sistem mengosongkan `avatar_url` (`NULL`) dan kembali menampilkan avatar bawaan/inisial saat perubahan profil disimpan.
3. **Target Harian Diaktifkan dengan Durasi 0 Menit:** Sistem menolak nilai tidak valid dan meminta target durasi lebih besar dari `0` menit sebelum menyimpannya.
4. **Interval Pengingat atau Durasi Snooze Diisi 0 atau Negatif:** Sistem menolak nilai tidak valid dan menampilkan pesan validasi yang spesifik tanpa menimpa preferensi valid sebelumnya.
5. **Perubahan Preferensi Saat Sesi Timer Sedang Berjalan:** Perubahan berlaku untuk penjadwalan pengingat berikutnya / sesi berikutnya sesuai aturan sistem tanpa memicu error pada timer yang sedang berjalan.
6. **Pengguna Menekan Reset ke Default:** Sistem mengembalikan pengaturan target durasi harian dan pengingat istirahat ke nilai bawaan tanpa mengubah identitas profil (`full_name`, `avatar_url`, `banner_theme`).

## 14. Kebutuhan Nonfungsional (NFR)

* **Konsistensi Lintas Fitur:** Nilai target dan preferensi pengingat yang disimpan di `/profil` harus konsisten saat dibaca oleh `/dashboard` dan `/input-aktivitas`.
* **Keamanan & Batasan Input:** Validasi tipe/ukuran berkas dan nilai numerik dilakukan dengan tegas sebelum penyimpanan.
* **Responsivitas:** Form profil dan preferensi nyaman digunakan pada layar desktop, tablet, maupun mobile.

## 15. Strategi Pengujian

* **Pengujian Edit Profil (Simpan Eksplisit):** Menguji perubahan nama dan tema banner, unggah foto valid (`<= 1 MB`, format didukung), penolakan file tidak valid/kebesaran, penghapusan foto profil, serta memastikan perubahan tersimpan hanya setelah menekan **Simpan Profil**.
* **Pengujian Target & Preferensi Pengingat (Auto-Save & Reset Default):** Menguji aktivasi/penonaktifan target harian, perubahan interval pengingat mata/peregangan/snooze/suara secara otomatis (*auto-save*), tombol **Reset ke Default**, penolakan nilai `<= 0`, serta dampaknya pada Dashboard dan Mode Timer.
* **Pengujian Responsivitas:** Memverifikasi tata letak halaman `/profil` di desktop maupun mobile.

## 16. Acceptance Criteria (Kriteria Penerimaan)

* **AC-08.1:** Pengguna dapat memperbarui nama lengkap, tema banner, serta mengunggah atau menghapus foto profil sesuai aturan validasi melalui tombol **Simpan Profil**.
* **AC-08.2:** Pengguna dapat mengaktifkan, mengubah, atau menonaktifkan target durasi harian sebagai preferensi pribadi dengan penyimpanan otomatis (*auto-save*), dan perubahannya tercermin pada tampilan Dashboard.
* **AC-08.3:** Pengguna dapat mengatur status aktif dan interval pengingat istirahat mata, peregangan, durasi *snooze*, dan suara di `/profil` secara otomatis (*auto-save*) serta mengembalikannya ke nilai bawaan melalui tombol **Reset ke Default**.
* **AC-08.4:** Input tidak valid (seperti file foto melebihi batas/format salah atau target/interval bernilai `<= 0` saat aktif) ditolak dengan pesan kesalahan yang jelas.
