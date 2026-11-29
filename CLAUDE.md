# Portfolio v2 — Haidar Ijlal

React 19 + Vite + Tailwind CSS v4 + React Router 7. **JavaScript (JSX), tanpa TypeScript.**
Desain: monokrom gelap bergaya editorial (terinspirasi template "Derek"), font Geist.

## Alur data

pages/ → features/ → hooks → services/ → API (`../portfolio-api`). Tanpa data cadangan: bila API gagal, komponen menampilkan state error + Retry atau kosong (`DataState`). Service menyusun bentuk yang dipakai komponen (mis. periode dan `isCurrent` journey dari `startDate`/`endDate`, URL gambar absolut). `src/data/` sudah dihapus. Admin (`features/admin`) memakai klien API sendiri (cookie + CSRF + refresh senyap).

## Struktur

- `src/app/` — App, router (rute `/admin/*` di-lazy-load)
- `src/pages/` — HomePage, ProjectsPage, ProjectDetailPage, BlogPage, BlogDetailPage, NotFoundPage (default export, hanya menyusun section); `pages/admin/` = AdminApp + satu halaman per layar admin
- `src/features/<section>/` — hero, about, stack, projects, journey, blog, principles, contact (components/, hooks/, index.js); `features/admin/` = seluruh panel admin (components, hooks, services, lib; tidak memakai AppShell publik)
- `src/components/layout/` — AppShell, Navbar, Footer, Container
- `src/components/common/` — Button, ImageFrame, Marquee, SectionLabel, PageHeader, FilterChips, Icons, Orb, BackLink, TechLogo, ThemeToggle, DataState (ErrorState/EmptyState)
- `src/components/three/` — scene 3D (GlassBubble = shader gelembung sabun, DotForm = bentuk organik dari barisan titik terang: "blob" & "wave"). Selalu dipakai lewat `<Orb>` (lazy load + cadangan CSS), jangan di-import langsung.
- `src/services/` — fetch ke API publik (`http.js` + service per domain: proyek, blog, konten, situs, CV). Satu-satunya tempat yang tahu bentuk respons API.
- `src/constants/` — routes, navigation, site (hanya `SITE.MARQUEE`), techLogos
- `../portfolio-api/` — backend (repo terpisah, privat): route → controller → service → repository, Prisma + PostgreSQL. Dokumen: `docs/database.md` (skema, kontrak data CV), `docs/api.md` (semua endpoint), `docs/auth.md`, `docs/cv-template.md`. Generator CV: `templates/cv/` (HTML/CSS + font Carlito) dirender Puppeteer. Seed: `seed/data/` (salinan data mock lama) dan `seed/cv-data.json` (di-gitignore).
- `docs/` — `plan/` (rencana, keputusan), `design/` (desain admin dan template CV), `admin-guide.md` (panduan pemilik), `admin-manual-test.md`

Env frontend: `VITE_API_URL` (lihat `.env.example`); wajib diisi saat build produksi.

## Aturan

- Alias `@/`; import feature lewat `index.js`; komponen tidak fetch/mengimpor data langsung (selalu hooks → services). Pengecualian disengaja: admin meng-import `TECH_LOGOS` untuk pemilih logo.
- Named export, kecuali pages (default).
- Warna pakai token `@theme` di `globals.css` (`bg-bg`, `bg-card`, `text-muted`, `border-line`, …).
- Animasi saat scroll: class `reveal`, `reveal-image`, `word-reveal` (CSS scroll-driven). Hormati `prefers-reduced-motion`.
- Gambar lewat `ImageFrame`: otomatis placeholder bila file belum ada.

## Keputusan arsitektur (backend & admin)

Rencana lengkap dan riwayat keputusan (Q1–Q59): `docs/plan/admin-backend.md`. Backend, admin, dan generator CV sudah terimplementasi; dokumen operasi: `../portfolio-api/docs/`, `docs/admin-guide.md`. Ringkasan keputusan:

