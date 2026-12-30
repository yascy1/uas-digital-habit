# PRD-01: Authentication & Account Access

## 1. Informasi Dokumen
- **ID Dokumen:** PRD-01
- **Nama Fitur:** Authentication & Account Access (Registrasi, Login, Logout, Pemulihan Password)
- **Produk:** Digital Habit (Personal Digital Activity Tracker)
- **Versi:** 1.0 (Baseline Tugas Mata Kuliah Semester 5 — Pak Fathir)
- **Tanggal Penyusunan:** 13 Desember 2026
- **Status Implementasi Saat Ini:** Antarmuka halaman publik dan autentikasi Next.js (App Router) pada `/` (Landing Page), `/login`, `/register`, dan `/lupa-password` beserta proteksi rute `AuthCheck` telah diimplementasikan; penyimpanan data akun, sesi, dan token reset persisten dirancang menggunakan PostgreSQL via NestJS + Prisma + Docker.
- **Catatan Bagian Monitoring/Logging:** Tidak diwajibkan untuk tugas ini (hanya kebutuhan fungsional & aturan akses akun yang relevan dengan alur).

## 2. Ringkasan Fitur
Fitur ini mengatur pendaftaran akun baru, masuk (*login*) ke akun terdaftar, keluar (*logout*) dari sesi aktif, serta pemulihan *password* bagi pengguna Digital Habit. Saat akun baru berhasil didaftarkan, sistem menyiapkan preferensi bawaan (*default*) agar pengguna dapat langsung mengatur atau menggunakan target durasi dan pengingat istirahat sesuai preferensinya.

## 3. Latar Belakang & Masalah
- **Latar Belakang:** Digital Habit menyimpan data aktivitas layar, riwayat sesi, kenyamanan fisik opsional, penilaian ergonomi mandiri, serta target/preferensi pribadi per pengguna. Pada prototipe awal sebelumnya, pengelolaan sesi dan data akun masih bersifat sementara di sisi klien sehingga belum memadai untuk kebutuhan keamanan kredensial dan persistensi lintas perangkat, sehingga arsitektur target memusatkan autentikasi dan penyimpanan data pada PostgreSQL via NestJS + Prisma + Docker.
- **Masalah Pengguna:**
  1. Pengguna membutuhkan akses akun pribadi agar catatan aktivitas dan preferensi mereka terpisah dan tersimpan rapi.
  2. Pengguna dapat lupa *password* akun sehingga membutuhkan mekanisme pemulihan akses yang terstruktur.
  3. Penyimpanan kredensial/sesi yang hanya mengandalkan mekanisme klien sementara tidak memadai untuk arsitektur aplikasi web dengan backend persisten.

## 4. Tujuan Fitur
1. Menyediakan alur registrasi akun baru yang memvalidasi kelengkapan data dan keunikan email.
2. Menyediakan alur *login* dan *logout* untuk melindungi akses ke halaman internal aplikasi (`/dashboard`, `/input-aktivitas`, `/ergonomi`, `/riwayat`, `/profil`).
3. Menyediakan alur pemulihan *password* melalui permintaan reset berbasis token dan pembaruan *password* baru.
4. Menyelaraskan spesifikasi akses akun dengan rancangan skema data (`users`, `user_preferences`, `password_reset_tokens`) pada PostgreSQL via NestJS + Prisma + Docker.

## 5. Scope (Batasan Fitur)
### Dalam Cakupan (In-Scope)
- Halaman publik/autentikasi: Landing Page (`/`), Login (`/login`), Registrasi (`/register`), dan Lupa Password (`/lupa-password`).
- Validasi form registrasi, *login*, dan pemulihan *password*.
- Pembuatan baris preferensi *default* (`user_preferences`) saat registrasi akun baru berhasil.
- Perlindungan rute halaman internal aplikasi dan penghapusan/pengakhiran sesi saat *logout*.

### Di Luar Cakupan (Out-of-Scope)
- *Login* pihak ketiga (OAuth Google, GitHub, Apple ID, SSO institusi).
- Autentikasi dua faktor (2FA/OTP SMS atau aplikasi authenticator).
- Manajemen peran multi-level (seperti peran *admin* atau *moderator*).
- Fitur AI atau rekomendasi kesehatan pada alur autentikasi.

