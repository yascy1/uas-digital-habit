# PRD-06: Ergonomic Self-Assessment

## 1. Informasi Dokumen

* **ID Dokumen:** PRD-06

* **Nama Fitur:** Ergonomic Self-Assessment (Evaluasi Mandiri Kebiasaan Ergonomi Ruang Kerja)

* **Produk:** Digital Habit (Personal Digital Activity Tracker)

* **Versi:** 1.0 (Baseline Tugas Mata Kuliah Semester 5 — Pak Fathir)

* **Tanggal Penyusunan:** 13 Desember 2026

* **Status Implementasi Saat Ini:** Antarmuka Next.js (App Router) pada `/ergonomi` telah mengimplementasikan form *checklist* 8 item ergonomi, ringkasan item belum diterapkan, serta pengelolaan riwayat evaluasi mandiri, dengan rancangan penyimpanan persisten pada PostgreSQL via NestJS + Prisma + Docker.

* **Catatan Bagian Monitoring/Logging:** Tidak diwajibkan untuk tugas ini.

## 2. Ringkasan Fitur

Fitur ini menyediakan evaluasi mandiri secara berkala melalui *checklist* 8 item pengaturan ruang kerja dan postur (mengacu pada panduan ergonomi resmi seperti OSHA *Computer Workstations*), catatan opsional, serta riwayat penilaian dari waktu ke waktu. Fitur ini berdiri secara terpisah dari pencatatan sesi layar (`screen_activities`), bersifat opsional, dan menyajikan jumlah item diterapkan (`0–8`) beserta proporsinya sebagai catatan reflektif mandiri—bukan skor kesehatan, skor ergonomi komposit, maupun pemeriksaan medis.

## 3. Latar Belakang & Masalah

* **Latar Belakang:** Kenyamanan fisik saat bekerja atau belajar di depan layar tidak hanya dipengaruhi oleh durasi sesi, tetapi juga oleh kondisi ruang kerja (*workstation*) seperti jarak/posisi monitor, topangan duduk, pencahayaan, dan posisi tangan. Namun, banyak aplikasi pencatat kebiasaan yang mencampur seluruh *checklist* ergonomi ke dalam form sesi (membuat form terlalu panjang) atau menggunakan skor komposit yang tidak memiliki dasar pembobotan yang dapat dipertanggungjawabkan.

* **Masalah Pengguna:**

  1. Pengguna ingin mengevaluasi kondisi meja/kursi/pencahayaan ruang kerjanya secara berkala tanpa harus mengisinya berulang kali setiap kali mencatat sesi layar.

  2. Pengguna membutuhkan *checklist* yang jelas dan terstruktur berdasarkan panduan yang dapat dipertanggungjawabkan agar tahu item mana yang sudah diterapkan dan mana yang belum.

  3. Pengguna membutuhkan transparansi bahwa evaluasi ini bersifat mandiri dan bukan penilaian klinis atau medis.

## 4. Tujuan Fitur

1. Menyediakan *checklist* 8 item evaluasi ergonomi mandiri yang terpisah dari pencatatan sesi layar pada halaman `/ergonomi`.

2. Mengacu pada panduan ergonomi resmi yang dapat dipertanggungjawabkan (seperti OSHA *Computer Workstations*) sebagai dasar item evaluasi.

3. Menyimpan serta mengelola setiap catatan penilaian beserta catatan opsional dan riwayat penilaian pengguna (`ergonomic_assessments`) pada PostgreSQL.

4. Menghindari pembuatan skor komposit yang tidak berdasar serta menegaskan batasan evaluasi mandiri non-medis.

## 5. Scope (Batasan Fitur)

### Dalam Cakupan (In-Scope)

* Halaman `/ergonomi` yang terpisah dari alur pencatatan aktivitas manual/timer (`/input-aktivitas`).

