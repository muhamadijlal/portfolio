# Portfolio v2 — Haidar Ijlal

React 19 + Vite + Tailwind CSS v4 + React Router 7. **JavaScript (JSX), tanpa TypeScript.**
Desain: monokrom gelap bergaya editorial (terinspirasi template "Derek"), font Geist.

## Alur data

pages/ → features/ → hooks → services/ → data/ (mock). Saat backend siap, hanya isi services/ yang diubah.

## Struktur

- `src/app/` — App, router
- `src/pages/` — HomePage, ProjectsPage, BlogPage, NotFoundPage (default export, hanya menyusun section)
- `src/features/<section>/` — hero, about, stack, projects, journey, blog, principles, contact (components/, hooks/, index.js)
- `src/components/layout/` — AppShell, Navbar, Footer, Container
- `src/components/common/` — Button, ImageFrame, Marquee, SectionLabel, PageHeader, FilterChips, Icons, Orb, BackLink, TechLogo, ThemeToggle
- `src/components/three/` — scene 3D (GlassBubble = shader gelembung sabun, DotForm = bentuk organik dari barisan titik terang: "blob" & "wave"). Selalu dipakai lewat `<Orb>` (lazy load + cadangan CSS), jangan di-import langsung.
- `src/data/` — projects.js + projectDetails.js (isi halaman detail), blogPosts.js + blogContent.js (isi artikel, berupa blok), content.js (about, stack, perjalanan, prinsip kerja)
- `src/constants/` — routes, navigation, site

## Aturan

- Alias `@/`; import feature lewat `index.js`; komponen tidak import `data/` langsung.
- Named export, kecuali pages (default).
- Warna pakai token `@theme` di `globals.css` (`bg-bg`, `bg-card`, `text-muted`, `border-line`, …).
- Animasi saat scroll: class `reveal`, `reveal-image`, `word-reveal` (CSS scroll-driven). Hormati `prefers-reduced-motion`.
- Gambar lewat `ImageFrame`: otomatis placeholder bila file belum ada.

## Keputusan arsitektur (backend & admin)

Rencana lengkap: `docs/plan/admin-backend.md`. Ringkasan keputusan:

