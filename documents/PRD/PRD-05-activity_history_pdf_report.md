# PRD-05: Activity History & PDF Report

## 1. Informasi Dokumen
- **ID Dokumen:** PRD-05
- **Nama Fitur:** Activity History & PDF Report (Riwayat Aktivitas Terpadu & Ekspor Laporan PDF)
- **Produk:** Digital Habit (Personal Digital Activity Tracker)
- **Versi:** 1.0 (Baseline Tugas Mata Kuliah Semester 5 — Pak Fathir)
- **Tanggal Penyusunan:** 13 Desember 2026
- **Status Implementasi Saat Ini:** Tabel riwayat terpadu pada `/riwayat` telah diimplementasikan untuk menampilkan aktivitas `MANUAL` dan `TIMER` secara seragam dengan format durasi konsisten (`Xd`, `Xm`, `Xj Ym`), kolom jeda dan status *check-in* terstandarisasi, fitur pencarian/filter, CRUD catatan, serta ekspor laporan PDF, dengan rancangan penyimpanan pada PostgreSQL via NestJS + Prisma + Docker.
- **Catatan Bagian Monitoring/Logging:** Tidak diwajibkan untuk tugas ini.

## 2. Ringkasan Fitur
Fitur ini menyajikan seluruh catatan aktivitas pengguna (`MANUAL` dan `TIMER`) dalam satu riwayat terpadu pada `/riwayat`, dilengkapi pencarian, filter (kategori, perangkat, rentang tanggal), pengurutan, tampilan detail aktivitas (`/riwayat/[id]`), aksi edit dan hapus catatan, serta ekspor laporan aktivitas ke format PDF.

## 3. Latar Belakang & Masalah
- **Latar Belakang:** Catatan aktivitas yang tersebar atau tidak terkelola dengan baik menyulitkan pengguna mengevaluasi kebiasaan penggunaan perangkat dari waktu ke waktu. Pada implementasi sebelumnya, ditemukan inkonsistensi format durasi (seperti durasi panjang yang tampil sebagai menit saja), perbedaan tampilan kolom jeda/check-in, serta kebutuhan mengekspor rekap aktivitas ke dokumen PDF secara rapi.
- **Masalah Pengguna:**
  1. Pengguna membutuhkan satu daftar riwayat terpadu yang menggabungkan aktivitas manual dan sesi timer tanpa duplikasi.
  2. Pengguna kesulitan mencari atau meninjau aktivitas tertentu (misalnya berdasarkan kategori, perangkat, atau rentang tanggal) ketika jumlah catatan sudah banyak.
  3. Pengguna terkadang salah menginput durasi/kategori/catatan atau ingin menghapus catatan yang tidak relevan, serta membutuhkan ringkasan laporan dalam bentuk PDF.

## 4. Tujuan Fitur
1. Menampilkan seluruh aktivitas selesai milik pengguna dari berbagai metode pencatatan (`MANUAL` dan `TIMER`) dalam satu daftar riwayat terpadu tanpa duplikasi.
2. Menyediakan pencarian, filter kategori/perangkat/tanggal, pengurutan, halaman detail aktivitas, serta operasi edit dan hapus yang menjaga konsistensi data.
3. Menyediakan ekspor laporan PDF yang memuat periode/cakupan data, ringkasan statistik, distribusi kategori/perangkat, dan rincian aktivitas.
4. Menyeragamkan format durasi dan status pendukung agar konsisten dengan PRD-02, PRD-03, dan PRD-04.