- **Backend** di repo terpisah `../portfolio-api`: Express.js (JavaScript ESM), PostgreSQL, Prisma. Deploy ke VPS (Puppeteer dipakai untuk generate CV). Repo ini hanya berisi frontend.
- **Admin** ada di aplikasi Vite yang sama, route `/admin`, di-lazy-load agar bundle publik tidak membesar. Tidak ada menu/CRUD user, tanpa register.
- **Auth:** satu user admin (kolom `role`, satu nilai `ADMIN`; middleware `authorize('ADMIN')` tetap dipasang). Akun dibuat seeder dari `.env`. JWT access (15 menit) + refresh (7 hari) di cookie httpOnly (`secure` di production, SameSite=Lax); refresh token disimpan ter-hash di DB. Tanpa 2FA. Ganti password lewat admin (mencabut semua refresh token user, Q51); reset via script CLI. Frontend `domain.com`, API `api.domain.com`; CORS hanya dari `FRONTEND_URL` dengan `credentials: true`. Rate limit di login. Mutasi memakai CSRF: header `X-Requested-With` wajib + `Origin`/`Referer` = `FRONTEND_URL` (Q38).
- **Data konten dari API.** `src/data/*` sudah dihapus (snapshot sumber seed ada di `../portfolio-api/seed/data/`); tanpa fallback — frontend menampilkan state error/kosong bila API gagal. Yang tetap di kode: `SITE.MARQUEE`, gambar dekoratif kontak, `TECH_LOGOS`, navigasi, teks statis UI. Menjalankan ulang `npm run db:seed:cv` menimpa suntingan kolom CV dari admin — jangan dijalankan setelah go-live.
- **Status konten:** `is_active = false` berarti draf (semua jenis konten). Blog punya `published_at` yang terisi otomatis saat pertama kali diaktifkan. Slug bisa diubah hanya selama `is_active = false`; terkunci selama aktif, tanpa penanda "pernah aktif" (Q35). Tanpa penjadwalan terbit dan audit log.
- **Artikel blog:** blok JSON di kolom JSONB `content`, bukan Markdown. Tipe dan bentuk (nama sama dengan mock lama, Q33): `p {text}`, `h2 {text}`, `h3 {text}`, `list {items[]}`, `code {lang, code}`, `quote {text}`, `image {src, alt, caption}` (`alt` wajib untuk aksesibilitas, `caption` opsional, A17). Blok `p`, `quote`, dan item `list` boleh memuat format inline `marks` (`bold`, `italic`, `code`, `link` hanya `https://`; rentang `from`/`to` = indeks UTF-16 pada `text`, Q59); blok tanpa kunci `marks` = bentuk lama dengan `` `kode inline` `` (backtick) tetap dirender. Admin menulis artikel dengan satu editor TipTap (node terbatas ke tipe blok di atas; hasilnya tetap blok JSON, tanpa HTML). Isi blok code dirender sebagai teks (highlight lewat `prism-react-renderer`, lazy-load), tidak pernah sebagai HTML. `readingMinutes` dihitung otomatis saat simpan.
- **Periode** (journey) disimpan sebagai `start_date` dan `end_date` (tanggal 1 bulan itu; null = Present), presisi bulan (Q34); format tampilan dibuat di frontend: Work "MM/YYYY — MM/YYYY|Present", Certification "place · location", pendidikan **hanya tahun** "2018 – 2022" dengan judul "jurusan · GPA x" (Q47, Q52; bulan pendidikan disimpan Januari/Desember dan tidak tampil). Tampilan situs publik identik dengan mock lama kecuali selisih yang terdaftar di `../portfolio-api/docs/database.md` (verifikasi DB-4).
- **Tipe proyek** = enum tetap; **kategori blog** = tabel terkelola. Logo tech stack dipilih dari kunci `TECH_LOGOS`.
- **CV tidak disimpan sebagai file; di-generate dari database** setiap diminta (tanpa cache). Template HTML/CSS di `../portfolio-api/templates/cv/` (font Carlito; desain ulang dari CV lama), dirender di server dengan Puppeteer menjadi PDF A4 dengan teks yang bisa diseleksi (ATS-friendly). Nama berkas: `Muhamad-Haidar-Ijlal-CV.pdf`. Teks tautan GitHub di CV diturunkan dari URL social link `github` (`github.com/muhamadijlal`, link ke URL lengkap).
- **Dua varian CV dari satu endpoint** (`GET /api/cv` dan `GET /api/cv?variant=full`, Q45): CV publik tanpa nomor telepon; CV lengkap (dengan telepon) hanya bisa di-generate dari admin dan butuh login — `?variant=full` tanpa login **selalu 401**, tidak pernah jatuh ke varian publik. Nomor telepon tidak pernah ada di respons endpoint publik, bundle frontend, maupun metadata PDF publik, dan hanya tampil di Pengaturan CV dan CV lengkap.
- **Satu sumber data CV, tanpa tabel CV terpisah** (Q21, Q22, Q26, Q46): CV dibangun dari `journey` (kind Work/Certification/Education; `cv_details` = poin CV), `projects`, `tech_stack`, dan `site_settings` (`cv_summary`, `cv_location`, `cv_languages`, `phone`). `show_in_cv` menentukan entri masuk CV; hanya entri `is_active` dan `show_in_cv` yang masuk CV (Q31).
- **Baris khusus-CV (Q46, opsi A):** skill dan butir proyek CV yang tidak ada di situs (butir gabungan, skill tambahan) disimpan di tabel yang sama (`tech_stack`, `projects`) dengan `show_in_site` (default true; false untuk baris khusus-CV) dan `cv_sort_order` (urutan CV terpisah dari layout situs). Endpoint publik wajib memfilter `show_in_site`. `tech_stack.logo` nullable (baris khusus-CV tidak punya logo). Admin punya filter Situs / CV / Keduanya.
- Tombol "Download CV" di frontend mengarah ke endpoint API (bukan file statis; `<a href>` yang di-intercept dengan fetch agar error terbaca). PDF lama di `public/cv/` sudah dihapus setelah pemilik menyetujui hasil PDF baru (PM-3, Q58); tetap bisa dilihat dari riwayat git sebagai referensi desain.
- Data CV awal ditranskripsikan dari PDF lama ke `seed/cv-data.json` (di-gitignore; disetujui pemilik, Q55) dan sudah diseed ke `portfolio_dev`. Repo `portfolio-api` privat untuk sekarang; sebelum dibuka publik, riwayat commit wajib diaudit untuk secret dan nomor telepon (Q44).
- **Upload gambar:** `POST /api/admin/uploads` (multer), tipe dicek dari magic bytes (`file-type`), hanya jpg/png/webp, maks 5 MB, diproses ulang ke WebP dengan `sharp` (EXIF dibuang), nama file UUID, disimpan di `portfolio-api/uploads` dan di-serve statis.
- **Validasi backend (strict):** Zod sebagai sumber kebenaran, schema `.strict()`, discriminated union per tipe blok, trim + batas panjang semua teks, slug `^[a-z0-9]+(-[a-z0-9]+)*$`, allowlist bahasa blok code, URL gambar hanya dari server sendiri, batas jumlah blok dan ukuran body. Gagal validasi → 422 dengan error per field. Validasi frontend hanya untuk UX.
- **Migration:** jangan pernah pakai `prisma db push`; selalu `prisma migrate`. CHECK constraint dan singleton (`site_settings` id=1) ditulis sebagai SQL manual di file migration. Migration hanya dijalankan ke database lokal `portfolio_dev` setelah isinya disetujui pemilik.
- **Rahasia:** `.env` dan `seed/cv-data.json` tidak pernah di-commit (di-gitignore di `../portfolio-api`).
- **Satu versi teks situs & CV:** "Informatics Engineering", institusi "Universitas Buana Perjuangan Karawang", lokasi "Karawang, West Java"; judul sertifikasi mengikuti versi PDF lama. CV publik menampilkan email, kota/provinsi, dan GitHub seperti PDF lama, tanpa alamat lengkap; telepon hanya di varian admin (Q23).
- **Hapus di admin selalu permanen** (tidak ada undo/soft delete); dialog konfirmasi wajib sebelum menghapus, dengan alternatif "Nonaktifkan saja" untuk konten aktif. Urut ulang hanya lewat tombol Naik/Turun + "Simpan urutan" (tanpa seret-lepas).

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