* *Checklist* 8 item evaluasi mandiri yang dikelompokkan secara jelas:

  1. **Posisi Monitor & Layar:** jarak layar sekitar 50–70 cm dari mata; bagian atas layar sejajar atau sedikit di bawah tinggi mata.

  2. **Postur Duduk:** punggung tertopang sandaran kursi saat duduk; telapak kaki menapak rata di lantai atau pijakan; bahu rileks dan siku membentuk sudut nyaman (~90°).

  3. **Pencahayaan:** pencahayaan ruangan merata tanpa silau langsung ke layar; kecerahan layar disesuaikan dengan kondisi ruangan.

  4. **Area Kerja & Tangan:** pergelangan tangan sejajar saat mengetik.

* Kolom catatan ruang kerja opsional.

* Penyimpanan penilaian ke `ergonomic_assessments`, tampilan ringkasan item diterapkan (`X dari 8 item`), daftar item yang belum diterapkan, serta pengelolaan (lihat, perbarui, hapus) riwayat penilaian sebelumnya.

### Di Luar Cakupan (Out-of-Scope)

* Pemeriksaan medis, diagnosis klinis, atau penilaian risiko cedera muskuloskeletal berbasis medis.

* Pembuatan *Ergonomics Score* atau skor komposit dengan bobot arbitrer/tidak tervalidasi.

* Deteksi postur atau jarak layar menggunakan kamera maupun sensor perangkat.

* Mewajibkan pengguna mengisi *self-assessment* untuk dapat menggunakan fitur utama pencatatan aktivitas.

## 6. Pengguna & Hak Akses

| Tipe Pengguna | Hak Akses & Batasan | 
| ----- | ----- | 
| **Pengunjung / Belum Terautentikasi** | Tidak dapat mengakses `/ergonomi` maupun menyimpan/melihat data penilaian ergonomi. | 
| **Pengguna Terdaftar & Terautentikasi** | Dapat mengisi, mencatat penilaian baru, melihat, memperbarui, dan menghapus riwayat penilaian ergonomi miliknya sendiri. | 

## 7. User Story

1. **Evaluasi Mandiri Terpisah:** Sebagai mahasiswa, saya ingin mengisi *checklist* kondisi ruang kerja dan postur saya di halaman terpisah agar saya bisa mengevaluasi lingkungan kerja tanpa memperpanjang form input sesi layar.

2. **Identifikasi Item Belum Diterapkan:** Sebagai pengguna, saya ingin melihat item mana saja dari 8 kebiasaan ergonomi yang sudah atau belum diterapkan beserta catatan saya agar saya dapat menyesuaikannya secara bertahap.

3. **Riwayat & Batasan Jelas:** Sebagai pengguna, saya ingin melihat dan mengelola riwayat penilaian saya dari waktu ke waktu dengan keterangan yang jelas bahwa ini adalah evaluasi mandiri dan bukan pemeriksaan medis.

## 8. Kebutuhan Fungsional

* **FR-06.1 Tampilan Checklist 8 Item:** Sistem menampilkan 8 item *checklist* ergonomi yang terkelompok rapi (posisi monitor & layar, postur duduk, pencahayaan, dan area kerja & tangan) beserta status centang/diterapkan dan kolom catatan opsional.

* **FR-06.2 Penyimpanan Penilaian:** Saat pengguna menyimpan penilaian, sistem menghitung jumlah item yang diterapkan (`0–8`), menyimpan seluruh status item, jumlah item diterapkan, catatan opsional, dan waktu penilaian (`assessed_at`) ke `ergonomic_assessments`.

* **FR-06.3 Ringkasan & Item Belum Diterapkan:** Sistem menampilkan ringkasan penilaian terakhir (jumlah item diterapkan dari 8 dan persentase proporsi `X/8`), daftar item yang belum diterapkan, serta catatan ruang kerja.

* **FR-06.4 Pengelolaan Riwayat Penilaian:** Sistem menampilkan daftar riwayat penilaian ergonomi pengguna dari waktu ke waktu secara terurut, serta memungkinkan pengguna memperbarui item/catatan pada riwayat penilaian atau menghapus riwayat penilaian miliknya setelah konfirmasi.

## 9. Business Rules (Aturan Bisnis)