## 5. Scope (Batasan Fitur)
### Dalam Cakupan (In-Scope)
- Daftar riwayat aktivitas terpadu pada `/riwayat` yang memuat metode pencatatan (`MANUAL`, `TIMER`), kategori, perangkat, tanggal/waktu, durasi aktif bersih, status *check-in* kenyamanan fisik (bila ada/relevan), dan aksi.
- Pencarian teks (catatan/kategori/perangkat), filter kategori, filter perangkat, filter rentang tanggal, pengurutan, dan paginasi.
- Tampilan detail aktivitas (`/riwayat/[id]`) yang menampilkan informasi lengkap aktivitas, detail waktu/jeda (bila sesi timer), log *break reminders* terkait (bila ada), dan data *physical comfort check-in* terkait (bila ada).
- Edit dan hapus catatan aktivitas pada `screen_activities`.
- Ekspor laporan PDF (untuk seluruh data atau data sesuai filter/periode aktif) berisi ringkasan statistik, distribusi kategori dan perangkat, serta rincian aktivitas.

### Di Luar Cakupan (Out-of-Scope)
- Ekspor ke format spreadsheet eksternal (Excel/CSV) selain PDF (kecuali bila ditambahkan di luar baseline ini).
- Pengeditan langsung data mentah log *break reminder* di luar alur fitur terkait.
- Pembuatan skor kesehatan atau skor ergonomi komposit di dalam laporan PDF.

## 6. Pengguna & Hak Akses
| Tipe Pengguna | Hak Akses & Batasan |
| :--- | :--- |
| **Pengunjung / Belum Terautentikasi** | Tidak dapat mengakses `/riwayat`, `/riwayat/[id]`, maupun mengekspor laporan PDF. |
| **Pengguna Terdaftar & Terautentikasi** | Dapat melihat, mencari, memfilter, melihat detail, mengedit, menghapus, dan mengekspor PDF atas riwayat aktivitas miliknya sendiri. |

## 7. User Story
1. **Riwayat Terpadu & Pencarian:** Sebagai pengguna, saya ingin melihat seluruh aktivitas manual dan timer dalam satu daftar serta memfilter berdasarkan kategori, perangkat, dan tanggal agar saya mudah meninjau kembali kebiasaan saya.
2. **Edit & Hapus Catatan:** Sebagai pengguna, saya ingin mengedit atau menghapus catatan aktivitas yang keliru agar riwayat dan statistik saya tetap akurat.
3. **Ekspor PDF:** Sebagai pengguna, saya ingin mengunduh laporan PDF berisi ringkasan statistik, distribusi, dan rincian aktivitas agar saya dapat menyimpannya atau meninjau catatan di luar aplikasi.

## 8. Kebutuhan Fungsional
- **FR-05.1 Daftar Riwayat Terpadu:** Sistem mengambil dan menampilkan aktivitas milik pengguna dari `screen_activities` (mencakup `MANUAL` dan `TIMER`) tanpa duplikasi, lengkap dengan paginasi.
- **FR-05.2 Pencarian, Filter & Pengurutan:** Sistem mendukung pencarian kata kunci, filter kategori, filter perangkat, filter tanggal mulai–selesai, dan pengurutan (misalnya tanggal/durasi terbaru atau terlama).
- **FR-05.3 Detail Aktivitas:** Sistem menampilkan halaman/tampilan detail untuk satu aktivitas tertentu beserta informasi pendukungnya (*check-in* kenyamanan fisik dan pengingat istirahat pada sesi terkait bila tersedia).
- **FR-05.4 Edit & Hapus Aktivitas:** Sistem memungkinkan pengguna mengubah data aktivitas yang diizinkan (seperti kategori, perangkat, tanggal/durasi sesuai aturan, atau catatan) dan menghapus aktivitas setelah konfirmasi, lalu memperbarui riwayat dan agregasi Dashboard.
- **FR-05.5 Ekspor Laporan PDF:** Sistem menghasilkan dan mengunduh dokumen PDF berisi judul laporan, informasi periode/filter, metrik ringkasan (total durasi, jumlah aktivitas), distribusi kategori/perangkat, dan tabel rincian aktivitas.

