# PRD-07: Dashboard

## 1. Informasi Dokumen
- **ID Dokumen:** PRD-07
- **Nama Fitur:** Dashboard (Ringkasan Aktivitas, Tren, Target Pribadi, & Ringkasan Deskriptif)
- **Produk:** Digital Habit (Personal Digital Activity Tracker)
- **Versi:** 1.0 (Baseline Tugas Mata Kuliah Semester 5 — Pak Fathir)
- **Tanggal Penyusunan:** 13 Desember 2026
- **Status Implementasi Saat Ini:** Antarmuka Next.js (App Router) pada `/dashboard` telah mengimplementasikan agregasi data untuk tampilan Harian, Mingguan, dan Bulanan, dengan rancangan penyimpanan dan agregasi data persisten menggunakan PostgreSQL via NestJS + Prisma + Docker pada tahap integrasi backend.
- **Catatan Bagian Monitoring/Logging:** Tidak diwajibkan untuk tugas ini.

## 2. Ringkasan Fitur
Fitur ini menyajikan ringkasan terukur dari kebiasaan penggunaan perangkat digital pengguna pada periode **Harian**, **Mingguan**, atau **Bulanan** di halaman `/dashboard`. Dashboard mengagregasi catatan dari satu sumber aktivitas terpadu (`screen_activities`: `MANUAL`, `TIMER`), membandingkan durasi dengan target durasi pribadi (bila diaktifkan pengguna di Profil), menampilkan grafik distribusi dan tren, serta menyajikan ringkasan/insight deskriptif yang transparan terhadap jumlah data pendukung tanpa skor komposit maupun klaim medis.

## 3. Latar Belakang & Masalah
- **Latar Belakang:** Data mentah sesi dan aktivitas sulit dibaca secara sekilas apabila tidak dirangkum berdasarkan periode waktu. Namun, menambahkan skor kesehatan komposit (0–100), mengklaim hubungan sebab-akibat pada insight, atau menumpuk informasi berulang di berbagai kartu justru membuat Dashboard membingungkan dan menyesatkan.
- **Masalah Pengguna:**
  1. Pengguna membutuhkan ringkasan durasi, jumlah aktivitas, kategori/perangkat dominan, dan rata-rata durasi per hari aktif untuk memahami pola penggunaan perangkatnya.
  2. Pengguna yang menetapkan target durasi pribadi ingin melihat ketercapaian relatif terhadap target tersebut secara proporsional tanpa dianggap sebagai standar kesehatan universal.
  3. Pengguna membutuhkan *insight* deskriptif yang jujur mengenai keterbatasan data (ketika jumlah catatan masih sedikit) serta tata letak yang tidak berulang/terlalu padat.

## 4. Tujuan Fitur
1. Menyajikan metrik utama aktivitas layar (total durasi, jumlah aktivitas/sesi, kategori/perangkat dominan, rata-rata per hari aktif) pada periode Harian, Mingguan, dan Bulanan.
2. Menampilkan distribusi kategori/perangkat, tren durasi, dan perbandingan target pribadi (bila aktif di Profil) secara akurat dan konsisten.
3. Menyajikan ringkasan/insight deskriptif berbasis data aktual pengguna dengan mencantumkan jumlah data pendukung dan batas minimum tampilan yang transparan.
4. Menghindari skor komposit, klaim sebab-akibat/diagnosis medis, serta duplikasi informasi antar-bagian Dashboard.

## 5. Scope (Batasan Fitur)
### Dalam Cakupan (In-Scope)
- Pemilih periode tampilan pada `/dashboard`: **Harian**, **Mingguan**, dan **Bulanan**.
- Kartu metrik ringkasan: total durasi aktivitas, jumlah aktivitas/sesi, kategori/perangkat terbesar/tersering, dan rata-rata durasi per hari aktif (serta perbandingan terhadap target pribadi bila target aktif di Profil).
- Visualisasi distribusi aktivitas (berdasarkan kategori dan perangkat) serta grafik tren durasi sesuai periode terpilih.
- Ringkasan / *insight* deskriptif berbasis data aktual pengguna pada periode terpilih, lengkap dengan informasi jumlah data pendukung dan keterbatasan data bila belum memenuhi ambang minimum tampilan.
- Akses cepat ke pencatatan aktivitas (`+ Catat Aktivitas`) dan ringkasan/tautan fitur pendukung opsional (*Break Reminder*, *Physical Comfort Check-in*, *Ergonomic Self-Assessment*) secara proporsional tanpa mendominasi identitas produk.