* **BR-06.1 Terpisah dari Pencatatan Sesi:** *Ergonomic Self-Assessment* merupakan fitur mandiri/terpisah dari pencatatan aktivitas (`screen_activities`) dan tidak terikat `id_activity` per sesi.

* **BR-06.2 Opsional:** Pengguna dapat menggunakan seluruh fitur utama pencatatan aktivitas, riwayat, dan Dashboard tanpa diwajibkan mengisi *Ergonomic Self-Assessment*.

* **BR-06.3 Tanpa Skor Komposit:** Sistem tidak membuat *Ergonomics Score* atau skor komposit berbobot. Angka `0–8` merupakan pencacahan langsung (*count*) jumlah item yang ditandai diterapkan pada *checklist* (dengan proporsi `count / 8` sebagai informasi deskriptif).

* **BR-06.4 Referensi Panduan Resmi:** Item *checklist* mengacu pada panduan ergonomi yang dapat dipertanggungjawabkan (seperti OSHA *Computer Workstations*), bukan klaim medis pribadi.

* **BR-06.5 Bukan Pemeriksaan Medis:** Seluruh hasil dan riwayat penilaian merupakan evaluasi kebiasaan kerja mandiri pengguna dan bukan diagnosis atau pemeriksaan medis.

* **BR-06.6 Penyimpanan Riwayat:** Setiap penyimpanan penilaian baru merekam catatan evaluasi baru pada `ergonomic_assessments` sehingga perkembangan dari waktu ke waktu dapat ditinjau, diperbarui, atau dihapus oleh pemilik akun.

## 10. Alur Proses

1. Pengguna membuka menu **Ergonomi** (`/ergonomi`).

2. Sistem menampilkan status penilaian terakhir (bila ada), *checklist* 8 item ergonomi, kolom catatan opsional, dan riwayat penilaian sebelumnya.

3. Pengguna menandai item yang diterapkan pada ruang kerjanya saat ini (termasuk bila ada item yang belum diterapkan) dan mengisi catatan ruang kerja opsional.

4. Pengguna menekan tombol simpan; sistem menghitung jumlah item diterapkan (`0–8`), menyimpan catatan baru ke `ergonomic_assessments`, lalu memperbarui ringkasan terakhir, daftar item belum diterapkan, dan riwayat penilaian.

5. Pada daftar riwayat penilaian, pengguna juga dapat memperbarui entri penilaian atau menghapus entri tertentu dengan konfirmasi.

## 11. Struktur Data & Kontrak API

### Entitas Utama (Sesuai ERD — `ergonomic_assessments`)

* `id_assessment`: `UUID` (PK)

* `id_user`: `UUID` (FK ke `users.id_user`)

* `monitor_distance_ok`: `BOOLEAN`

* `monitor_height_ok`: `BOOLEAN`

* `back_support_ok`: `BOOLEAN`

* `feet_flat_ok`: `BOOLEAN`

* `shoulder_elbow_ok`: `BOOLEAN`

* `room_lighting_ok`: `BOOLEAN`

* `screen_brightness_ok`: `BOOLEAN`

* `wrist_neutral_ok`: `BOOLEAN`

* `applied_count`: `SMALLINT` (`0`–`8`, selaras dengan jumlah field `*_ok` yang bernilai `true`)

* `notes`: `TEXT` (nullable)

* `assessed_at`: `TIMESTAMPTZ`

### Kontrak API Target (Backend NestJS + Prisma + PostgreSQL)

* `GET /api/ergonomics/assessments` — Mengambil riwayat penilaian ergonomi milik pengguna dan penilaian terbaru.

* `POST /api/ergonomics/assessments` — Menyimpan catatan penilaian ergonomi baru beserta `applied_count` (`0–8`) dan `assessed_at`.

* `PATCH /api/ergonomics/assessments/:id` — Memperbarui status item *checklist*, `applied_count`, atau catatan pada entri penilaian ergonomi milik pengguna.

* `DELETE /api/ergonomics/assessments/:id` — Menghapus entri penilaian ergonomi tertentu milik pengguna.

## 12. Gambaran Tampilan (UI / UX)