## 6. Pengguna & Hak Akses
| Tipe Pengguna | Hak Akses & Batasan |
| :--- | :--- |
| **Pengunjung / Belum Terautentikasi (Guest)** | Dapat membuka Landing Page (`/`), halaman Login (`/login`), Registrasi (`/register`), dan Lupa Password (`/lupa-password`). Tidak dapat mengakses data pribadi maupun halaman internal (`/dashboard`, `/input-aktivitas`, `/ergonomi`, `/riwayat`, `/profil`). |
| **Pengguna Terdaftar & Terautentikasi (Mahasiswa / Pengguna Umum)** | Dapat masuk (*login*), keluar (*logout*), mengatur ulang *password* melalui alur reset, serta mengakses dan mengelola data miliknya sendiri pada halaman internal. |

## 7. User Story
1. **Registrasi:** Sebagai calon pengguna, saya ingin mendaftarkan akun menggunakan nama lengkap, email, dan *password* agar saya memiliki ruang penyimpanan data aktivitas digital pribadi.
2. **Login:** Sebagai pengguna terdaftar, saya ingin masuk menggunakan email dan *password* agar saya dapat melihat dan mengelola data aktivitas serta preferensi saya.
3. **Logout:** Sebagai pengguna yang sedang aktif, saya ingin keluar dari sesi aplikasi agar akses akun pada perangkat tersebut berakhir dengan jelas.
4. **Pemulihan Password:** Sebagai pengguna yang lupa *password*, saya ingin meminta tautan/token reset berdasarkan email terdaftar dan menetapkan *password* baru agar saya bisa kembali mengakses akun saya.

## 8. Kebutuhan Fungsional
- **FR-01.0 — Halaman Publik (Landing Page /):** Sistem menyediakan halaman publik statis yang menampilkan ringkasan identitas produk Digital Habit, gambaran alur kerja utama, serta tombol navigasi langsung menuju halaman Masuk (`/login`) dan Daftar (`/register`). Pengguna yang sudah memiliki sesi aktif diarahkan langsung ke `/dashboard`.
- **FR-01.1 Registrasi Akun:** Sistem menampilkan form nama lengkap, email, dan *password* (serta konfirmasi *password* bila digunakan), memvalidasi format/aturan input dan keunikan email, menyimpan data pengguna dengan *password* yang di-hash pada PostgreSQL, membuat preferensi *default* di `user_preferences`, lalu mengarahkan pengguna ke sesi aktif atau halaman *login* dengan pesan sukses.
- **FR-01.2 Login Akun:** Sistem menerima email dan *password*, memverifikasi kecocokan kredensial, memulai sesi autentikasi, dan mengarahkan pengguna ke `/dashboard`.
- **FR-01.3 Proteksi Rute Internal:** Sistem memeriksa status autentikasi sebelum membuka halaman internal; jika belum terautentikasi, pengguna diarahkan ke `/login`.
- **FR-01.4 Logout Akun:** Sistem menyediakan tombol *Logout* pada navigasi aplikasi yang mengakhiri sesi aktif dan mengarahkan pengguna kembali ke `/login` atau `/`.
- **FR-01.5 Pemulihan Password:** Sistem menyediakan halaman `/lupa-password` untuk memasukkan email terdaftar, menerbitkan token reset yang memiliki batas waktu kedaluwarsa, memvalidasi token, dan memperbarui *password* akun setelah validasi berhasil.

