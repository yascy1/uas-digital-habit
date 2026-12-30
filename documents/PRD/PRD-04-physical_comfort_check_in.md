# PRD-04: Physical Comfort Check-in

## 1. Informasi Dokumen
- **ID Dokumen:** PRD-04
- **Nama Fitur:** Physical Comfort Check-in (Catatan Kenyamanan Fisik Pasca-Sesi)
- **Produk:** Digital Habit (Personal Digital Activity Tracker)
- **Versi:** 1.0 (Baseline Tugas Mata Kuliah Semester 5 — Pak Fathir)
- **Tanggal Penyusunan:** 13 Desember 2026
- **Status Implementasi Saat Ini:** Antarmuka Next.js (App Router) pada alur pasca-sesi/aktivitas dan rincian aktivitas telah mengimplementasikan form *check-in* skala `0–3` beserta opsi melewati pengisian, dengan rancangan penyimpanan persisten pada PostgreSQL via NestJS + Prisma + Docker.
- **Catatan Bagian Monitoring/Logging:** Tidak diwajibkan untuk tugas ini.

## 2. Ringkasan Fitur
Fitur ini memungkinkan pengguna mencatat tingkat ketidaknyamanan fisik yang dirasakan secara subjektif pada **mata**, **leher**, dan **punggung** setelah suatu aktivitas/sesi layar tercatat, dilengkapi catatan opsional. Fitur ini bersifat sukarela (*opsional*), terhubung dengan satu ID aktivitas (`screen_activities`), serta murni merupakan pelaporan mandiri non-medis tanpa diagnosis maupun klaim sebab-akibat.

## 3. Latar Belakang & Masalah
- **Latar Belakang:** Mencatat durasi layar saja tidak memberikan gambaran mengenai bagaimana pengguna merasakan kenyamanan fisiknya setelah beraktivitas di depan perangkat. Namun, keluhan yang dilaporkan pengguna adalah persepsi subjektif sehingga tidak boleh diperlakukan sebagai diagnosis medis, skor kesehatan komposit, atau bukti hubungan sebab-akibat yang pasti.
- **Masalah Pengguna:**
  1. Pengguna sering baru menyadari ketegangan pada mata, leher, atau punggung setelah selesai menggunakan perangkat dalam durasi tertentu.
  2. Pengguna tidak memiliki tempat sederhana untuk mengaitkan catatan kenyamanan fisik dengan sesi/aktivitas tertentu yang baru saja dijalani.
  3. Mewajibkan form keluhan fisik di setiap aktivitas justru dapat membebani pengguna yang ingin mencatat aktivitas secara cepat.

## 4. Tujuan Fitur
1. Menyediakan pencatatan tingkat ketidaknyamanan subjektif (`0–3`: Tidak ada, Ringan, Sedang, Berat) untuk mata, leher, dan punggung serta catatan opsional.
2. Menghubungkan catatan *check-in* dengan satu aktivitas tertentu (`id_activity` di `screen_activities`) secara jelas (`1:0..1`).
3. Menjaga fitur tetap opsional sehingga pengguna dapat melewati *check-in* tanpa menghambat pencatatan aktivitas utama.
4. Menjaga batasan non-medis dan transparansi bahwa data berasal dari laporan mandiri pengguna.

## 5. Scope (Batasan Fitur)
### Dalam Cakupan (In-Scope)
- Pengisian *check-in* kenyamanan fisik setelah sesi/aktivitas tercatat (atau dari aktivitas yang belum memiliki *check-in* pada daftar/detail aktivitas bila disediakan).
- Penilaian skala ketidaknyamanan `0–3` untuk tiga area: **Mata**, **Leher**, dan **Punggung**.
- Kolom catatan tambahan opsional.
- Penyimpanan catatan ke `physical_comfort_checkins` yang berelasi dengan `screen_activities`, serta penghapusan/pengelolaan *check-in* pada aktivitas terkait bila didukung.

### Di Luar Cakupan (Out-of-Scope)
- Diagnosis medis, penilaian klinis, atau rekomendasi pengobatan/terapi.
- Prediksi risiko penyakit atau skor kesehatan komposit (seperti skor 0–100).
- Deteksi postur tubuh menggunakan kamera atau sensor perangkat.
- Mewajibkan pengisian *check-in* agar aktivitas utama dapat tersimpan.

## 6. Pengguna & Hak Akses
| Tipe Pengguna | Hak Akses & Batasan |
| :--- | :--- |
| **Pengunjung / Belum Terautentikasi** | Tidak dapat mengisi maupun melihat data *check-in* kenyamanan fisik. |
| **Pengguna Terdaftar & Terautentikasi** | Dapat mengisi, melihat, dan menghapus *check-in* kenyamanan fisik yang terhubung dengan aktivitas miliknya sendiri. |