### Di Luar Cakupan (Out-of-Scope)
- *Digital Wellness Score* (0–100) atau skor komposit/kesehatan/ergonomi lainnya.
- Prediksi risiko kesehatan menggunakan AI atau kesimpulan diagnosis medis.
- Klaim hubungan sebab-akibat otomatis (misalnya mengklaim suatu kategori atau sesi pasti menyebabkan keluhan fisik tertentu).
- Pengulangan blok metrik yang identik di banyak kartu terpisah pada satu layar yang sama.

## 6. Pengguna & Hak Akses
| Tipe Pengguna | Hak Akses & Batasan |
| :--- | :--- |
| **Pengunjung / Belum Terautentikasi** | Tidak dapat mengakses `/dashboard` maupun melihat data aktivitas pengguna. |
| **Pengguna Terdaftar & Terautentikasi** | Dapat membuka `/dashboard`, mengganti periode tampilan (Harian, Mingguan, Bulanan), meninjau ringkasan dan grafik miliknya sendiri, serta membuka alur pencatatan atau fitur pendukung terkait. |

## 7. User Story
1. **Ringkasan Periode:** Sebagai mahasiswa, saya ingin melihat ringkasan durasi, jumlah sesi, kategori dominan, dan tren aktivitas secara harian, mingguan, maupun bulanan agar saya dapat memantau pola penggunaan perangkat saya.
2. **Perbandingan Target Pribadi:** Sebagai pengguna yang menetapkan target durasi harian di Profil, saya ingin melihat perbandingan durasi tercatat terhadap target pribadi saya agar saya tahu sejauh mana target tersebut tercapai.
3. **Insight Jujur & Transparan:** Sebagai pengguna, saya ingin melihat *insight* deskriptif berdasarkan data saya sendiri yang juga menjelaskan jumlah data pendukung dan keterbatasannya jika data masih sedikit.

## 8. Kebutuhan Fungsional
- **FR-07.1 Pergantian Periode:** Sistem menyediakan pilihan periode **Harian**, **Mingguan**, dan **Bulanan** dan menghitung ulang seluruh metrik, grafik, dan ringkasan deskriptif sesuai rentang periode terpilih.
- **FR-07.2 Metrik Ringkasan & Target:** Sistem menghitung dan menampilkan total durasi, jumlah aktivitas/sesi, kategori/perangkat dominan, serta rata-rata per hari aktif; jika target durasi harian diaktifkan pada preferensi pengguna, sistem menampilkan perbandingan/persentase terhadap target pribadi tersebut.
- **FR-07.3 Grafik Distribusi & Tren:** Sistem menampilkan distribusi durasi/jumlah berdasarkan kategori dan perangkat serta grafik tren durasi pada periode terpilih (dengan penanganan yang jelas untuk aktivitas tanpa waktu mulai spesifik seperti data manual pada grafik per jam).
- **FR-07.4 Ringkasan / Insight Deskriptif:** Sistem menyusun pernyataan deskriptif berdasarkan data aktual pada periode terpilih, menyertakan jumlah data pendukung, dan menahan/menandai *insight* tertentu apabila jumlah catatan belum mencapai ambang minimum tampilan yang ditetapkan.
- **FR-07.5 Ringkasan Fitur Pendukung Opsional:** Sistem menampilkan informasi ringkas mengenai respons pengingat istirahat, catatan kenyamanan fisik (bila memenuhi ambang minimum ringkasan), dan status evaluasi ergonomi mandiri terakhir tanpa menduplikasi metrik secara berulang.

