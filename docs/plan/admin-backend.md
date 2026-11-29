# Rencana: Backend & Admin Panel Portfolio

Status: **DRAF rev. 4 — BELUM siap untuk DB-1. Blocker tersisa: Q22, Q24, Q26, Q27, Q34, Q42 (skema), Q40 (BE-0), Q33 (BE-4b/FE-6).**
Dibuat oleh: project-manager · Diperbarui: 2026-11-29
Alur kerja: project-manager → database-engineer → backend-developer → uiux-designer → frontend-developer → technical-writer (sesuai `CLAUDE.agents.md`).

Legenda prioritas: **Must** = wajib agar fitur selesai · **Should** = penting, boleh menyusul · **Could** = opsional. Prioritas yang tidak disebut pengguna adalah **usulan PM** (ditandai "usulan").

## Riwayat revisi

- **rev. 1** — scan konten hardcoded, task awal.
- **rev. 2** — CV di-generate dari database, bukan file statis.
- **rev. 3** — keputusan Q1–Q20 dimasukkan: backend di `../portfolio-api` (Express/Prisma/PostgreSQL), auth satu admin, aturan upload & validasi strict, `is_active`, deploy/backup; prioritas MoSCoW.
- **rev. 4** — jawaban Q21, Q23, Q25, Q28, Q30: tidak ada template CV; dibuat ulang sebagai HTML/CSS di `portfolio-api/templates/cv/` dari PDF lama (referensi desain), render Puppeteer di server. Satu sumber karier (`show_in_cv`, `cv_details`). Dua varian CV (publik tanpa telepon / lengkap lewat admin). Seed CV digerbang persetujuan pemilik.

## 1. Tujuan

Memindahkan semua konten yang sekarang hardcoded/mock di `src/` ke database, lalu menyediakan:
1. **API backend** (repo `../portfolio-api`) — endpoint publik dan endpoint admin terautentikasi.
2. **Admin panel** — route `/admin` di aplikasi Vite yang sama (lazy-loaded) untuk membuat, mengubah, menghapus, mengurutkan, dan mengaktifkan/menonaktifkan konten.
3. **Generator CV** — PDF A4 dibuat dari data database memakai template HTML/CSS dan Puppeteer.

Prinsip arsitektur yang tetap berlaku (`CLAUDE.md`):
- Alur data `pages → features → hooks → services → API`. Untuk sisi publik **hanya isi `src/services/` yang diganti**; bentuk (shape) data yang dikembalikan service tidak berubah.
- Komponen tidak import `data/` langsung; named export kecuali pages; alias `@/`; token warna dari `@theme`; JavaScript tanpa TypeScript.

## 2. Hasil scan: konten hardcoded / mock di `src/`

### 2.1 Entitas konten situs

