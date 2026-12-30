# UI Design System & Information Architecture — Digital Habit

## Identitas & Prinsip Produk
- **Nama Produk:** Digital Habit — Personal Digital Activity Tracker
- **Stack Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Recharts, Framer Motion, jsPDF.
- **Prinsip Inti:** Mencatat, memantau, dan mengevaluasi kebiasaan aktivitas digital secara mandiri, transparan, non-medis, dan **tanpa skor komposit kesehatan** (dilarang menampilkan skor 0–100 atau diagnosis medis).

---

## Design Tokens

| Aspek | Spesifikasi | Penerapan |
| :--- | :--- | :--- |
| **Gaya Visual** | Clean, minimalis, modern, terstruktur | Tata letak rapi tanpa elemen dekoratif berlebihan. |
| **Warna Utama & Aksen** | Biru utama (`#2563EB`, `#1D4ED8`) | Tombol aksi utama, indikator navigasi aktif, aksen visual utama. |
| **Warna Netral** | Putih (`#FFFFFF`), abu-abu muda (`#F8FAFC`, `#F1F5F9`), teks gelap (`#0F172A`, `#64748B`) | Latar belakang halaman, permukaan kartu, border halus, hierarki teks. |
| **Warna Semantik** | Hijau (sukses/aktif), Amber (peringatan/tunda), Merah (akhiri/hapus/keluhan berat) | Status sesi timer, respons pengingat, dan tingkat keluhan fisik. |
| **Tipografi & Angka** | Sans-serif (`Inter` / `Plus Jakarta Sans`) + `tabular-nums` | `tabular-nums` wajib dipakai pada timer dan angka metrik agar lebar digit stabil saat berubah. |
| **Navigasi & Responsivitas** | Sidebar kiri (desktop) & menu drawer (tablet/mobile) | Akses antarhalaman tetap konsisten di semua ukuran layar. |
| **Komponen UI** | `shadcn/ui` + Tailwind CSS | Basis komponen form, kartu, modal, badge, tabel, dan tooltip. |

---

## Arsitektur Informasi (Peta Halaman)

| Rute | Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/` | Landing Page | Pengenalan ringkas Digital Habit, preview antarmuka, dan CTA menuju `/login` & `/register`. |
| `/login`, `/register`, `/lupa-password` | Autentikasi Akun | Masuk akun, pendaftaran pengguna baru, dan pemulihan kata sandi. |
| `/dashboard` | Dashboard | KPI terukur (Harian/Mingguan/Bulanan), grafik distribusi & tren, perbandingan target pribadi (jika aktif), ringkasan deskriptif, dan ringkasan fitur pendukung opsional. |
| `/input-aktivitas` | Pencatatan Aktivitas | Mode Input Manual dan Mode Timer dalam satu halaman, banner Break Reminder saat sesi aktif, dan form Physical Comfort Check-in opsional. |
| `/riwayat` & `/riwayat/[id]` | Riwayat & Detail Aktivitas | Daftar terpadu aktivitas Manual dan Timer, pencarian, filter (kategori, perangkat, tanggal), detail, edit/hapus, dan ekspor laporan PDF. |
| `/ergonomi` | Ergonomic Self-Assessment | Checklist 8 kebiasaan ergonomi ruang kerja secara mandiri di luar sesi layar beserta riwayat evaluasi. |
| `/profil` | Profil & Preferensi | Pengaturan nama, foto profil (maks. 1 MB), tema banner, target durasi harian, dan interval pengingat istirahat. |

---

## Prinsip Penyederhanaan UX (Anti-Redundansi)
1. **Satu Sumber Pengaturan Preferensi:** Seluruh konfigurasi target durasi harian dan interval pengingat dipusatkan di `/profil`. Halaman Mode Timer hanya menampilkan status ringkas preferensi aktif beserta tautan langsung **"Ubah di Profil"**.
2. **Tanpa Duplikasi Metrik:** Angka statistik, respons pengingat, dan laporan kenyamanan fisik di `/dashboard` tidak diulang identik pada kartu yang saling berdekatan.
3. **Keterangan Transparan yang Ringkas:** Penjelasan sifat non-medis, pelaporan subjektif, dan batas minimum data ditampilkan proporsional melalui ikon info (`ⓘ`) atau satu catatan ringkas di bagian bawah halaman.
4. **Format Durasi Seragam:** Seluruh tampilan durasi di Dashboard, Riwayat, dan ekspor PDF menggunakan format penulisan yang konsisten agar mudah dibaca.