## 9. Business Rules (Aturan Bisnis)
- **BR-01.1 Keunikan Email:** Setiap akun diidentifikasi oleh alamat email yang unik (tidak boleh ada dua akun aktif dengan email yang sama, dinormalisasi huruf kecil/*lowercase*).
- **BR-01.2 Keamanan Password:** *Password* tidak boleh disimpan dalam bentuk teks polos (*plaintext*). Pada implementasi backend, *password* wajib disimpan dalam bentuk *hash* kriptografis yang aman (misalnya Argon2 atau bcrypt).
- **BR-01.3 Inisialisasi Preferensi Default:** Setiap pembuatan akun baru wajib menyertakan inisialisasi baris `user_preferences` untuk `id_user` tersebut (dengan target durasi harian non-aktif/`NULL` secara *default* dan interval pengingat *default* yang dapat diubah di Profil).
- **BR-01.4 Respon Pemulihan Password:** Saat permintaan reset *password* diajukan, sistem menampilkan respons yang aman dan informatif tanpa membocorkan informasi sensitif internal sistem.
- **BR-01.5 Masa Berlaku & Sekali Pakai Token Reset:** Token reset *password* hanya berlaku hingga `expires_at` dan tidak dapat digunakan kembali setelah `used_at` terisi.
- **BR-01.6 Isolasi Data Pengguna:** Pengguna terautentikasi hanya dapat membaca atau mengubah data yang berelasi dengan `id_user` miliknya sendiri.

## 10. Alur Proses
### Alur Registrasi
1. Pengguna membuka `/register`, mengisi nama lengkap, email, dan *password*, lalu menekan tombol daftar.
2. Sistem memvalidasi format isian dan mengecek keunikan email.
3. Jika tidak valid atau email sudah terdaftar, sistem menampilkan pesan kesalahan dan pengguna memperbaiki isian.
4. Jika valid, sistem menyimpan data ke `users`, membuat data awal `user_preferences`, dan mengarahkan ke sesi aplikasi / `/dashboard`.

### Alur Login & Logout
1. Pengguna membuka `/login`, mengisi email dan *password*, lalu menekan tombol masuk.
2. Sistem memverifikasi kredensial; jika gagal, sistem menampilkan pesan kesalahan tanpa mereset seluruh form secara menyulitkan.
3. Jika berhasil, sistem membuat sesi aktif dan mengarahkan pengguna ke `/dashboard`.
4. Saat pengguna menekan tombol *Logout*, sistem mengakhiri sesi aktif dan mengarahkan pengguna ke halaman masuk.

### Alur Lupa Password
1. Pengguna membuka `/lupa-password` dan memasukkan email.
2. Sistem mencatat permintaan token reset (`password_reset_tokens`) dengan batas waktu kedaluwarsa.
3. Melalui tautan/proses reset yang valid, pengguna memasukkan *password* baru yang memenuhi aturan validasi.
4. Sistem memverifikasi token (belum kedaluwarsa dan belum dipakai); jika token tidak valid/kedaluwarsa, sistem menolak dan mengarahkan pengguna meminta tautan reset ulang, sedangkan jika valid sistem memperbarui *password* pengguna dan menandai token telah digunakan.

## 11. Struktur Data & Kontrak API
### Entitas Terkait (Sesuai ERD)
- **`users`:** `id_user` (`UUID`, PK), `full_name` (`VARCHAR`), `email` (`VARCHAR`, UK), `password_hash` (`VARCHAR`), `avatar_url` (`TEXT`, nullable), `banner_theme` (`VARCHAR`), `created_at` (`TIMESTAMPTZ`), `updated_at` (`TIMESTAMPTZ`).
- **`user_preferences`:** `id_preference` (`UUID`, PK), `id_user` (`UUID`, FK & UK ke `users.id_user`), `daily_target_enabled` (`BOOLEAN`), `daily_target_minutes` (`INT`, nullable), `eye_reminder_enabled` (`BOOLEAN`), `eye_reminder_interval_min` (`INT`), `stretch_reminder_enabled` (`BOOLEAN`), `stretch_reminder_interval_min` (`INT`), `snooze_duration_min` (`INT`), `sound_enabled` (`BOOLEAN`), `updated_at` (`TIMESTAMPTZ`).
- **`password_reset_tokens`:** `id_token` (`UUID`, PK), `id_user` (`UUID`, FK ke `users.id_user`), `token_hash` (`VARCHAR`, UK), `expires_at` (`TIMESTAMPTZ`), `used_at` (`TIMESTAMPTZ`, nullable), `created_at` (`TIMESTAMPTZ`).

### Kontrak API Target (Backend NestJS + Prisma + PostgreSQL)
- `POST /api/auth/register` — Mendaftarkan akun baru dan menginisialisasi `user_preferences`.
- `POST /api/auth/login` — Memverifikasi kredensial dan menerbitkan sesi/token autentikasi.
- `POST /api/auth/logout` — Mengakhiri sesi autentikasi aktif.
- `POST /api/auth/forgot-password` — Memproses permintaan reset *password* berdasarkan email.
- `POST /api/auth/reset-password` — Memvalidasi token reset dan memperbarui *password*.

## 12. Gambaran Tampilan (UI / UX)
- **Konsistensi Visual:** Menggunakan arah desain *clean* dan minimalis dengan dominasi warna netral terang (putih/abu-abu muda), aksen biru utama, serta tipografi yang mudah dibaca.
- **Halaman `/login` & `/register`:** Form terpusat yang ringkas dengan label jelas, pesan validasi inline per field, tombol aksi utama berwarna biru, dan tautan perpindahan antar-halaman login, registrasi, serta lupa *password*.
- **Halaman `/lupa-password`:** Form input email yang sederhana dan langkah reset *password* baru yang jelas.
- **Navigasi Sesi (`AppSidebar`, `MobileNav`, `AuthCheck`):** Tombol *Logout* tersedia konsisten pada navigasi pengguna yang sedang masuk, serta pengalihan otomatis ke `/login` jika sesi tidak ada.

## 13. Edge Cases (Kasus Tidak Normal)
1. **Email Sudah Terdaftar Saat Register:** Sistem menolak pendaftaran dan memberi tahu bahwa email sudah digunakan tanpa mengungkapkan detail internal lain.
2. **Format Email Tidak Valid atau Password Kosong/Terlalu Pendek:** Validasi menolak pengiriman form dan menampilkan pesan kesalahan yang spesifik.
3. **Kredensial Salah Saat Login:** Sistem menampilkan pesan gagal masuk dan tetap menjaga sesi tidak aktif.
4. **Akses Langsung URL Internal Tanpa Login (misal `/dashboard` atau `/riwayat`):** Sistem mencegah akses data dan mengarahkan pengguna ke `/login`.
5. **Token Reset Password Kedaluwarsa atau Sudah Digunakan:** Sistem menolak pembaruan *password* dan mengarahkan pengguna untuk meminta reset baru bila diperlukan.
6. **Sesi Berakhir / Tidak Valid Saat Akses Fitur:** Sistem mengarahkan pengguna kembali ke `/login` dengan pemberitahuan yang jelas.

## 14. Kebutuhan Nonfungsional (NFR)
- **Keamanan:** Kredensial tidak diekspos di URL maupun *plaintext* di basis data; validasi input dilakukan baik di sisi klien maupun sisi server.
- **Kegunaan (Usability):** Form autentikasi dapat diselesaikan dengan cepat di layar desktop, tablet, maupun mobile tanpa elemen distraksi berlebih.
- **Keandalan & Konsistensi:** Status autentikasi konsisten saat pengguna berpindah halaman atau me-refresh halaman.

## 15. Strategi Pengujian
- **Pengujian Fungsional (Manual / Skenario):** Menguji alur registrasi sukses & gagal (duplikat email, input kosong), *login* sukses & gagal, proteksi rute saat belum *login*, *logout*, serta alur lupa *password* (token valid, kedaluwarsa, dan sudah dipakai).
- **Pengujian Tampilan Responsif:** Memverifikasi tata letak halaman `/login`, `/register`, `/lupa-password`, dan tombol *Logout* pada ukuran layar desktop dan mobile.
- **Pengujian Integrasi Backend:** Memverifikasi respons HTTP, penyimpanan *password_hash* di PostgreSQL, pembuatan otomatis `user_preferences`, dan isolasi data antar-`id_user`.

## 16. Acceptance Criteria (Kriteria Penerimaan)
- **AC-01.1:** Pengguna baru dapat mendaftar dengan data valid dan email belum terdaftar, sehingga akun terbentuk dan dapat digunakan untuk masuk ke aplikasi.
- **AC-01.2:** Pendaftaran dengan email yang sudah terdaftar atau format input tidak valid ditolak dan menampilkan pesan kesalahan yang jelas.
- **AC-01.3:** Pengguna terdaftar dengan kredensial benar berhasil masuk ke `/dashboard`, sedangkan kredensial salah ditolak tanpa membuka akses halaman internal.
- **AC-01.4:** Percobaan mengakses halaman internal (`/dashboard`, `/input-aktivitas`, `/ergonomi`, `/riwayat`, `/profil`) tanpa sesi aktif mengarahkan pengguna ke `/login`.
- **AC-01.5:** Klik *Logout* mengakhiri sesi aktif sehingga pengguna tidak lagi berada dalam sesi masuk dan diarahkan keluar dari area terproteksi.
- **AC-01.6:** Alur pemulihan *password* dengan token yang masih berlaku dan belum terpakai berhasil memperbarui *password*, sedangkan token kedaluwarsa atau sudah dipakai ditolak.