## 9. Business Rules (Aturan Bisnis)
- **BR-07.1 Satu Sumber Data Aktivitas:** Seluruh metrik durasi, jumlah aktivitas, distribusi, dan tren pada Dashboard dihitung dari catatan aktivitas pengguna di `screen_activities` (`MANUAL`, `TIMER`) agar selaras dengan Riwayat (PRD-05).
- **BR-07.2 Konsistensi Format Durasi:** Semua tampilan durasi pada kartu metrik, sumbu/tooltip grafik, dan ringkasan deskriptif memakai format standar (`Xd` untuk `< 60 detik`, `Xm` untuk `< 60 menit`, `Xj Ym` untuk `>= 60 menit`).
- **BR-07.3 Target Pribadi sebagai Preferensi:** Target durasi harian/mingguan merupakan preferensi pribadi pengguna dari Profil (PRD-08), bukan standar kesehatan universal. Jika target belum diatur/dinonaktifkan, Dashboard tetap menampilkan durasi terukur tanpa memaksakan persentase target.
- **BR-07.4 Tanpa Skor Komposit & Tanpa Klaim Medis:** Dashboard tidak menampilkan skor kesehatan/ergonomi komposit maupun klaim diagnosis atau sebab-akibat medis.
- **BR-07.5 Transparansi Ambang Minimum & Keterbatasan Data:** *Insight* atau ringkasan lanjutan pada periode tertentu hanya ditampilkan bila memenuhi ambang minimum data yang ditetapkan (sebagai patokan tampilan deskriptif: minimal `3` sesi untuk ringkasan pola sesi, minimal `3` pengingat ditampilkan untuk ringkasan respons pengingat, dan minimal `2` *check-in* pasca-sesi untuk ringkasan kenyamanan fisik), disertai informasi jumlah data pendukung dan keterangan bahwa batas tersebut bukan ukuran kecukupan klinis/statistik.
- **BR-07.6 Anti-Redundansi Visual:** Setiap metrik/angka ringkasan ditampilkan secara terarah pada bagian yang sesuai tanpa diulang secara identik di beberapa kartu berdekatan.

## 10. Alur Proses
1. Pengguna yang sudah *login* membuka `/dashboard`.
2. Sistem memuat data aktivitas, preferensi target/pengingat, log pengingat, *check-in* kenyamanan fisik, dan penilaian ergonomi terakhir milik pengguna.
3. Pengguna memilih periode (**Harian**, **Mingguan**, atau **Bulanan**).
4. Sistem memfilter data sesuai rentang periode, menghitung metrik ringkasan, distribusi kategori/perangkat, dan tren, mengevaluasi ambang minimum data untuk *insight* deskriptif, lalu merender tampilan Dashboard.
5. Jika pengguna menambahkan, mengedit, atau menghapus aktivitas di halaman lain atau mengubah preferensi di Profil, Dashboard merefleksikan perubahan tersebut saat diakses kembali.

## 11. Struktur Data & Kontrak API
### Sumber Data Terkait (Sesuai ERD)
- `screen_activities` (agregasi durasi, jumlah sesi, kategori, perangkat, tanggal/waktu mulai).
- `user_preferences` (`daily_target_enabled`, `daily_target_minutes`, status/interval pengingat).
- `break_reminders` (melalui relasi `id_activity` milik pengguna pada periode terkait).
- `physical_comfort_checkins` (melalui relasi `id_activity` milik pengguna pada periode terkait).
- `ergonomic_assessments` (penilaian terbaru milik pengguna untuk ringkasan status item diterapkan `0–8`).

### Kontrak API Target (Backend NestJS + Prisma + PostgreSQL)
- `GET /api/dashboard/summary?period=daily|weekly|monthly&date=...` — Mengambil data ringkasan KPI, distribusi kategori/perangkat, tren, ringkasan deskriptif, dan status fitur pendukung sesuai periode.