* **Terstruktur per Kelompok:** 8 item *checklist* dibagi ke dalam kelompok yang mudah dipindai (*Posisi Monitor & Layar*, *Postur Duduk*, *Pencahayaan*, *Area Kerja & Tangan*) dengan label yang lugas.

* **Transparan Saat Ada Item Belum Diterapkan:** Pengguna tetap dapat menyimpan penilaian meskipun belum seluruhnya `8/8` terpenuhi, disertai informasi jelas mengenai item mana yang belum diterapkan.

* **Riwayat Ringkas & Keterangan Non-Medis:** Menampilkan riwayat penilaian sebelumnya beserta opsi edit/hapus dan keterangan bahwa evaluasi ini bersifat mandiri serta bukan pemeriksaan medis.

## 13. Edge Cases (Kasus Tidak Normal)

1. **0 dari 8 Item Diterapkan:** Pengguna tetap dapat menyimpan penilaian (`applied_count = 0`) tanpa terblokir selama sistem mencatat data secara valid.

2. **8 dari 8 Item Diterapkan:** Pengguna dapat menyimpan penilaian penuh (`applied_count = 8`) dan sistem menampilkan tidak ada item yang belum diterapkan.

3. **Belum Pernah Mengisi Penilaian:** Sistem menampilkan keadaan awal (*empty state*) yang jelas dengan ajakan mengisi *checklist* pertama kali tanpa menampilkan data palsu.

4. **Catatan Ruang Kerja Kosong:** Diperbolehkan (`nullable`) karena catatan bersifat opsional.

5. **Ketidaksesuaian `applied_count` dengan Jumlah `true`:** Sistem memastikan `applied_count` selalu sama dengan jumlah dari 8 field boolean yang bernilai `true` baik saat pembuatan (`POST`) maupun pembaruan (`PATCH`).

## 14. Kebutuhan Nonfungsional (NFR)

* **Kejelasan & Keterbacaan:** Setiap butir *checklist* mudah dipahami dalam sekali baca pada layar desktop, tablet, maupun mobile.

* **Konsistensi Data:** Jumlah item diterapkan dan daftar item belum diterapkan selalu sinkron dengan nilai 8 item *checklist* yang tersimpan.

* **Isolasi Data:** Riwayat penilaian ergonomi hanya dapat diakses, diubah, dan dihapus oleh pemilik akun yang berautentikasi.

## 15. Strategi Pengujian

* **Pengujian Penyimpanan, Pembaruan & Penghapusan:** Menguji penyimpanan (`POST`) dengan variasi jumlah centang (`0/8`, `5/8`, `8/8`), pembaruan (`PATCH`) entri riwayat, dan penghapusan (`DELETE`) entri riwayat, serta memverifikasi `applied_count` dan ringkasan terbaru.

* **Pengujian Empty State & Navigasi:** Menguji tampilan saat belum ada penilaian serta memastikan fitur berdiri terpisah dari form input sesi layar.

* **Pengujian Responsivitas:** Memverifikasi tata letak *checklist* dan riwayat di tampilan desktop maupun mobile.

## 16. Acceptance Criteria (Kriteria Penerimaan)

* **AC-06.1:** Pengguna dapat mengisi *checklist* 8 item ergonomi (terpisah dari pencatatan sesi layar) dan catatan opsional, lalu menyimpannya sebagai catatan penilaian baru.

* **AC-06.2:** Sistem menghitung jumlah item diterapkan (`0–8`) secara akurat dan menampilkan ringkasan penilaian terakhir, item yang belum diterapkan, serta riwayat penilaian (termasuk opsi memperbarui dan menghapus entri riwayat).

* **AC-06.3:** Pengguna tetap dapat menyimpan penilaian meskipun tidak seluruh 8 item diterapkan (`< 8`), dan tetap dapat memakai fitur utama aplikasi tanpa mengisi fitur ini.

* **AC-06.4:** Halaman dan ringkasan memuat keterangan jelas bahwa evaluasi ini bersifat mandiri dan bukan pemeriksaan medis maupun skor komposit.
