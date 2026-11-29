# Usulan perubahan CLAUDE.md (TW-3)

Status: **DISETUJUI pemilik dan DITERAPKAN ke `CLAUDE.md` (2026-11-29, Q57)**, dengan dua syarat yang sudah dimasukkan: `?variant=full` tanpa login selalu 401 (tidak jatuh ke varian publik) dan dialog konfirmasi wajib sebelum hapus permanen. (Teks asli usulan di bawah dipertahankan sebagai riwayat.) Perubahan pada "Keputusan arsitektur" wajib dikonfirmasi pemilik (aturan "WAJIB tanya"), jadi seluruh dokumen ini menunggu persetujuan.
Dasar: `docs/plan/admin-backend.md` rev. 9 (Q1–Q56, bagian "Keputusan otomatis"), kode `src/` saat ini, `../portfolio-api/docs/*`.
Prinsip: `CLAUDE.md` hanya memuat fakta yang tidak bisa diturunkan dari kode. Daftar komponen/endpoint rinci tidak diulang (lihat `docs/admin-guide.md`, `../portfolio-api/docs/api.md`, `database.md`).

## Penanda

- **[A] Akurasi/status**: menyesuaikan teks dengan keadaan kode sekarang. Tidak mengubah keputusan.
- **[B] Sinkron dengan keputusan pemilik yang sudah ada di plan**, tetapi **mengganti teks keputusan di CLAUDE.md**. Butuh konfirmasi karena menyentuh bagian "Keputusan arsitektur".
- **[C] BARU / belum pernah dikonfirmasi pemilik** (default agent atau usulan). Butuh keputusan; boleh ditolak dan tidak dimasukkan.

Ringkasan penanda ada di bagian 5.

---

## 1. Alur data

Ganti:

```diff
-pages/ → features/ → hooks → services/ → data/ (mock). Saat backend siap, hanya isi services/ yang diubah.
+pages/ → features/ → hooks → services/ → API (`../portfolio-api`). Tanpa data cadangan: bila API gagal, komponen menampilkan state error + Retry atau kosong (`DataState`). Service menyusun bentuk yang dipakai komponen (mis. periode dan `isCurrent` journey dari `startDate`/`endDate`, URL gambar absolut). `src/data/` sudah dihapus. Admin (`features/admin`) memakai klien API sendiri (cookie + CSRF + refresh senyap).
```

[A] Seluruhnya status.

## 2. Struktur

Ganti seluruh bagian "Struktur" dengan:

```markdown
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
```

[A] untuk seluruhnya (daftar `src/data/*` lama — projects.js, projectDetails.js, blogPosts.js, blogContent.js, content.js — dihapus dari deskripsi; FE-8 selesai).

## 3. Aturan

Satu baris diubah:

```diff
-- Alias `@/`; import feature lewat `index.js`; komponen tidak import `data/` langsung.
+- Alias `@/`; import feature lewat `index.js`; komponen tidak fetch/mengimpor data langsung (selalu hooks → services). Pengecualian disengaja: admin meng-import `TECH_LOGOS` untuk pemilih logo.
```

[A]. Baris aturan lain tidak berubah.

## 4. Keputusan arsitektur

Teks pengganti per butir. Butir yang tidak tercantum **tidak berubah** (Backend repo terpisah, Auth satu admin + JWT, Admin di Vite yang sama, Status konten `is_active`, Tipe proyek/kategori blog, Upload gambar, Validasi backend strict, Logo `TECH_LOGOS`).

### 4.1 Rujukan rencana [A]

```diff
-Rencana lengkap: `docs/plan/admin-backend.md`. Ringkasan keputusan:
+Rencana lengkap dan riwayat keputusan (Q1–Q56): `docs/plan/admin-backend.md`. Backend, admin, dan generator CV sudah terimplementasi; dokumen operasi: `../portfolio-api/docs/`, `docs/admin-guide.md`. Ringkasan keputusan:
```

### 4.2 Auth: tambahan [B] dan [C]

Tambahkan di akhir butir **Auth**:

```diff
+ Ganti password mencabut semua refresh token (Q51, [B]). Mutasi memakai CSRF: header `X-Requested-With` wajib + `Origin`/`Referer` = `FRONTEND_URL` (Q38, [C] default belum dikonfirmasi pemilik).
```

### 4.3 Data konten [A]