## 12. Gambaran Tampilan (UI / UX)
- **Hierarki Informatif & Tidak Padat:** Mempertahankan nuansa *clean* dengan latar terang dan aksen biru, menyusun kartu metrik utama di bagian atas, diikuti grafik distribusi dan tren, lalu ringkasan deskriptif dan blok fitur pendukung opsional yang ringkas.
- **Minim Teks Peringatan Berlebih:** Keterangan batasan (*bukan standar kesehatan universal*, *bukan diagnosis medis*, *batas minimum data*) diringkas atau ditempatkan secara proporsional (seperti ikon info `ⓘ` atau catatan ringkas) agar layar tidak terasa penuh.
- **Grafik Bersih & Akurat:** Label sumbu dan *tooltip* pada grafik tren maupun distribusi tidak menampilkan duplikasi label aneh atau nilai durasi yang salah format.

## 13. Edge Cases (Kasus Tidak Normal)
1. **Belum Ada Aktivitas pada Periode Terpilih:** Sistem menampilkan `0` / durasi kosong dengan *empty state* yang jelas dan ajakan mencatat aktivitas tanpa menimbulkan error perhitungan (seperti pembagian dengan nol).
2. **Jumlah Data di Bawah Ambang Minimum Insight:** Sistem menampilkan jumlah data yang baru tercatat (misalnya `1/2 check-in minimum`) dan menjelaskan keterbatasan data secara transparan alih-alih membuat kesimpulan berlebihan.
3. **Target Harian Belum Diatur / Dinonaktifkan:** Sistem tidak menampilkan persentase ketercapaian target yang kosong atau menyesatkan, cukup menampilkan durasi aktual terukur.
4. **Aktivitas Manual Tanpa Waktu Mulai Spesifik:** Tetap dihitung pada total durasi, jumlah aktivitas, dan distribusi kategori/perangkat, dengan catatan jelas jika tidak diplot pada grafik per jam.
5. **Periode Berjalan (Belum Lengkap):** Sistem memberi penanda jelas bahwa periode hari/minggu/bulan yang sedang berjalan masih berlangsung.

## 14. Kebutuhan Nonfungsional (NFR)
- **Konsistensi Perhitungan:** Angka total durasi dan jumlah aktivitas pada Dashboard harus selaras dengan data pada Riwayat untuk rentang tanggal yang sama.
- **Keterbacaan & Responsivitas:** Seluruh kartu, grafik, dan teks ringkasan tetap rapi dan mudah dibaca pada resolusi desktop, tablet, maupun mobile.
- **Keamanan & Isolasi Data:** Ringkasan Dashboard hanya menampilkan data milik pengguna yang sedang terautentikasi.

## 15. Strategi Pengujian
- **Pengujian Periode & Agregasi:** Menguji perpindahan Harian, Mingguan, dan Bulanan serta memverifikasi kesesuaian total durasi, jumlah sesi, kategori/perangkat dominan, dan rata-rata per hari aktif dengan data input.
- **Pengujian Target & Ambang Minimum Insight:** Menguji tampilan saat target aktif vs nonaktif serta saat data berada di bawah vs di atas ambang minimum *insight*.
- **Pengujian Edge Case & Responsivitas:** Menguji kondisi kosong (*empty state*), aktivitas manual tanpa jam mulai, dan tampilan pada layar sempit/mobile.

## 16. Acceptance Criteria (Kriteria Penerimaan)
- **AC-07.1:** Pengguna dapat beralih antara tampilan Harian, Mingguan, dan Bulanan, dan seluruh metrik serta grafik diperbarui sesuai periode tersebut.
- **AC-07.2:** Total durasi, jumlah aktivitas, dan distribusi pada Dashboard sesuai dengan data aktivitas pengguna pada `screen_activities` dan menggunakan format durasi yang konsisten.
- **AC-07.3:** Jika target harian aktif di Profil, perbandingan terhadap target ditampilkan; jika belum aktif, durasi terukur tetap ditampilkan tanpa klaim target/standar kesehatan universal.
- **AC-07.4:** Ringkasan/insight bersifat deskriptif, menyertakan jumlah data pendukung dan keterbatasan data saat data sedikit, serta tidak memuat skor komposit maupun klaim diagnosis/sebab-akibat medis.
