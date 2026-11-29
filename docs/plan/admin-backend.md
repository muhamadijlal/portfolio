# Rencana: Backend & Admin Panel Portfolio

Status: **rev. 10 — SEMUA TASK LOKAL SELESAI; PM-3 disetujui, PDF lama dihapus; BE-11/TW-2 ditunda (Q41); BE-12/FE-11 (Could) tidak dikerjakan; UX-3 tidak diperlukan.** (sebelumnya: DRAF rev. 9 — PM-2 disetujui (Q55); DB-3c, FE-9 berjalan. (rev. 8: — BE-0, DB-0, UX-4, DB-1, DB-2 selesai (migration diterapkan ke `portfolio_dev`, terverifikasi: 10 tabel, 7 enum, 16 CHECK, FK cascade/restrict). Berjalan: DB-3a, DB-3b, BE-1, UX-1.**
Dibuat oleh: project-manager · Diperbarui: 2026-11-29
Alur kerja: project-manager → database-engineer → backend-developer → uiux-designer → frontend-developer → technical-writer (sesuai `CLAUDE.agents.md`).

Legenda prioritas: **Must** = wajib agar fitur selesai · **Should** = penting, boleh menyusul · **Could** = opsional. Prioritas yang tidak disebut pengguna adalah **usulan PM** (ditandai "usulan").

## Riwayat revisi

- **rev. 1** — scan konten hardcoded, task awal.
- **rev. 2** — CV di-generate dari database, bukan file statis.
- **rev. 3** — keputusan Q1–Q20 dimasukkan: backend di `../portfolio-api` (Express/Prisma/PostgreSQL), auth satu admin, aturan upload & validasi strict, `is_active`, deploy/backup; prioritas MoSCoW.
- **rev. 4** — jawaban Q21, Q23, Q25, Q28, Q30: tidak ada template CV; dibuat ulang sebagai HTML/CSS di `portfolio-api/templates/cv/` dari PDF lama (referensi desain), render Puppeteer di server. Satu sumber karier (`show_in_cv`, `cv_details`). Dua varian CV. Seed CV digerbang persetujuan pemilik.
- **rev. 5** — jawaban Q22, Q24, Q26, Q27, Q33, Q34, Q40, Q42 dan prinsip **tanpa tabel CV terpisah**: data CV memakai tabel yang sudah ada (`journey`, `projects`, `tech_stack`, pengaturan situs) + `show_in_cv` + kolom khusus CV. Tipe blok artikel memakai nama mock. Periode presisi bulan. Repo `../portfolio-api` sudah ada (masih kosong); dokumen skema dan API di sana. Tabel/task CV terpisah (`skill_groups`, `cv_project_entries`, `languages`) dihapus dari rencana. Pertanyaan baru: Q46, Q47.
- **rev. 6** — jawaban Q46 (opsi A), Q47 (pendidikan tahun saja), keseragaman teks situs/CV, data pribadi CV publik. BE-0 dan DB-0 selesai.
- **rev. 7** — ERD DB-1 disetujui; Q35, Q44, Q50–Q52.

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
| A | `src/data/projects.js` | 14 proyek: `id, slug, title, category, type, year, summary, stack[], isFeatured, tone, size` | `projectService` → `SelectedWork`, `ProjectsPage`, `ProjectCard`, `NextProject` | `slug` unik; `type` enum tetap (webapp/dashboard/integration/personal); `tone` ∈ crimson/cobalt/sage/coral/sand/slate/**mono** (mono dipakai proyek "portfolio" tapi tidak ada di typedef); `size` ∈ sm/lg; `year` string; 6 proyek featured (p1–p6). **Urutan menentukan layout "Selected Work" & "proyek berikutnya"** → `sort_order`. + `is_active`; "next project" dihitung hanya dari yang aktif. `stack[]` teks bebas. + `show_in_cv` dan kolom khusus CV (Q26, detail → Q46). |
| B | `src/data/projectDetails.js` | Satu entri per slug untuk **semua 14 proyek**: `role, overview, challenge, solution, highlights[]`; `links[]` hanya di typedef | `getProjectBySlug`, `ProjectHeader`, `ProjectStory` | Digabung ke proyek saat dibaca; satu/dua tabel = keputusan database-engineer (daftar tidak perlu membawa teks panjang). |
| C | `projects.js` → `projectTypes` | 5 filter | `FilterChips` | Enum tetap (Q8); "All" hanya konsep UI. |
| D | `src/data/blogPosts.js` | 4 tulisan: `id, slug, title, excerpt, category, publishedAt, readingMinutes, tone` | `blogService` → `BlogPreview`, `BlogPage`, `PostCard`, `PostHeader` | `category_id` → tabel kategori (S); `published_at` otomatis saat pertama aktif; `is_active`; `cover_image` opsional (fallback gradient `tone`); `reading_minutes` dihitung otomatis. `publishedAt: "[date]"` dan judul TODO → di-seed `is_active=false` (Q19). `lib/formatDate.js` mengonsumsi tanggal ini. |
| E | `src/data/blogContent.js` | Array blok per slug, `type` ∈ `p {text}`, `h2 {text}`, `list {items[]}`, `code {lang, code}`, `quote {text}`; `p`/`list` mendukung `` `kode inline` `` | `getPostBySlug` → `PostContent` | JSONB `content`. **Nama tipe sama dengan mock (Q33)**; ditambah dua tipe baru: `h3 {text}` dan `image {src, alt, caption}`. Seed tidak perlu transform. Renderer `PostContent` perlu mendukung `h3` dan `image` (FE-6). |
| F | `src/data/content.js` → `about` | `text` dengan penanda `**tebal**` | `getAbout` → `AboutSection` | Dipisah dari bio hero (Q4). Penanda `**…**` tetap didukung. |
| G | `content.js` → `techStack` | 15 item `name, logo` | `getTechStack` → `StackGrid` | `logo` = kunci `TECH_LOGOS` (admin meng-import langsung; logo baru lewat kode — Q9). + `is_active`. + `show_in_cv` dan kolom khusus CV untuk skill CV (Q22, detail → Q46). |
| H | `content.js` → `journey` | 5 entri: `id, kind (Work/Certification/Education), period, title, place, isCurrent` | `getJourney` → `Journey` | **Satu sumber** untuk situs dan CV (Q21). `period` → `start_date`, `end_date` (null = Present; `isCurrent` diturunkan darinya) (Q7), **presisi bulan** (Q34). + `show_in_cv`, `cv_details` (bullet saja). + kolom terstruktur `location`, `gpa`, `thesis` (Q42). + `is_active`. Catatan: judul situs "Informatics Engineering · GPA 3.70" menyatukan jurusan dan IPK → pemetaan kolom → teks situs ditentukan DB-1. Entri pendidikan di mock hanya bertahun ("2018 — 2022") → bulan dibutuhkan (Q47). |
| I | `content.js` → `principles` | 4 item `id ("01"…), title, body` | `getPrinciples` → `HowIWork` | `id` diturunkan dari urutan. + `is_active`. |
| J | `src/constants/site.js` → `SITE` | `BRAND, FULL_NAME, ROLE, ROLES[3], LOCATION, EMAIL, CV_URL, PORTRAIT, PORTRAIT_LIGHT, SOCIALS[3], MARQUEE[5]` | Navbar, Footer, HeroSection, LetsTalk, AboutSection, HomePage — **6 file** | Dibaca langsung dari constants → service baru (mis. `getSiteSettings`). **`CV_URL` dihapus.** `MARQUEE` **tetap di kode** (Q4). Bio hero jadi field sendiri. Pengaturan situs juga memuat field khusus CV: `phone` (admin-only), `cv_summary`, `cv_location`, `cv_languages` (Q24, Q27). |
| S | — (baru) | Kategori blog | `PostHeader`, `BlogPage` | Tabel terkelola dengan menu admin (Q8). Contoh awal dari mock: Backend, Frontend, DevOps. |
| T | — (baru) | `users` (satu baris, kolom `role` enum satu nilai `ADMIN`), `refresh_tokens` (hash, revoke) | Auth | Akun dibuat seeder dari `.env` (Q2, Q3). Tanpa CRUD user. |

Tidak ada entitas CV terpisah: semua data CV hidup di baris A, G, H, J di atas.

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
4. `package.json` hanya frontend. Repo `../portfolio-api` **sudah ada tetapi kosong** (hanya `git init`); `docs/` di dalamnya belum ada (BE-0, DB-1).
5. Seeder membaca `src/data/*` yang kemudian dihapus → snapshot data harus disalin ke `portfolio-api` sebelum penghapusan (Q39).
6. Tautan unduh ke `api.domain.com` adalah navigasi GET tingkat atas, sehingga cookie SameSite=Lax tetap terkirim; varian CV lengkap bisa dipanggil lewat tautan biasa tanpa `fetch` lintas-origin.
7. **Selisih data CV vs tabel yang ada** (hasil pembacaan PDF lama dan mock; dasar Q46):
   - Skill CV yang tidak ada di 15 tech stack: CodeIgniter, Prisma, Sequelize, Java, REST API, WebSocket, JavaScript, Bootstrap, HTML5, CSS, MariaDB; ditambah tiga baris Database berbentuk kalimat (Design, Querying, Integration) dan label "RDBMS".
   - Butir proyek CV yang menggabungkan beberapa proyek situs: "Travoy Park & TMII Dashboard" (p7+p8) dan "Face Recognition Dashboard, Monitoring Apps, Kartu Dinas" (p9+p10+p6).
   - Butir CV tanpa padanan proyek situs: GetContact CLI, "Others", dan 5 butir "Earlier projects". Sebaliknya p13 (Node.js Starter Pack) dan p14 (portfolio) tidak ada di CV.
   - Urutan CV tidak sama dengan urutan layout situs (mis. "Selected Work" memakai pasangan sm/lg).
8. Teks CV dan situs berbeda untuk entri yang sama (mis. sertifikasi: "Junior Web Developer Certification" vs "Junior Web Developer Training and Certification"; tempat: "BPPTIK Kominfo · Bekasi" vs "BPPTIK KOMINFO | Bekasi, West Java"). DB-0 mendaftarnya; keputusan teks mana yang dipakai untuk CV tidak diambil PM.

### 2.6 CV

#### a. Template: dibuat baru
Tidak ada template yang sudah jadi. `public/cv/Muhamad-Haidar-Ijlal-CV.pdf` (2 halaman) adalah **referensi desain**. Template HTML/CSS baru di `portfolio-api/templates/cv/`, semirip mungkin dengan PDF lama (tata letak, urutan section, tipografi). Urutan section mengikuti PDF: header (nama, lokasi, kontak) → About Me → Education → Experience → Project Experience (JMTO) → Personal Project (+ Earlier projects) → Training & Certification → Skill → Languages. Dirender di server dengan Puppeteer; hasil PDF A4, teks bisa diseleksi (ATS-friendly), nama `Muhamad-Haidar-Ijlal-CV.pdf`.

#### b. Data yang terbaca di CV lama

| Bagian CV | Field |
|---|---|
| Header | Nama (huruf kapital), lokasi, nomor telepon, email, tautan GitHub |
| About Me | Satu paragraf polos |
| Education | Periode, jurusan + institusi, IPK, judul skripsi/jurnal |
| Experience | Jabatan, perusahaan, lokasi/negara, periode (MM/YYYY – MM/YYYY\|Present), 3–6 bullet |
| Project Experience (JMTO) | Butir: nama proyek (tebal) + deskripsi. Beberapa butir menggabungkan beberapa proyek |
| Personal Project | Butir serupa: Tudos, libsui, GetContact CLI, Others |
| Earlier projects | Sub-judul + 5 butir pendek (tidak ada di `projects.js`) |
| Training & Certification | Judul, penyelenggara, lokasi, periode, bullet |
| Skill | Kelompok berlabel (Backend, Frontend, Database, Tools); Database punya beberapa baris berlabel |
| Languages | Daftar nama bahasa |

(Nomor telepon sengaja tidak dicantumkan di dokumen ini.)

#### c. Pencocokan dengan model (prinsip: tabel yang ada + `show_in_cv` + kolom khusus CV, tanpa tabel CV terpisah)

| Kebutuhan CV | Tempat penyimpanan | Status |
|---|---|---|
| Nama, email, GitHub | Pengaturan situs (J) | Dipakai ulang |
| Nomor telepon | Pengaturan situs, `phone` | **Hanya** keluar lewat endpoint admin dan CV varian lengkap (Q23) |
| Lokasi CV, ringkasan CV | Pengaturan situs: `cv_location`, `cv_summary` — terpisah dari `LOCATION` dan `about.text` | Putus (Q24) |
| Languages | Pengaturan situs: `cv_languages` (daftar nama bahasa, urutan = urutan daftar; tanpa tingkat kemahiran) | Putus (Q27) |
| Education, Experience, Certification | `journey` + `show_in_cv` + `cv_details` (bullet) + `location`, `gpa`, `thesis` | Putus (Q21, Q42); periode presisi bulan (Q34); bulan pendidikan → Q47 |
| Project Experience / Personal Project / Earlier projects | `projects` + `show_in_cv` + kolom khusus CV | Prinsip putus (Q26); **penanganan baris khusus-CV dan butir gabungan → Q46** |
| Skill berkelompok + baris berlabel | `tech_stack` + `show_in_cv` + kolom khusus CV | Prinsip putus (Q22); **penanganan skill di luar tech stack → Q46** |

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
| Q6 | Artikel = blok JSON di JSONB `content`; editor blok (tambah/hapus/urut); tipe: paragraf, heading 2–3, code (bahasa + isi), image (upload + caption + alt), quote, list; syntax highlighting di halaman publik (shiki atau prism-react-renderer); isi code selalu teks. **Nama tipe: lihat Q33.** |
| Q7 | `start_date` + `end_date` (null = Present); format tampilan di frontend, harus identik ("04/2024 — Present"). **Presisi: lihat Q34.** |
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
| Q22 | **Prinsip CV (pengguna): pakai tabel yang sudah ada + `show_in_cv` dan field khusus CV, tanpa tabel CV terpisah.** Skill CV: `tech_stack` + `show_in_cv` + kolom khusus CV. Saran PM semula (tabel `skill_groups` + baris) **digantikan** prinsip ini. Penanganan skill yang tidak ada di tech stack → Q46. |
| Q23 | Dua varian dari endpoint yang sama: publik tanpa telepon; lengkap hanya dari admin (login). |
| Q24 | Ringkasan CV dan lokasi CV = field sendiri (`cv_summary`, `cv_location`) di pengaturan situs, terpisah dari `about.text` dan `LOCATION`. |
| Q25 | PDF, A4, teks bisa diseleksi (ATS-friendly), nama `Muhamad-Haidar-Ijlal-CV.pdf`. |
| Q26 | Prinsip CV berlaku: butir proyek CV memakai tabel `projects` + `show_in_cv` + kolom khusus CV, **bukan** daftar terpisah. Butir gabungan dan butir tanpa padanan → Q46. |
| Q27 | Languages = nama bahasa saja, disimpan sebagai `cv_languages` di pengaturan situs (bukan tabel). |
| Q28 | PDF lama ditranskripsikan ke `seed/cv-data.json` (draf); pemilik memeriksa; seed CV dijalankan setelah disetujui. |
| Q30 | Tidak ada template; dibuat ulang di `portfolio-api/templates/cv/` mirip PDF lama; render Puppeteer di server; tombol frontend → endpoint API; PDF lama tidak dihapus sampai template dan data disetujui. |
| Q33 | Tipe blok artikel memakai **nama yang sama dengan mock**: `p`, `h2`, `list {items}`, `code {lang, code}`, `quote {text}`; tambahan `h3 {text}` dan `image {src, alt, caption}`. Seeder tanpa transform; renderer `PostContent` ditambah `h3` dan `image`. |
| Q34 | Periode presisi **bulan** untuk semua entri; `start_date`/`end_date` bertipe tanggal (disimpan tanggal 1 bulan itu); tanpa kolom `date_precision`; tampilan seragam "MM/YYYY — MM/YYYY" atau "— Present". |
| Q40 | Repo `../portfolio-api` sudah dibuat dan direktori sudah ditambahkan ke sesi agent. Dokumen skema: `../portfolio-api/docs/database.md`; dokumentasi API: `../portfolio-api/docs/api.md`. Dokumen rencana dan desain tetap di `portfolio-v2/docs`. |
| Q42 | Kolom terstruktur `location`, `gpa`, `thesis` di `journey`; `cv_details` khusus bullet pencapaian. |
| Q46 | **Opsi A**: baris khusus-CV di tabel yang sama. `show_in_site` (default true) + `cv_sort_order` di `tech_stack` dan `projects`; butir gabungan = satu baris khusus-CV (`show_in_site=false`) dan proyek asalnya `show_in_cv=false`; `tech_stack.logo` nullable; endpoint publik memfilter `show_in_site`; admin punya filter Situs / CV / Keduanya. |
| Q47 | Pendidikan tampil **tahun saja** di situs dan CV ("2018 – 2022"). Kolom tetap tanggal: bulan asli bila diketahui, bila tidak Januari (mulai) / Desember (selesai) — bulan tidak tampil. Pengecualian FE-1 menjadi: periode pendidikan memakai en dash "2018 – 2022". |
| Q48 | Satu versi teks untuk situs dan CV: "Informatics Engineering", "Universitas Buana Perjuangan Karawang", "Karawang, West Java"; judul sertifikasi mengikuti versi PDF lama (pemilik belum memberi teks dari sertifikat; bisa dikoreksi di PM-2). |
| Q49 | CV publik menampilkan email, kota/provinsi, dan GitHub seperti PDF lama, tanpa alamat lengkap. Telepon hanya di varian admin (Q23). |

| Q50 | ERD & skema DB-1 **disetujui** (2026-11-29). Jangan pernah `prisma db push`; selalu `prisma migrate`, CHECK/singleton sebagai SQL manual di migration. |
| Q51 | BE-1/BE-2: saat ganti password, hapus/cabut semua refresh token milik user. |
| Q52 | Format tampilan journey berdasarkan `kind`: Education "YYYY – YYYY" + "jurusan · GPA x"; Certification "place · location"; Work seperti mock. Tampilan situs publik harus identik dengan mock. |
| Q35 | Slug terkunci hanya selama `is_active = true` (default, dikonfirmasi). Tanpa penanda "pernah aktif". |
| Q44 | Repo `portfolio-api` **privat untuk sekarang**; akan dibuka publik setelah backend selesai dan direview. `.env` dan `seed/cv-data.json` di-gitignore dan tidak pernah di-commit. **Syarat sebelum dibuka publik:** audit riwayat commit (semua branch) untuk secret/telepon yang pernah ter-commit; bila ada, bersihkan riwayat dan rotasi secret. Ditambahkan ke checklist go-live (BE-11). |

| Q53 | **Mode cepat** (2026-11-29): koordinator lanjut sesuai dependensi tanpa menunggu persetujuan, kecuali PM-2, PM-3, penghapusan file/data, perubahan "Keputusan arsitektur", dan pertanyaan WAJIB. Commit per task setelah lolos verifikasi; tidak pernah meng-commit `.env` atau `seed/cv-data.json`. Subagent paralel bila folder berbeda. Pertanyaan non-blocker dikumpulkan dan dilaporkan sekaligus. |
| Q54 | `location` sertifikasi = "Bekasi" (situs identik dengan mock sesuai Q52; "West Java" tidak ada di CV untuk sertifikasi — koreksi lewat PM-2 bila mau). Bulan pendidikan 01/2018 dan 12/2022. Rollback hanya lewat `down.sql` lokal. (Default koordinator; dapat dikoreksi.) |

| Q55 | **PM-2 disetujui** (2026-11-29, tertulis oleh pemilik: "PM-2: setujui semua, ikuti saran"): `seed/cv-data.json` disetujui sebagaimana adanya; semua pertanyaan di kunci `_questions` dijawab dengan nilai yang sudah ada di berkas (saran = default draf): `cv_location` "Karawang, Jawa Barat"; kalimat "over 3 years" tetap; telepon, email, GitHub tetap; judul CV berbeda dari judul situs dibiarkan (`cv_title` terpisah); butir gabungan tetap digabung; butir Earlier tetap apa adanya (tanpa dipecah/diterjemahkan); p13 dan p14 tidak masuk CV; 11 skill tambahan hanya di CV; urutan CV mengikuti PDF; lokasi kerja "Indonesia" tetap; nama sistem internal (SMT/ATT/AGS-KTS) tetap. **Dua penyesuaian oleh koordinator agar konsisten dengan keputusan pemilik yang lebih dulu:** (a) lokasi sertifikasi = "Bekasi" (bukan "Bekasi, West Java") agar situs identik dengan mock (Q52/Q54); (b) `thesis` disimpan judul saja, awalan "Thesis & Journal:" ditambah template (UX-4). Judul sertifikasi: sesuai jawaban pemilik sebelumnya ("satu versi untuk situs dan CV… ikuti versi PDF lama") = "Junior Web Developer Training and Certification" untuk situs dan CV — **selisih yang disengaja dari mock, dicatat untuk DB-4/FE-1**. `place` tetap "BPPTIK Kominfo" (ejaan situs). |

| Q56 | (2026-11-29) **Q41 ditunda** sampai pemilik siap deploy; BE-11 tidak menahan penyelesaian lokal. `cv_location` = **"Karawang, West Java"**. **K-1:** teks tautan GitHub di CV = `github.com/muhamadijlal` (tampilan tanpa skema), link ke URL lengkap. **PM-3:** jawaban pemilik masih berbentuk "[Disetujui / Kalibrasi: …]" (belum dipilih) → `public/cv/*.pdf` TIDAK dihapus; FE-8 jalan tanpa langkah itu. `start-agents.bat` ditambahkan ke `.gitignore` portfolio-v2. |

| Q57 | (2026-11-29) Usulan `CLAUDE.md` (TW-3) disetujui semua, dengan syarat: `GET /api/cv?variant=full` tanpa login → 401 (bukan fallback ke varian publik; sudah demikian di BE-10b dan diuji) dan hapus permanen wajib didahului dialog konfirmasi (sudah: semua penghapusan admin lewat `DeleteDialog`). Dikonfirmasi: telepon hanya di Pengaturan CV dan CV lengkap; Q31, Q38, Q45, hapus tanpa undo, reorder tanpa seret, peringatan `db:seed:cv`. Tidak dikonfirmasi eksplisit: alt wajib blok gambar (A17) — tidak dimasukkan ke `CLAUDE.md`. **PM-3 masih berbentuk "[Disetujui / Kalibrasi: ...]" → PDF lama TIDAK dihapus.** |

| Q58 | (2026-11-29) **A17 disetujui:** blok `image` — `alt` wajib, `caption` opsional (sudah ditegakkan backend dan editor; kini tercatat di `CLAUDE.md`). **PM-3 disetujui** (hasil PDF baru + data); `public/cv/Muhamad-Haidar-Ijlal-CV.pdf` dihapus (`git rm`, pulih dari riwayat git) dan FE-8 tuntas. **UX-3 tidak diperlukan** (state/aksesibilitas sudah dicakup UX-1/UX-2 dan implementasi). `docs/smoke-test.md` (20–30 butir paling berisiko) dibuat. |

| Q59 | (2026-11-29) **Mengubah Q6** (disetujui pemilik, "ya" atas rencana): artikel ditulis dengan **editor TipTap** (satu editor untuk seluruh artikel; node terbatas p, h2, h3, list, code+language, quote, image; marks bold, italic, inline code, link https). Penyimpanan tetap **blok JSON tanpa HTML**; format inline ditambahkan sebagai `marks` opsional pada `p`, `quote`, dan item `list` (`[{type, from, to, href?}]`, offset UTF-16 pada `text`; tanpa migrasi DB). Blok tanpa `marks` = bentuk lama (backtick di-parse); blok ber-`marks` (boleh `[]`) = teks polos. Link hanya `https://` (tolak `javascript:`, `data:`, `http:`, `//`, `mailto:`, kredensial, spasi; ≤2048; tak boleh tumpang tindih; maks 100 marks/blok). Cakupan field: **hanya isi artikel blog**; `aboutText` dan `overview/challenge/solution` proyek ditunda (butuh kolom/migrasi), `cvSummary`/`cv_details` tidak (template PDF). Reorder blok: Alt+↑/↓ dan tombol toolbar (tanpa seret). Perubahan UI admin yang menyertai: ukuran compact admin saja (ukuran `adm`/`AdminButton`; 44px di mobile) dan fokus halus 1px berwarna `ink` khusus `[data-admin]`. |

**Aturan upload** (semua upload gambar): `POST /api/admin/uploads` (multer); tipe dari magic bytes (`file-type`); hanya jpg/png/webp; maks 5 MB; proses ulang ke WebP dengan `sharp` (EXIF dibuang); nama UUID.

**Aturan validasi STRICT** (semua endpoint admin): Zod sumber kebenaran, validasi frontend hanya UX; schema `.strict()`; discriminated union per tipe blok; trim + batas panjang semua teks; slug `^[a-z0-9]+(-[a-z0-9]+)*$`; allowlist bahasa blok code; URL gambar hanya dari server sendiri; batas jumlah blok dan ukuran body; gagal validasi → 422 dengan error per field.

### Asumsi yang masih berlaku (belum dikonfirmasi)

- A8. Satu template, satu bahasa, dua varian privasi (menurut Q13 dan Q23; Q29 dianggap terjawab).
- A10. Endpoint publik hanya mengembalikan `is_active = true`; slug nonaktif → 404. (Filter tambahan untuk baris khusus-CV bergantung Q46.)
- A11. Kategori blog yang masih dipakai tidak bisa dihapus (ditolak 409).
- A13. CV memuat entri `is_active=true` dan `show_in_cv=true` untuk kedua varian dan pratinjau admin (default Q31).
- A14. CV di-generate saat diminta; cache dibatalkan saat data berubah (default Q32).
- A15. Teks UI statis (judul section, label tombol) tetap di kode.
- A16. Kontrak data CV (DB-0) ditulis sebagai bagian di `../portfolio-api/docs/database.md`, bukan berkas terpisah (Q40 hanya menyebut dua dokumen).
- A17. Blok `image`: `src` wajib dari server sendiri, `alt` wajib (aksesibilitas), `caption` opsional. Usulan PM — belum dikonfirmasi; dicatat di `api.md` oleh BE-4b.

## 4. Daftar task

Konvensi: `DB-*` database-engineer, `BE-*` backend-developer, `UX-*` uiux-designer, `FE-*` frontend-developer, `TW-*` technical-writer, `PM-*` pengguna/project-manager. "Butuh" = dependensi. Task selesai hanya bila **semua** kriteria terpenuhi.

### Fase 0 — Keputusan & gerbang persetujuan

**PM-0 · Jawab blocker skema (pengguna) — Must**
- Butuh: —
- Selesai bila: Q46 terjawab; plan diperbarui ke status "Disetujui untuk DB-1". (Q47 menahan DB-3a, bukan PM-0.)

**PM-2 · Pemilik memeriksa & menyetujui `seed/cv-data.json` (pengguna) — Must**
- Butuh: DB-3b
- Selesai bila: pemilik menandai tiap bagian (header, ringkasan, pendidikan, pengalaman beserta bullet, proyek, sertifikasi, skill, bahasa) benar atau memberi koreksi; versi final disetujui tertulis.

**PM-3 · Pemilik menyetujui hasil PDF baru (template + data) (pengguna) — Must**
- Butuh: BE-10b, DB-3c
- Selesai bila: pemilik membandingkan PDF baru dengan PDF lama dan menyetujui tata letak, urutan section, tipografi, dan isi; persetujuan ini menjadi syarat penghapusan `public/cv/*.pdf`.

### Fase 1 — Database (database-engineer)

**DB-0 · Kontrak data CV dari PDF referensi — Must**
- Butuh: — (dapat dimulai sekarang; tidak menunggu Q46)
- Pekerjaan: definisikan objek data yang dikonsumsi template: bagian, field wajib/opsional, urutan, format tanggal (MM/YYYY), perbedaan varian publik/lengkap. Petakan **setiap bagian dan baris PDF** ke kolom pada tabel yang ada (`journey`, `projects`, `tech_stack`, pengaturan situs) sesuai 2.6c. Daftar **selisih** (butir/skill tanpa baris, butir gabungan, perbedaan teks situs vs CV — 2.5 butir 7–8) sebagai masukan untuk Q46. Hasil → bagian "Kontrak data CV" di `../portfolio-api/docs/database.md` (A16).
- Selesai bila: setiap bagian dan baris pada PDF referensi punya sumber kolom/tabel atau tercantum di daftar selisih; tidak ada tabel CV terpisah di usulan; kontrak dapat dipakai BE-9 dan BE-10a tanpa menebak (bagian yang bergantung Q46 ditandai).

**DB-1 · Skema Prisma & ERD — Must**
- Butuh: PM-0, DB-0, BE-0
- Pekerjaan: petakan entitas A–J, S, T ke model Prisma: enum `Role{ADMIN}`, `users`, `refresh_tokens` (hash, revoke), `blog_categories`, `is_active` di semua konten, `published_at` blog, JSONB `content`, `cover_image` nullable. `journey`: `start_date`/`end_date` bertipe tanggal presisi bulan (tanpa `date_precision`), `location`, `gpa`, `thesis`, `show_in_cv`, `cv_details` (bullet). `projects` dan `tech_stack`: `show_in_cv` + kolom khusus CV sesuai jawaban Q46. Pengaturan situs: `phone` (tidak diekspos endpoint publik), `cv_summary`, `cv_location`, `cv_languages`. Constraint (unik `slug`, enum), index (`slug`, `sort_order`, `is_featured`, `is_active`, `published_at`). Tulis alasan keputusan singkat. Hasil → `../portfolio-api/docs/database.md`.
- Selesai bila:
  - Setiap field di 2.1 dan 2.6c punya kolom atau alasan tertulis mengapa tidak.
  - `sort_order` ada untuk proyek, tech stack, journey, principles (plus urutan khusus CV bila Q46 memutuskan demikian).
  - Keputusan Q22, Q24, Q26, Q27, Q34, Q42, Q46 tercatat.
  - **Tidak ada tabel CV terpisah** (tanpa `skill_groups`, `cv_project_entries`, `languages`).
  - Skema dapat menghasilkan persis bentuk return `projectService`, `blogService`, `contentService` (tabel pemetaan field → kolom; `period` dan `isCurrent` diturunkan dari `start_date`/`end_date`; judul pendidikan situs dari jurusan + `gpa`) dan objek data CV dari DB-0.
  - Tidak ada tabel/kolom untuk CRUD user, register, atau role selain `ADMIN`.

**DB-2 · Migration (`prisma migrate`) — Must**
- Butuh: DB-1
- Selesai bila: migrasi berjalan bersih di database **lokal/sementara** dan dapat dibatalkan (reset/migrasi balik) tanpa menyentuh DB nyata tanpa persetujuan; constraint & index sesuai DB-1; tidak ada rahasia di file migrasi.

**DB-3a · Seed non-CV — Must**
- Butuh: DB-2, Q47
- Pekerjaan: seed idempotent dari snapshot `src/data/*` dan `src/constants/site.js` (disalin ke `portfolio-api`, Q39); admin dibuat dari `.env`; migrasi gambar lama lewat pipeline `sharp` (WebP, UUID); blok artikel disalin apa adanya (nama tipe sama, Q33); periode journey diisi bulan (entri pendidikan sesuai jawaban Q47); placeholder (`publishedAt "[date]"`, judul TODO, tahun "TODO cek") di-seed `is_active=false`.
- Selesai bila: setelah seed ada 14 proyek + 14 detailnya, 4 tulisan + blok kontennya, 15 tech stack, 5 journey, 4 principles, pengaturan situs, 3 social links, kategori blog, 1 user admin; menjalankan seed dua kali tidak menggandakan data; tidak ada kredensial di kode atau log.

**DB-3b · Transkripsi PDF lama → `seed/cv-data.json` (draf) — Must**
- Butuh: DB-0, DB-1
- Selesai bila: setiap bagian dan bullet PDF tercatat dalam bentuk sesuai kolom DB-1 (journey: `cv_details`, `location`, `gpa`, `thesis`; proyek/skill: kolom khusus CV; pengaturan situs: `cv_summary`, `cv_location`, `cv_languages`); berkas diberi penanda "DRAF — menunggu PM-2"; **tidak dijalankan ke database**; nomor telepon tidak ditulis ke dokumen/log selain berkas seed itu sendiri (penanganan berkas: Q44).

**DB-3c · Jalankan seed CV — Must**
- Butuh: DB-2, PM-2
- Selesai bila: data CV masuk ke kolom CV pada `journey`, `projects`, `tech_stack`, dan pengaturan situs sesuai berkas yang **disetujui**; idempotent; tidak ada tabel CV baru.

**DB-4 · Verifikasi kesetaraan data — Must**
- Butuh: DB-3a, DB-3c
- Selesai bila: data DB (diserialisasi ke bentuk service) sama dengan mock untuk semua entitas situs, dan data CV sama dengan `cv-data.json` yang disetujui (jumlah bagian, butir, bullet); selisih terdaftar eksplisit — **selisih yang sudah diketahui: `period` entri pendidikan berubah dari "2018 — 2022" ke format bulan (Q34/Q47)**. Syarat sebelum `src/data/*` dihapus.

### Fase 2 — Backend (backend-developer, repo `../portfolio-api`)

**BE-0 · Lengkapi repo `../portfolio-api` — Must**
- Butuh: — (dapat dimulai sekarang; repo sudah ada, hanya `git init`)
- Selesai bila: struktur route/controller/service/akses-data, `prisma init`, `.env.example`, `.gitignore` (termasuk `.env`, `uploads/`), folder `docs/`, skrip dev/start; berjalan lokal.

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
- Selesai bila: tiap endpoint mengembalikan JSON yang, setelah dipetakan oleh service frontend, **berbentuk sama** dengan return service saat ini (diuji terhadap fixture dari mock); khusus journey, API mengirim `start_date`/`end_date` dan `period`/`isCurrent` disusun di service frontend (Q7); hanya `is_active=true` (dan filter baris khusus-CV sesuai Q46); slug nonaktif/tak dikenal → 404 standar; urutan mengikuti `sort_order`/tanggal; blok artikel dikirim dengan nama tipe mock (Q33); **tidak ada nomor telepon di respons manapun**, dan field khusus CV tidak bocor ke respons publik kecuali memang dipakai situs.

**BE-4 · Admin CRUD konten situs — Must**
- Butuh: BE-2, BE-3
- Cakupan: projects (+detail, +`show_in_cv` dan kolom khusus CV), blog posts, tech stack (+`show_in_cv` dan kolom khusus CV), journey (+ `show_in_cv`, `cv_details`, `location`, `gpa`, `thesis`), principles, about, bio hero, kontak/site settings, social links.
- Selesai bila: create/read/update/delete per entitas; semua schema Zod `.strict()` (field tak dikenal ditolak), trim + batas panjang, slug sesuai regex, `logo` ∈ kunci yang diizinkan, URL hanya dari server sendiri; periode divalidasi (`end_date` ≥ `start_date`, bulan valid); gagal validasi → 422 error per field; slug dapat diubah hanya selama `is_active=false` (Q35); `published_at` terisi otomatis saat pertama diaktifkan; `reading_minutes` dihitung otomatis (Q36); tes kasus valid & tidak valid.

**BE-4b · Schema blok artikel — Must**
- Butuh: BE-4
- Selesai bila: discriminated union pada `type` untuk `p {text}`, `h2 {text}`, `h3 {text}`, `list {items[]}`, `code {lang, code}`, `quote {text}`, `image {src, alt, caption}` (nama sama dengan mock, Q33); `lang` dari allowlist (Q37); `image.src` hanya dari server sendiri (aturan alt/caption: A17); batas jumlah blok dan panjang tiap blok; isi `code` tidak pernah dirender/diproses sebagai HTML; blok/tipe tak dikenal ditolak 422; konten mock lolos validasi tanpa transform; tes tiap tipe.

**BE-4c · CRUD kategori blog — Must**
- Butuh: BE-4
- Selesai bila: CRUD kategori dengan slug unik; kategori yang dipakai tidak bisa dihapus (409, A11); tes.

**BE-5 · Reorder & aktif/nonaktif — Must**
- Butuh: BE-4, BE-8
- Selesai bila: endpoint urut-ulang (batch, atomik) untuk proyek, tech stack, journey, principles (dan urutan khusus CV bila Q46 memutuskan demikian); toggle `is_active`, `isFeatured`, dan `show_in_cv`; perubahan langsung tercermin di endpoint publik dan CV.

**BE-6 · Upload gambar — Must**
- Butuh: BE-2
- Selesai bila: `POST /api/admin/uploads` (multer) menolak selain jpg/png/webp (cek magic bytes, bukan ekstensi/MIME klien) dan file > 5 MB; hasil WebP tanpa EXIF dengan nama UUID; disimpan di `uploads/` dan di-serve statis; berkas yang bukan gambar valid ditolak dengan 422/415 standar; tes untuk file palsu (ekstensi `.jpg` berisi non-gambar), file besar, dan sukses.

**BE-8 · Pengaturan CV (field di pengaturan situs) — Must**
- Butuh: BE-2, DB-2
- Cakupan: `cv_summary`, `cv_location`, `cv_languages`, `phone` (admin-only). Kolom CV pada journey/projects/tech stack ditangani BE-4. **Tidak ada endpoint CRUD untuk entitas CV terpisah.**
- Selesai bila: baca/ubah per field dengan validasi strict (422 per field; `cv_languages` = daftar nama berurutan dengan batas jumlah dan panjang); telepon hanya dikembalikan ke admin terautentikasi; tes.

**BE-9 · Penyusun data CV — Must**
- Butuh: BE-8, DB-0, DB-3c
- Selesai bila: menghasilkan objek data sesuai kontrak DB-0 dari `journey`, `projects`, `tech_stack`, dan pengaturan situs; filter `is_active` dan `show_in_cv`; urutan sesuai `sort_order` (atau urutan khusus CV, Q46); format tanggal "MM/YYYY – Present" (Q34); varian publik **tanpa telepon** (diuji di objek data); bila field wajib kosong → error jelas, bukan CV rusak; tes snapshot terhadap data seed.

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
- Selesai bila: kontrak (path, metode, payload, respons, kode error, contoh) terdokumentasi di `../portfolio-api/docs/api.md` untuk **setiap** endpoint termasuk upload dan CV; tes otomatis lulus; tidak ada perubahan kode frontend `src/`.

**BE-11 · Deploy, backup, monitoring — Must untuk go-live**
- Butuh: BE-1, BE-10b (pemilik task: Q41)
- Selesai bila: **sebelum repo `portfolio-api` dibuka publik, riwayat commit diaudit untuk secret dan nomor telepon (Q44)**; aplikasi berjalan di VPS dengan HTTPS (`domain.com` + `api.domain.com`); dependensi Chromium dan font untuk Puppeteer terpasang dan CV diuji **di VPS**; `pg_dump` harian ke lokasi di luar server (tujuan: Q41) dengan retensi; restore diuji sekali; monitor uptime aktif dengan notifikasi; rahasia hanya di env server.

**BE-12 · Form kontak + inbox — Could**
- Butuh: BE-2
- Selesai bila: endpoint publik penerima pesan (validasi strict, rate limit, anti-spam sederhana) dan endpoint admin untuk membaca/menandai pesan. Dikerjakan hanya bila pemilik menaikkan prioritas.

### Fase 3 — Desain (uiux-designer)

**UX-1 · Flow & arsitektur informasi admin — Must** → `docs/design/admin-panel.md`
- Butuh: PM-0
- Selesai bila: peta halaman (login, dashboard, ganti password, tiap entitas situs, kategori blog, pengaturan CV, pengaturan situs, media); alur utama (login → edit → simpan → lihat di situs; tambah proyek; tulis artikel dan aktifkan; ubah urutan; edit data CV → generate CV); sesi kedaluwarsa & konfirmasi hapus ditentukan; **tanpa halaman Users**; ditentukan cara admin membedakan baris khusus-CV dari konten situs sesuai Q46.

**UX-2 · Layout & komponen form — Must**
- Butuh: UX-1
- Selesai bila: layout desktop & mobile; daftar dengan reorder aksesibel; toggle aktif/nonaktif jelas; form proyek (A+B, termasuk `show_in_cv` + bagian khusus CV), situs, journey (`show_in_cv`, `cv_details`, `location`, `gpa`, `thesis`, periode bulan), tech stack (pemilih logo, `show_in_cv`, bagian khusus CV), kategori blog; **editor blok** (`p`, `h2`, `h3`, `code` dengan pemilih bahasa, `image` dengan upload+caption+alt, `quote`, `list`; tambah/hapus/urut); input `**tebal**` untuk about; form pengaturan CV (ringkasan, lokasi, bahasa, telepon); tombol CV publik dan "CV lengkap"; mengikuti gaya monokrom gelap & token `@theme`; komponen `components/common` yang dipakai ulang ditandai.

**UX-3 · State & aksesibilitas — Must**
- Butuh: UX-2, BE-7
- Selesai bila: state loading/kosong/error/validasi per field (dari 422)/sukses/konflik didefinisikan; state generate CV (proses, gagal, berhasil, data belum lengkap); state error API di situs publik (tanpa fallback); fokus keyboard, label, kontras, `prefers-reduced-motion`.

**UX-4 · Spesifikasi desain CV dari PDF referensi — Must** → `docs/design/cv-template.md`
- Butuh: — (dapat dimulai sekarang)
- Selesai bila: tercatat ukuran halaman & margin, hierarki tipografi (ukuran, bobot, gaya miring/tebal), spasi, garis pemisah, tata letak baris (mis. periode rata kanan), bullet, urutan section, aturan pemotongan halaman; cukup rinci agar BE-10a tidak menebak; bagian yang tidak bisa ditiru persis (mis. font) ditandai beserta pengganti yang disarankan.

### Fase 4 — Frontend (frontend-developer)

**FE-1 · Situs publik ke API — Must**
- Butuh: BE-3, BE-7
- Pekerjaan: isi `projectService`, `blogService`, `contentService` dengan fetch ke API (base URL dari env Vite); tambah service site settings dan ganti `SITE.*` langsung di 6 file (Navbar, Footer, HeroSection, LetsTalk, AboutSection, HomePage) — kecuali `MARQUEE`; susun `period` dan `isCurrent` journey dari `start_date`/`end_date` ("MM/YYYY — MM/YYYY" atau "— Present"); tambah `error` pada `useAsyncData` dan tampilan error/kosong (tanpa fallback data statis).
- Selesai bila: seluruh halaman publik tampil **identik** dengan versi mock (untuk data aktif) — **satu pengecualian yang disetujui: periode entri pendidikan memakai format bulan (Q34)**; tidak ada import `@/data/` di luar `services/`; API mati menampilkan state error yang jelas, bukan layar putih; bio hero dan about tampil dari dua field berbeda.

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
- Selesai bila: tambah/ubah/hapus/urut ulang/aktif-nonaktif; pemilih logo meng-import `TECH_LOGOS` langsung dengan pratinjau `TechLogo`; tech stack punya `show_in_cv` dan kolom khusus CV; journey punya `show_in_cv`, `cv_details`, `location`, `gpa`, `thesis`; periode dengan pemilih bulan (kosong = Present); konfirmasi sebelum hapus.

**FE-5 · Admin: proyek (+ detail) — Must**
- Butuh: FE-4, BE-5, BE-6
- Selesai bila: CRUD proyek dengan seluruh field A+B (highlights & links dinamis); `isFeatured`, `size`, `tone`, urutan, `is_active`, `show_in_cv` + kolom khusus CV; unggah gambar lewat endpoint upload; slug dikunci setelah aktif (field nonaktif dengan penjelasan); pratinjau kartu.

**FE-6c · Admin: kategori blog — Must**
- Butuh: FE-4, BE-4c
- Selesai bila: CRUD kategori; pesan jelas bila kategori masih dipakai.

**FE-6 · Admin: blog + editor blok — Must**
- Butuh: FE-6c, BE-4b, BE-6
- Selesai bila: CRUD tulisan; `is_active`; pilih kategori; cover opsional; editor blok untuk tujuh tipe (`p`, `h2`, `h3`, `list`, `code`, `quote`, `image`; tambah/hapus/urut) menghasilkan JSON yang diterima BE-4b; **`PostContent` dirender benar untuk semua tujuh tipe** (renderer saat ini, menurut typedef `blogContent.js`, hanya mengenal lima — `h3` dan `image` ditambahkan; frontend-developer memverifikasi kondisi aktualnya); blok image mengunggah via endpoint upload; `readingMinutes` ditampilkan hanya-baca; pratinjau artikel.

**FE-6b · Syntax highlighting halaman publik — Should (usulan)**
- Butuh: FE-1
- Selesai bila: blok code dirender dengan highlighter pilihan (Q37) **sebagai teks** (tanpa `dangerouslySetInnerHTML` dari input mentah); highlighter dimuat lazy agar tidak membebani halaman non-blog; bahasa di luar allowlist tampil sebagai teks polos.

**FE-7 · Admin: media — Must**
- Butuh: FE-3, BE-6
- Selesai bila: unggah/ganti potret (dark & light) dan gambar lain; cover blog opsional (Should); gagal-unggah menampilkan pesan jelas (tipe/ukuran). **Tidak ada unggah CV.**

**FE-9 · Admin: pengaturan CV — Must**
- Butuh: FE-4, FE-5, BE-8, UX-2
- Cakupan: `cv_summary`, `cv_location`, `cv_languages`, `phone`. Field CV pada journey, proyek, dan tech stack dikerjakan di FE-4/FE-5.
- Selesai bila: field dapat dibaca dan diubah; daftar bahasa dapat ditambah/dihapus/diurutkan; error 422 per field; perubahan tercermin di CV yang di-generate (FE-10).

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
- Selesai bila: `../portfolio-api/docs/database.md` (termasuk kontrak data CV dan diagram relasi) dan `../portfolio-api/docs/api.md` konsisten dengan implementasi; diagram relasi terbaca.

**TW-2 · Panduan setup & operasi — Must**
- Butuh: BE-11, FE-8
- Selesai bila: dokumen mencakup prasyarat, env per variabel, migrasi & seed (termasuk gerbang seed CV), menjalankan backend + frontend, deploy VPS (dependensi Chromium/font), **backup & restore `pg_dump`**, monitor uptime, **reset password via CLI**, dan **cara memperbarui template CV** — orang baru bisa menjalankan dari nol hanya dengan dokumen ini.

**TW-3 · Perbarui `CLAUDE.md` & panduan admin — Must**
- Butuh: FE-8
- Selesai bila: Struktur/Alur data di `CLAUDE.md` mencerminkan backend, `features/admin`, status `src/data/` yang baru (dihapus), dan generator CV; ringkasan keputusan di `CLAUDE.md` disesuaikan dengan rev. 5 (nama tipe blok `p/h2/h3/list/code/quote/image` menggantikan "paragraph, heading level 2–3…"; periode presisi bulan; satu sumber data CV mencakup journey, proyek, dan tech stack, bukan hanya riwayat karier); panduan singkat admin (tambah proyek, tulis & aktifkan artikel, urut ulang, edit data CV & unduh CV). Perubahan `CLAUDE.md` dikonfirmasi pemilik.

## 5. Ringkasan dependensi

| Task | Butuh |
|---|---|
| PM-0 | — |
| PM-2 | DB-3b |
| PM-3 | BE-10b, DB-3c |
| BE-0 | — |
| DB-0 | — |
| DB-1 | PM-0, DB-0, BE-0 |
| DB-2 | DB-1 |
| DB-3a | DB-2, Q47 |
| DB-3b | DB-0, DB-1 |
| DB-3c | DB-2, PM-2 |
| DB-4 | DB-3a, DB-3c |
| BE-1 | BE-0, DB-1 |
| BE-2 | BE-1, DB-2 |
| BE-2b | BE-2 |
| BE-3 | BE-1, DB-3a |
| BE-4 | BE-2, BE-3 |
| BE-4b | BE-4 |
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
| FE-9 | FE-4, FE-5, BE-8, UX-2 |
| FE-10 | BE-10b, FE-1, FE-9 |
| FE-8 | FE-1 … FE-7, FE-9, FE-10, DB-4, PM-3 |
| FE-11 | BE-12 |
| TW-1 | DB-4, BE-7 |
| TW-2 | BE-11, FE-8 |
| TW-3 | FE-8 |

**Jalur kritis:** PM-0 → DB-1 → DB-2 → DB-3a → BE-3 → BE-4 → BE-5 → BE-7 → FE-1/FE-2 → FE-3 → FE-4 → FE-5/FE-6 → FE-8 → TW-3. Cabang CV: DB-3b → PM-2 → DB-3c → BE-9 → BE-10b → PM-3 → FE-8.
**Dapat dimulai sekarang tanpa menunggu blocker:** BE-0, DB-0, UX-4. UX-1/UX-2 bisa mulai setelah PM-0.
**Gerbang pemilik:** PM-0 (Q46), Q47, PM-2, PM-3 — task ini menunggu Anda, bukan agent.

## 6. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Bentuk data API berbeda dari service saat ini | Komponen publik ikut diubah | BE-3 diuji terhadap fixture mock; DB-4 verifikasi kesetaraan. |
| Tanpa fallback: API mati = situs publik kosong/error | Pengunjung melihat situs rusak | State error yang jelas (FE-1, UX-3); monitor uptime (BE-11). |
| Baris khusus-CV (skill/butir proyek yang tidak ada di situs) tercampur dengan konten situs di tabel yang sama | Konten CV tampil di situs publik atau urutan layout situs rusak | Keputusan Q46 (penanda tampil-di-situs, urutan CV terpisah); filter di endpoint publik diuji (BE-3); pembeda jelas di admin (UX-1/UX-2). |
| Periode entri yang hanya bertahun diberi bulan tebakan | Data karier di situs/CV tidak akurat | Q47: bulan berasal dari pemilik; diperiksa di PM-2. |
| Hasil render CV berbeda dari PDF lama (font, jarak, jumlah halaman) | CV tidak layak pakai | UX-4 spesifikasi rinci; Q43 font; PM-3 persetujuan; PDF lama dipertahankan sampai disetujui. |
| Chromium/Puppeteer di VPS: dependensi sistem, font, memori | Render gagal atau berbeda dari lokal | Uji di VPS sebelum PM-3 (BE-11); satu instance dipakai ulang; timeout; rate limit (BE-10c). |
| Nomor telepon bocor lewat endpoint publik, isi/metadata PDF publik, bundle frontend, repo/log | Privasi | Telepon hanya di endpoint admin dan varian lengkap; tes eksplisit (BE-3, BE-9, BE-10b, FE-10); Q44 untuk `seed/cv-data.json`. |
| Nama berkas sama untuk varian publik dan lengkap | CV lengkap tak sengaja terkirim | Varian lengkap hanya lewat admin dengan label jelas (UX-2, FE-10). |
| Cookie auth lintas subdomain tanpa proteksi CSRF | Request tidak sah | BE-2 wajib memilih mitigasi (Q38). |
| Seeder membaca `src/data/*` yang kemudian dihapus | Seed tidak bisa diulang | Salin snapshot ke `portfolio-api` sebelum FE-8 (Q39). |
| Backup di server yang sama / restore tidak pernah diuji | Data hilang | BE-11: salin ke luar server, uji restore sekali. |
| Upload gambar: file berbahaya/EXIF/ukuran | Keamanan, privasi | Magic bytes, WebP re-encode via `sharp`, batas 5 MB, nama UUID (BE-6). |
| Editor blok & input `**tebal**` rumit | FE-6 membengkak | UX-2 menentukan kerumitan lebih dulu. |
| Renderer `PostContent` belum mendukung `h3` dan `image` | Artikel baru tampil rusak | Ditambahkan di FE-6; diverifikasi dengan artikel contoh memuat semua tipe. |
| Detail proyek/CV memuat info internal perusahaan (komentar di `projectDetails.js` menyebut IP/kredensial sengaja tidak dicantumkan) | Admin memudahkan kebocoran tak sengaja | Catatan peringatan di form (UX-2). |

## 7. Pertanyaan terbuka

**[BLOCKER]** menahan tahap yang disebut. Setiap pertanyaan menyertakan saran PM — saran bukan keputusan; balas "ikuti saran PM" untuk menerima semuanya.

### Menahan DB-1 (skema)
- **Q46 [BLOCKER]** Prinsip "tanpa tabel CV terpisah" meninggalkan data CV yang tidak punya baris di tabel situs (2.5 butir 7): skill di luar 15 tech stack beserta tiga baris Database berbentuk kalimat; dua butir proyek gabungan; GetContact CLI, "Others", dan 5 "Earlier projects"; serta urutan CV yang berbeda dari urutan situs. Bagaimana menyimpannya?
  - **Opsi A — baris khusus-CV di tabel yang sama.** Tambah `show_in_site` (default true) di `tech_stack` dan `projects`; baris khusus-CV `show_in_site=false` (`logo` nullable bila `show_in_site=false`). Butir gabungan = satu baris khusus-CV, dan proyek asalnya (p7, p8, p9, p10, p6) `show_in_cv=false`. Tambah `cv_sort_order` agar urutan CV terlepas dari layout situs. Kolom khusus CV (nama final ditentukan DB-1): proyek — bagian CV (JMTO/Personal/Earlier), judul CV, deskripsi CV; skill — grup (Backend/Frontend/Database/Tools), label baris, teks baris. *Konsekuensi:* admin menampilkan baris campuran (perlu filter/penanda); endpoint publik wajib memfilter `show_in_site`.
  - **Opsi B — kolom JSONB di pengaturan situs** (mis. `cv_extra_projects`, `cv_skills`) hanya untuk konten yang tidak punya baris; entri yang punya padanan tetap memakai `show_in_cv`. Tidak ada baris campuran di tabel situs. *Konsekuensi:* konten CV diedit di dua tempat dan urutan CV mengikuti daftar JSONB.
  - *Saran PM:* **Opsi A** — satu mekanisme untuk semua entri CV, paling sesuai prinsip "tabel yang sudah ada + `show_in_cv`".

### Menahan DB-3a (seed)
- **Q47 [BLOCKER untuk DB-3a]** Q34 mewajibkan bulan, tetapi entri pendidikan hanya bertahun ("2018 — 2022") di mock dan di PDF CV. Berapa bulan mulai dan lulusnya? PM tidak menebak. *Saran:* pemilik memberikan bulan; bila tidak diketahui pasti, pemilik memilih nilai yang boleh dipakai (mis. bulan resmi masuk/lulus dari ijazah).

### Tidak menahan (default dipakai bila tidak dijawab)
- **Q35** "Dikunci setelah aktif": terkunci selamanya setelah pernah aktif, atau hanya selama aktif? *Saran:* terkunci selamanya setelah pernah aktif.
- **Q36** Blok mana yang dihitung untuk `readingMinutes` dan pembulatannya? *Saran:* `p`, `h2`, `h3`, `list`, `quote`; `code` dan caption tidak dihitung; dibulatkan ke atas, minimal 1.
- **Q37** Highlighter: shiki atau prism-react-renderer? Allowlist bahasa (mock memakai http, json, text, bash, nginx, js)? *Saran:* serahkan pilihan highlighter ke frontend-developer dengan syarat lazy-load; allowlist = bahasa mock + `jsx`, `sql`, `yaml`, `html`, `css`.
- **Q38** Mitigasi CSRF untuk cookie auth lintas subdomain (SameSite=Lax)? *Saran:* wajib header kustom pada request mengubah data + cek `Origin`.
- **Q39** Snapshot `src/data/*` disalin ke `portfolio-api` sebagai sumber seed; seeder juga butuh path ke `portfolio-v2/public/images` untuk potret. Setuju?
- **Q41** Siapa mengerjakan deploy, backup `pg_dump` harian, dan monitor uptime (tidak ada agent DevOps)? Tujuan backup dan alat monitor? *Saran:* backend-developer + technical-writer; tujuan dan alat ditentukan pemilik.
- **Q43** Font CV: PDF lama tampak memakai Calibri (berlisensi, tidak ada di VPS). *Saran:* Carlito (metrik sama, open source), di-embed di template.
- **Q44** `seed/cv-data.json` berisi nomor telepon: apakah repo `portfolio-api` privat? *Saran:* berkas di-gitignore atau repo dipastikan privat; telepon masuk lewat `.env`.
- **Q45** Mekanisme varian CV: `GET /api/cv` (publik) dan `GET /api/cv?variant=full` (401 tanpa login admin), nama berkas sama untuk keduanya — benar?
- **Q31 / Q32** Default A13 dan A14 (lihat bagian 3). Beri tahu bila ingin lain.

### Sudah terjawab
Q1–Q28, Q30, Q33, Q34, Q40, Q42 (lihat bagian 3). Q29 dianggap terjawab oleh Q13 dan Q23 (A8).

## 8. Definisi selesai fitur

- Semua task Must di bagian 4 memenuhi kriteria selesainya (Should/Could sesuai keputusan pemilik).
- Situs publik tampil sama dengan sebelum migrasi (kecuali format periode pendidikan, Q34) dan membaca seluruh kontennya dari API; `src/data/*` sudah dihapus setelah DB-4 lulus.
- Pemilik dapat mengelola seluruh konten pada lingkup Q4 — termasuk data CV — lewat admin tanpa mengubah kode.
- CV yang diunduh dari situs dibuat dari database dengan template di `portfolio-api/templates/cv/`, disetujui pemilik (PM-3), dan `public/cv/*.pdf` sudah dihapus setelah persetujuan itu.
- Varian publik tidak memuat nomor telepon; varian lengkap hanya untuk admin yang login.
- Tidak ada rahasia di repo; endpoint admin tidak dapat diakses tanpa autentikasi; semua input admin lolos validasi strict (422 per field).
- Backup harian ke luar server dan monitor uptime aktif.
- Dokumentasi (TW-1…TW-3) sesuai kondisi akhir.

## 9. Keputusan otomatis

Keputusan teknis yang diambil koordinator/agent tanpa bertanya (sesuai "Aturan pengambilan keputusan" di `CLAUDE.md`).

### DB-0 (2026-11-29)
1. Kontrak = objek keluaran `CvData` yang tidak bergantung skema penyimpanan; nama kolom indikatif sampai DB-1.
2. `header.phone` tidak ada sebagai kunci (bukan `null`) di varian publik.
3. BE-9 memformat tanggal (`MM/YYYY – Present`, en dash); template menerima string jadi.
4. Section kosong dihilangkan beserta judulnya. Field wajib: `fullName`, `location`, `email`, `summary`, minimal 1 `experience`.
5. Judul section (termasuk nama perusahaan di "Project Experience") = teks tetap di template.
6. Section CV ditentukan dari `kind` journey: Work → Experience, Education → Education, Certification → Training & Certification.
7. `title` journey pendidikan hanya jurusan; judul situs "Jurusan · GPA x" disusun dari `title` + `gpa`.
8. `place` = organisasi, `location` = kota/negara (dipisah).
9. `gpa` bertipe teks ("3.70").
10. Pemisah judul butir proyek dan awalan "Thesis & Journal:" diserahkan ke template/UX-4.
11. LinkedIn tidak masuk header CV (PDF lama tidak memuatnya).
12. Skill dimodelkan sebagai baris teks per grup (`rows[].text`), bukan satu item per baris tech_stack.

### BE-0 (2026-11-29)
1. Dependensi: express, @prisma/client, dotenv (runtime), prisma (dev). Tanpa nodemon; dev pakai `node --watch`.
2. Prisma dipin ke v7 (`prisma init` memasang v8 rc yang tidak cocok dengan @prisma/client 7).
3. `prisma.config.ts` (nama standar Prisma 7) membaca `DATABASE_URL` lewat dotenv; server memakai `--env-file-if-exists`.
4. Keluaran `prisma init` yang tidak dibutuhkan (`.agents`, `.claude`, `.windsurf`, `skills-lock.json`, `.env` contoh) dihapus dari repo.
5. Prisma client memakai generator `prisma-client`, output `generated/prisma` (di-gitignore); import dari sana, bukan `@prisma/client` (catatan untuk DB-1/BE-3).
6. Format respons sementara `{ success, data }`; format error tunggal dan CORS = BE-1.
7. Layering route → controller → service → repository; file per fitur `<nama>.routes.js`, `<nama>.controller.js`, dst.
8. Engines `node >=20`.

### UX-4 (2026-11-29)
1. Judul section 4 dan 5 serta sub-judul "Earlier projects" = teks tetap template (kontrak DB-0 aturan 5).
2. Template tidak memformat tanggal; BE-9 mengirim string periode jadi (pendidikan "YYYY – YYYY", lainnya "MM/YYYY – MM/YYYY|Present").
3. Pemisah judul butir ditentukan template: Project Experience `title.`, Personal Project `title –` (ikut bold); tidak ditambah bila judul sudah berakhir tanda baca.
4. Awalan "Thesis & Journal:" dan "GPA " ditambahkan template; kolom `thesis` hanya berisi judul.
5. Jurusan dan institusi dipisah " – " (en dash) oleh template.
6. Label baris skill regular, label grup bold + titik dua dari template; Languages digabung ", ".
7. Section 5 dibuang hanya bila `personalProjects` dan `earlierProjects.items` kosong; Skill opsional.
8. Varian publik: tanpa kunci `phone`, metadata PDF tanpa telepon.
9. Carlito gagal dimuat = render gagal, tanpa fallback font sistem. Tanpa ligatur, letter-spacing, hyphenation otomatis.
10. Tanpa pengecilan font otomatis bila > 2 halaman; BE-10b mengembalikan jumlah halaman untuk peringatan di admin.
11. Pemotongan halaman: `break-*`, `orphans/widows = 2`, keep-with-next untuk "Earlier projects".
12. Bullet menempel di PDF lama dianggap cacat ekspor dan diperbaiki; nilai margin/font adalah perkiraan (≈) yang dikalibrasi BE-10a.

**Pertanyaan UX-4 untuk pemilik (ditunda ke PM-2/PM-3):** K-1 teks tautan GitHub ("GitHub" vs URL pendek); `cv_location` "Karawang, Jawa Barat" vs "Karawang, West Java"; kalimat "over 3 years of professional experience" bergantung waktu.

### DB-1 (2026-11-29) — desain saja, menunggu persetujuan pemilik sebelum DB-2
Detail lengkap (17 keputusan) di `../portfolio-api/docs/database.md` bagian 10. Ringkasan:
1. 10 tabel + 7 enum, tanpa tabel CV terpisah. Relasi hanya `users→refresh_tokens` (cascade) dan `blog_categories→blog_posts` (restrict).
2. Q46 opsi A: `show_in_site`, `show_in_cv`, `cv_sort_order` + kolom CV di `projects` dan `tech_stack`; `tech_stack.logo` nullable; kolom situs `projects` nullable dengan CHECK kelengkapan untuk baris situs dan CHECK `show_in_site OR show_in_cv`.
3. `sort_order` dan `cv_sort_order` tidak unik (reorder batch atomik tanpa trik dua langkah).
4. Detail proyek digabung ke `projects` (1:1); query daftar memakai `select` eksplisit.
5. `site_settings` singleton (`CHECK id=1`), kolom bertipe; `phone` dan `cv_*` tidak di respons publik; `social_links` tabel sendiri.
6. Periode = `date` tanggal 1 (CHECK); pendidikan tampil `YYYY – YYYY` berdasarkan `kind`; judul pendidikan situs = `title · GPA gpa`; urutan CV journey = `start_date` terbaru.
7. Blog: `content` JSONB (CHECK array), `published_at` tidak pernah dikosongkan, FK kategori RESTRICT.
8. Auth: token disimpan SHA-256; tanpa register/reset/role lain/audit.
9. Id konten Int auto-increment (dikirim sebagai string); id auth uuid; id principles diturunkan dari urutan.
10. CHECK dan singleton ditulis sebagai SQL manual di migration DB-2 (Prisma tidak mendukung).
11. Gambar = kolom URL, tanpa tabel media. Satu enum `Tone` untuk proyek dan blog.
12. Default sementara Q35: slug proyek terkunci selama aktif; slug blog terkunci bila `published_at` terisi.

### DB-2 persiapan (2026-11-29) — migration belum dijalankan, menunggu persetujuan isi SQL
1. Migration awal `prisma/migrations/20261129000000_init/migration.sql` dibuat dengan `migrate diff --from-empty --to-schema` tanpa DB; 15 CHECK + singleton ditaruh di akhir berkas yang sama sebagai SQL manual.
2. Rollback = `prisma/rollback/20261129000000_init.down.sql` manual (DROP semua; hanya lokal).
3. Skrip `db:migrate`, `db:status`, `db:reset` dibungkus `scripts/assert-local-db.js` (hanya localhost + `portfolio_dev`). Tidak ada skrip `db push` dan `migrate deploy`.
4. `.env.example` memakai db `portfolio_dev`. `.env` lokal belum ada.
5. Konsekuensi CHECK `is_active → published_at`: service mengisi `published_at` pada UPDATE yang sama saat pertama kali mengaktifkan artikel.
6. Penguncian slug (Q35) dijaga service, bukan DB.

### DB-2 eksekusi (2026-11-29)
1. Verifikasi mandiri sebelum jalan: 10 tabel, 7 enum, CHECK singleton, `show_in_site OR show_in_cv` (projects & tech_stack), content array, FK CASCADE (refresh_tokens) dan RESTRICT (blog_posts→blog_categories) — lolos.
2. `.env` lokal dibuat dari `.env.example` dengan `DATABASE_URL` ke `portfolio_dev` tanpa password (koneksi lokal tanpa password); di-gitignore.
3. `npm run db:migrate` berhasil; `db:status` = up to date. Commit: BE-0, DB-0/DB-1, DB-2 terpisah.

### DB-3b (2026-11-29) — draf `seed/cv-data.json` selesai, menunggu PM-2
Berkas di-gitignore, bertanda "DRAF — menunggu PM-2"; pertanyaan per bagian ada di kunci `_questions`. Validator: `seed/validate-cv-data.js` (tanpa DB).
1. Semua baris skill CV = 7 baris khusus-CV (`show_in_site=false`, `logo` null); 15 baris situs `show_in_cv=false` (PDF memakai hierarki, tak ada pemetaan 1:1).
2. `name` baris khusus-CV skill berawalan "CV Skill: ..."; Backend/Frontend/Tools `cv_row_label` null.
3. `thesis` disimpan verbatim (awalan "Thesis & Journal:" dan titik ikut) — terbuka (pertanyaan PM-2 no. 5; UX-4 menetapkan template menambah awalan).
4. `cv_title` tanpa titik/en dash akhir; `cv_sort_order` per bagian/grup tanpa duplikat.
5. Journey dirujuk lewat `_siteRef` (j1–j5), proyek lewat slug; DB-3c yang memetakan.
6. Isi: journey 5, proyek situs 14 (7 `show_in_cv`) + 9 khusus-CV, skill CV 7 baris.

### DB-3a (2026-11-29) — selesai, diterapkan ke `portfolio_dev`
Hasil seed (dua kali jalan, tanpa duplikasi): users 1, site_settings 1, social_links 3, projects 14 (+detail), tech_stack 15, journey 5, principles 4, blog_categories 3, blog_posts 4 (semua draf), uploads 2 (potret WebP UUID). Ringkasan di `../portfolio-api/docs/database.md` bagian 12.
1. Hash admin: bcryptjs cost 12. Seed hanya menambah baris yang belum ada (kunci alami), tidak menimpa; data bersih = `db:reset` lalu `db:seed`.
2. Prisma 7 lewat `@prisma/adapter-pg`; import dari `generated/prisma`.
3. URL potret relatif `/uploads/<uuid>.webp`; basis URL ditentukan BE.
4. Seed menolak password lemah/placeholder dan ADMIN_EMAIL yang sama dengan email publik; `.env` lokal: admin@localhost.test + password acak (tidak dicetak).
5. `hero_bio` diambil dari teks hardcoded `HeroSection.jsx`.
6. Semua proyek di-seed `show_in_cv=false` (CHECK mewajibkan cv_section/cv_title); DB-3c menetapkan 7 proyek CV (p1,p2,p3,p4,p5,p11,p12) sekaligus kolom CV. Kolom CV journey (`location`, `thesis`, `cv_details`) juga di DB-3c.
7. `[date]` pada blog → `published_at` null, `is_active=false`.

**Perlu keputusan pemilik (terkumpul):**
- `travoypark` (p7) di-seed `is_active=false` karena tahun "TODO cek" → situs publik 13 proyek, bukan 14, sampai tahun dipastikan. Tampilan publik berbeda dari mock sampai diaktifkan.
- 4 tulisan blog masih draf (tanggal "[date]", judul "TODO"): blog publik kosong sampai judul/tanggal diberikan atau diaktifkan apa adanya.

### UX-1 (2026-11-29) — `docs/design/admin-panel.md`
1. Path route bahasa Inggris, label UI bahasa Indonesia; `/admin/*` noindex.
2. Filter Situs/CV/Keduanya = lensa tampilan (Situs=`show_in_site`, CV=`show_in_cv`, Keduanya=semua, default); baris "Situs + CV" muncul di kedua lensa. Badge: `Situs`, `Situs + CV`, `CV saja`, `Draf`; baris CV saja berkerangka putus-putus.
3. Reorder hanya di lensa Situs atau CV (urutan terpisah); dinonaktifkan di "Keduanya"; disimpan lewat satu aksi "Simpan urutan"; ada tombol Naik/Turun untuk keyboard.
4. Hapus selalu permanen dengan dialog konfirmasi (fokus awal Batal, opsi "Nonaktifkan saja"); tanpa soft delete.
5. Tanpa kontrol "gabungkan proyek"; butir gabungan = baris khusus-CV manual.
6. Media = dua slot potret saja (tafsir FE-7); gambar lain diunggah di form masing-masing.
7. Kategori blog satu halaman, tanpa pembuatan inline. Pengaturan situs disimpan per seksi; `phone` dan `cv_*` hanya di Pengaturan CV.
8. Sesi: refresh senyap; dialog "Sesi berakhir" untuk masuk ulang di tempat; ganti password mengakhiri sesi (Q51).
9. Tautan unduh CV = navigasi GET. Dashboard tanpa analitik. Draf dipratinjau di admin.
10. Admin tidak memakai `reveal`/`word-reveal`; transisi mati di reduced-motion.
Pertanyaan UX-1: telepon hanya di Pengaturan CV; hapus tanpa undo (undo = perubahan skema) — asumsi dipakai, koreksi bila perlu.

### BE-1 (2026-11-29) — selesai, 20 tes lulus, Prisma terhubung ke `portfolio_dev`
1. Client Prisma 7 = file `.ts` yang diimpor langsung; `engines.node` dinaikkan ke `>=22.18` (Node 20 tidak jalan). Setelah clone: `npm run prisma:generate`.
2. Tes memakai `node:test` + `fetch` bawaan (tanpa supertest); skrip `test` = `node --test` tanpa argumen (glob tak jalan di Windows).
3. Body limit default 100kb (`BODY_LIMIT`); BE-4 (artikel) dan upload (BE-6) mungkin butuh limit sendiri.
4. Format error: `{success:false, error:{code,message,details?}}`; 413 `PAYLOAD_TOO_LARGE`, 400 `INVALID_JSON`, 500 tanpa bocor pesan internal.
5. CSRF (Q38): `X-Requested-With` wajib + `Origin`/`Referer` = `FRONTEND_URL` untuk metode pengubah data; middleware siap dipasang BE-2.
6. CORS: header `Content-Type`, `X-Requested-With`; metode GET/POST/PUT/PATCH/DELETE/OPTIONS. `JWT_*` divalidasi di BE-2 (secret lokal sekarang placeholder pendek → minta panjang minimal).

### UX-2 (2026-11-29) — `docs/design/admin-forms.md` (keputusan lengkap di bagian 13 dokumen)
1. Tanpa autosave (UnsavedGuard, dialog sesi, Ctrl+S); hapus hanya di form, bukan di baris daftar; undo lokal hanya untuk blok editor dan item daftar.
2. Editor blok = formulir daftar blok (7 tipe, tambah di akhir/sela, Naik/Turun, hapus + Urungkan lokal, pratinjau memakai `PostContent`); tanpa seret-dan-lepas, toolbar teks kaya, konversi tipe. About `**tebal**` = textarea + tombol Tebal (Ctrl+B) + pratinjau.
3. Periode = select bulan + input tahun; pendidikan tahun saja (bulan otomatis Jan/Des). `projects.gallery[]` tidak dikelola di UI v1. Penggantian/hapus upload tidak membersihkan berkas lama.
4. Pemeriksa isi sensitif (regex) hanya memperingatkan. Tombol "CV lengkap" nonaktif bila telepon kosong.
5. Komponen admin di `features/admin/` (lazy-load); 8 ikon baru; `CodeLangSelect` = `<select>` dengan allowlist (default Q37: text, bash, js, jsx, json, http, nginx, sql, yaml, html, css; final ditentukan backend).
6. Tautan sosial baru dibatasi ke key ber-ikon (linkedin, github, email); sosial lain mengubah tampilan publik → perlu persetujuan pemilik.
**Catatan untuk tim:** `Button` perlu `disabled`/`aria-busy` + ukuran `sm` (FE); `PostContent` belum mengenal `h3`/`image` (FE-6); BE perlu mengekspos batas + allowlist bahasa dan error 422 berjalur `content.<i>.<field>` (BE-4b); BE-5 butuh reorder batch per kelompok untuk lensa CV.

### BE-3 (2026-11-29) — selesai (commit bersama BE-2 karena berbagi `src/routes/index.js`)
Endpoint GET `/api/...`: `projects` (`?featured=true`, `/types`, `/:slug` → `{project,next}`), `blog` (`?limit=N`, `/categories`, `/:slug?related=N`), `about`, `tech-stack`, `journey`, `principles`, `site-settings`. 28 tes (20 fixture + 8 terhadap DB lokal dalam transaksi yang di-rollback).
1. "Terbaru" = `GET /blog?limit=N` (tanpa `/blog/latest`). `/blog/categories` hanya kategori yang punya tulisan aktif.
2. Validasi query manual (zod belum terpasang) → 422 standar. Rute `types`/`categories` sebelum `:slug` (slug bernama sama akan bentrok; kemungkinan kecil).
3. `site_settings` belum ada → 404. Urutan: `sort_order` lalu `id`; blog `published_at` desc lalu `id` desc.
4. Journey mengirim `startDate`/`endDate` (YYYY-MM-DD; null = Present); `isCurrent` tidak dikirim (Q7); aturan tampilan per kind (Q47/Q52) di `docs/api.md`.
5. Telepon dan kolom CV tidak bocor (select eksplisit di repository + whitelist di service; diuji).
6. Perbedaan dari mock yang disengaja: `id` = id DB sebagai string; en dash pendidikan (Q47); properti tambahan `image`/`gallery`/`coverImage`; `links` kosong = `[]`.
7. Untuk DB-4: `/api/blog` = `[]` dan `/api/projects` tanpa p7 sampai pemilik mengaktifkan (lihat pertanyaan terkumpul).

### BE-2 + BE-2b (2026-11-29) — selesai, 74 tes lulus (termasuk BE-3); kontrak di `../portfolio-api/docs/auth.md`
Endpoint: `POST /api/auth/login|refresh|logout|change-password`, `GET /api/auth/me`. Untuk BE-4+: pakai `adminGuard` (`src/middlewares/auth.middleware.js` = CSRF → authenticate → `authorize('ADMIN')`, mengisi `req.user`) dan `parseWith(schema, data)` (`src/utils/validate.js`; field asing → "Field tidak dikenal", error akar di key `_`).
1. Cookie `access_token` 15 menit path `/`; `refresh_token` 7 hari path `/api/auth`; httpOnly, SameSite=Lax, `Secure` di production. Refresh = JWT dengan `jti`, hanya SHA-256 yang disimpan; rotasi; refresh paralel → satu menang. Access token tidak dicek ke DB.
2. Rate limit login: hanya percobaan gagal dihitung, default 10/15 menit/IP (`LOGIN_RATE_LIMIT_MAX`, `LOGIN_RATE_LIMIT_WINDOW_MINUTES`); ganti password memakai batas sama.
3. Pemakaian ulang refresh token yang sudah dicabut → 401 saja (sesi lain tidak ikut dicabut, agar dua tab tidak saling mengeluarkan).
4. Password lama salah = 422 di `currentPassword` (bukan 401). Password baru 12–72 byte dan beda dari lama; bcrypt cost 12; bcrypt.compare tetap jalan untuk email tak dikenal (waktu konstan); login menghapus refresh token kedaluwarsa.
5. Secret JWT ≥ 32 karakter, harus beda, bukan placeholder (server menolak start); `.env` lokal berisi secret acak.
6. CLI `npm run admin:reset-password`: password dari `ADMIN_NEW_PASSWORD` atau prompt tersembunyi; tanpa `--email` hanya jalan bila tepat satu admin; mencabut semua refresh token. Prompt TTY belum diuji otomatis — perlu dicoba sekali di terminal sungguhan.
**Catatan go-live (BE-11):** pasang `app.set('trust proxy', 1)` di belakang nginx (kalau tidak rate limit melihat IP proxy); access token lama tetap berlaku ≤15 menit di perangkat lain setelah ganti password (pembatalan instan butuh `password_changed_at` + lookup DB — tidak ditambahkan).

### BE-6 + BE-8 (2026-11-29) — selesai (suite 89/89 saat selesai; commit bersama BE-4)
**BE-6** `POST /api/admin/uploads` → 201 `{url:'/uploads/<uuid>.webp'}` (frontend membentuk URL absolut dari `API_ORIGIN + url`).
1. Magic bytes (`file-type`), jpg/png/webp, ≤5 MB (batas multer, terpisah dari `BODY_LIMIT`), EXIF dibuang setelah orientasi, WebP, sisi terpanjang ≤2560 px, `limitInputPixels` 40 juta, nama UUID.
2. Error: >5 MB → 413; tipe terdeteksi tapi tak didukung (GIF/PDF, termasuk ekstensi/MIME palsu) → 415; berkas `.jpg` berisi non-gambar/rusak/pixel bomb → 422 `details.file`; field/jumlah berkas salah → 422; multipart rusak → 400.
3. `GET /uploads/<uuid>.webp` publik: `nosniff`, CORP `cross-origin`, cache 30 hari immutable; tanpa listing; selain pola UUID.webp → 404. Dipasang di `routes/index.js`.
**BE-8** `GET`/`PATCH /api/admin/cv-settings` (`no-store`), camelCase: `cvSummary` (1–1200 karakter, satu paragraf), `cvLocation` (1–120), `cvLanguages` (≤10 item, 1–40 karakter, tanpa duplikat, urutan terjaga), `phone` (7–20 karakter, ≥7 digit; hanya admin). PATCH parsial `.strict()`, minimal satu field; tes memakai telepon palsu dan mengembalikan nilai awal. Telepon tidak ada di respons publik (diuji).
Batas 1200 karakter / 10 bahasa = tebakan wajar; sesuaikan bila CV baru perlu lain. BE-4: schema URL gambar hanya menerima pola `/uploads/<uuid>.webp`.

### FE-2 + FE-2b (2026-11-29) — selesai, `npm run build` sukses tanpa peringatan baru
Bundle: chunk utama 432,70 → 437,12 kB (gzip 140,97 → 142,48; +4,4 kB dari API react-router bersama, kode admin tidak ikut); chunk lazy `AdminApp` 24,47 kB (gzip 7,74); CSS 50,18 → 54,13 kB (Tailwind memindai seluruh `src`).
1. `/admin/*` di-`React.lazy` (satu chunk); halaman di `src/pages/admin/`, fitur di `src/features/admin/`; noindex via meta (opsional: header `X-Robots-Tag` di `vercel.json` — konfigurasi deploy, belum diubah).
2. `AdminPageHeader` sendiri, bukan `PageHeader` common (judul raksasa/animasi publik tak cocok) — penyimpangan kecil dari inventaris UX-2.
3. `Dialog` = `<dialog>` bawaan; status sesi di store kecil di luar React dengan `reason` (logout/password-changed/abandoned); `Toast`/`LiveRegion` ditunda ke FE-3; hitungan draf sidebar menunggu endpoint daftar.
4. API client: `credentials:'include'`, `X-Requested-With` pada metode pengubah data, refresh senyap sekali + ulang sekali, dialog "Sesi berakhir" lalu ulang otomatis. Ganti password sukses → sesi berakhir → login dengan pesan (tanpa autologin).
5. `VITE_API_URL` (default dev `http://localhost:4000`); `.env.example` frontend ditambahkan (`!.env.example` di `.gitignore`). `Button` mendapat `size="sm"` + `disabled`/`aria-busy`; `Icons` +3 ikon. Tampilan publik tidak berubah.
6. Belum diuji: klik/visual di browser dan login nyata (tanpa alat browser) — diuji lewat fetch tiruan + curl; perlu dicoba sekali oleh pemilik. Teks UI Indonesia (login, dialog sesi, ganti password) = usulan wording.
7. CORP `/uploads`: sudah `cross-origin` (BE-6), jadi catatan FE-2 tidak perlu tindakan. Tidak ada script lint di `package.json` (eslint tidak terpasang).

### BE-4 + BE-4b + BE-4c (2026-11-29) — selesai, 135 tes lulus; endpoint di `../portfolio-api/docs/api.md` bagian "Admin: CRUD konten situs"
Endpoint `/api/admin/{projects,tech-stack,journey,principles,blog-categories,blog-posts,social-links}` (GET/POST/GET:id/PUT/DELETE), `/site-settings` (GET/PATCH), `GET /meta` (batas, allowlist bahasa, kunci logo, enum untuk form FE).
1. PUT = penggantian penuh (field opsional yang tak dikirim kembali ke null/default; `isActive` wajib); PATCH hanya site settings. POST default `isActive=false` (tautan sosial true).
2. Slug terkunci berdasarkan status TERSIMPAN (`is_active=true` → 422 `details.slug`); slug ganda 409. `published_at` diisi server pada update yang sama saat pertama aktif (juga bila dibuat langsung aktif), tak pernah dikosongkan; tulisan aktif wajib ≥1 blok; `readingMinutes` dihitung server (Q36).
3. Blok: union `p,h2,h3,list,code,quote,image`, error berjalur `content.<i>.<field>`; maks 100 blok dan 80.000 karakter total (muat `BODY_LIMIT` 100kb); `code` tidak di-trim; konten mock lolos tanpa transform (diuji). Allowlist bahasa final = default Q37 (text,bash,js,jsx,json,http,nginx,sql,yaml,html,css).
4. Journey periode "YYYY-MM"; pendidikan YYYY-01 / YYYY-12. Baris CV-saja didukung (`showInSite:false`, `logo:null`) dan tidak tampil di publik (diuji).
5. Kategori: nama & slug unik (409), hapus yang dipakai 409, respons ada `postCount`. Sosial: key hanya linkedin/github/email, unik, tak bisa diubah; href `mailto:` untuk email, `http(s)` untuk lainnya; urutan = urutan dibuat sampai BE-5.
6. Respons admin: `id` angka (publik string), tanpa paginasi, draf dan baris CV-saja ikut tampil; baris baru di urutan terakhir; filter lensa/status di klien. `portrait`/`portraitLight` tak bisa dikosongkan; karakter kontrol (NUL) ditolak; `aboutText` wajib `**` berpasangan. Phone/`cv_*` ditolak di site-settings (milik BE-8).
7. Batas panjang field (mis. `summary` 400, `overview` 1500, `aboutText` 2000, `heroBio` 400) = usulan dari panjang data mock; sesuaikan bila perlu.

### BE-10a (2026-11-29) — template selesai, 13 tes lulus (`templates/cv/`, `docs/cv-template.md`); kalibrasi visual menunggu data yang disetujui
1. Template = fungsi murni `renderCvHtml(cvData, {fontBaseUrl})` + `style.css` (tanpa mesin templating); semua teks di-escape; tanpa skrip/CDN/`<link>`/`@import`; Carlito Regular/Bold/Italic (TTF, OFL) di `templates/cv/fonts/`, tanpa fallback font sistem.
2. Melempar error bila field wajib kosong atau `variant` tak valid. Telepon hanya dirender bila `variant==="full"` (varian publik mengabaikan kunci `phone`). Tautan GitHub aktif hanya untuk `https:`; teks tetap "GitHub" (K-1 menunggu pemilik).
3. `break-inside: avoid` untuk semua bullet/butir proyek dan grup Skill (lebih ketat dari UX-4 bagian 7; longgarkan bila data asli menuntut).
4. Fixture data palsu ("Jane Sample Doe", telepon `+00 000 0000 0000`).
5. Verifikasi visual: Chrome headless pada fixture publik → 1 halaman A4, Carlito terpakai. **Belum:** kalibrasi pemenggalan baris terhadap PDF lama, perbandingan berdampingan, pemotongan multi-halaman, ekstraksi teks ATS, pemuatan font via Puppeteer `setContent` (BE-10b: tulis HTML ke berkas sementara di `templates/cv/` lalu `goto file://`, atau request interception).

### BE-5 (2026-11-29) — selesai, 166 tes lulus; endpoint di `../portfolio-api/docs/api.md` "Urut-ulang & toggle (BE-5)"
1. Reorder `PUT /api/admin/<entitas>/order` (projects, tech-stack, journey, principles, social-links), payload `{lens, ids[]}`; lensa `site`/`cv` (CV wajib `cvSection` untuk proyek / `cvGroup` untuk tech stack); satu `$transaction`; himpunan id harus sama persis dengan baris pada lensa/kelompok (aktif + draf): duplikat/id asing → 422 `ids.<i>`, himpunan kurang → 409 (daftar usang); 1–500 id.
2. Toggle `PATCH /api/admin/<entitas>/:id` (projects: isActive/isFeatured/showInCv; tech-stack & journey: isActive/showInCv; principles/social-links/blog-posts: isActive); aturan BE-4 ditiru dari CHECK DB pada baris tersimpan (bukan schema PUT penuh); blog aktif butuh ≥1 blok; `published_at` otomatis.
3. Blog tanpa reorder (urut `published_at`); kategori tanpa reorder/toggle. Tes memakai route palsu dengan `scope` agar data seed tak berubah (opsi `scope`/`onUpdate` hanya untuk tes); sosial dites sampai validasi saja.

### FE-3 (2026-11-29) — halaman `/admin/site` selesai, `npm run build` sukses tanpa peringatan baru
Bundle: chunk `AdminApp` 24,47 → 52,24 kB (gzip 7,74 → 15,07); chunk utama 437,12 → 437,76 kB (+0,64 kB: modul `Icons` dipakai bersama, tiga ikon baru ikut); CSS 54,13 → 56,07 kB.
1. Empat seksi (Identitas, Bio hero, About, Tautan sosial), tiap seksi tombol Simpan sendiri; satu `UnsavedGuard` untuk halaman (react-router hanya mengizinkan satu blocker), dirty digabung dari seksi. Ctrl/Cmd+S menyimpan seksi tempat fokus berada. PATCH hanya mengirim field yang berubah (blast radius kecil bila data lama tak lolos aturan baru).
2. Batas panjang (hitung karakter, validasi klien) dibaca dari `GET /api/admin/meta`, bukan konstanta salinan. Error 422 per field (`roles.N` dipetakan ke baris peran), ringkasan error, fokus ke field pertama yang salah.
3. `Toast` + live region satu untuk seluruh admin (`services/notifier.js` + `ToastHost`, dipasang di `AdminLayout`); toast sukses berisi tautan "Lihat di situs". Pengumuman Naik/Turun lewat `notifier.announce`.
4. Komponen baru: `TextAreaField`, `OrderedTextList`, `BoldTextField` (tombol Tebal + Ctrl/Cmd+B + pratinjau statis + peringatan `**` ganjil), `SwitchToggle`, `SettingsSection`, `SensitiveNotice` (+ `lib/sensitiveText.js`, pemeriksa lunak: IP, host internal, kredensial, mirip telepon; hanya peringatan). Ikon `ChevronUp/Down`, `Trash` ditambah.
5. Tautan sosial: key hanya yang punya ikon (linkedin/github/email) dan belum dipakai; PUT tidak mengirim `key`; menonaktifkan tautan yang tampil meminta konfirmasi; hapus = dialog, langsung ke server. **Belum ada Naik/Turun** untuk tautan: API belum punya urut-ulang (BE-5); tambahkan setelah BE-5.
6. Potret tidak dikerjakan (milik FE-7/Media). Tanpa `phone`/`cv_*`.
7. Belum diuji: klik/visual di browser dan simpan nyata (tanpa alat browser dan tanpa login); diuji lewat fetch tiruan (bentuk request, error 422, cache meta), logika murni, dan render SSR komponen. Perlu dicoba sekali oleh pemilik.

### FE-3 ringkasan (2026-11-29) — selesai, build sukses; detail di bagian FE-3 yang ditulis agent di atas
Chunk `AdminApp` 24,47 → 52,24 kB (gzip 15,07); chunk utama 437,12 → 437,76 kB (+0,64 dari modul `Icons` bersama); CSS 54,13 → 56,07 kB. Seksi Simpan sendiri-sendiri, satu `UnsavedGuard` per halaman, batas panjang dibaca dari `/api/admin/meta`. Naik/Turun tautan sosial ditunda (BE-5 sudah ada → ditambahkan di FE-4). Belum diuji di browser dengan login nyata; wording UI = usulan.

### FE-7 (2026-11-29) — halaman `/admin/media` selesai, `npm run build` sukses (satu-satunya peringatan: chunk r3f > 500 kB, sudah ada sebelumnya)
Bundle: chunk `AdminApp` 56,93 kB (gzip 16,30) setelah FE-3 + FE-7 (tanpa FE-4 terpisah); chunk utama 437,77 kB.
1. `ImageUploadField` (terkontrol: `value` path `/uploads/<uuid>.webp`, `onChange(url)`, `alt` untuk pratinjau, `error`, `hint`, `disabled`, `onUploadingChange`) siap dipakai FE-5/FE-6. Unggah bukan simpan; tombol hapus tidak ada (pemanggil menambah sendiri untuk slot opsional). `alt` blok/cover dikelola field alt pemanggil.
2. Dua slot potret = dua seksi `PortraitSlot` dengan Simpan sendiri (`PATCH` hanya field slotnya), satu `UnsavedGuard`. Berkas lama tidak dibersihkan di server (tertulis di petunjuk slot).
3. `apiClient` mendukung `FormData` (tanpa Content-Type manual). Cek klien (jpg/png/webp, <= 5 MB) hanya UX; pesan khusus 413/415/422.
4. Belum diuji di browser dengan login/unggah nyata; diuji lewat fetch tiruan (FormData, header CSRF, pemetaan error).

### FE-4 (2026-11-29) — tech stack, journey, prinsip + Naik/Turun tautan sosial selesai, `npm run build` sukses tanpa peringatan baru
Bundle: chunk `AdminApp` 56,93 → 113,21 kB (gzip 30,86; ikut FE-7); chunk utama 437,77 → 437,98 kB; CSS 57,93 kB. Rute: `tech-stack` (+`new`, `new?mode=cv`, `:id`), `journey` (+`new`, `:id`), `principles`; placeholder ketiganya dihapus dari `PLACEHOLDER_PAGES`.
Keputusan otomatis:
1. Pola daftar tunggal `AdminList` (+`useReorder`, `useOrderSave`, `useRowToggles`, `useCollection`); form halaman penuh memakai `useItemForm` (POST/PUT penuh, 422 per field, hapus, "Nonaktifkan saja", konfirmasi bila simpan menghilangkan konten dari situs/CV). Lensa `?lens=site|cv|both` dan `?status=` di query string; journey `?cv=in|out`.
2. Reorder: hanya tombol Naik/Turun (fokus tetap di tombol yang sama, pengumuman live region); **seret-lepas tidak dibuat** (UX-2: Could). Selama mode urut, filter dinonaktifkan dan semua baris lensa (termasuk draf) ikut diurutkan agar himpunan id sama dengan yang diminta API. Lensa CV tech stack = satu PUT per kelompok yang berubah (berurutan); gagal di tengah -> daftar dimuat ulang, staging kelompok yang gagal dipertahankan; 409 -> tawarkan muat ulang.
3. Tautan sosial: Naik/Turun lokal; urutan ikut tombol "Simpan tautan" (satu PUT /order sesudah POST/PUT baris, berisi semua id tersimpan) mengikuti UX-2 6.2, bukan tombol "Simpan urutan" terpisah.
4. Journey: "Masih berlangsung" (checkbox) wajib dipilih bila tanggal selesai kosong (selesai kosong tanpa centang = error klien) agar Present tidak terjadi tak sengaja. Field tersembunyi menurut `kind` (IPK/skripsi untuk non-pendidikan, poin CV untuk pendidikan) **dikirim kosong saat simpan** (bukan dipertahankan), dan dialog ganti jenis menyebutnya. Pratinjau periode memakai format situs "MM/YYYY — MM/YYYY" / "— Present" / pendidikan "YYYY — YYYY" (disusun di klien; FE-1 menentukan format publik final).
5. Tech stack: seksi Logo disembunyikan untuk "CV saja" (logo tetap terkirim bila ada, `null` untuk baris baru); "Tanpa logo" tidak ditampilkan sebagai opsi. Tempat tampil terkunci hanya pada baris baru dari "Tambah baris khusus CV"; baris lama bisa diubah tempat tampilnya. Toggle di baris daftar hanya Aktif (show_in_cv diubah lewat form); journey punya toggle Aktif dan Di CV.
6. Prinsip: ubah/tambah inline (disclosure), banyak panel boleh terbuka, prinsip baru = draf; "Atur urutan" dinonaktifkan selama ada panel berubah. Nomor 01.. dari posisi di antara baris aktif.
7. **Kategori blog tidak dikerjakan** (FE-6c, route `blog/*` tetap placeholder); tombol "Unduh CV" di header lensa CV menunggu FE-10.
8. Belum diuji di browser dengan login nyata (tanpa alat browser): diuji lewat logika murni (`lib/period.js`, `lib/listing.js`), `collectionService` dengan fetch tiruan (method, URL, header CSRF, body, 409/422), dan render SSR komponen; hook/efek (reorder, toggle, simpan) belum dijalankan di DOM.

### FE-6c (2026-11-29) — selesai, build sukses (chunk `AdminApp` 120,04 kB, gzip 32,44; chunk utama tetap 437,98 kB); commit bersama FE-5
1. Service/hook kategori sendiri (`blogCategoryService.js`, state lokal), tidak lewat `collectionService`, agar tak bentrok dengan FE-5. Route `blog/categories`; `blog/*` lain tetap placeholder (FE-6).
2. Tambah/ubah lewat panel inline yang sama; slug mengikuti nama sampai diedit manual (baris lama: hanya bila slug = `slugify(nama)`).
3. Tombol hapus nonaktif bila `postCount>0` dengan penjelasan + tautan `/admin/blog?categoryId=N` (aktif setelah FE-6); 409 server tetap ditangani. Dialog hapus tanpa opsi "Nonaktifkan saja" (kategori tak punya status aktif). Daftar urut nama (`localeCompare("id")`).

### FE-5 (2026-11-29) — proyek admin selesai, `npm run build` sukses tanpa peringatan baru
Rute `projects` (+`new`, `new?mode=cv`, `:id`); placeholder `projects/*` dihapus. Chunk `AdminApp` 149,81 kB (gzip 40,47) bersama FE-6c; chunk utama 438,59 kB.
Keputusan otomatis:
1. Pola sama dengan tech stack: `ProjectList` (AdminList + useReorder/useOrderSave/useRowToggles), `ProjectForm` (useItemForm). Logika murni di `lib/projects.js`. Reorder lensa CV = satu PUT per `cvSection` yang berubah; lensa Keduanya tidak bisa diurut.
2. Toggle di baris: Aktif, Unggulan (hanya baris situs), Di CV (hanya baris situs). Baris CV-saja hanya punya Aktif. `useRowToggles` diberi label untuk `isFeatured`.
3. Slug disarankan dari judul sampai disentuh; terkunci (readOnly + penjelasan) selama status TERSIMPAN Aktif. Baris baru "CV saja": slug/kategori/tipe/tahun/ringkasan/stack/tampilan/gambar/detail tidak dirender dan tidak diisi; `type` awal kosong (wajib dipilih untuk situs). Field tersembunyi tetap dikirim (PUT penuh), kecuali `isFeatured` dipaksa false tanpa situs.
4. `cvTitle` terisi dari judul saat CV dipilih dan masih kosong. Stack = `TagInput` baru, tautan = `LinkListField` baru (field server `href`, bukan `url`). Tone = kotak gradient `ImageFrame` + nama; tipe/ukuran/bagian CV = `RadioOptions`.
5. Pratinjau kartu = `ProjectCardPreview` (admin) yang menyalin markup `ProjectCard`: komponen publik memakai path `/images/projects/<slug>.jpg`, `<Link>` ke situs, dan `reveal-image`, sehingga tidak bisa dipakai tanpa mengubahnya. Pratinjau butir CV memakai aturan pemisah UX-4 (perkiraan).
6. Belum dikerjakan: pratinjau pasangan sm/lg di daftar (UX-2 4.3, Could). Slug 409 tampil sebagai pesan umum di atas form (bukan di bawah field).

### FE-6 (2026-11-29) — selesai, build sukses (chunk `AdminApp` 177,05 kB gzip 47,37 termasuk FE-5/FE-6c; chunk utama 438,62 kB — naik dari `PostContent`/`assetUrl`)
1. `PostContent` publik: tambah `h3` dan `image` (URL `/uploads/...` → absolut via `lib/assetUrl.js`; alt wajib; figcaption); tipe tak dikenal dilewati (`console.warn` di dev); kode dan tag HTML mentah di-escape. Markup 3 artikel mock identik dengan sebelumnya, kecuali kelas `whitespace-pre-line` pada `p`/`quote` (mock tanpa baris baru → tampilan sama).
2. Gambar blok: `ImageFrame` 16:9 `object-contain` (letterbox untuk non-16:9). Cover tanpa alt (API tak menyediakan); alt pratinjau = judul.
3. Editor blok: Urungkan lokal 8 detik; satu error 422 yang diperbaiki menghapus semua error `content.*` (validasi klien menampilkannya lagi saat Simpan); tab Edit/Pratinjau memakai `FilterChips`; Simpan dari Pratinjau pindah ke Edit; Simpan diblokir selama unggahan.
4. Konflik slug 409 tampil umum di atas form (FE-5 dan FE-6 sama) — perbaikan kecil terbuka: petakan 409 ke field slug.
5. Belum diuji di browser dengan login/API nyata; hook dan efek hanya lolos build/fetch tiruan.

### FE-5 — lihat bagian FE-5 yang ditulis agent; ringkas: `ProjectCardPreview` meniru markup `ProjectCard` (komponen publik tak diubah); pratinjau pasangan sm/lg (Could) belum.

### FE-9 (2026-11-29) — selesai, build sukses (chunk `AdminApp` 182,26 kB gzip 48,62; chunk utama 438,85 kB)
1. `/admin/cv`: satu form, satu Simpan, satu PATCH berisi field yang berubah (`cvSummary`, `cvLocation`, `cvLanguages` berurutan ≤10, `phone`); teks kosong → `null`; telepon hanya di halaman ini, tanpa nilai hardcode; 422 per field (`cvLanguages.0` ke item).
2. `GET /api/admin/meta` tidak mengekspos batas CV → batas BE-8 (1200/120/40/10) disalin ke `CV_LIMITS` di frontend. Opsi: BE menambah batas CV ke meta (satu sumber).
3. Slot "Unduh CV" hanya teks sampai FE-10; checklist "Kelengkapan CV" (UX-2 10.2) belum dikerjakan (dilakukan bersama FE-10).

### DB-3c + DB-4 (2026-11-29) — selesai, commit di portfolio-api; `npm run db:seed:cv`, `npm run verify:parity` (459 pemeriksaan, 0 selisih tak terduga); detail di `docs/database.md` bagian 13–14
1. Seed CV menolak berkas yang `_meta.status` belum berawalan `DISETUJUI`; satu transaksi; idempotent (baris DB-3a di-update via `(kind,start_date)` / `slug`; baris khusus-CV dicari via `show_in_site=false` + `title`/`name`). Hasil: 16 butir proyek CV (JMTO 7, PERSONAL 4, EARLIER 5), 16 bullet journey, skill BACKEND 1/FRONTEND 1/DATABASE 4/TOOLS 1; `projects` 23 baris, `tech_stack` 22; 16 CHECK lulus; tanpa tabel baru.
2. Proyek `show_in_cv=false` hanya mematikan flag (kolom CV lain dibiarkan); `cv_description` kosong → null; baris khusus-CV `is_active=true`, `sort_order=0`; titik akhir thesis dipertahankan (hanya awalan dibuang). **Menjalankan ulang seed CV menimpa edit admin atas kolom CV** — jangan dijalankan setelah go-live.
3. Selisih situs vs mock (terdaftar, diharapkan): `id` string DB; p7 travoypark tak tampil (draf); `/api/blog` = `[]` (4 draf); `image`/`gallery`/`coverImage` tambahan; j3 judul "Junior Web Developer Training and Certification" (PM-2); j5 "2018 – 2022" (Q47); potret → `/uploads/<uuid>.webp`; `CV_URL`/`MARQUEE` tidak di API. Kategori blog publik kosong sampai ada tulisan aktif.
4. Pemeriksaan kebocoran lulus (telepon/kolom CV tak ada di respons publik). Validator `seed/validate-cv-data.js` kini menerima status `DRAF` atau `DISETUJUI`.
5. Terbuka untuk PM-3: titik akhir thesis; `cv_location` "Karawang, Jawa Barat" vs "West Java" pada entri.
**Syarat hapus `src/data/*` (FE-8): DB-4 sudah lulus** — masih butuh FE-1 dan PM-3.

### BE-9 (2026-11-29) — selesai (`buildCvData({variant})`, `src/services/cv.service.js`, `src/repositories/cv.repository.js`; 173 tes lulus)
1. Field wajib kosong → `AppError(409,'CV_INCOMPLETE',…,{fields})`; `variant` tak valid → 400. Varian publik tidak membaca `phone` dari DB (select eksplisit), kuncinya tak ada; varian full menyertakannya bila terisi. Tautan GitHub hanya bila social link `github` aktif dan `https`.
2. Pendidikan dengan `end_date` null → "YYYY – Present". Item Earlier = `cv_title` (atau "cv_title: cv_description" bila ada deskripsi). Tanggal dibaca dengan getter UTC (`@db.Date`). Skill: grup berurutan Backend/Frontend/Database/Tools, baris tanpa `cv_row_text` dilewati.
3. CV menampilkan sertifikasi "BPPTIK Kominfo | Bekasi" (lokasi DB "Bekasi", Q54).
4. Dua tes yang gagal setelah seed CV diperbaiki: tes journey memakai judul sertifikasi PM-2; `npm test` sekarang `--test-concurrency=1` karena tes DB berbagi database (kegagalan acak dari tes paralel).

### BE-10b + BE-10c (2026-11-29) — selesai, 199 tes lulus; endpoint di `../portfolio-api/docs/api.md` (bagian CV)
`GET /api/cv` (publik) dan `GET /api/cv?variant=full` (401 tanpa login, 403 non-ADMIN). PDF A4, `Content-Disposition: attachment; filename="Muhamad-Haidar-Ijlal-CV.pdf"` (kedua varian), `Cache-Control` `no-store` (full) / `no-cache` (publik), header `X-CV-Pages` (di-expose lewat CORS bersama `Content-Disposition`). Query: `variant` selain `public|full`/ganda/asing → 422 (validasi sebelum auth); admin tanpa `?variant=full` → varian publik.
Error JSON standar (tak pernah PDF rusak 200): 409 `CV_INCOMPLETE`, 429 `RATE_LIMITED`, 503 `CV_BUSY`, 504 `CV_RENDER_TIMEOUT`, 500 `CV_RENDER_FAILED`.
1. Satu browser Puppeteer dipakai ulang (lazy, relaunch bila crash), satu tab per permintaan ditutup di `finally`, timeout 20 dtk. HTML dan font dilayani lewat request interception pada origin virtual (`https://cv.invalid/cv.html`): hanya dokumen + 3 font Carlito (allowlist), sisanya diblokir, JavaScript dimatikan → tak ada berkas bertelepon di disk dan tak ada sumber eksternal. Font Carlito wajib `loaded` (≥3) atau render gagal. Metadata: Title "<Nama> – CV"; Author/Subject/Keywords kosong (terverifikasi tanpa telepon).
2. Sandbox aktif default (`PUPPETEER_NO_SANDBOX=true` hanya bila host mewajibkan); browser ditutup saat SIGINT/SIGTERM.
3. BE-10c dikerjakan: rate limit 10 permintaan/10 menit/IP, maks 2 render bersamaan + antrean 10 (lebih → 503); env `CV_RATE_LIMIT_MAX`, `CV_RATE_LIMIT_WINDOW_MINUTES`, `CV_MAX_CONCURRENT_RENDERS`, `CV_MAX_QUEUE`, `CV_RENDER_TIMEOUT_MS`.
4. Dependensi: `puppeteer` (runtime), `pdfjs-dist` (dev, ekstraksi teks tes).
5. Tes: 23 (Chromium nyata, data palsu) + 3 (DB `portfolio_dev`; ubah `cv_summary` → unduh ulang berubah → dipulihkan persis).
**Untuk PM-3:** render publik dari data DB = 2 halaman A4 (PDF lama 2 halaman); section, urutan, garis judul, periode rata kanan, pemenggalan halaman 1 hampir identik. Beda: telepon sengaja tak ada di publik (Q23); bullet indentasi/jarak lebih longgar (beberapa butir wrap di titik berbeda); Carlito sedikit lebih besar/tebal dari Calibri; nama header sedikit lebih kecil; spasi antar-section sedikit lebih besar. Beda isi dari data yang disetujui: "Informatics Engineering – Universitas Buana Perjuangan Karawang"; sertifikasi "BPPTIK Kominfo | Bekasi"; butir Laundry/Kanemochi tanpa titik akhir; proyek Rare tanpa bullet. Belum dikalibrasi CSS (bullet, font, spasi) — urusan BE-10a bila PM-3 menghendaki. Gambar: scratchpad `cv/new-1.png`, `new-2.png`, `new-public.pdf` (varian publik, tanpa telepon).
**Catatan BE-11:** `trust proxy` di belakang reverse proxy (limiter login dan CV); Chromium di VPS perlu diuji (dependensi sistem, `--no-sandbox` bila root).

### BE-7 (2026-11-29) — selesai, 204 tes lulus
`docs/api.md` disusun ulang (daftar isi, "Indeks endpoint" 69 route, contoh, tabel kode error lengkap). Tes `tests/docs-coverage.test.js`: daftar route Express harus persis sama dengan indeks di dokumen (route baru tanpa dokumen → tes gagal), endpoint auth ada di `docs/auth.md`, tak ada pola nomor telepon di dokumen.
1. Kunci huruf besar di `/api/site-settings` publik (`BRAND`, `FULL_NAME`, …) sengaja mengikuti `SITE.*` frontend. Format tanggal journey: publik `YYYY-MM-DD`, admin `YYYY-MM`.
2. `projects.gallery` belum bisa diisi lewat admin (tak ada di schema admin) walau endpoint publik mengirim kolomnya.

### FE-1 (2026-11-29) — selesai, build sukses (chunk utama 438,85 → 419,23 kB, gzip 134,67; `AdminApp` tak berubah; bundle publik tak menarik kode admin; produksi tanpa `localhost:4000` — `.env` produksi WAJIB mengisi `VITE_API_URL`)
Diuji dengan Puppeteer pada `/`, `/projects`, `/projects/rams`, `/projects/travoypark`, `/blog`, `/blog/nope`, API hidup dan dipaksa mati (error + Retry di tiap section; tanpa layar putih/fallback statis; tanpa console error saat API hidup).
1. Service proyek/blog/konten fetch ke API dengan bentuk return sama + `image`/`gallery`/`coverImage` (absolut via `assetUrl`); service baru `siteService.js` dan `http.js` (`getJson`/`getJsonOrNull`, `HttpError`; mandiri dari klien admin). `useAsyncData` → `{data,isLoading,error,reload}`; `useProjectTypes` → `{types,error,reload}`. `lib/formatPeriod.js` menyusun period/isCurrent/judul pendidikan/tempat sertifikasi.
2. Site settings lewat satu context di `AppShell` (`SiteSettingsProvider`/`useSiteSettings`): satu fetch, satu Retry. Navbar/Footer diam saat gagal; error tampil di Hero dan LetsTalk. Section Home kosong tetap menampilkan judul + empty state. Komponen `DataState` (ErrorState/EmptyState), teks Inggris.
3. Selisih vs mock (diharapkan): `id` string; p7 tak tampil (draf) → `/projects` 13 dari 14, "next" dari `kartu-dinas` = `tmii-dashboard`; `/blog` kosong (empty state di Home dan `/blog`); j3 judul baru; j5 en dash; `links: []`; gambar proyek `null` (placeholder `[ slug.jpg ]`, perilaku lama); potret → `/uploads/...`. Selebihnya identik. Tombol Download CV masih `SITE.CV_URL` (FE-10).

### FE-6b (2026-11-29) — selesai
1. Highlighter = `prism-react-renderer` 2.4.1 (versi pasti): menghasilkan token (bukan HTML) → elemen React, tanpa `dangerouslySetInnerHTML`; chunk terpisah `CodeHighlight` (86,56 kB, gzip 27,13) di-lazy-load dan hanya diunduh bila artikel punya blok code berbahasa didukung (`text`/di luar allowlist = `<pre><code>` polos, tanpa unduhan); chunk utama +0,3 kB. Lebih ringan dari shiki (engine regex/WASM + grammar per bahasa).
2. Tema kosong + class `.token.*` di `globals.css` memakai token `@theme` saja (`ink`/`muted`), tanpa warna baru; light/dark otomatis. Grammar bash, http, nginx ditulis ringkas sendiri (paket tak menyediakan) — pewarnaan dasar saja. Alias `js`→`javascript`, `html`→`markup`.
3. Diuji (Puppeteer): `<script>`/`<img onerror>` di blok code tampil sebagai teks, `alert` tak terpanggil.

### FE-10 (2026-11-29) — selesai, build sukses (publik `index` 422,18 kB gzip 135,98; `AdminApp` 187,38 kB gzip 50,06)
1. Unduhan CV memakai fetch→blob (publik dan admin) agar 409/429/503/504/500 terbaca; di publik tombol tetap `<a href={API}/api/cv>` (tanpa JS / klik tengah / Ctrl-Shift-klik membuka tautan langsung), klik biasa di-intercept. Atribut `download` hardcode dan `SITE.CV_URL` dihapus; nama berkas dari `Content-Disposition` (cadangan `Muhamad-Haidar-Ijlal-CV.pdf`). Teks "Preparing your CV… this may take a few seconds." (`role=status`), kegagalan `role=alert`.
2. Admin: dua kartu "Unduh CV publik" dan "Unduh CV lengkap (dengan telepon)" (nonaktif bila telepon kosong); 409 → checklist field kosong + tautan perbaikan; `X-CV-Pages` > 2 → peringatan; 401 → alur refresh/dialog sesi lalu ulang sekali; tombol "Unduh CV" (publik) di header lensa CV pada daftar proyek/tech stack. Varian full memakai fetch dengan `credentials: include` (menyimpang dari UX-2 10.3 "tautan GET", sesuai instruksi agar error JSON terbaca; cookie SameSite=Lax tetap terkirim karena satu site).
3. Checklist kelengkapan per bagian (UX-2 10.2 versi penuh) belum ada — hanya daftar field wajib dari 409; tombol selalu aktif (UX-1 4.6 butir 4). Tidak ada nomor telepon di bundle publik; telepon tidak disimpan/di-log.
4. `grep CV_URL` dan `/cv/` di `src`: nihil. `public/cv/*.pdf` tidak disentuh (FE-8 setelah PM-3).

### TW-1 (2026-11-29) — selesai
`docs/database.md` diperbarui ke kondisi akhir (status, daftar isi, diagram mermaid ERD + diagram hubungan ke `CvData`, 16 CHECK bernomor dengan nama persis `chk_*`, kontrak `CvData` sesuai `cv.service.js`); `docs/api.md` konsisten (77 route cocok dengan indeks); `README.md` singkat dibuat (panduan setup lengkap = TW-2). Komentar usang di `schema.prisma` diperbarui koordinator. Terbuka: `cv_location` "Karawang, Jawa Barat" (data, Q55) vs "West Java" pada entri — hanya konsistensi teks, diubah lewat Pengaturan CV tanpa migration; bulan pendidikan default (Q54); `mailto:` di `social_links`.

### FE-8 (2026-11-29) — selesai kecuali penghapusan `public/cv/*.pdf` (menunggu PM-3)
1. `src/data/*` (5 berkas) dihapus (`git rm`) setelah `cmp` membuktikan identik byte-per-byte dengan `../portfolio-api/seed/data/`; tak ada lagi `@/data` atau import relatif ke `data/` dari `src/`. Typedef `BlogPost`/`Project` sudah ada di services. `src/constants/site.js` dipangkas menjadi `SITE.MARQUEE` saja.
2. Build sukses (238 modul). Chunk: publik `index` 421,65 kB (gzip 135,79); `AdminApp` 187,38 kB (gzip 50,06) terpisah; `CodeHighlight` 86,56 kB; CSS 59,64 kB. Satu-satunya peringatan: chunk `react-three-fiber` 917 kB (lazy via `Orb`, sudah ada sejak awal). Tak ada nomor telepon, `127.0.0.1`, `:4000`, atau rahasia di `dist/` (kemunculan `localhost` = internal react-router dan teks peringatan admin; fallback `http://localhost:4000` hanya saat `import.meta.env.DEV`). `VITE_API_URL` wajib saat build produksi. `prefers-reduced-motion` tetap dihormati.
3. Puppeteer terhadap `/`, `/projects` (13 proyek: All, Web App 2, Dashboard 5, Integration 2, Personal 4), `/projects/rams`, `/blog` (empty state), 404, `/admin/login` — dark dan light; tanpa console error di halaman publik. `/admin/login` mencatat dua 401 di console (cek sesi `/auth/me` + refresh) — wajar, dapat disenyapkan.
4. Belum diuji: login admin sungguhan dan alur "ubah data CV → unduh CV baru" (butuh kredensial). Placeholder gambar proyek `[ slug.jpg ]` tampil sampai gambar diunggah lewat admin. Tak ada script `lint`.

### K-1 + cv_location (2026-11-29, Q56) — selesai, 205 tes lulus
1. `header.github.label` diturunkan dari href social link `github` (buang `https://` dan slash akhir; regex sederhana, tanpa library), `url` = href lengkap (hanya https); href di DB = `https://github.com/muhamadijlal` → label `github.com/muhamadijlal`. Path/query pada href ikut tampil di label (tak ada kasus sekarang). Link lengkap baru dicek di data (`url`), belum di anotasi PDF.
2. `site_settings.cv_location` = "Karawang, West Java" (DB lokal dan `seed/cv-data.json`; catatan `_questions` lama di berkas seed dibiarkan). Teks PDF publik terverifikasi via ekstraksi teks (bukan visual).

### TW-3 (2026-11-29) — dokumen ditulis; `CLAUDE.md` BELUM diubah (menunggu persetujuan pemilik)
`docs/admin-guide.md` (panduan admin) dan `docs/plan/claude-md-proposal.md` (usulan perubahan `CLAUDE.md`, penanda [A] akurasi/status, [B] sinkron dengan keputusan pemilik di plan, [C] baru/belum dikonfirmasi; tabel ringkasan 12 perubahan). Yang belum pernah dikonfirmasi [C]: mitigasi CSRF (Q38), aturan CV `is_active`+`show_in_cv` (Q31), `GET /api/cv?variant=full` (Q45), hapus permanen tanpa undo dan reorder tanpa seret (UX-1), peringatan jangan menjalankan ulang `db:seed:cv` setelah go-live, alt wajib blok gambar (A17).


### Editor TipTap, ukuran compact, fokus halus (2026-11-29, Q59)
Commit: `391a058` (ukuran), `d3da1e1` (fokus), `6180d48` backend marks (`portfolio-api`), renderer publik, editor TipTap. Tes: backend 218, frontend 31 (`npm test` = `node --test`: `markedText` 12, `blockDoc` 19).
1. **Ukuran:** `Button` publik tak berubah; ukuran baru `adm` (mobile `min-h-11`, `sm:` 34px) dan `AdminButton` default `adm`; field admin 50px mobile / 38px `sm:`; `FilterChips` prop `size="adm"`.
2. **Fokus:** satu blok CSS di `globals.css` tanpa `@layer` di bawah `[data-admin]` (menang atas utilitas berlayer): kontrol isian border `ink` + ring 1px; tombol/tautan outline 1px offset 2px pada `:focus-visible`; `forced-colors` memakai `Highlight`; `[tabindex="-1"]` tanpa outline. Kelas `focus-visible:outline-*` lama (~24 file) dibiarkan (kalah oleh CSS baru). Fokus publik identik (Puppeteer).
3. **Backend marks:** server tidak men-trim teks yang punya marks (trim akan menggeser offset) → frontend wajib mengirim teks ter-trim dan menggeser offset; offset yang memotong pasangan surrogate ditolak; link tumpang tindih ditolak; blok/item tanpa `marks` tetap di-trim seperti dulu; `maxContentChars` 80000 sudah menghitung marks, `BODY_LIMIT` 100kb tetap (konten non-ASCII berat bisa kena 413 lebih dulu — perilaku lama).
4. **Renderer publik:** `src/lib/markedText.js`; link hanya dirender bila `https` aman (selain itu teks); `rel="noopener noreferrer nofollow" target="_blank"`; tanpa `dangerouslySetInnerHTML`; markup 4 artikel mock identik byte-per-byte (SSR `cmp`).
5. **Editor:** TipTap dipin 3.34.0 (ekstensi individual, tanpa StarterKit; History di v3 = `UndoRedo`); di-lazy-load (chunk `ArticleEditor` 425,06 kB gzip 135,15; chunk utama publik 423,56 kB gzip 136,71, +0,07 kB; `AdminApp` awal 182,49 kB). Skema editor: heading dan codeBlock tanpa marks, blockquote berisi paragraph, list satu tingkat satu paragraf per item, tanpa hr/ol/strike/underline; link https saja tanpa autolink/linkOnPaste; paste dibersihkan; batas blok dari meta. Form menyimpan `content` sebagai blok API hasil `docToBlocks` (`lib/blockDoc.js`: `blocksToDoc`, `docToBlocks`, `docToBlocksDetailed`), bukan JSON TipTap; dirty dihitung dari blok; blok lama dimuat dengan backtick → mark `code`, saat simpan selalu memuat `marks` (item list selalu objek). Error 422 `content.<i>...` dipetakan ke node ke-i (ringkasan "Blok i" yang bisa diklik). Mark `code` tak digabung bold/italic/link di editor (default TipTap); renderer dan backend mendukung kombinasi. Hardbreak di item list → spasi; alamat link tanpa skema diberi `https://`. `BlockEditor.jsx` dan `BlockFields.jsx` dihapus.
6. **Verifikasi:** Puppeteer E2E 56/56 pemeriksaan (API di-mock; output divalidasi dengan `contentSchema` backend); paste berbahaya (`<script>`, `javascript:`, `http:`, `<img onerror>`, `<iframe>`) tidak masuk. Belum: klik manual dengan backend nyata dan login nyata — butir ada di `docs/admin-manual-test.md` bagian 13 (sudah diperbarui untuk editor baru) dan `docs/smoke-test.md`. Dokumen desain `docs/design/admin-forms.md` dan `admin-panel.md` masih menggambarkan editor blok lama (diberi catatan 'digantikan' di bagian editor).