- **Backend** di repo terpisah `../portfolio-api`: Express.js (JavaScript ESM), PostgreSQL, Prisma. Deploy ke VPS (Puppeteer dipakai untuk generate CV). Repo ini hanya berisi frontend.
- **Admin** ada di aplikasi Vite yang sama, route `/admin`, di-lazy-load agar bundle publik tidak membesar. Tidak ada menu/CRUD user, tanpa register.
- **Auth:** satu user admin (kolom `role`, satu nilai `ADMIN`; middleware `authorize('ADMIN')` tetap dipasang). Akun dibuat seeder dari `.env`. JWT access (15 menit) + refresh (7 hari) di cookie httpOnly (`secure` di production, SameSite=Lax); refresh token disimpan ter-hash di DB. Tanpa 2FA. Ganti password lewat admin; reset via script CLI. Frontend `domain.com`, API `api.domain.com`; CORS hanya dari `FRONTEND_URL` dengan `credentials: true`. Rate limit di login.
- **Data konten dari API.** `src/data/*` hanya sumber seed lalu dihapus setelah seed terverifikasi; tanpa fallback — frontend menampilkan state error/kosong bila API gagal. Yang tetap di kode: `SITE.MARQUEE`, gambar dekoratif kontak, `TECH_LOGOS`, navigasi.
- **Status konten:** `is_active = false` berarti draf (semua jenis konten). Blog punya `published_at` yang terisi otomatis saat pertama kali diaktifkan. Slug bisa diubah selama `is_active = false`, dikunci setelah aktif. Tanpa penjadwalan terbit dan audit log.
- **Artikel blog:** blok JSON di kolom JSONB `content` (tipe: paragraph, heading level 2–3, code, image, quote, list), bukan Markdown. Isi blok code dirender sebagai teks, tidak pernah sebagai HTML. `readingMinutes` dihitung otomatis saat simpan.
- **Periode** (journey/experience/education) disimpan sebagai `start_date` dan `end_date` (null = Present); format tampilan dibuat di frontend.
- **Tipe proyek** = enum tetap; **kategori blog** = tabel terkelola. Logo tech stack dipilih dari kunci `TECH_LOGOS`.
- **CV tidak disimpan sebagai file; di-generate dari database.** Template HTML/CSS di `../portfolio-api/templates/cv/` (desain ulang dari CV lama `public/cv/Muhamad-Haidar-Ijlal-CV.pdf` yang menjadi referensi desain), dirender di server dengan Puppeteer menjadi PDF A4 dengan teks yang bisa diseleksi (ATS-friendly). Nama berkas: `Muhamad-Haidar-Ijlal-CV.pdf`.
- **Dua varian CV dari satu endpoint:** CV publik tanpa nomor telepon; CV lengkap (dengan telepon) hanya bisa di-generate dari admin dan butuh login. Nomor telepon tidak pernah ada di respons endpoint publik.
- **Satu sumber riwayat karier:** tabel journey/experience (kind: Work/Certification/Education) dipakai situs dan CV. Kolom `show_in_cv` (boolean) menentukan entri tampil di CV; `cv_details` (opsional) berisi poin pencapaian khusus CV.
- Tombol "Download CV" di frontend mengarah ke endpoint API (bukan file statis). PDF lama di `public/cv/` **tidak dihapus** sampai template baru dan data CV disetujui pemilik.
- Data CV awal ditranskripsikan dari PDF lama ke `seed/cv-data.json` (draf); seed CV baru dijalankan setelah pemilik memeriksa dan menyetujuinya.
- **Upload gambar:** `POST /api/admin/uploads` (multer), tipe dicek dari magic bytes (`file-type`), hanya jpg/png/webp, maks 5 MB, diproses ulang ke WebP dengan `sharp` (EXIF dibuang), nama file UUID, disimpan di `portfolio-api/uploads` dan di-serve statis.
- **Validasi backend (strict):** Zod sebagai sumber kebenaran, schema `.strict()`, discriminated union per tipe blok, trim + batas panjang semua teks, slug `^[a-z0-9]+(-[a-z0-9]+)*$`, allowlist bahasa blok code, URL gambar hanya dari server sendiri, batas jumlah blok dan ukuran body. Gagal validasi → 422 dengan error per field. Validasi frontend hanya untuk UX.
- **Baris khusus-CV (Q46, opsi A):** skill dan butir proyek CV yang tidak ada di situs disimpan di tabel yang sama (`tech_stack`, `projects`) dengan `show_in_site` (default true) dan `cv_sort_order` (urutan CV terpisah dari layout situs). Endpoint publik wajib memfilter `show_in_site`. `tech_stack.logo` nullable (baris khusus-CV tidak punya logo). Admin punya filter Situs / CV / Keduanya.
- **Migration:** jangan pernah pakai `prisma db push`; selalu `prisma migrate`. CHECK constraint dan singleton (`site_settings` id=1) ditulis sebagai SQL manual di file migration. Migration hanya dijalankan ke database lokal `portfolio_dev` setelah isinya disetujui pemilik.
- **Ganti password:** semua refresh token milik user dihapus/dicabut (BE-1/BE-2).
- **Tampilan situs publik harus identik dengan mock.** Format tampilan journey ditentukan `kind`: Education = "YYYY – YYYY" + judul "jurusan · GPA x"; Certification = "place · location"; Work tetap seperti mock.
- **Slug (Q35):** terkunci hanya selama `is_active = true`.
- **Rahasia:** `.env` dan `seed/cv-data.json` tidak pernah di-commit (di-gitignore di `../portfolio-api`).
- **Periode pendidikan (Q47):** ditampilkan tahun saja di situs dan CV ("2018 – 2022"); kolom tetap tanggal, bulan diisi Januari (mulai) dan Desember (selesai) bila bulan asli tidak diketahui. Entri lain tetap "MM/YYYY — MM/YYYY".
- **Satu versi teks situs & CV:** "Informatics Engineering", institusi "Universitas Buana Perjuangan Karawang", lokasi "Karawang, West Java"; judul sertifikasi mengikuti versi PDF lama. CV publik menampilkan email, kota/provinsi, dan GitHub seperti PDF lama, tanpa alamat lengkap; telepon hanya di varian admin (Q23).

Tambahkan bagian ini ke CLAUDE.md:

## Aturan pengambilan keputusan

Putuskan sendiri tanpa bertanya, catat keputusannya di docs/plan/ bagian "Keputusan otomatis":

- Pilihan teknis yang tidak terlihat oleh pengunjung (struktur folder, nama variabel, library kecil, format internal).
- Pilih opsi paling sederhana yang memenuhi kebutuhan saat ini. Jangan siapkan fitur "mungkin nanti".
- Pakai data/tabel/komponen yang sudah ada sebelum membuat yang baru.
- Ikuti pola yang sudah diputuskan di "Keputusan arsitektur".

WAJIB tanya ke user:

- Data pribadi (apa yang tampil publik: telepon, email, alamat).
- Isi konten (teks, data CV, urutan tampilan, tanggal).
- Hal yang memengaruhi biaya, keamanan, atau tampilan situs publik.
- Menghapus file atau data.
- Mengubah keputusan yang sudah tercatat di "Keputusan arsitektur".

# Tim agent & alur kerja

@CLAUDE.agents.md