## 7. User Story
1. **Pencatatan Pasca-Sesi:** Sebagai mahasiswa yang baru menyelesaikan sesi belajar di laptop, saya ingin mencatat tingkat ketidaknyamanan pada mata, leher, dan punggung secara opsional agar saya dapat memantau pola keluhan mandiri saya.
2. **Alur Tidak Memaksa:** Sebagai pengguna, saya ingin dapat melewati *check-in* kenyamanan fisik tanpa membatalkan aktivitas yang sudah tersimpan agar pencatatan harian tetap praktis.
3. **Kejujuran Batasan:** Sebagai pengguna, saya ingin melihat keterangan jelas bahwa catatan ini adalah laporan kenyamanan subjektif dan bukan diagnosis medis.

## 8. Kebutuhan Fungsional
- **FR-04.1 Form Check-in Terhubung Aktivitas:** Sistem menyediakan form *check-in* untuk area Mata, Leher, dan Punggung dengan pilihan skala `0–3` (`0`: Tidak ada, `1`: Ringan, `2`: Sedang, `3`: Berat) serta catatan teks opsional yang terhubung dengan `id_activity` tertentu.
- **FR-04.2 Penyimpanan Check-in:** Saat pengguna menyimpan *check-in*, sistem memvalidasi skala `0–3` pada ketiga area dan menyimpan catatan ke `physical_comfort_checkins` dengan merujuk pada `id_activity` yang bersangkutan.
- **FR-04.3 Opsi Melewati / Tidak Mengisi:** Pengguna dapat memilih untuk tidak mengisi atau melewati *check-in*, dan aktivitas utama tetap tersimpan utuh di `screen_activities`.
- **FR-04.4 Tampilan Status & Detail:** Sistem menampilkan status *check-in* pada aktivitas terkait (misalnya pada daftar/detail aktivitas dan ringkasan di Dashboard sesuai aturan tampilan PRD-07).

## 9. Business Rules (Aturan Bisnis)
- **BR-04.1 Opsional & Tidak Menghambat Sesi:** *Physical Comfort Check-in* bersifat opsional; tidak mengisi *check-in* tidak membatalkan atau mengurangi validitas aktivitas di `screen_activities`.
- **BR-04.2 Relasi Satu-ke-Nol/Satu (`1:0..1`):** Satu aktivitas (`screen_activities.id_activity`) paling banyak memiliki satu catatan *check-in* kenyamanan fisik (`id_activity` unik pada `physical_comfort_checkins`), dan boleh tidak memiliki *check-in* sama sekali.
- **BR-04.3 Skala Ketidaknyamanan 0–3:** Nilai ketidaknyamanan untuk mata, leher, dan punggung harus berupa bilangan bulat pada rentang `0` sampai `3` (`0` = Tidak ada, `1` = Ringan, `2` = Sedang, `3` = Berat).
- **BR-04.4 Laporan Subjektif & Non-Medis:** Seluruh data *check-in* merupakan laporan subjektif mandiri pengguna dan bukan diagnosis medis, saran klinis, maupun bukti hubungan sebab-akibat.
- **BR-04.5 Tanpa Skor Komposit:** Nilai skala `0–3` pada mata, leher, dan punggung tidak digabung menjadi skor kesehatan atau skor risiko komposit.

## 10. Alur Proses
1. Setelah suatu aktivitas/sesi tersimpan pada `screen_activities`, sistem menampilkan opsi *Check-in Kenyamanan Fisik* (atau pengguna membukanya pada aktivitas yang belum memiliki *check-in*).
2. Jika pengguna memilih tidak mengisi/melewati, proses *check-in* selesai dan data aktivitas tetap tersimpan.
3. Jika pengguna memilih mengisi, pengguna memilih tingkat skala `0–3` untuk Mata, Leher, dan Punggung serta mengisi catatan opsional bila diinginkan, lalu menekan tombol simpan.
4. Sistem memvalidasi input dan menyimpan catatan ke `physical_comfort_checkins` dengan `id_activity` yang sesuai, kemudian memperbarui tampilan status *check-in* pada aktivitas dan ringkasan terkait.