```diff
-- **Data konten dari API.** `src/data/*` hanya sumber seed lalu dihapus setelah seed terverifikasi; tanpa fallback — frontend menampilkan state error/kosong bila API gagal. Yang tetap di kode: `SITE.MARQUEE`, gambar dekoratif kontak, `TECH_LOGOS`, navigasi.
+- **Data konten dari API.** `src/data/*` sudah dihapus (snapshot sumber seed ada di `../portfolio-api/seed/data/`); tanpa fallback — frontend menampilkan state error/kosong bila API gagal. Yang tetap di kode: `SITE.MARQUEE`, gambar dekoratif kontak, `TECH_LOGOS`, navigasi, teks statis UI. Menjalankan ulang `npm run db:seed:cv` menimpa suntingan kolom CV dari admin — jangan dijalankan setelah go-live ([C], peringatan operasional baru).
```

### 4.4 Slug [B]

```diff
-Slug bisa diubah selama `is_active = false`, dikunci setelah aktif.
+Slug bisa diubah hanya selama `is_active = false`; terkunci selama aktif, tanpa penanda "pernah aktif" (Q35).
```

(Memperjelas "setelah aktif" yang ambigu; Q35 sudah dikonfirmasi pemilik.)

### 4.5 Artikel blog [B] — mengganti teks keputusan lama

```diff
-- **Artikel blog:** blok JSON di kolom JSONB `content` (tipe: paragraph, heading level 2–3, code, image, quote, list), bukan Markdown. Isi blok code dirender sebagai teks, tidak pernah sebagai HTML. `readingMinutes` dihitung otomatis saat simpan.
+- **Artikel blog:** blok JSON di kolom JSONB `content`, bukan Markdown. Tipe dan bentuk (nama sama dengan mock lama, Q33): `p {text}`, `h2 {text}`, `h3 {text}`, `list {items[]}`, `code {lang, code}`, `quote {text}`, `image {src, alt, caption}`. `p`/`list` mendukung `` `kode inline` ``. Isi blok code dirender sebagai teks (highlight lewat `prism-react-renderer`, lazy-load), tidak pernah sebagai HTML. `readingMinutes` dihitung otomatis saat simpan.
```

Sub-butir `image.alt` wajib dan `caption` opsional (A17) masih "asumsi belum dikonfirmasi": **[C]**, tidak dimasukkan ke teks di atas kecuali pemilik setuju.

### 4.6 Periode [B] — memperhalus teks keputusan lama

```diff
-- **Periode** (journey/experience/education) disimpan sebagai `start_date` dan `end_date` (null = Present); format tampilan dibuat di frontend.
+- **Periode** (journey) disimpan sebagai `start_date` dan `end_date` (tanggal 1 bulan itu; null = Present), presisi bulan (Q34); format tampilan dibuat di frontend: Work "MM/YYYY — MM/YYYY|Present", Certification "place · location", pendidikan **hanya tahun** "2018 – 2022" (Q47, Q52; bulan pendidikan disimpan Januari/Desember dan tidak tampil).
```

### 4.7 Sumber data CV [B] — mengganti teks keputusan lama

Ganti dua butir ("CV tidak disimpan..." tetap, "Satu sumber riwayat karier" diganti):

```diff
-- **Satu sumber riwayat karier:** tabel journey/experience (kind: Work/Certification/Education) dipakai situs dan CV. Kolom `show_in_cv` (boolean) menentukan entri tampil di CV; `cv_details` (opsional) berisi poin pencapaian khusus CV.
+- **Satu sumber data CV, tanpa tabel CV terpisah** (Q21, Q22, Q26, Q46): CV dibangun dari `journey` (kind Work/Certification/Education; `cv_details` = poin CV), `projects`, `tech_stack`, dan `site_settings` (`cv_summary`, `cv_location`, `cv_languages`, `phone`). `show_in_cv` menentukan entri masuk CV. Butir/skill yang hanya ada di CV (butir gabungan, skill tambahan) = baris khusus-CV di tabel yang sama (`show_in_site=false`, `cv_sort_order` untuk urutan CV; `tech_stack.logo` nullable); endpoint publik memfilter `show_in_site`. Hanya entri `is_active` dan `show_in_cv` yang masuk CV (Q31, [C] default belum dikonfirmasi).
```

### 4.8 CV: akurasi dan status [A]

```diff
-- **CV tidak disimpan sebagai file; di-generate dari database.** Template HTML/CSS di `../portfolio-api/templates/cv/` (desain ulang dari CV lama `public/cv/Muhamad-Haidar-Ijlal-CV.pdf` yang menjadi referensi desain), dirender di server dengan Puppeteer menjadi PDF A4 dengan teks yang bisa diseleksi (ATS-friendly). Nama berkas: `Muhamad-Haidar-Ijlal-CV.pdf`.
+- **CV tidak disimpan sebagai file; di-generate dari database** setiap diminta (tanpa cache). Template HTML/CSS di `../portfolio-api/templates/cv/` (font Carlito; desain ulang dari CV lama), dirender di server dengan Puppeteer menjadi PDF A4 dengan teks yang bisa diseleksi (ATS-friendly). Nama berkas: `Muhamad-Haidar-Ijlal-CV.pdf`. Teks tautan GitHub di CV diturunkan dari URL social link `github` (`github.com/muhamadijlal`, Q56/K-1); `cv_location` = "Karawang, West Java" (data, bisa diubah dari admin — baris ini opsional dan boleh dibuang karena bisa dibaca dari DB).
```

```diff
-- **Dua varian CV dari satu endpoint:** CV publik tanpa nomor telepon; CV lengkap (dengan telepon) hanya bisa di-generate dari admin dan butuh login. Nomor telepon tidak pernah ada di respons endpoint publik.
+- **Dua varian CV dari satu endpoint** (`GET /api/cv` dan `?variant=full`, Q45 [C] default belum dikonfirmasi): CV publik tanpa nomor telepon; CV lengkap (dengan telepon) hanya bisa di-generate dari admin dan butuh login. Nomor telepon tidak pernah ada di respons endpoint publik, bundle frontend, maupun metadata PDF publik, dan hanya tampil di Pengaturan CV dan CV lengkap ([C]: asumsi UX-1 12.1).
```

```diff
-- Tombol "Download CV" di frontend mengarah ke endpoint API (bukan file statis). PDF lama di `public/cv/` **tidak dihapus** sampai template baru dan data CV disetujui pemilik.
-- Data CV awal ditranskripsikan dari PDF lama ke `seed/cv-data.json` (draf); seed CV baru dijalankan setelah pemilik memeriksa dan menyetujuinya.
+- Tombol "Download CV" di frontend mengarah ke endpoint API (bukan file statis; `<a href>` yang di-intercept dengan fetch agar error terbaca). PDF lama di `public/cv/` **belum dihapus**: menunggu persetujuan pemilik atas hasil PDF baru (PM-3, belum diberikan per Q56). Dihapus hanya setelah persetujuan itu dan konfirmasi eksplisit pemilik.
+- Data CV awal ditranskripsikan dari PDF lama ke `seed/cv-data.json` (di-gitignore; disetujui pemilik Q55) dan sudah diseed ke `portfolio_dev`. Repo `portfolio-api` privat; sebelum dibuka publik, riwayat commit wajib diaudit untuk secret/telepon (Q44).
```

### 4.9 Hapus data [C]

Tambahkan butir baru (belum pernah dikonfirmasi; UX-1 12.3 meminta konfirmasi pemilik):

```markdown
- **Hapus di admin selalu permanen** (tidak ada undo/soft delete); dialog konfirmasi wajib, dengan alternatif "Nonaktifkan saja" untuk konten aktif. Urut ulang hanya lewat tombol Naik/Turun + "Simpan urutan" (tanpa seret-lepas).
```

## 5. Ringkasan: perubahan yang perlu persetujuan

| # | Bagian | Penanda | Perubahan |
|---|---|---|---|
| 1 | 4.5 Artikel blog | **B (mengganti teks keputusan lama)** | "paragraph, heading level 2–3…" → `p/h2/h3/list/code/quote/image` (Q33) |
| 2 | 4.7 Sumber data CV | **B (mengganti teks keputusan lama)** | "Satu sumber riwayat karier" → satu sumber data CV (journey + projects + tech_stack + site_settings), baris khusus-CV, `show_in_site`, `cv_sort_order` (Q22/Q26/Q46) |
| 3 | 4.6 Periode | **B (memperhalus)** | Presisi bulan, pendidikan tahun saja, format per kind (Q34/Q47/Q52) |
| 4 | 4.4 Slug | B (memperjelas) | "dikunci setelah aktif" → hanya selama aktif (Q35) |
| 5 | 4.2 Auth | B | Q51 cabut refresh token saat ganti password |
| 6 | 4.8 CV | B/A | Q44 repo privat + audit; K-1 label GitHub; `cv_location` West Java (Q56); PDF lama tetap sampai PM-3 |
| 7 | 4.2 | **C** | CSRF Q38 (default belum dikonfirmasi) |
| 8 | 4.7 | **C** | Q31: CV memuat `is_active` + `show_in_cv` (default) |
| 9 | 4.8 | **C** | Q45: `?variant=full` (default belum dikonfirmasi); telepon hanya di dua tempat (asumsi UX-1; menyentuh data pribadi — WAJIB tanya) |
| 10 | 4.9 | **C** | Hapus permanen tanpa undo; reorder tanpa seret (UX-1 12.3) |
| 11 | 4.3 | **C** | Peringatan jangan menjalankan ulang `db:seed:cv` setelah go-live |
| 12 | 1, 2, 3, 4.1, 4.3 (status `src/data`), 4.8 (nama berkas, cache) | A | Tanpa perubahan keputusan |

Tidak dimasukkan ke CLAUDE.md (bisa diturunkan dari kode/dokumen lain): batas panjang field, daftar endpoint, allowlist bahasa kode (Q37), font Carlito (Q43), rate limit angka, nama env backend, `cv_*` kolom rinci, teks UI admin.

## 6. Hal yang menyimpang dari dokumen desain (info untuk pemilik, bukan perubahan CLAUDE.md)

- UX-1/UX-2 memutuskan unduhan CV lengkap sebagai tautan GET; FE-10 memakai `fetch` + blob (cookie tetap terkirim) agar error JSON (409/429/503) terbaca. Tidak ada keputusan CLAUDE.md yang dilanggar, tetapi menyimpang dari butir UX-1 11.14.
- Dashboard admin dan checklist "Kelengkapan CV" belum selesai seperti di UX-1 3.2/4.6 (tercatat di `docs/admin-manual-test.md`).