| # | Sumber | Isi sekarang | Dipakai oleh | Catatan untuk skema |
|---|---|---|---|---|
| A | `src/data/projects.js` | 14 proyek: `id, slug, title, category, type, year, summary, stack[], isFeatured, tone, size` | `projectService` → `SelectedWork`, `ProjectsPage`, `ProjectCard`, `NextProject` | `slug` unik; `type` enum tetap (webapp/dashboard/integration/personal); `tone` ∈ crimson/cobalt/sage/coral/sand/slate/**mono** (mono dipakai proyek "portfolio" tapi tidak ada di typedef); `size` ∈ sm/lg; `year` string; 6 proyek featured (p1–p6). **Urutan menentukan layout "Selected Work" & "proyek berikutnya"** → `sort_order`. + `is_active`; "next project" dihitung hanya dari yang aktif. `stack[]` teks bebas. |
| B | `src/data/projectDetails.js` | Satu entri per slug untuk **semua 14 proyek**: `role, overview, challenge, solution, highlights[]`; `links[]` hanya di typedef | `getProjectBySlug`, `ProjectHeader`, `ProjectStory` | Digabung ke proyek saat dibaca; satu/dua tabel = keputusan database-engineer (daftar tidak perlu membawa teks panjang). |
| C | `projects.js` → `projectTypes` | 5 filter | `FilterChips` | Enum tetap (Q8); "All" hanya konsep UI. |
| D | `src/data/blogPosts.js` | 4 tulisan: `id, slug, title, excerpt, category, publishedAt, readingMinutes, tone` | `blogService` → `BlogPreview`, `BlogPage`, `PostCard`, `PostHeader` | `category_id` → tabel kategori (S); `published_at` otomatis saat pertama aktif; `is_active`; `cover_image` opsional (fallback gradient `tone`); `reading_minutes` dihitung otomatis. `publishedAt: "[date]"` dan judul TODO → di-seed `is_active=false` (Q19). `lib/formatDate.js` mengonsumsi tanggal ini. |
| E | `src/data/blogContent.js` | Array blok per slug: `p`, `h2`, `list{items[]}`, `code{lang,code}`, `quote` | `getPostBySlug` → `PostContent` | JSONB `content` dengan tipe: paragraph, heading (level 2–3), code (language+content), image (upload+caption+alt), quote, list. ⚠ Nama tipe berbeda dari mock → Q33. |
| F | `src/data/content.js` → `about` | `text` dengan penanda `**tebal**` | `getAbout` → `AboutSection` | Dipisah dari bio hero (Q4). Penanda `**…**` tetap didukung. |
| G | `content.js` → `techStack` | 15 item `name, logo` | `getTechStack` → `StackGrid` | `logo` = kunci `TECH_LOGOS` (admin meng-import langsung; logo baru lewat kode — Q9). + `is_active`. Daftar datar; skill CV terpisah (Q22). |
| H | `content.js` → `journey` | 5 entri: `id, kind (Work/Certification/Education), period, title, place, isCurrent` | `getJourney` → `Journey` | **Satu sumber** untuk situs dan CV (Q21). `period` → `start_date`, `end_date` (null = Present) (Q7). + `show_in_cv`, `cv_details` (opsional). + `is_active`. Presisi tampilan (tahun vs bulan) → Q34. Kolom khas education/lokasi → Q42. |
| I | `content.js` → `principles` | 4 item `id ("01"…), title, body` | `getPrinciples` → `HowIWork` | `id` diturunkan dari urutan. + `is_active`. |
| J | `src/constants/site.js` → `SITE` | `BRAND, FULL_NAME, ROLE, ROLES[3], LOCATION, EMAIL, CV_URL, PORTRAIT, PORTRAIT_LIGHT, SOCIALS[3], MARQUEE[5]` | Navbar, Footer, HeroSection, LetsTalk, AboutSection, HomePage — **6 file** | Dibaca langsung dari constants → service baru (mis. `getSiteSettings`). **`CV_URL` dihapus.** `MARQUEE` **tetap di kode** (Q4). Bio hero jadi field sendiri. Kontak (termasuk telepon — admin-only) dikelola admin. |
| S | — (baru) | Kategori blog | `PostHeader`, `BlogPage` | Tabel terkelola dengan menu admin (Q8). Contoh awal dari mock: Backend, Frontend, DevOps. |
| T | — (baru) | `users` (satu baris, kolom `role` enum satu nilai `ADMIN`), `refresh_tokens` (hash, revoke) | Auth | Akun dibuat seeder dari `.env` (Q2, Q3). Tanpa CRUD user. |

### 2.2 Teks hardcoded di dalam komponen

| Lokasi | Isi | Catatan |
|---|---|---|
| `HeroSection.jsx` | Bio singkat; label "Social media" | Bio hero → field yang bisa diedit (terpisah dari `about.text`). |
| `LetsTalk.jsx` | "Have a project?", "Let's talk"; array `STACK` gambar dekoratif | **Tetap di kode** (Q10). |
| `AboutSection.jsx` | Tombol "Download CV ↓" → `SITE.CV_URL` + `download="…pdf"` hardcoded | **Berubah**: tombol menunjuk endpoint API; nama berkas ditentukan header server (berkas lintas-origin, atribut `download` diabaikan browser). |
| Judul section dan label UI lain | Teks statis | Tetap di kode. Belum diaudit satu per satu — hanya file yang dibaca yang diverifikasi. |

### 2.3 Aset file

| Aset | Rencana |
|---|---|
| Gambar proyek, potret (dark & light), gambar artikel, cover blog | Semua lewat `POST /api/admin/uploads`: jpg/png/webp ≤ 5 MB, magic bytes, diproses ke WebP (EXIF dibuang), nama UUID, disimpan di `portfolio-api/uploads` dan di-serve statis. Konvensi nama `/images/projects/<slug>.jpg` dihentikan. File lama (potret di `public/images/`) dimigrasikan oleh seeder lewat pipeline yang sama. |
| Gambar dekoratif kontak `/images/contact/1-5.jpg` | Tetap di kode/`public/`. |
| CV | **Tidak disimpan sebagai file**; di-generate (2.6). `public/cv/Muhamad-Haidar-Ijlal-CV.pdf` menjadi referensi desain dan **tidak dihapus sampai PM-3**. |

`public/images/projects/` saat ini kosong, jadi semua proyek tampil sebagai placeholder.

### 2.4 Tetap di kode (tidak dipindah ke database)

`src/constants/techLogos.js` (admin memilih kunci), `navigation.js`, `routes.js`, `SITE.MARQUEE`, gambar dekoratif kontak, `TONES` di `ImageFrame`, scene 3D, animasi, tema.

### 2.5 Temuan teknis

1. Service `async` tetapi tidak pernah gagal; `useAsyncData` **tidak punya state error** dan komponen seperti `AboutSection` `return null` saat data kosong. Karena tidak ada fallback (Q17), frontend perlu state error/kosong yang jelas — FE-1.
2. `getProjectBySlug` menghitung "proyek berikutnya" dari urutan array (berputar), `getPostBySlug` mengambil "related" dari array → dipindah ke API/service dan hanya memperhitungkan konten aktif.
3. Layout "Selected Work" berpasangan sm-lg / lg-sm → **urutan + `size` saling terkait**.
4. `package.json` hanya frontend; repo `../portfolio-api` **belum ada** (BE-0).
5. Seeder membaca `src/data/*` yang kemudian dihapus → snapshot data harus disalin ke `portfolio-api` sebelum penghapusan (Q39).
6. Tautan unduh ke `api.domain.com` adalah navigasi GET tingkat atas, sehingga cookie SameSite=Lax tetap terkirim; varian CV lengkap bisa dipanggil lewat tautan biasa tanpa `fetch` lintas-origin.

### 2.6 CV

#### a. Template: dibuat baru
Tidak ada template yang sudah jadi. `public/cv/Muhamad-Haidar-Ijlal-CV.pdf` (2 halaman) adalah **referensi desain**. Template HTML/CSS baru di `portfolio-api/templates/cv/`, semirip mungkin dengan PDF lama (tata letak, urutan section, tipografi). Urutan section mengikuti PDF: header (nama, lokasi, kontak) → About Me → Education → Experience → Project Experience (JMTO) → Personal Project (+ Earlier projects) → Training & Certification → Skill → Languages. Dirender di server dengan Puppeteer; hasil PDF A4, teks bisa diseleksi (ATS-friendly), nama `Muhamad-Haidar-Ijlal-CV.pdf`.

#### b. Data yang terbaca di CV lama

| Bagian CV | Field |
|---|---|
| Header | Nama (huruf kapital), lokasi, nomor telepon, email, tautan GitHub |
| About Me | Satu paragraf polos |
| Education | Periode, jurusan + institusi, IPK, judul skripsi/jurnal |
| Experience | Jabatan, perusahaan, lokasi/negara, periode (MM/YYYY – MM/YYYY|Present), 3–6 bullet |
| Project Experience (JMTO) | Butir: nama proyek (tebal) + deskripsi. Beberapa butir menggabungkan beberapa proyek |
| Personal Project | Butir serupa: Tudos, libsui, GetContact CLI, Others |
| Earlier projects | Sub-judul + 5 butir pendek (tidak ada di `projects.js`) |
| Training & Certification | Judul, penyelenggara, lokasi, periode, bullet |
| Skill | Kelompok berlabel (Backend, Frontend, Database, Tools); Database punya beberapa baris berlabel |
| Languages | Daftar nama bahasa |

(Nomor telepon sengaja tidak dicantumkan di dokumen ini.)

#### c. Pencocokan dengan model

| Kebutuhan CV | Model | Status |
|---|---|---|
| Nama, email, GitHub | `SITE` (J) | Dipakai ulang |
| Nomor telepon | field kontak (K) | **Hanya** keluar lewat endpoint admin dan CV varian lengkap (Q23) |
| Lokasi CV, ringkasan CV | L | Field terpisah dari `about.text`/`LOCATION`? → **Q24** |
| Education, Experience, Certification | **Dilebur ke journey (H)** — `kind` + `show_in_cv` + `cv_details` | Putus (Q21). Kolom IPK/skripsi/lokasi → **Q42**. Presisi periode → **Q34** |
| Bullet khusus CV | `cv_details` (JSONB array string, opsional) | Putus |
| Project Experience / Personal / Earlier | P `cv_project_entries` | **Q26** |
| Skill berkelompok + sub-baris | Q `skill_groups` + `skill_lines` | **Q22** |
| Languages | R | Tingkat kemahiran? → **Q27** |

#### d. Aturan varian
- Satu endpoint, dua varian: **publik** (tanpa telepon) dan **lengkap** (dengan telepon; hanya untuk admin yang login). Mekanisme usulan: `GET /api/cv` dan `GET /api/cv?variant=full` (401 tanpa login) → konfirmasi **Q45**.
- Nomor telepon tidak ada di respons endpoint publik, di isi teks maupun metadata PDF varian publik.
- Varian lengkap: `Cache-Control: no-store`.
- Entri yang masuk CV: `is_active = true` **dan** `show_in_cv = true` (default Q31, belum dikonfirmasi).

## 3. Keputusan yang sudah diambil (sumber: pengguna)

| Q | Keputusan |
|---|---|
| Q1 | Backend repo terpisah `../portfolio-api`; Express.js (JS ESM), PostgreSQL, Prisma; deploy VPS (Puppeteer didukung). |
| Q2 | Satu user admin; kolom `role` satu nilai `ADMIN`; `authorize('ADMIN')` dipasang; akun lewat seeder dari `.env`; ganti password di admin; reset via script CLI; tanpa menu Users/register/lupa password via email. |
| Q3 | JWT access 15 menit + refresh 7 hari di cookie httpOnly (secure di production); refresh ter-hash di DB; tanpa 2FA; `domain.com` + `api.domain.com`, SameSite=Lax; CORS hanya `FRONTEND_URL` dengan credentials; rate limit login. |
| Q4 | Masuk admin: projects, journey/experience, skills/tech stack, about, kontak, blog, data CV. Tetap di kode: `SITE.MARQUEE`, gambar dekoratif. Bio hero dan `about.text` dipisah. |
| Q5 | File di disk server (`portfolio-api/uploads`), di-serve statis; file lama dimigrasikan seeder; CV tidak disimpan sebagai file. |
| Q6 | Artikel = blok JSON di JSONB `content`; editor blok (tambah/hapus/urut); tipe: paragraph, heading 2–3, code (language+content), image (upload+caption+alt), quote, list; syntax highlighting di halaman publik (shiki atau prism-react-renderer); isi code selalu teks. *(nama tipe vs mock → Q33)* |
| Q7 | `start_date` + `end_date` (null = Present); format tampilan di frontend, harus identik ("04/2024 — Present"). *(presisi → Q34)* |
| Q8 | Tipe proyek enum tetap; kategori blog tabel terkelola. |
| Q9 | Admin memilih dari kunci `TECH_LOGOS` (import langsung); logo baru lewat kode. |
| Q10 | Gambar dekoratif kontak tetap di kode. |
| Q11 | Cover blog opsional (fallback gradient `tone`); tanpa tag/pencarian. |
| Q12 | Admin di aplikasi Vite yang sama, `/admin`, lazy-loaded. |
| Q13 | Tidak multi-bahasa; skema tidak perlu disiapkan. |
| Q14 | Tetap `mailto:`; form kontak + inbox = Could. |
| Q15 | Slug bisa diubah selama `is_active=false`, dikunci setelah aktif; nama file upload UUID. |
| Q16 | `readingMinutes` otomatis saat simpan (jumlah kata blok teks / 200). |
| Q17 | `src/data/*` = sumber seed lalu dihapus setelah seed terverifikasi; tanpa fallback; frontend menampilkan error/kosong bila API gagal. |
| Q18 | `is_active=false` = draf untuk semua konten; blog `published_at` otomatis saat pertama aktif; tanpa penjadwalan dan audit log. |
| Q19 | Placeholder di-seed `is_active=false`. |
| Q20 | Tanpa tenggat; backup `pg_dump` harian ke luar server + monitor uptime (task deploy). |
| Q21 | Satu sumber karier (journey/experience) + `show_in_cv` (boolean) + `cv_details` (opsional). |
| Q23 | Dua varian dari endpoint yang sama: publik tanpa telepon; lengkap hanya dari admin (login). |
| Q25 | PDF, A4, teks bisa diseleksi (ATS-friendly), nama `Muhamad-Haidar-Ijlal-CV.pdf`. |
| Q28 | PDF lama ditranskripsikan ke `seed/cv-data.json` (draf); pemilik memeriksa; seed CV dijalankan setelah disetujui. |
| Q30 | Tidak ada template; dibuat ulang di `portfolio-api/templates/cv/` mirip PDF lama; render Puppeteer di server; tombol frontend → endpoint API; PDF lama tidak dihapus sampai template dan data disetujui. |

**Aturan upload** (semua upload gambar): `POST /api/admin/uploads` (multer); tipe dari magic bytes (`file-type`); hanya jpg/png/webp; maks 5 MB; proses ulang ke WebP dengan `sharp` (EXIF dibuang); nama UUID.

**Aturan validasi STRICT** (semua endpoint admin): Zod sumber kebenaran, validasi frontend hanya UX; schema `.strict()`; discriminated union per tipe blok; trim + batas panjang semua teks; slug `^[a-z0-9]+(-[a-z0-9]+)*$`; allowlist bahasa blok code; URL gambar hanya dari server sendiri; batas jumlah blok dan ukuran body; gagal validasi → 422 dengan error per field.

### Asumsi yang masih berlaku (belum dikonfirmasi)

- A8. Satu template, satu bahasa, dua varian privasi (menurut Q13 dan Q23; Q29 dianggap terjawab).
- A10. Endpoint publik hanya mengembalikan `is_active = true`; slug nonaktif → 404.
- A11. Kategori blog yang masih dipakai tidak bisa dihapus (ditolak 409).
- A13. CV memuat entri `is_active=true` dan `show_in_cv=true` untuk kedua varian dan pratinjau admin (default Q31).
- A14. CV di-generate saat diminta; cache dibatalkan saat data berubah (default Q32).
- A15. Teks UI statis (judul section, label tombol) tetap di kode.

## 4. Daftar task

Konvensi: `DB-*` database-engineer, `BE-*` backend-developer, `UX-*` uiux-designer, `FE-*` frontend-developer, `TW-*` technical-writer, `PM-*` pengguna/project-manager. "Butuh" = dependensi. Task selesai hanya bila **semua** kriteria terpenuhi.

### Fase 0 — Keputusan & gerbang persetujuan

**PM-0 · Jawab blocker tersisa (pengguna) — Must**
- Butuh: —
- Selesai bila: Q22, Q24, Q26, Q27, Q34, Q42 (skema), Q40 (BE-0), dan Q33 (BE-4b/FE-6) terjawab; plan diperbarui ke status "Disetujui untuk DB-1".

**PM-2 · Pemilik memeriksa & menyetujui `seed/cv-data.json` (pengguna) — Must**
- Butuh: DB-3b
- Selesai bila: pemilik menandai tiap bagian (header, ringkasan, pendidikan, pengalaman beserta bullet, proyek, sertifikasi, skill, bahasa) benar atau memberi koreksi; versi final disetujui tertulis.

**PM-3 · Pemilik menyetujui hasil PDF baru (template + data) (pengguna) — Must**
- Butuh: BE-10b, DB-3c
- Selesai bila: pemilik membandingkan PDF baru dengan PDF lama dan menyetujui tata letak, urutan section, tipografi, dan isi; persetujuan ini menjadi syarat penghapusan `public/cv/*.pdf`.

### Fase 1 — Database (database-engineer)

**DB-0 · Kontrak data CV dari PDF referensi — Must**
- Butuh: PM-0
- Pekerjaan: definisikan objek data yang dikonsumsi template: bagian, field wajib/opsional, urutan, format tanggal, perbedaan varian publik/lengkap. Hasil → `docs/db/cv-data-contract.md` (lokasi dokumen: Q40).
- Selesai bila: setiap bagian dan baris pada PDF referensi punya sumber kolom/tabel; field yang tidak ada di model terdaftar; kontrak dapat dipakai BE-9 dan BE-10a tanpa menebak.

**DB-1 · Skema Prisma & ERD — Must**
- Butuh: PM-0, DB-0, BE-0
- Pekerjaan: petakan entitas A–J, S, T dan data CV (K, L, P, Q, R) ke model Prisma: enum `Role{ADMIN}`, `users`, `refresh_tokens` (hash, revoke), `blog_categories`, `is_active` di semua konten, `published_at` blog, `start_date`/`end_date`, JSONB `content`, `cover_image` nullable, journey `show_in_cv` + `cv_details`; telepon disimpan di tempat yang tidak diekspos endpoint publik. Constraint (unik `slug`, enum), index (`slug`, `sort_order`, `is_featured`, `is_active`, `published_at`). Tulis alasan keputusan singkat.
- Selesai bila:
  - Setiap field di 2.1 dan 2.6c punya kolom atau alasan tertulis mengapa tidak.
  - `sort_order` ada untuk proyek, tech stack, journey, principles, skill, butir proyek CV, languages.
  - Keputusan Q22, Q24, Q26, Q27, Q34, Q42 tercatat.
  - Skema dapat menghasilkan persis bentuk return `projectService`, `blogService`, `contentService` dan objek data CV dari DB-0 (tabel pemetaan field → kolom).
  - Tidak ada tabel/kolom untuk CRUD user, register, atau role selain `ADMIN`.

**DB-2 · Migration (`prisma migrate`) — Must**
- Butuh: DB-1
- Selesai bila: migrasi berjalan bersih di database **lokal/sementara** dan dapat dibatalkan (reset/migrasi balik) tanpa menyentuh DB nyata tanpa persetujuan; constraint & index sesuai DB-1; tidak ada rahasia di file migrasi.

**DB-3a · Seed non-CV — Must**
- Butuh: DB-2
- Pekerjaan: seed idempotent dari snapshot `src/data/*` dan `src/constants/site.js` (disalin ke `portfolio-api`, Q39); admin dibuat dari `.env`; migrasi gambar lama lewat pipeline `sharp` (WebP, UUID); placeholder (`publishedAt "[date]"`, judul TODO, tahun "TODO cek") di-seed `is_active=false`.
- Selesai bila: setelah seed ada 14 proyek + 14 detailnya, 4 tulisan + blok kontennya, 15 tech stack, 4 principles, pengaturan situs, 3 social links, kategori blog, 1 user admin; menjalankan seed dua kali tidak menggandakan data; tidak ada kredensial di kode atau log.

**DB-3b · Transkripsi PDF lama → `seed/cv-data.json` (draf) — Must**
- Butuh: DB-0, DB-1
- Selesai bila: setiap bagian dan bullet PDF tercatat; berkas diberi penanda "DRAF — menunggu PM-2"; **tidak dijalankan ke database**; nomor telepon tidak ditulis ke dokumen/log selain berkas seed itu sendiri (penanganan berkas: Q44).

**DB-3c · Jalankan seed CV — Must**
- Butuh: DB-2, PM-2
- Selesai bila: data CV masuk ke tabel journey (`show_in_cv`, `cv_details`) dan tabel CV lain sesuai berkas yang **disetujui**; idempotent.

**DB-4 · Verifikasi kesetaraan data — Must**
- Butuh: DB-3a, DB-3c
- Selesai bila: data DB (diserialisasi ke bentuk service) sama dengan mock untuk semua entitas situs, dan data CV sama dengan `cv-data.json` yang disetujui (jumlah bagian, butir, bullet); selisih terdaftar eksplisit. Syarat sebelum `src/data/*` dihapus.

### Fase 2 — Backend (backend-developer, repo `../portfolio-api`)

**BE-0 · Buat repo `../portfolio-api` — Must**
- Butuh: Q40 (akses direktori)
- Selesai bila: struktur route/controller/service/akses-data, `prisma init`, `.env.example`, `.gitignore` (termasuk `.env`, `uploads/`), skrip dev/start; berjalan lokal.

**BE-1 · Konfigurasi runtime — Must**
- Butuh: BE-0, DB-1
- Selesai bila: CORS hanya dari `FRONTEND_URL` dengan `credentials: true`; format error tunggal (kode, pesan, detail per-field; 422 untuk validasi); batas ukuran body; endpoint health; konfigurasi lewat env.

**BE-2 · Autentikasi & otorisasi — Must**
- Butuh: BE-1, DB-2
- Selesai bila: login/logout/refresh sesuai Q3 (cookie httpOnly, `secure` di production, SameSite=Lax); refresh token ter-hash dan dicabut saat logout/ganti password; `authorize('ADMIN')` di semua route admin; rate limit login; endpoint ganti password (butuh password lama); mitigasi CSRF dipilih sesuai Q38; tes untuk 401/403/sukses/refresh/revoke.

**BE-2b · Script CLI reset password — Must**
- Butuh: BE-2
- Selesai bila: skrip mengganti password admin dari terminal server tanpa mengungkap password di log; semua refresh token lama dicabut; terdokumentasi (TW-2).

**BE-3 · Endpoint publik (read-only) — Must**
- Butuh: BE-1, DB-3a
- Cakupan: daftar & detail proyek (+ "next"), tipe proyek, daftar/terbaru/detail blog (+ "related", kategori), about, tech stack, journey, principles, site settings (+ socials; tanpa telepon).
- Selesai bila: tiap endpoint mengembalikan JSON **berbentuk sama** dengan return service terkait (diuji terhadap fixture dari mock); hanya `is_active=true`; slug nonaktif/tak dikenal → 404 standar; urutan mengikuti `sort_order`/tanggal; **tidak ada nomor telepon di respons manapun**.

**BE-4 · Admin CRUD konten situs — Must**
- Butuh: BE-2, BE-3
- Cakupan: projects (+detail), blog posts, tech stack, journey (+ `show_in_cv`, `cv_details`), principles, about, bio hero, kontak/site settings, social links.
- Selesai bila: create/read/update/delete per entitas; semua schema Zod `.strict()` (field tak dikenal ditolak), trim + batas panjang, slug sesuai regex, `logo` ∈ kunci yang diizinkan, URL hanya dari server sendiri; gagal validasi → 422 error per field; slug dapat diubah hanya selama `is_active=false` (Q35); `published_at` terisi otomatis saat pertama diaktifkan; `reading_minutes` dihitung otomatis (Q36); tes kasus valid & tidak valid.

**BE-4b · Schema blok artikel — Must**
- Butuh: BE-4, Q33
- Selesai bila: discriminated union untuk paragraph, heading (level 2–3), code (language dari allowlist — Q37), image (URL hanya dari server sendiri, caption, alt), quote, list; batas jumlah blok dan panjang tiap blok; isi `code` tidak pernah dirender/diproses sebagai HTML; blok tak dikenal ditolak 422; tes tiap tipe.

**BE-4c · CRUD kategori blog — Must**
- Butuh: BE-4
- Selesai bila: CRUD kategori dengan slug unik; kategori yang dipakai tidak bisa dihapus (409, A11); tes.

**BE-5 · Reorder & aktif/nonaktif — Must**
- Butuh: BE-4, BE-8
- Selesai bila: endpoint urut-ulang (batch, atomik) untuk proyek, tech stack, journey, principles, skill, butir proyek CV, languages; toggle `is_active` dan `isFeatured`; perubahan langsung tercermin di endpoint publik dan CV.

**BE-6 · Upload gambar — Must**
- Butuh: BE-2
- Selesai bila: `POST /api/admin/uploads` (multer) menolak selain jpg/png/webp (cek magic bytes, bukan ekstensi/MIME klien) dan file > 5 MB; hasil WebP tanpa EXIF dengan nama UUID; disimpan di `uploads/` dan di-serve statis; berkas yang bukan gambar valid ditolak dengan 422/415 standar; tes untuk file palsu (ekstensi `.jpg` berisi non-gambar), file besar, dan sukses.

**BE-8 · CRUD data CV — Must**
- Butuh: BE-2, DB-2
- Cakupan: ringkasan/lokasi CV (Q24), skill group & baris (Q22), butir proyek CV (Q26), languages (Q27), telepon (admin-only).
- Selesai bila: CRUD per entitas dengan validasi strict; reorder; telepon hanya dikembalikan ke admin terautentikasi; tes.

**BE-9 · Penyusun data CV — Must**
- Butuh: BE-8, DB-0, DB-3c
- Selesai bila: menghasilkan objek data sesuai kontrak DB-0; filter `is_active` dan `show_in_cv`; urutan sesuai `sort_order`; format tanggal "MM/YYYY – Present" (atau sesuai Q34); varian publik **tanpa telepon** (diuji di objek data); bila field wajib kosong → error jelas, bukan CV rusak; tes snapshot terhadap data seed.

**BE-10a · Template HTML/CSS CV — Must**
- Butuh: UX-4, DB-0, Q43
- Pekerjaan: buat `templates/cv/` (HTML + CSS, font di-embed/terpasang) mengikuti spesifikasi UX-4 dan PDF referensi.
- Selesai bila: dirender dengan data seed menghasilkan tata letak, urutan section, dan tipografi yang cocok dengan PDF lama (perbandingan visual berdampingan); bagian kosong ditangani sesuai UX-4; tidak ada skrip eksternal/CDN.

**BE-10b · Render Puppeteer & endpoint CV — Must**
- Butuh: BE-9, BE-10a, BE-2
- Selesai bila:
  - `GET /api/cv` mengembalikan PDF A4; `?variant=full` → 401 tanpa login admin (mekanisme final: Q45).
  - Header `Content-Disposition: attachment; filename="Muhamad-Haidar-Ijlal-CV.pdf"`; varian lengkap `Cache-Control: no-store`.
  - Teks dapat diseleksi dan diekstrak berurutan sesuai urutan baca (diuji dengan ekstraksi teks PDF); karakter khusus ("–", "·", kutip) tampil benar.
  - Varian publik terbukti tidak memuat telepon di isi teks maupun metadata.
  - Mengubah data lalu mengunduh ulang menghasilkan CV baru (A14).
  - Satu instance browser dipakai ulang; ada timeout; kegagalan render → error standar (bukan PDF rusak berstatus 200); tes untuk sukses dan gagal.

**BE-10c · Rate limit endpoint CV — Should (usulan)**
- Butuh: BE-10b
- Selesai bila: permintaan generate dibatasi per IP dan jumlah render bersamaan dibatasi; terukur oleh tes.

**BE-7 · Kontrak API & tes — Must**
- Butuh: BE-3, BE-4, BE-4b, BE-4c, BE-5, BE-6, BE-8, BE-9, BE-10b
- Selesai bila: kontrak (path, metode, payload, respons, kode error, contoh) terdokumentasi untuk **setiap** endpoint termasuk upload dan CV (lokasi dokumen: Q40); tes otomatis lulus; tidak ada perubahan kode frontend `src/`.

**BE-11 · Deploy, backup, monitoring — Must untuk go-live**
- Butuh: BE-1, BE-10b (pemilik task: Q41)
- Selesai bila: aplikasi berjalan di VPS dengan HTTPS (`domain.com` + `api.domain.com`); dependensi Chromium dan font untuk Puppeteer terpasang dan CV diuji **di VPS**; `pg_dump` harian ke lokasi di luar server (tujuan: Q41) dengan retensi; restore diuji sekali; monitor uptime aktif dengan notifikasi; rahasia hanya di env server.

**BE-12 · Form kontak + inbox — Could**
- Butuh: BE-2
- Selesai bila: endpoint publik penerima pesan (validasi strict, rate limit, anti-spam sederhana) dan endpoint admin untuk membaca/menandai pesan. Dikerjakan hanya bila pemilik menaikkan prioritas.

### Fase 3 — Desain (uiux-designer)

**UX-1 · Flow & arsitektur informasi admin — Must** → `docs/design/admin-panel.md`
- Butuh: PM-0
- Selesai bila: peta halaman (login, dashboard, ganti password, tiap entitas situs, kategori blog, data CV, pengaturan situs, media); alur utama (login → edit → simpan → lihat di situs; tambah proyek; tulis artikel dan aktifkan; ubah urutan; edit data CV → generate CV); sesi kedaluwarsa & konfirmasi hapus ditentukan; **tanpa halaman Users**.

**UX-2 · Layout & komponen form — Must**
- Butuh: UX-1
- Selesai bila: layout desktop & mobile; daftar dengan reorder aksesibel; toggle aktif/nonaktif jelas; form proyek (A+B), situs, journey (dengan `show_in_cv`, `cv_details`), tech stack (pemilih logo), kategori blog; **editor blok** (paragraph, heading 2–3, code dengan pemilih bahasa, image dengan upload+caption+alt, quote, list; tambah/hapus/urut); input `**tebal**` untuk about; form data CV; tombol CV publik dan "CV lengkap"; mengikuti gaya monokrom gelap & token `@theme`; komponen `components/common` yang dipakai ulang ditandai.

**UX-3 · State & aksesibilitas — Must**
- Butuh: UX-2, BE-7
- Selesai bila: state loading/kosong/error/validasi per field (dari 422)/sukses/konflik didefinisikan; state generate CV (proses, gagal, berhasil, data belum lengkap); state error API di situs publik (tanpa fallback); fokus keyboard, label, kontras, `prefers-reduced-motion`.

**UX-4 · Spesifikasi desain CV dari PDF referensi — Must** → `docs/design/cv-template.md`
- Butuh: — (dapat dimulai sekarang)
- Selesai bila: tercatat ukuran halaman & margin, hierarki tipografi (ukuran, bobot, gaya miring/tebal), spasi, garis pemisah, tata letak baris (mis. periode rata kanan), bullet, urutan section, aturan pemotongan halaman; cukup rinci agar BE-10a tidak menebak; bagian yang tidak bisa ditiru persis (mis. font) ditandai beserta pengganti yang disarankan.

### Fase 4 — Frontend (frontend-developer)

**FE-1 · Situs publik ke API — Must**
- Butuh: BE-3, BE-7
- Pekerjaan: isi `projectService`, `blogService`, `contentService` dengan fetch ke API (base URL dari env Vite); tambah service site settings dan ganti `SITE.*` langsung di 6 file (Navbar, Footer, HeroSection, LetsTalk, AboutSection, HomePage) — kecuali `MARQUEE`; tambah `error` pada `useAsyncData` dan tampilan error/kosong (tanpa fallback data statis).
- Selesai bila: seluruh halaman publik tampil **identik** dengan versi mock (untuk data aktif); tidak ada import `@/data/` di luar `services/`; API mati menampilkan state error yang jelas, bukan layar putih; bio hero dan about tampil dari dua field berbeda.

**FE-2 · Kerangka admin — Must**
- Butuh: BE-2, UX-2
- Selesai bila: route `/admin` di-lazy-load (bundle publik tidak membesar — diverifikasi lewat ukuran bundle); layout admin terpisah dari `AppShell` publik; login; guard; logout; `fetch` memakai `credentials: 'include'`; refresh otomatis saat access token habis; sesi kedaluwarsa sesuai UX-1; **tidak ada halaman Users**.

**FE-2b · Ganti password — Must**
- Butuh: FE-2, BE-2
- Selesai bila: form (password lama, baru, konfirmasi) dengan error per field; setelah berhasil pengguna diarahkan sesuai UX-1.

**FE-3 · Admin: pengaturan situs & konten tunggal — Must**
- Butuh: FE-2, BE-4
- Cakupan: identitas, roles, lokasi, kontak, socials, bio hero, about.
- Selesai bila: baca → ubah → simpan; error 422 tampil per field; perubahan terlihat di situs publik setelah muat ulang.

**FE-4 · Admin: koleksi berurutan (tech stack, journey, principles) — Must**
- Butuh: FE-3, BE-5
- Selesai bila: tambah/ubah/hapus/urut ulang/aktif-nonaktif; pemilih logo meng-import `TECH_LOGOS` langsung dengan pratinjau `TechLogo`; journey punya `show_in_cv` dan `cv_details`; periode dengan tanggal mulai/selesai (kosong = Present); konfirmasi sebelum hapus.

**FE-5 · Admin: proyek (+ detail) — Must**
- Butuh: FE-4, BE-5, BE-6
- Selesai bila: CRUD proyek dengan seluruh field A+B (highlights & links dinamis); `isFeatured`, `size`, `tone`, urutan, `is_active`; unggah gambar lewat endpoint upload; slug dikunci setelah aktif (field nonaktif dengan penjelasan); pratinjau kartu.

**FE-6c · Admin: kategori blog — Must**
- Butuh: FE-4, BE-4c
- Selesai bila: CRUD kategori; pesan jelas bila kategori masih dipakai.

**FE-6 · Admin: blog + editor blok — Must**
- Butuh: FE-6c, BE-4b, BE-6
- Selesai bila: CRUD tulisan; `is_active`; pilih kategori; cover opsional; editor blok untuk enam tipe (tambah/hapus/urut) menghasilkan JSON yang diterima BE-4b dan **dirender benar oleh `PostContent`** (renderer dipakai ulang; penyesuaian hanya bila Q33 memilih nama tipe baru); blok image mengunggah via endpoint upload; `readingMinutes` ditampilkan hanya-baca; pratinjau artikel.

**FE-6b · Syntax highlighting halaman publik — Should (usulan)**
- Butuh: FE-1
- Selesai bila: blok code dirender dengan highlighter pilihan (Q37) **sebagai teks** (tanpa `dangerouslySetInnerHTML` dari input mentah); highlighter dimuat lazy agar tidak membebani halaman non-blog; bahasa di luar allowlist tampil sebagai teks polos.

**FE-7 · Admin: media — Must**
- Butuh: FE-3, BE-6
- Selesai bila: unggah/ganti potret (dark & light) dan gambar lain; cover blog opsional (Should); gagal-unggah menampilkan pesan jelas (tipe/ukuran). **Tidak ada unggah CV.**

**FE-9 · Admin: data CV — Must**
- Butuh: FE-4, BE-8, UX-2
- Cakupan: ringkasan/lokasi CV, skill group & baris, butir proyek CV, languages, telepon.
- Selesai bila: seluruh entitas CV dapat dibaca, diubah, ditambah, dihapus, diurutkan; error 422 per field; perubahan tercermin di CV yang di-generate (FE-10).

**FE-10 · Tombol CV di situs & admin — Must**
- Butuh: BE-10b, FE-1, FE-9
- Selesai bila: tombol "Download CV" di `AboutSection` mengarah ke `GET {API}/api/cv` (URL dari env/service; atribut `download` dan `SITE.CV_URL` dihapus); di admin tersedia tombol "CV lengkap (dengan telepon)" → `?variant=full` (hanya untuk admin login); state gagal/lambat terlihat oleh pengguna; **tidak ada nomor telepon di bundle publik**; dapat dipakai dengan keyboard.

**FE-8 · Pembersihan & QA akhir — Must**
- Butuh: FE-1…FE-7, FE-9, FE-10, DB-4, PM-3
- Selesai bila: `src/data/*` dihapus **hanya setelah DB-4 lulus**; `public/cv/Muhamad-Haidar-Ijlal-CV.pdf` dihapus **hanya setelah PM-3**; `SITE.CV_URL` dan referensi `/cv/*.pdf` tidak ada; `vite build` sukses tanpa peringatan baru; uji manual alur UX-1 termasuk "ubah data CV → unduh CV baru"; tidak ada rahasia/URL lokal di bundle; `prefers-reduced-motion` tetap dihormati.

**FE-11 · Admin: inbox pesan kontak — Could**
- Butuh: BE-12
- Selesai bila: daftar pesan, tandai dibaca, hapus. Hanya bila BE-12 dikerjakan.

### Fase 5 — Dokumentasi (technical-writer)

**TW-1 · Dokumentasi skema & API — Must**
- Butuh: DB-4, BE-7
- Selesai bila: dokumen skema, kontrak data CV, dan kontrak API konsisten dengan implementasi; diagram relasi terbaca.

**TW-2 · Panduan setup & operasi — Must**
- Butuh: BE-11, FE-8
- Selesai bila: dokumen mencakup prasyarat, env per variabel, migrasi & seed (termasuk gerbang seed CV), menjalankan backend + frontend, deploy VPS (dependensi Chromium/font), **backup & restore `pg_dump`**, monitor uptime, **reset password via CLI**, dan **cara memperbarui template CV** — orang baru bisa menjalankan dari nol hanya dengan dokumen ini.

**TW-3 · Perbarui `CLAUDE.md` & panduan admin — Must**
- Butuh: FE-8
- Selesai bila: Struktur/Alur data di `CLAUDE.md` mencerminkan backend, `features/admin`, status `src/data/` yang baru (dihapus), dan generator CV; panduan singkat admin (tambah proyek, tulis & aktifkan artikel, urut ulang, edit data CV & unduh CV). Perubahan `CLAUDE.md` dikonfirmasi pemilik.

## 5. Ringkasan dependensi

| Task | Butuh |
|---|---|
| PM-0 | — |
| PM-2 | DB-3b |
| PM-3 | BE-10b, DB-3c |
| BE-0 | Q40 |
| DB-0 | PM-0 |
| DB-1 | PM-0, DB-0, BE-0 |
| DB-2 | DB-1 |
| DB-3a | DB-2 |
| DB-3b | DB-0, DB-1 |
| DB-3c | DB-2, PM-2 |
| DB-4 | DB-3a, DB-3c |
| BE-1 | BE-0, DB-1 |
| BE-2 | BE-1, DB-2 |
| BE-2b | BE-2 |
| BE-3 | BE-1, DB-3a |
| BE-4 | BE-2, BE-3 |
| BE-4b | BE-4, Q33 |
| BE-4c | BE-4 |
| BE-5 | BE-4, BE-8 |
| BE-6 | BE-2 |
| BE-8 | BE-2, DB-2 |
| BE-9 | BE-8, DB-0, DB-3c |
| BE-10a | UX-4, DB-0, Q43 |
| BE-10b | BE-9, BE-10a, BE-2 |
| BE-10c | BE-10b |
| BE-7 | BE-3, BE-4, BE-4b, BE-4c, BE-5, BE-6, BE-8, BE-9, BE-10b |
| BE-11 | BE-1, BE-10b |
| BE-12 | BE-2 |
| UX-1 | PM-0 |
| UX-2 | UX-1 |
| UX-3 | UX-2, BE-7 |
| UX-4 | — |
| FE-1 | BE-3, BE-7 |
| FE-2 | BE-2, UX-2 |
| FE-2b | FE-2, BE-2 |
| FE-3 | FE-2, BE-4 |
| FE-4 | FE-3, BE-5 |
| FE-5 | FE-4, BE-5, BE-6 |
| FE-6c | FE-4, BE-4c |
| FE-6 | FE-6c, BE-4b, BE-6 |
| FE-6b | FE-1 |
| FE-7 | FE-3, BE-6 |
| FE-9 | FE-4, BE-8, UX-2 |
| FE-10 | BE-10b, FE-1, FE-9 |
| FE-8 | FE-1 … FE-7, FE-9, FE-10, DB-4, PM-3 |
| FE-11 | BE-12 |
| TW-1 | DB-4, BE-7 |
| TW-2 | BE-11, FE-8 |
| TW-3 | FE-8 |

**Jalur kritis:** PM-0 → DB-1 → DB-2 → DB-3a → BE-3 → BE-4 → BE-5 → BE-7 → FE-1/FE-2 → FE-3 → FE-4 → FE-5/FE-6 → FE-8 → TW-3. Cabang CV: DB-3b → PM-2 → DB-3c → BE-9 → BE-10b → PM-3 → FE-8.
**Dapat dimulai sekarang tanpa menunggu blocker:** UX-4 (spesifikasi desain CV dari PDF referensi). UX-1/UX-2 bisa mulai setelah PM-0.
**Gerbang pemilik:** PM-0, PM-2, PM-3 — task ini menunggu Anda, bukan agent.

## 6. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Bentuk data API berbeda dari service saat ini | Komponen publik ikut diubah | BE-3 diuji terhadap fixture mock; DB-4 verifikasi kesetaraan. |
| Tanpa fallback: API mati = situs publik kosong/error | Pengunjung melihat situs rusak | State error yang jelas (FE-1, UX-3); monitor uptime (BE-11). |
| Hasil render CV berbeda dari PDF lama (font, jarak, jumlah halaman) | CV tidak layak pakai | UX-4 spesifikasi rinci; Q43 font; PM-3 persetujuan; PDF lama dipertahankan sampai disetujui. |
| Chromium/Puppeteer di VPS: dependensi sistem, font, memori | Render gagal atau berbeda dari lokal | Uji di VPS sebelum PM-3 (BE-11); satu instance dipakai ulang; timeout; rate limit (BE-10c). |
| Nomor telepon bocor lewat endpoint publik, isi/metadata PDF publik, bundle frontend, repo/log | Privasi | Telepon hanya di endpoint admin dan varian lengkap; tes eksplisit (BE-3, BE-9, BE-10b, FE-10); Q44 untuk `seed/cv-data.json`. |
| Nama berkas sama untuk varian publik dan lengkap | CV lengkap tak sengaja terkirim | Varian lengkap hanya lewat admin dengan label jelas (UX-2, FE-10). |
| Cookie auth lintas subdomain tanpa proteksi CSRF | Request tidak sah | BE-2 wajib memilih mitigasi (Q38). |
| Seeder membaca `src/data/*` yang kemudian dihapus | Seed tidak bisa diulang | Salin snapshot ke `portfolio-api` sebelum FE-8 (Q39). |
| Backup di server yang sama / restore tidak pernah diuji | Data hilang | BE-11: salin ke luar server, uji restore sekali. |
| Upload gambar: file berbahaya/EXIF/ukuran | Keamanan, privasi | Magic bytes, WebP re-encode via `sharp`, batas 5 MB, nama UUID (BE-6). |
| Editor blok & input `**tebal**` rumit | FE-6 membengkak | UX-2 menentukan kerumitan lebih dulu. |
| Detail proyek/CV memuat info internal perusahaan (komentar di `projectDetails.js` menyebut IP/kredensial sengaja tidak dicantumkan) | Admin memudahkan kebocoran tak sengaja | Catatan peringatan di form (UX-2). |
| Agent bekerja dari `portfolio-v2` tetapi backend di `../portfolio-api` (belum ada) | Agent tidak bisa mengakses/menulis repo backend | Q40: izin akses direktori tambahan sebelum BE-0. |

## 7. Pertanyaan terbuka

**[BLOCKER]** menahan tahap yang disebut. Setiap pertanyaan menyertakan saran PM — saran bukan keputusan; balas "ikuti saran PM" untuk menerima semuanya.

### Menahan DB-1 (skema)
- **Q22 [BLOCKER]** Skill CV berkelompok (Backend/Frontend/Database/Tools, ada sub-baris) dibuat terpisah dari tech stack berlogo di situs? *Saran:* terpisah — tabel `skill_groups` + baris berlabel.
- **Q24 [BLOCKER]** Ringkasan CV dan lokasi CV ("Karawang, Jawa Barat") jadi field sendiri, terpisah dari `about.text` dan `LOCATION`? *Saran:* field terpisah.
- **Q26 [BLOCKER]** Butir "Project Experience / Personal Project / Earlier projects" dikelola sebagai daftar CV terpisah, atau diturunkan dari tabel proyek? *Saran:* daftar terpisah dengan tautan opsional ke proyek situs.
- **Q27 [BLOCKER]** Languages cukup nama bahasa, atau perlu tingkat kemahiran? *Saran:* cukup nama.
- **Q34 [BLOCKER]** Periode: `start_date`/`end_date` tidak cukup untuk format "identik" — journey sekarang punya "2018 — 2022" (tahun saja) dan "09/2021 — 10/2021" (bulan). Perlu kolom presisi (year/month)? *Saran:* `date_precision` per entri.
- **Q42 [BLOCKER]** Dengan satu tabel journey (Q21), data khas education (IPK, judul skripsi) dan lokasi (experience, certification) tidak punya kolom. Kolom terstruktur (`location`, `gpa`, `thesis`) atau diisi lewat `cv_details`? *Saran:* kolom terstruktur; `cv_details` khusus bullet.

### Menahan BE-0 / BE-4b / FE-6
- **Q40 [BLOCKER untuk BE-0]** Agent bekerja dari `portfolio-v2` sedangkan backend di `../portfolio-api` (belum ada). Perlu izin akses direktori tambahan. Dokumen `docs/db` dan `docs/api` ditaruh di repo mana? *Saran:* dokumen rencana/desain tetap di `portfolio-v2/docs`; dokumen skema dan API di `portfolio-api/docs`.
- **Q33 [BLOCKER untuk BE-4b/FE-6]** Jawaban Q6 menyebut "format sama seperti mock", tetapi tipe yang disebut berbeda (mock: `p`, `h2`, `code{lang,code}`; baru: `paragraph`, `heading` + level, `code{language,content}`). Pakai nama mock (+ `h3`, `image`), atau nama baru (renderer `PostContent` dan seed perlu disesuaikan)? *Saran:* nama baru, dengan satu langkah transform di seeder dan penyesuaian renderer.

### Tidak menahan (default dipakai bila tidak dijawab)
- **Q35** "Dikunci setelah aktif": terkunci selamanya setelah pernah aktif, atau hanya selama aktif? *Saran:* terkunci selamanya setelah pernah aktif.
- **Q36** Blok mana yang dihitung untuk `readingMinutes` dan pembulatannya? *Saran:* paragraph, heading, list, quote; code dan caption tidak dihitung; dibulatkan ke atas, minimal 1.
- **Q37** Highlighter: shiki atau prism-react-renderer? Allowlist bahasa (mock memakai http, json, text, bash, nginx, js)? *Saran:* serahkan pilihan highlighter ke frontend-developer dengan syarat lazy-load; allowlist = bahasa mock + `jsx`, `sql`, `yaml`, `html`, `css`.
- **Q38** Mitigasi CSRF untuk cookie auth lintas subdomain (SameSite=Lax)? *Saran:* wajib header kustom pada request mengubah data + cek `Origin`.
- **Q39** Snapshot `src/data/*` disalin ke `portfolio-api` sebagai sumber seed; seeder juga butuh path ke `portfolio-v2/public/images` untuk potret. Setuju?
- **Q41** Siapa mengerjakan deploy, backup `pg_dump` harian, dan monitor uptime (tidak ada agent DevOps)? Tujuan backup dan alat monitor? *Saran:* backend-developer + technical-writer; tujuan dan alat ditentukan pemilik.
- **Q43** Font CV: PDF lama tampak memakai Calibri (berlisensi, tidak ada di VPS). *Saran:* Carlito (metrik sama, open source), di-embed di template.
- **Q44** `seed/cv-data.json` berisi nomor telepon: apakah repo `portfolio-api` privat? *Saran:* berkas di-gitignore atau repo dipastikan privat; telepon masuk lewat `.env`.
- **Q45** Mekanisme varian CV: `GET /api/cv` (publik) dan `GET /api/cv?variant=full` (401 tanpa login admin), nama berkas sama untuk keduanya — benar?
- **Q31 / Q32** Default A13 dan A14 (lihat bagian 3). Beri tahu bila ingin lain.

### Sudah terjawab
Q1–Q21, Q23, Q25, Q28, Q30 (lihat bagian 3). Q29 dianggap terjawab oleh Q13 dan Q23 (A8).

## 8. Definisi selesai fitur

- Semua task Must di bagian 4 memenuhi kriteria selesainya (Should/Could sesuai keputusan pemilik).
- Situs publik tampil sama dengan sebelum migrasi dan membaca seluruh kontennya dari API; `src/data/*` sudah dihapus setelah DB-4 lulus.
- Pemilik dapat mengelola seluruh konten pada lingkup Q4 — termasuk data CV — lewat admin tanpa mengubah kode.
- CV yang diunduh dari situs dibuat dari database dengan template di `portfolio-api/templates/cv/`, disetujui pemilik (PM-3), dan `public/cv/*.pdf` sudah dihapus setelah persetujuan itu.
- Varian publik tidak memuat nomor telepon; varian lengkap hanya untuk admin yang login.
- Tidak ada rahasia di repo; endpoint admin tidak dapat diakses tanpa autentikasi; semua input admin lolos validasi strict (422 per field).
- Backup harian ke luar server dan monitor uptime aktif.
- Dokumentasi (TW-1…TW-3) sesuai kondisi akhir.
