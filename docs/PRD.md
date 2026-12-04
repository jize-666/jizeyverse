# PRD — Website Portofolio Zefan (versi baru)

Status: **Draf, menunggu persetujuan** · 4 Des 2026

## 1. Ringkasan
Website portofolio pribadi satu halaman untuk **Zefan (Zefanya Abrar Aditya Putra)**, dibangun **dari nol** dengan desain baru.
Repo lama (`web-porto` dan zip `portofolio-zefan-codespaces` di `jizeyverse`) **hanya dipakai sebagai sumber data**, bukan acuan desain, struktur, atau kode.

## 2. Tujuan
1. Menceritakan perjalanan "dari lapangan ke dunia digital": kerja di kebun, F&B, dan logistik, lalu belajar web & AI sejak Feb 2026.
2. Menampilkan skill secara **jujur** (coding = level dasar, skill kerja = praktik langsung).
3. Memudahkan orang menghubungi Zefan (WhatsApp, email, TikTok, CV).

**Bukan tujuan (v1):** blog, CMS, login, backend, AI chatbot, buku tamu.

## 3. Target pengunjung
- Calon klien / kolaborator project kecil.
- Perekrut atau HRD (butuh ringkasan pengalaman + CV).
- Teman dan komunitas belajar ngoding.

## 4. Konsep desain
- **Ide:** penampang tanah. Tiap pekerjaan lama jadi satu lapisan tanah (2021 → 2025), dan Web & AI 2026 jadi **tunas** yang baru menembus permukaan; daunnya berubah jadi piksel.
- **Warna:** hijau daun pekat (dominan), cokelat lapisan tanah (pendukung), hijau limau (aksen tunas). Ada mode terang & gelap (ikut setelan perangkat).
- **Huruf:** Archivo (versi lebar untuk judul, normal untuk isi).
- **Gerak:** tunas tumbuh saat halaman dibuka, section muncul pelan saat di-scroll; semuanya mati kalau pengguna memilih "kurangi gerakan".

## 5. Struktur halaman & konten
| Section | Isi |
|---|---|
| Navigasi | Logo "zefan" + tautan ke tiap section (sticky, bisa di-scroll di HP) |
| Hero | Nama besar, nama lengkap, headline "Dari lapangan, ke dunia digital.", intro, 3 peran, tombol "Lihat perjalanan" & "Hubungi aku", ilustrasi tunas, penampang tanah berisi 4 pekerjaan |
| Tentang | Foto, bio, pendekatan belajar, fakta singkat (nama lengkap, lokasi, mulai kerja 2021, belajar tech 2026, email, status) |
| Perjalanan | Timeline 5 pengalaman + filter (Semua / Tech / Profesional / Freelance), durasi dihitung otomatis; Cultivia menampilkan 7 tanggung jawab, Little Tiam menampilkan progres peran |
| Skill | 3 grup: Frontend, Backend & bahasa, Skill kerja, masing-masing dengan label level |
| Karya | 2 kartu: "Website portofolio ini" dan "Catatan progres harian kebun" (studi kasus, contoh disamarkan) |
| Pendidikan | SMK, SMP, SD (Kartasura) |
| Kontak | Email besar, WhatsApp, TikTok, CV (draf PDF), form yang membuka draf email |
| Footer | Hak cipta + catatan privasi |

## 6. Sumber data
| Data | Sumber |
|---|---|
| Profil, pengalaman, skill, karya, pendidikan, kontak | `content/portfolio.json` (zip di `jizeyverse`) |
| Lokasi "Surakarta, Indonesia" | `web-porto/index.html` |
| Foto profil, gambar catatan kebun, CV draf | `public/assets/` (zip) |

**Tidak dipakai:** angka statistik di `web-porto` (28 project, 42 digital creations, 7 AI experiments, 1 tahun pengalaman), award placeholder, sertifikat yang filenya tidak ada, musik, dan visitor wall. Alasannya: angka-angka itu tidak cocok dengan data di `portfolio.json`, dan bagian lainnya butuh backend.

## 7. Kebutuhan fungsional
- F1. Filter timeline bekerja tanpa reload; status tombol terbaca screen reader (`aria-pressed`).
- F2. Durasi kerja dihitung dari tanggal mulai–selesai; "sekarang" memakai tanggal hari ini.
- F3. Form kontak memvalidasi isian lalu membuka draf `mailto:`; **tidak mengklaim pesan terkirim**.
- F4. Penanda section aktif di navigasi mengikuti posisi scroll.
- F5. Tautan luar (WhatsApp, TikTok, CV) dibuka di tab baru.

## 8. Kebutuhan non-fungsional
- Statis: HTML + CSS + JS biasa, tanpa build step dan tanpa framework.
- Responsif dari 360px sampai desktop; di bawah 600px tata letak jadi satu kolom.
- Aksesibilitas: kontras cukup, fokus keyboard terlihat, target sentuh minimal 44px, alt text di semua gambar.
- Performa: gambar WebP dengan lazy-load, satu font dari Google Fonts, tidak ada library JS.
- Privasi: tanpa analitik dan tanpa cookie pelacak.

## 9. Struktur file
```
index.html            halaman, CSS & JS inline
assets/profile.webp
assets/garden-notes.webp
assets/CV-Draf-Zefan.pdf
docs/PRD.md
```

## 10. Kriteria selesai
- Semua section di §5 tampil dengan data dari §6, tanpa placeholder.
- Tidak ada scroll horizontal di lebar 360px; dicek lewat screenshot di 360, 768, dan 1440px.
- Tidak ada error di console.
- Filter, nav aktif, dan form berjalan.

## 11. Pertanyaan terbuka (perlu jawaban Zefan)
1. **Repo tujuan:** website baru ditaruh di `jizeyverse` (usulan) atau di `web-porto` (menimpa yang lama)?
2. **Lokasi:** boleh tampilkan "Surakarta, Indonesia"? Catatan lama sempat bilang domisili tidak ditampilkan.
3. **Bahasa:** cukup Bahasa Indonesia, atau perlu versi Inggris juga?
4. **Link tambahan:** ada GitHub, LinkedIn, atau Instagram yang mau dipasang?
5. **Karya:** ada project lain atau sertifikat asli yang mau ditambahkan?
6. **CV:** apakah CV draf sudah final dan boleh dipublikasikan?
7. **Fitur lama:** mau ada pemutar musik, tombol ganti tema manual, atau asisten AI lagi? (Usulan: tidak di v1.)
8. **Hosting:** GitHub Pages, Vercel, atau lainnya?
