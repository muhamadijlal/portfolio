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

# Tim agent & alur kerja
@CLAUDE.agents.md