## 11. Struktur Data & Kontrak API
### Entitas Utama (Sesuai ERD — `physical_comfort_checkins`)
- `id_checkin`: `UUID` (PK)
- `id_activity`: `UUID` (FK & UK ke `screen_activities.id_activity`)
- `eye_discomfort`: `SMALLINT` (`0`–`3`)
- `neck_discomfort`: `SMALLINT` (`0`–`3`)
- `back_discomfort`: `SMALLINT` (`0`–`3`)
- `notes`: `TEXT` (nullable)
- `created_at`: `TIMESTAMPTZ`

### Kontrak API Target (Backend NestJS + Prisma + PostgreSQL)
- `POST /api/activities/:activityId/comfort-checkin` — Menyimpan *check-in* kenyamanan fisik baru untuk aktivitas tertentu.
- `GET /api/activities/:activityId/comfort-checkin` — Mengambil data *check-in* pada aktivitas tertentu (bila ada).
- `DELETE /api/activities/:activityId/comfort-checkin` — Menghapus *check-in* pada aktivitas tertentu (bila diperlukan).

## 12. Gambaran Tampilan (UI / UX)
- **Ringkas & Mudah Dipilih:** Pilihan skala `0–3` (Tidak ada, Ringan, Sedang, Berat) untuk Mata, Leher, dan Punggung disajikan dengan label yang jelas agar cepat diisi tanpa membingungkan.
- **Keterangan Non-Medis yang Jelas:** Menyertakan informasi ringkas bahwa catatan ini merupakan laporan kenyamanan mandiri dan bukan diagnosis medis.
- **Akses Keluar yang Jelas:** Tombol simpan *check-in* dipisahkan secara jelas dari tombol untuk melanjutkan/mulai sesi baru/kembali ke Dashboard atau Riwayat.

## 13. Edge Cases (Kasus Tidak Normal)
1. **Pengguna Menutup Halaman / Melewati Form Check-in:** Aktivitas di `screen_activities` tetap tersimpan normal tanpa baris di `physical_comfort_checkins`.
2. **Percobaan Menyimpan Check-in Ganda untuk Satu Aktivitas yang Sama:** Sistem mencegah duplikasi baris untuk `id_activity` yang sama (mengikuti aturan `1:0..1` / `UNIQUE`).
3. **Nilai Skala di Luar Rentang 0–3:** Sistem menolak input dan menampilkan pesan validasi yang jelas.
4. **Aktivitas Induk Dihapus:** Jika aktivitas pada `screen_activities` dihapus, data *check-in* yang berelasi dengannya ikut dihapus/dibersihkan agar tidak menjadi data yatim (*orphan record*).
5. **Catatan Tambahan Kosong:** Diperbolehkan (`nullable`) selama skala `0–3` pada mata, leher, dan punggung sudah terisi.

## 14. Kebutuhan Nonfungsional (NFR)
- **Kecepatan & Kesederhanaan Pengisian:** Form dapat diselesaikan dengan cepat tanpa langkah berlapis yang rumit.
- **Konsistensi Data:** Status *check-in* pada suatu aktivitas selaras antara ringkasan pasca-sesi, daftar/detail aktivitas, dan rekap Dashboard.
- **Keamanan & Privasi:** Data kenyamanan fisik hanya dapat diakses oleh pemilik akun yang berautentikasi.

## 15. Strategi Pengujian
- **Pengujian Fungsional Check-in:** Menguji penyimpanan *check-in* valid (dengan dan tanpa catatan opsional), melewati *check-in* tanpa memengaruhi aktivitas, serta memastikan relasi `1:0..1` per aktivitas.
- **Pengujian Validasi & Kasus Batas:** Menguji penolakan skala di luar `0–3` dan memastikan penghapusan aktivitas tidak meninggalkan data *check-in* yatim.
- **Pengujian Tampilan:** Memverifikasi keterbacaan pilihan skala dan keterangan non-medis di layar desktop maupun mobile.

## 16. Acceptance Criteria (Kriteria Penerimaan)
- **AC-04.1:** Pengguna dapat memilih skala ketidaknyamanan (`0–3`) untuk mata, leher, dan punggung serta catatan opsional pada suatu aktivitas, dan menyimpannya ke `physical_comfort_checkins` dengan `id_activity` yang sesuai.
- **AC-04.2:** Pengguna dapat melewati *check-in* kenyamanan fisik, dan aktivitas utama di `screen_activities` tetap tersimpan tanpa terganggu.
- **AC-04.3:** Setiap aktivitas hanya dapat memiliki maksimal satu catatan *check-in* kenyamanan fisik (`1:0..1`).
- **AC-04.4:** Tampilan dan ringkasan fitur memuat keterangan bahwa data bersifat laporan subjektif mandiri dan bukan diagnosis medis.