## 9. Business Rules (Aturan Bisnis)
- **BR-05.1 Satu Sumber Data Tanpa Duplikasi:** Seluruh baris riwayat berasal dari satu tabel utama `screen_activities` difilter berdasarkan `id_user` pengguna aktif; aktivitas manual dan timer tidak diduplikasi ke dua baris terpisah.
- **BR-05.2 Konsistensi Format Durasi:** Semua durasi pada tabel riwayat, detail aktivitas, dan laporan PDF menggunakan format standar yang sama (`Xd` untuk `< 60 detik`, `Xm` untuk `< 60 menit`, dan `Xj Ym` untuk `>= 60 menit`).
- **BR-05.3 Integritas Relasi Saat Hapus:** Penghapusan suatu aktivitas pada `screen_activities` harus menghapus/membersihkan data *check-in* (`physical_comfort_checkins`) dan log pengingat (`break_reminders`) yang berelasi dengan `id_activity` tersebut agar tidak tersisa data yatim.
- **BR-05.4 Validasi Saat Edit:** Perubahan data aktivitas harus tetap mematuhi aturan validasi (seperti kategori & perangkat valid, durasi `> 0`, dan tanggal tidak melebihi tanggal hari ini bila diubah).
- **BR-05.5 Kejujuran Data & Batasan Non-Medis:** Kolom opsional yang tidak tercatat pada aktivitas manual (seperti waktu mulai/selesai spesifik atau catatan tambahan) ditampilkan apa adanya dengan keterangan yang jelas tanpa mengarang data; laporan PDF tidak memuat klaim diagnosis medis maupun skor komposit.

## 10. Alur Proses
1. Pengguna membuka `/riwayat`; sistem memuat daftar aktivitas milik pengguna dari `screen_activities`.
2. Pengguna dapat mengetik kata kunci pencarian, memilih filter kategori/perangkat/rentang tanggal, atau mengubah urutan/paginasi; sistem menyaring dan menampilkan hasil yang sesuai.
3. Untuk melihat rincian, pengguna membuka detail aktivitas; untuk mengubah atau menghapus, pengguna menekan aksi *Edit* atau *Hapus* (dengan konfirmasi sebelum penghapusan), lalu sistem memperbarui `screen_activities` dan menyegarkan tampilan riwayat serta agregasi Dashboard.
4. Untuk membuat laporan, pengguna menekan tombol *Ekspor PDF*; sistem menyusun ringkasan statistik, distribusi kategori/perangkat, dan rincian aktivitas yang relevan lalu mengunduh berkas `.pdf`.

## 11. Struktur Data & Kontrak API
### Entitas Terkait (Sesuai ERD)
- **`screen_activities`:** `id_activity`, `id_user`, `entry_method` (`MANUAL` | `TIMER`), `session_status`, `category`, `device`, `activity_date`, `started_at`, `ended_at`, `paused_seconds`, `duration_seconds`, `notes`, `created_at`, `updated_at`.
- **`physical_comfort_checkins`:** berelasi opsional (`1:0..1`) melalui `id_activity`.
- **`break_reminders`:** berelasi (`1:N`) melalui `id_activity`.

### Kontrak API Target (Backend NestJS + Prisma + PostgreSQL)
- `GET /api/activities` — Mengambil daftar aktivitas terpadu dengan parameter query pencarian, filter kategori/perangkat/tanggal, pengurutan, dan paginasi.
- `GET /api/activities/:id` — Mengambil detail satu aktivitas beserta data *check-in* dan log pengingat terkait.
- `PATCH /api/activities/:id` — Memperbarui atribut aktivitas yang diizinkan.
- `DELETE /api/activities/:id` — Menghapus aktivitas dan data turunannya yang berelasi.

## 12. Gambaran Tampilan (UI / UX)
- **Bar Filter & Pencarian Jelas:** Input pencarian, dropdown kategori, dropdown perangkat, pemilih rentang tanggal, dan kontrol *sort* tersusun rapi dan tidak menumpuk berantakan di layar sempit.
- **Tabel & Kartu Responsif:** Menampilkan tanggal/waktu & metode (`Manual`, `Timer`), kategori, perangkat, durasi terformat (`Xj Ym` / `Xm` / `Xd`), status jeda/check-in secara ringkas, dan tombol aksi (*Detail*, *Edit*, *Hapus*) tanpa terpotong.
- **Tombol Ekspor PDF Mudah Ditemukan:** Tersedia di area header/aksi halaman riwayat dengan indikator proses saat berkas PDF sedang dibuat.
- **Halaman Detail (`/riwayat/[id]`):** Menyajikan rincian aktivitas secara terstruktur, memudahkan peninjauan *check-in* kenyamanan fisik maupun log pengingat pada sesi tersebut.

## 13. Edge Cases (Kasus Tidak Normal)
1. **Riwayat Kosong atau Filter Tidak Menemukan Data:** Sistem menampilkan pesan *empty state* yang jelas (misalnya belum ada aktivitas tercatat atau tidak ada data yang cocok dengan filter) beserta opsi reset filter.
2. **Aktivitas Manual Tanpa Timestamp Mulai/Selesai:** Sistem menampilkan informasi yang tersedia dan label yang jelas (misalnya `Manual` / `Tidak dicatat`) tanpa menyebabkan error pada *rendering* tanggal atau grafik/ringkasan.
3. **Batal Menghapus Aktivitas:** Jika pengguna membatalkan modal/konfirmasi hapus, tidak ada perubahan data pada `screen_activities`.
4. **Durasi Besar pada Tabel atau PDF:** Durasi seperti `210` menit diformat menjadi `3j 30m` sesuai aturan format durasi agar konsisten di layar maupun dokumen PDF.
5. **Gagal Membuat / Mengunduh PDF:** Sistem menampilkan pesan pemberitahuan kesalahan yang ramah pengguna bila proses pembuatan PDF gagal.

## 14. Kebutuhan Nonfungsional (NFR)
- **Performa & Paginasi:** Daftar riwayat dengan ratusan catatan tetap responsif saat difilter, diurutkan, atau dipaginasi.
- **Keterbacaan Dokumen PDF:** Teks, tabel, dan angka pada PDF tertata rapi, tidak terpotong di tepi halaman, dan menggunakan format durasi yang konsisten.
- **Konsistensi Lintas Halaman:** Perubahan atau penghapusan aktivitas di `/riwayat` langsung tercermin pada perhitungan metrik di `/dashboard`.

## 15. Strategi Pengujian
- **Pengujian Pencarian, Filter & Paginasi:** Menguji kombinasi filter kategori, perangkat, rentang tanggal, kata kunci, dan perpindahan halaman paginasi.
- **Pengujian CRUD & Konsistensi Relasi:** Menguji edit data aktivitas, hapus aktivitas (termasuk aktivitas yang punya *check-in* atau *break_reminders*), dan memverifikasi pembaruan di riwayat serta Dashboard.
- **Pengujian Ekspor PDF:** Menghasilkan file PDF dari data uji (termasuk durasi `>= 60` menit dan berbagai kategori/perangkat) dan memeriksa kelengkapan serta keterbacaan isinya.

## 16. Acceptance Criteria (Kriteria Penerimaan)
- **AC-05.1:** Halaman `/riwayat` menampilkan catatan aktivitas `MANUAL` dan `TIMER` milik pengguna dalam satu daftar terpadu tanpa duplikasi.
- **AC-05.2:** Pengguna dapat menyaring dan mencari aktivitas berdasarkan kategori, perangkat, rentang tanggal, dan kata kunci, serta melihat hasil yang sesuai.
- **AC-05.3:** Pengguna dapat membuka detail aktivitas, mengedit catatan aktivitas yang valid, dan menghapus catatan aktivitas dengan konfirmasi sehingga data terbarui dan tidak meninggalkan data yatim.
- **AC-05.4:** Ekspor PDF menghasilkan berkas laporan yang memuat ringkasan statistik, distribusi kategori/perangkat, dan rincian aktivitas dengan format durasi yang konsisten.
