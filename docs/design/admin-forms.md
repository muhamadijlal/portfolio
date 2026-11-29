# Admin Panel: Layout & Komponen Form (UX-2)

> **Catatan (2026-11-29, Q59):** bagian editor blok (tambah blok, "Sisipkan di sini", Naik/Turun per blok, Urungkan 8 detik, komponen BlockEditor) **digantikan** oleh editor artikel TipTap. Sumber kebenaran: `docs/admin-guide.md`, `docs/admin-manual-test.md` bagian 13, dan bagian "Editor TipTap…" di `docs/plan/admin-backend.md`. Dokumen ini dipertahankan sebagai riwayat desain.


Status: DRAF UX-2. Melanjutkan `docs/design/admin-panel.md` (UX-1: peta halaman, alur, sesi, konfirmasi, lensa Situs/CV). Dokumen ini menetapkan **layout desktop dan mobile, pola daftar, form per entitas, editor blok, form pengaturan, dan inventaris komponen**. Tidak ada kode aplikasi. State loading/kosong/error/sukses secara rinci menjadi UX-3; di sini hanya state yang membentuk struktur form.

Sumber: `CLAUDE.md`, `docs/plan/admin-backend.md` (rev. 8; Q6, Q15, Q16, Q22-Q27, Q33-Q37, Q46-Q48, A17), `docs/design/admin-panel.md`, `../portfolio-api/docs/database.md`, serta kode `src/components/common/*`, `src/features/blog/components/PostContent.jsx`, `src/styles/globals.css`.

## 1. Prinsip desain form

1. **Satu kolom, label di atas input, urutan = urutan prioritas.** Form dipecah menjadi seksi bernomor-tanpa-angka (`SectionLabel` + garis `border-line`), bukan tab, supaya seluruh isi bisa dipindai dan dicari dengan Ctrl+F.
2. **Simpan eksplisit.** Satu bilah aksi lengket (sticky) berisi Simpan dan Batal; tidak ada autosave (keputusan 13.1).
3. **Tidak hanya warna.** Palet monokrom: status, error, wajib, dan terkunci selalu punya teks atau ikon. Tidak ada warna baru di luar token `@theme`.
4. **Hanya field yang relevan tampil.** Field berubah menurut `kind` (journey), Tempat tampil (proyek/tech stack), dan tipe blok. Field yang disembunyikan tidak dihapus nilainya.
5. **Pakai ulang sebelum membuat.** Komponen `components/common` dipakai apa adanya (bagian 11); komponen baru hanya bila tidak ada padanan.
6. **Aksesibel dari awal.** Setiap input punya `<label>` terhubung, petunjuk lewat `aria-describedby`, error lewat `aria-invalid` + pesan teks; semua interaksi seret punya padanan tombol.
7. **Peringatan isi sensitif** muncul tepat di field yang berisiko (bagian 9), bukan di halaman terpisah.

## 2. Token dan gaya dasar admin

Semua dari `@theme` di `src/styles/globals.css`; tema gelap default, tema terang otomatis lewat `ThemeToggle` (token sama berganti nilai).

| Elemen | Kelas / token |
|---|---|
| Latar halaman | `bg-bg` |
| Kartu seksi, sidebar, baris daftar, dialog | `bg-card border border-line` (dialog `border-line-strong`) |
| Input, textarea, select | `bg-bg border border-line-strong text-ink placeholder:text-dim rounded-xl px-4 py-3 text-[15px]`; fokus `focus-visible:border-ink` + outline 2px `ink` offset 2px |
| Input dikunci (slug aktif, hanya-baca) | `bg-card text-muted border-dashed` + ikon kunci + teks alasan di bawahnya |
| Label | `text-[13px] text-soft`; wajib ditandai teks "(wajib)" atau "(opsional)" di samping label, bukan bintang saja |
| Petunjuk | `text-[13px] text-muted` |
| Hitung karakter | `font-mono text-[11px] text-dim`, tampil bila >= 80% batas atau sedang fokus |
| Error field | pesan `text-ink` dengan ikon peringatan dan awalan "Error:" (agar terbaca tanpa warna), input `border-ink` tebal 2px, `aria-invalid="true"` |
| Judul seksi | `SectionLabel` (huruf kapital 11px `text-muted`) di atas `h2` ukuran 20-24px `font-medium tracking-[-0.03em]` |
| Angka/kode/slug | `font-mono` |
| Radius | kartu `rounded-2xl`, kontrol `rounded-xl`, tombol/chip `rounded-full` (selaras situs) |
| Fokus tombol/tautan | outline 2px `ink` offset 2px (satu gaya untuk semua) |
| Target sentuh | `min-h-11` (44px) di layar < `lg` |

Tidak ada `reveal`, `reveal-image`, `word-reveal` di admin (UX-1 butir 6). Aturan `prefers-reduced-motion` di `globals.css` sudah mematikan semua `animation` dan `transition` secara global; admin mengandalkannya dan tidak menambah animasi di luar transisi singkat (<= 150ms) untuk fokus, dialog, toast, dan drawer.

## 3. Layout aplikasi admin

### 3.1 Desktop (>= 1024px, `lg`)

```
+-----------------------------------------------------------------+
| (lewati ke konten)                                              |
+----------+------------------------------------------------------+
| SIDEBAR  |  PageHeader: [BackLink]  Judul halaman    [aksi]     |
| 248px    |  -------------------------------------------------   |
| bg-card  |  konten (max-w-5xl untuk daftar, max-w-3xl form)     |
| border-r |                                                      |
|          |                                                      |
| nav      |                                                      |
| ...      |                                                      |
| kaki:    |                                                      |
| Lihat    |  +------------------------------------------------+  |
| situs    |  | FormActionBar (sticky bawah): status | Batal | Simpan |
| Tema     |  +------------------------------------------------+  |
| Password |                                                      |
| Keluar   |                                                      |
+----------+------------------------------------------------------+
```

- Sidebar tetap (`sticky top-0 h-dvh`, scroll sendiri bila panjang), isi sesuai UX-1 bagian 3.1. Nama brand kecil di atas (teks, `font-medium`), tanpa logo.
- Area konten `px-8 py-10`; lebar maksimum: **daftar `max-w-5xl`**, **form `max-w-3xl`**, **editor blok `max-w-3xl`**, **pratinjau artikel 680px** (sama dengan `PostContent`).
- `xl` (>= 1280px): form proyek/artikel/tech stack/journey memakai dua kolom: kolom utama (`minmax(0,1fr)`) dan **panel samping 300px** berisi kartu **Publikasi** (status, tempat tampil, tanggal terbit, aksi Lihat di situs, Hapus). Di bawah `xl` kartu Publikasi sama dipindah ke **atas** kolom tunggal (satu komponen, urutan DOM: Publikasi dulu; di `xl` ditaruh di kolom kanan dengan `order`/grid). Urutan DOM tetap Publikasi lebih dulu supaya pembaca layar dan keyboard menemukan status sebelum isi.
- `FormActionBar`: lengket di dasar area konten (`sticky bottom-0 bg-bg/90 backdrop-blur border-t border-line`), kiri: teks status ("Perubahan belum disimpan" / "Tersimpan" / kosong), kanan: **Batal** (`ghost`) dan **Simpan** (`light`). Hilang di halaman tanpa form.

### 3.2 Mobile dan tablet (< 1024px)

```
+----------------------------------+
| [Menu]  Admin        [Lihat situs]|   <- bilah atas sticky, bg-bg, border-b
+----------------------------------+
| PageHeader (BackLink, judul)     |
| konten satu kolom, px-4          |
| ...                              |
+----------------------------------+
| Batal              [   Simpan  ] |   <- FormActionBar sticky bawah
+----------------------------------+
```

- Sidebar menjadi **drawer** dari kiri (dialog modal: fokus terjebak, Esc/klik latar menutup, tombol tutup `CloseIcon`, `aria-modal`). Tombol buka `MenuIcon` dengan `aria-expanded` dan `aria-controls`. Drawer menutup otomatis saat navigasi rute.
- Bilah aksi bawah: Simpan memenuhi lebar sisa (`flex-1`), Batal teks saja. Memperhitungkan `env(safe-area-inset-bottom)`.
- Tidak ada scroll horizontal pada halaman (kecuali blok kode dan `FilterChips`, yang memang bisa digeser).
- Teks isi form 16px (`text-base`) di layar kecil agar iOS tidak memperbesar halaman saat fokus input.
- Dua kolom di dalam seksi (mis. tipe + tahun) menjadi satu kolom di bawah `sm`.

### 3.3 Struktur halaman form (semua entitas)

```
BackLink "Proyek"
PageHeader: judul (nama item atau "Proyek baru")  + deskripsi singkat
[Spanduk baris khusus-CV]                 (bila relevan, UX-1 6.5)
[Ringkasan error: "3 field perlu diperbaiki"]  role="alert", tautan ke tiap field
Kartu PUBLIKASI   (status, tempat tampil, tanggal terbit, Lihat di situs, Hapus)
Seksi 1 ... Seksi n (kartu bg-card, SectionLabel + h2)
FormActionBar (sticky)
```

Kartu Publikasi berisi: switch **Aktif/Draf**, kontrol **Tempat tampil** (bila ada), teks tanggal terbit (artikel), tautan **Lihat di situs** (hanya Aktif dan tampil di situs), dan tombol **Hapus ...** (varian `outline`, ikon tempat sampah, label eksplisit; membuka dialog UX-1 7.1). Hapus tidak ada di baris daftar (keputusan 13.2).

## 4. Daftar (list) dan reorder

### 4.1 Anatomi baris

Daftar memakai satu komponen `AdminList` (baris kartu, bukan `<table>` penuh) agar satu pola dipakai proyek, tech stack, journey, prinsip, tulisan, kategori, tautan sosial.

Desktop (>= `lg`), grid kolom: `[urutan 48px] [judul + keterangan 1fr] [meta] [badge] [toggle] [aksi]`.

```
 03  | RAMS - Rest Area Monitoring         | webapp  2024  lg | [Situs + CV] [Draf] | (o) Aktif | Ubah
     | /projects/rams                      |                  |                     |           |
```

Mobile (< `lg`): kartu dua baris, meta dan badge di baris kedua, toggle dan tombol di baris ketiga.

```
+--------------------------------------+
| 03  RAMS - Rest Area Monitoring      |
|     webapp - 2024 - lg               |
|     [Situs + CV] [Draf]              |
|     (o) Aktif                  Ubah  |
+--------------------------------------+
```

- **Judul adalah tautan** ke form ubah (`<a>` ke `/admin/<entitas>/:id`); seluruh baris tidak dibuat klik-penuh agar toggle dan tombol tidak bertabrakan. Tautan Ubah tambahan di kanan hanya duplikat visual untuk target sentuh; diberi `aria-hidden` dan `tabindex=-1` agar tidak terbaca dua kali (judul sudah tautan).
- Kolom yang tidak relevan untuk baris CV saja diisi "-" (UX-1 6.4); kerangka `border-dashed border-line`, teks "Tidak tampil di situs".
- Baris Draf: teks judul `text-soft` (bukan hanya redup) dan badge `Draf` selalu ada.
- Judul daftar halaman: `h1` + jumlah ("14 proyek"); di atas daftar: lensa (`FilterChips`), status (`FilterChips`), tombol tambah (`Button` `light` dengan `PlusIcon`), **Atur urutan** (`Button` `outline`).
- Hasil filter diumumkan lewat live region ("Menampilkan 16 baris").

### 4.2 Toggle aktif/nonaktif

Komponen `SwitchToggle` (`role="switch"`, `aria-checked`) dengan **teks tetap di samping**: "Aktif" / "Draf" (bukan hanya posisi). Dua bentuk:

- Di baris daftar: ukuran kecil, label dalam `aria-label` lengkap ("Aktifkan RAMS - Rest Area Monitoring"), teks tampil "Aktif" atau "Draf".
- Di kartu Publikasi: ukuran besar dengan keterangan akibat: Aktif = "Tampil di situs (dan CV bila diizinkan)"; Draf = "Tidak tampil di situs maupun CV".

Perilaku sesuai UX-1: klik -> permintaan -> toggle sibuk (`aria-busy`, dinonaktifkan sementara) -> baris diperbarui setelah respons; tidak optimistis. Menonaktifkan konten yang tampil membuka dialog konfirmasi ringan (UX-1 7.2). Toggle gagal (422, mis. field situs wajib belum lengkap) -> pesan di baris + tautan "Lengkapi di form" dan toggle kembali ke Draf. **Featured** (proyek) adalah `SwitchToggle` kedua berlabel "Featured" hanya di lensa Situs/Keduanya, disembunyikan untuk baris CV saja. **`show_in_cv`** (journey) adalah switch "Di CV" di baris.

### 4.3 Reorder aksesibel (mode "Atur urutan")

Mengikuti UX-1 4.4. Spesifikasi layout:

- Masuk mode: tombol **Atur urutan** berubah menjadi bilah mode di atas daftar: "Mode urut: gunakan tombol Naik/Turun atau seret. [Batal] [Simpan urutan]". Filter, toggle, tautan Ubah, dan tombol tambah dinonaktifkan selama mode (`aria-disabled` + teks alasan).
- Tiap baris menampilkan: **nomor posisi** (`font-mono`), **pegangan seret** (`GripIcon`, hanya `pointer: fine`), **tombol Naik** dan **Turun** (ikon `ChevronUpIcon`/`ChevronDownIcon` + `aria-label` "Naik: <judul>, posisi 3 dari 14"). Tombol di baris pertama/terakhir `aria-disabled` (bukan hilang) agar tata letak tetap.
- Setelah tombol ditekan, **fokus tetap pada tombol yang sama di posisi baru** (komponen menggeser DOM lalu memulihkan fokus) dan live region (`aria-live="polite"`) mengumumkan "RAMS pindah ke posisi 2 dari 14". Seret mengumumkan hal yang sama saat dilepas. Seret memakai API pointer sederhana; tanpa pustaka dnd bila bisa (keputusan 13.3).
- Seret **tidak pernah satu-satunya cara**; di layar sentuh pegangan seret disembunyikan dan hanya tombol Naik/Turun tampil (target 44px).
- `prefers-reduced-motion`: baris langsung berpindah tanpa animasi geser (otomatis dari aturan global); yang dipindahkan ditandai `border-ink` selama 1 detik sebagai penanda statis, bukan gerak.
- Daftar proyek pada lensa Situs menampilkan badge `sm`/`lg` per baris dan **pratinjau pasangan**: dua kolom mini yang menunjukkan bagaimana layout "Selected Work" mengelompokkan (sm-lg / lg-sm); hanya baris `Featured` yang masuk bagian ini. Dirender sebagai kisi garis kecil berlabel nomor (bukan gambar), supaya ringan.
- Lensa CV: urutan per kelompok (`cv_section` untuk proyek, `cv_group` untuk skill); sub-judul kelompok adalah `h2`, daftar per kelompok adalah satu `<ul>`; tombol Naik/Turun tidak melewati batas kelompok.
- Simpan urutan: satu permintaan batch; tombol sibuk; sukses -> keluar mode + toast "Urutan disimpan" dengan **Lihat di situs**. Gagal -> mode tetap, urutan staging tidak hilang.

### 4.4 Daftar per entitas (kolom)

| Entitas | Judul / baris 2 | Meta | Badge | Toggle |
|---|---|---|---|---|
| Proyek | judul / `/projects/<slug>` atau "Tidak tampil di situs" | tipe, tahun, `sm`/`lg` | Penempatan + Draf | Aktif, Featured |
| Tech stack | `TechLogo` kecil + nama / grup CV bila ada | - | Penempatan + Draf | Aktif |
| Journey | judul / place - location | kind, periode (format situs) | Di CV / Tidak di CV + Draf | Aktif, Di CV |
| Prinsip | judul / 1 baris isi dipotong | nomor posisi | Draf | Aktif |
| Tulisan | judul / kategori - tanggal terbit | menit baca | Aktif atau Draf | Aktif (dialog Terbitkan) |
| Kategori | nama / `slug` | "dipakai N tulisan" | - | - |
| Tautan sosial (di Pengaturan situs) | label / `href` | - | Draf | Aktif |

Prinsip: daftar kecil (4 baris), form ringan **inline**: klik judul membuka panel di bawah baris (disclosure, `aria-expanded`) berisi judul + isi + Simpan/Batal; tidak ada halaman terpisah (UX-1 3.2 mengizinkan keduanya; inline dipilih karena paling sederhana). Kategori: baris yang sama mengedit inline (nama + slug) dengan Simpan/Batal per baris.

## 5. Kontrol "Tempat tampil" (proyek dan tech stack)

Komponen `PlacementField`: radiogroup tiga **kartu radio** (bukan dropdown) agar akibatnya terbaca.

```
(o) Situs saja       Tampil di situs, tidak di CV.
( ) Situs + CV       Tampil di situs dan di CV (data CV diisi di bawah).
( ) CV saja          Hanya muncul di CV. Tidak ada halaman/kartu di situs.
```

Pemetaan: Situs saja = `show_in_site` true, `show_in_cv` false; Situs + CV = keduanya true; CV saja = `show_in_site` false, `show_in_cv` true. Aturan dan dialog perubahan mengikuti UX-1 6.5; bagian CV (`PlacementField` memunculkannya) muncul bila `show_in_cv`. Pada varian CV-saja (dibuat lewat tombol "Tambah butir/baris khusus CV") kontrol ini **terkunci** pada "CV saja" (kartu lain `aria-disabled` dengan keterangan "Dibuat sebagai baris khusus CV").

Journey tidak memakai kontrol ini: hanya satu switch **"Masukkan ke CV"** (`show_in_cv`).

## 6. Form per entitas

Notasi: (W) wajib, (O) opsional. Batas panjang konkret mengikuti Zod BE-4 (`api.md`); form membaca batas dari konstanta bersama dan hanya menampilkan hitung karakter. Nama kolom di kurung untuk FE.

### 6.1 Proyek (`/admin/projects/new`, `/admin/projects/:id`)

Mode **Situs / Situs + CV** (default Tambah proyek). Urutan seksi:

1. **Publikasi** (kartu): switch Aktif/Draf (baru = Draf), `PlacementField`, tautan Lihat di situs, Hapus proyek.
2. **Dasar** (A)
   - Judul `title` (W). Catatan: pada baris CV saja ini juga judul CV.
   - Slug `slug` (W bila tampil di situs): disarankan otomatis dari judul sampai slug disentuh; pola `huruf-kecil-angka-tanda-hubung`; hitung "/projects/<slug>" sebagai pratinjau URL. **Terkunci bila Aktif** (field dikunci + keterangan "Nonaktifkan dulu untuk mengubah slug. URL lama akan 404.", Q15/Q35).
   - Kategori `category` (W) teks bebas (mis. "Platform").
   - Tipe `type` (W) `select`: Web App, Dashboard, Integration, Personal (nilai enum tetap; label dari konstanta service).
   - Tahun `year` (W) teks pendek (bukan angka, nilai bebas seperti "2024" atau "2023-2024"); `inputmode` bebas.
   - Ringkasan `summary` (W) textarea 3 baris.
   - Stack `stack[]` (O): `TagInput` teks bebas (Enter atau koma menambah chip, Backspace pada input kosong menghapus chip terakhir, tiap chip punya tombol hapus `CloseIcon` dengan `aria-label`). Bukan dropdown `TECH_LOGOS`: stack proyek teks bebas ("Laravel 12", "Java (Ant)").
3. **Kartu di halaman Selected Work**
   - Tone `tone` (W): radiogroup 7 kotak kecil (crimson, cobalt, sage, coral, sand, slate, mono) memakai gradient dari `ImageFrame` + **nama teks** di samping; pratinjau `ImageFrame` 16:10 di kanan memakai tone dan gambar terpilih.
   - Ukuran `size` (W): radiogroup `sm` / `lg` dengan teks "Kecil" / "Lebar" dan catatan "Berpasangan dengan kartu di sebelahnya di Selected Work".
   - Featured `is_featured`: `SwitchToggle` (ditampilkan juga di daftar).
4. **Gambar** (O): `ImageUploader` (bagian 8.1) untuk `image`. Pratinjau lewat `ImageFrame` (placeholder otomatis). `gallery` tidak dikelola di v1 (keputusan 13.6).
5. **Detail halaman proyek** (B) dengan `InlineNotice` peringatan info internal (bagian 9)
   - Peran `role` (O), Gambaran `overview` (O), Tantangan `challenge` (O), Solusi `solution` (O): textarea 4-6 baris.
   - Highlights `highlights[]`: `OrderedTextList` (tambah, hapus, Naik/Turun; satu textarea satu baris per item).
   - Tautan `links[]`: `LinkListEditor`, baris berisi Label (W) + URL (W, `https://`), Naik/Turun/Hapus. Peringatan lunak bila URL tampak internal (localhost, IP, `.local`).
6. **Untuk CV** (hanya bila `show_in_cv`): `SectionLabel` "CV" + penjelasan "Teks CV terpisah dari teks situs (paragraf lebih panjang, teknologi di dalam kalimat)."
   - Bagian CV `cv_section` (W): radiogroup/select: "Project Experience (JMTO)", "Personal Project", "Earlier projects".
   - Judul CV `cv_title` (W): terisi otomatis dari `title` saat pertama kali mengaktifkan CV (hanya bila masih kosong); tanpa titik/en dash akhir (template menambah pemisah).
   - Deskripsi CV `cv_description` (O untuk Earlier, W lainnya bila kosong ditolak server): textarea, plain text, hitung karakter, `InlineNotice` privasi (bagian 9).
   - Urutan CV tidak diedit di sini; keterangan + tautan "Atur di daftar proyek, lensa CV".
   - Bantuan butir gabungan (UX-1 6.5) tampil hanya pada varian CV-saja.

**Varian CV-saja** (`Tambah butir khusus CV`; juga saat membuka baris `show_in_site=false`):

- Spanduk hanya-baca: "Baris khusus CV: hanya muncul di CV, tidak di situs publik."
- Seksi tampil: Publikasi (Aktif/Draf, `PlacementField` terkunci "CV saja"), **Untuk CV** (cv_section, cv_title yang sekaligus mengisi `title`, cv_description). Seksi Dasar, Kartu, Gambar, Detail **tidak dirender** (UX-1 6.5).
- Teks bantuan: "Butir gabungan: buat baris ini, lalu matikan 'Di CV' pada proyek-proyek asalnya."
- Pratinjau CV: kartu kecil menampilkan "Judul. Deskripsi" seperti tampil di CV (format Project Experience atau Personal Project, mengikuti UX-4) agar admin melihat hasilnya sebelum mengunduh PDF.

Aksi: Simpan (`light`), Batal. Pada baris baru: "Simpan draf" -> pindah ke `/admin/projects/:id`. Aktifkan hanya bisa bila field wajib situs lengkap (422 menunjuk field).

### 6.2 Pengaturan situs (`/admin/site`)

Satu halaman, **empat seksi, masing-masing punya tombol Simpan sendiri** (UX-1 3.2). Tidak ada `phone` dan field `cv_*` di sini (UX-1 butir 13).

1. **Identitas**: `brand` (W), `full_name` (W), `role` (W), `roles[]` (W, `OrderedTextList`, 1-6 item, "Daftar peran yang bergantian di hero"), `location` (W, label "Lokasi (tampil di situs)"), `email` (W, `type=email`; keterangan "Tampil publik di situs dan kontak. Bukan nomor telepon.").
2. **Bio hero**: `hero_bio` textarea 3 baris (W), hitung karakter.
3. **About**: `BoldTextField` (bagian 7), `about_text` (W).
4. **Tautan sosial**: `AdminList` mini: tiap baris `key` (hanya-baca untuk yang ada), `label` (W), `href` (W; `https://` atau `mailto:`), Aktif, Naik/Turun. **Tambah** hanya memunculkan key yang belum dipakai dari daftar yang punya ikon (`SOCIAL_ICONS`: linkedin, github, email). Hapus lewat dialog UX-1 7.1 (satu tombol "Hapus tautan" di panel ubah baris). Urutan lewat Naik/Turun di dalam seksi (simpan bersama seksi, satu batch).

Pesan keterangan di tiap seksi menyebut dampaknya: "Tampil di Navbar, Footer, dan Hero". Tombol di bawah tiap kartu: "Simpan identitas", "Simpan bio hero", "Simpan about", "Simpan tautan". `FormActionBar` global tidak dipakai di halaman ini; navigasi dengan perubahan belum disimpan tetap dijaga (UX-1 7.3).

### 6.3 Journey (`/admin/journey/new`, `/admin/journey/:id`)

Field berubah menurut `kind`. `kind` dipilih pertama (radiogroup: Work, Certification, Education); mengganti `kind` setelah ada isi membuka dialog "Beberapa field akan disembunyikan, nilainya tidak dihapus".

| Field | Work | Certification | Education |
|---|---|---|---|
| Jenis `kind` | W | W | W |
| `title` | W "Jabatan" | W "Judul sertifikasi" | W "Jurusan" (tanpa IPK, Q48) |
| `place` | W "Perusahaan" | W "Penyelenggara" | W "Institusi" |
| `location` | O "Kota/negara" (dipakai CV) | O "Kota" (situs menampilkan `place - location`, Q52) | O "Kota, provinsi" |
| Periode | bulan-tahun | bulan-tahun | **tahun saja** |
| `gpa` | - | - | O (teks, mis. "3.70") |
| `thesis` | - | - | O (judul saja; "Thesis & Journal:" ditambahkan template, UX-4) |
| `cv_details` | O bullet | O bullet | - (tidak ada bullet) |
| `show_in_cv` | switch | switch | switch |
| Aktif | switch (kartu Publikasi) | sama | sama |

Seksi:

1. **Publikasi**: switch Aktif/Draf; switch **Masukkan ke CV** (`show_in_cv`); Hapus entri. Catatan: "Urutan di situs diatur di daftar. Urutan CV mengikuti tanggal mulai terbaru."
2. **Dasar**: `kind`, `title`, `place`, `location`.
3. **Periode** (`PeriodField`, bagian 8.3)
   - Work/Certification: Mulai = bulan (select 01-12 dengan nama bulan) + tahun (`inputmode=numeric`, 4 digit); Selesai = sama, plus checkbox **"Masih berlangsung (tampil 'Present')"** yang mengosongkan dan menonaktifkan Selesai (`end_date` null).
   - Education: Mulai dan Selesai berupa **tahun saja**; bulan tidak ditampilkan di form. Nilai disimpan sebagai 01/<tahun> (mulai) dan 12/<tahun> (selesai) oleh service form (Q47, Q54). Keterangan: "Pendidikan tampil sebagai tahun saja, mis. 2018 - 2022."
   - Validasi klien: selesai >= mulai; pesan per field. Server tetap menolak (422).
   - **Pratinjau teks** hanya-baca di bawah periode: "Di situs: 04/2024 - Present" / "Di CV: 04/2024 - Present" (Work, Certification) atau "2018 - 2022" (Education), dihitung dari state form; membantu memastikan format identik dengan situs.
4. **Detail pendidikan** (hanya Education): `gpa`, `thesis`. Pratinjau judul situs: "<title> - GPA <gpa>" (selaras Q52).
5. **Untuk CV** (hanya bila `show_in_cv` dan bukan Education): `cv_details` sebagai `OrderedTextList` (poin pencapaian, satu textarea per poin, tambah/hapus/Naik/Turun, batas jumlah dan panjang dari server), `InlineNotice` privasi (bagian 9). Untuk Education seksi ini diganti catatan "Pendidikan di CV tidak memiliki poin."
6. **Pratinjau CV**: kartu kecil hanya-baca yang menampilkan baris seperti di CV (judul, place | location, periode rata kanan, bullet) agar admin melihat hasilnya. Hanya render teks, tanpa upaya meniru tipografi PDF.

### 6.4 Tech stack (`/admin/tech-stack/new`, `/admin/tech-stack/:id`)

Mode **Situs / Situs + CV** (default Tambah tech stack) atau **CV saja** (Tambah baris khusus CV, UX-1 6.5).

1. **Publikasi**: Aktif/Draf, `PlacementField`, Hapus.
2. **Dasar**: `name` (W). Pada baris CV saja label "Nama baris (internal)", saran awalan "CV Skill: ..." (hanya petunjuk; tidak dipaksa).
3. **Logo** (hanya bila tampil di situs; W): `TechLogoPicker` (bagian 8.2). Pada baris CV saja seksi ini tidak dirender (`logo` null).
4. **Untuk CV** (hanya bila `show_in_cv`):
   - Grup `cv_group` (W): radiogroup Backend, Frontend, Database, Tools.
   - Label baris `cv_row_label` (O): dipakai bila grup punya baris berlabel (mis. Database: RDBMS, Design, Querying, Integration); petunjuk "Kosongkan untuk grup tanpa label (Backend, Frontend, Tools)".
   - Teks baris `cv_row_text` (W): textarea 2-3 baris, plain text, mis. "PHP (Laravel, CodeIgniter), Node.js (Express, Prisma, Sequelize), Python". `InlineNotice` privasi.
   - Urutan CV: tautan ke daftar lensa CV (sama seperti proyek).
   - Pratinjau CV: satu baris "Label: teks" seperti di CV.

Aturan khusus: baris situs 1:1 (15 baris awal) umumnya `show_in_cv` false (seed DB-3b); form tidak memaksa. Memilih "Situs + CV" menampilkan seksi CV wajib.

### 6.5 Kategori blog (`/admin/blog/categories`)

Satu halaman: `PageHeader`, form tambah ringkas di atas (Nama (W), Slug (W; otomatis dari nama), tombol **Tambah kategori**), lalu `AdminList`. Baris: nama, slug (`font-mono`), "dipakai N tulisan". Ubah di tempat (nama + slug, Simpan/Batal per baris). Hapus: tombol "Hapus kategori" per baris; **dinonaktifkan** bila N > 0 dengan teks "Dipakai N tulisan; pindahkan tulisannya dulu" (tautan ke daftar tulisan terfilter kategori). Bila 409 dari server tetap muncul, pesan sama ditampilkan di baris. Urutan: abjad nama, tidak ada reorder.

### 6.6 Prinsip kerja (`/admin/principles`)

Daftar 4 item dengan nomor hanya-baca ("01".."04", diturunkan dari posisi di antara baris aktif; label "Nomor mengikuti urutan"). Ubah inline (disclosure di bawah baris): `title` (W), `body` (W, textarea 3 baris). Toggle Aktif di baris; mode Atur urutan seperti 4.3; tombol **Tambah prinsip** (form inline kosong di atas daftar); Hapus prinsip di dalam panel inline (dialog UX-1 7.1 menyebut "Nomor 01.. akan bergeser"). Tanpa pratinjau terpisah; teks nomor ditampilkan sebagai keterangan.

### 6.7 Artikel blog (`/admin/blog/new`, `/admin/blog/:id`)

Urutan seksi: **Publikasi** (Aktif/Draf diganti tombol **Terbitkan** / **Tarik dari situs**, UX-1 4.3; tanggal terbit hanya-baca "Diterbitkan 12 Mar 2026" atau "Belum pernah diterbitkan"; Hapus tulisan), **Dasar** (judul (W), slug (W; terkunci selama Aktif), ringkasan `excerpt` (W), kategori `category_id` (W, `select`; tautan "Kelola kategori" bila kosong), tone (W, `ToneField` sama dengan proyek), cover (O, `ImageUploader`), **Menit baca** hanya-baca "N menit (dihitung otomatis saat simpan)"), **Isi artikel** (editor blok, bagian 7) dengan tab **Edit | Pratinjau** (`FilterChips` sebagai segmented control, `aria-controls` ke panel).

## 7. Editor blok (artikel)

### 7.1 Tingkat kerumitan (keputusan)

Minimal yang memenuhi Q6/Q33/FE-6: **daftar blok yang diedit sebagai formulir biasa**, bukan editor kaya.

Yang ADA:
- Tujuh tipe: `p`, `h2`, `h3`, `list`, `code`, `quote`, `image` (nama sama mock).
- Tambah (di akhir dan di sela blok), hapus, **Naik/Turun** per blok.
- Satu masukan per tipe (lihat 7.3); `` `kode inline` `` diketik langsung dengan tanda kutip terbalik (tanpa toolbar).
- Pratinjau memakai `PostContent` yang sama dengan situs.
- Hapus blok langsung dengan **Urungkan** lewat toast (state lokal, bukan permintaan ke server).

Yang SENGAJA TIDAK ADA (agar FE-6 tidak membengkak):
- Seret-dan-lepas blok (Naik/Turun cukup; 5-30 blok per artikel).
- Toolbar teks kaya, tebal/miring/tautan di dalam `p` (skema JSON tidak mendukungnya selain `` `kode` ``).
- Konversi antartipe blok (hapus lalu tambah), daftar bertingkat/berurut, tabel, embed.
- Autosave/draf lokal, riwayat undo global, kolaborasi.
- Penyorotan sintaks di editor (hanya di situs publik, FE-6b).
- Pustaka media; gambar diunggah per blok.

### 7.2 Layout editor

```
ISI ARTIKEL                                      [Edit | Pratinjau]
InlineNotice: jangan memuat IP/kredensial/data internal
-----------------------------------------------------------------
 (+ Sisipkan di sini)                       <- celah sebelum blok 1
+--- Blok 1 - Heading 2 ------------ [Naik][Turun][Hapus] ---+
|  [ input teks ................................... ]        |
+-------------------------------------------------------------+
 (+ Sisipkan di sini)
+--- Blok 2 - Paragraf ------------ [Naik][Turun][Hapus] ----+
|  [ textarea ............................................ ]  |
|  Tips: `kode` untuk kode inline                    312/4000 |
+-------------------------------------------------------------+
 ...
 [ + Tambah blok ]                          <- tombol utama di bawah
```

- Setiap blok adalah `<section aria-labelledby=...>` kartu `bg-card border border-line` dengan header: nomor, nama tipe (teks), tombol **Naik**, **Turun**, **Hapus** (ikon + `aria-label` "Naik: blok 2, Paragraf"). Tombol Naik di blok pertama dan Turun di blok terakhir `aria-disabled`.
- Celah antar-blok: tombol kecil "+ Sisipkan di sini" (`ghost`, `PlusIcon`) yang **selalu terlihat di layar sentuh** dan muncul saat hover/fokus di desktop (tetap dapat difokus lewat Tab).
- **AddBlockMenu** (komponen yang sama untuk celah dan tombol bawah): tombol disclosure (`aria-expanded`) membuka daftar tombol tujuh tipe berlabel Indonesia: Paragraf, Judul bagian (H2), Judul sub-bagian (H3), Daftar, Kode, Kutipan, Gambar. Esc menutup dan mengembalikan fokus ke pemicu. Blok baru dibuat kosong dan **fokus pindah ke input pertamanya**; pembaca layar diumumi "Blok 4 Paragraf ditambahkan".
- Setelah Naik/Turun, **fokus tetap pada tombol yang sama** di posisi baru dan live region: "Blok 3 (Kode) pindah ke posisi 2 dari 9".
- Hapus: menghapus segera, toast `role="status"` "Blok 3 (Kode) dihapus. [Urungkan]" selama 8 detik; fokus pindah ke blok berikutnya (atau sebelumnya, atau tombol Tambah blok bila kosong).
- Editor kosong menampilkan teks "Belum ada isi. Tambah blok pertama." dan tombol Tambah blok; Terbitkan ditolak tanpa blok (UX-1 4.3).
- Lebar editor = form (`max-w-3xl`). Textarea tumbuh otomatis sampai 20 baris lalu scroll.

### 7.3 Isi per tipe blok

| Tipe | Label | Kontrol | Aturan |
|---|---|---|---|
| `p` | Paragraf | `textarea` auto-grow (min 3 baris), `lang` mengikuti artikel | Petunjuk: "`kode` di antara tanda kutip terbalik tampil sebagai kode inline." Wajib tidak kosong. |
| `h2` | Judul bagian | `input` satu baris | Wajib. Tidak ada angka otomatis. |
| `h3` | Judul sub-bagian | `input` satu baris | Wajib. Peringatan lunak (bukan error) bila H3 muncul sebelum H2 mana pun: "Judul sub-bagian biasanya di bawah Judul bagian." |
| `list` | Daftar | `OrderedTextList` (satu item satu baris; Enter di item terakhir menambah item; Backspace di item kosong menghapusnya; Naik/Turun/Hapus per item) | Min 1 item tidak kosong. `` `kode` `` didukung. Daftar tak berurut (tanpa penanda angka). |
| `code` | Kode | **`CodeLangSelect`** + `textarea` monospace `font-mono text-[13px]`, `wrap="off"`, `spellcheck=false`, `autocapitalize=off`, scroll horizontal | Bahasa wajib dari allowlist (7.4). Tab tetap memindah fokus (tanpa jebakan keyboard; tidak ada indentasi otomatis). Isi disimpan dan ditampilkan sebagai teks, tidak pernah HTML. Petunjuk: "Jangan menempel kredensial, token, atau IP internal." |
| `quote` | Kutipan | `textarea` 2 baris | Wajib. Tanpa atribusi (skema `quote {text}` hanya teks). |
| `image` | Gambar | `ImageUploader` (8.1) -> mengisi `src`; `alt` (W, input); `caption` (O, input) | `alt` wajib (A17) dengan petunjuk "Jelaskan isi gambar untuk pembaca layar; jangan hanya 'gambar'". Tidak ada opsi "dekoratif". `src` hanya dari server sendiri; tidak ada kolom URL manual. Tampilan: pratinjau kecil (`ImageFrame`) di atas field. |

### 7.4 Pemilih bahasa kode (allowlist)

`CodeLangSelect` = `<select>` bawaan (aksesibel, nol JavaScript tambahan) berisi allowlist saja, dengan label tampilan dan nilai `lang`:

| Nilai | Label |
|---|---|
| `text` | Teks polos |
| `bash` | Bash / shell |
| `js` | JavaScript |
| `jsx` | JSX |
| `json` | JSON |
| `http` | HTTP |
| `nginx` | Nginx |
| `sql` | SQL |
| `yaml` | YAML |
| `html` | HTML |
| `css` | CSS |

Sumber nilai ini adalah usulan default Q37 (bahasa mock + jsx, sql, yaml, html, css). **Daftar final = allowlist Zod di `api.md` (BE-4b)**; FE memakai satu konstanta bersama yang disalin dari sana (bukan dihitung di klien) sehingga admin tidak bisa memilih nilai yang pasti ditolak. Default blok baru: `text`. Memilih bahasa tidak mengubah isi.

### 7.5 Pratinjau

- Tab **Pratinjau** merender `PostHeader`-ringan (judul, kategori, menit baca terakhir tersimpan) dan **`PostContent` dari `@/features/blog`** (sudah diekspor lewat `index.js`; menerima `blocks`) dalam wadah `max-w-[680px]` di atas `bg-bg`, sehingga tampilannya sama dengan situs.
- `PostContent` saat ini tidak mengenal `h3` dan `image` dan **mengembalikan `null` untuk tipe tak dikenal** (membuang blok diam-diam). FE-6 menambah keduanya (plan FE-6); sampai itu selesai pratinjau tidak boleh dipakai sebagai bukti artikel benar.
- Pratinjau memakai state editor **belum disimpan**. Blok yang belum valid (kosong, bahasa di luar allowlist, `alt` kosong) tidak dikirim ke `PostContent`; diganti kotak putus-putus `border-dashed border-line` berisi "Blok N (Tipe) belum valid: alasan" (tautan "Perbaiki" yang kembali ke tab Edit dan memfokus blok itu).
- `PostContent` tidak memakai `reveal`/`word-reveal`, jadi pratinjau tidak menyembunyikan konten; bila FE kelak menambah `reveal` ke renderer, pratinjau admin harus menonaktifkannya (wadah `data-no-reveal`) karena wadah pratinjau bukan viewport halaman.
- Bukan pratinjau "pakai data server": `readingMinutes` dan tanggal terbit memakai nilai tersimpan; keterangan "Menit baca dihitung ulang saat disimpan".

### 7.6 Validasi dan error blok

- Klien (UX saja): blok teks kosong, `lang` di luar allowlist, `alt` kosong, jumlah blok melebihi batas -> pesan di blok; saat Simpan, fokus ke blok pertama yang bermasalah.
- Server 422 dengan jalur per field (mis. `content.3.alt`) dipetakan ke blok ke-4 dan ditampilkan di bawah field `alt` blok itu, ditambah ringkasan di atas editor: "Blok 4 (Gambar): alt wajib diisi" dengan tautan ke blok.
- Batas dari Zod (BE-4b): jumlah blok, panjang per blok. Hitung karakter hanya muncul mendekati batas. Tombol **Tambah blok** `aria-disabled` + teks saat jumlah maksimum tercapai.

## 8. Komponen input khusus

### 8.1 ImageUploader

Dipakai: gambar proyek, cover blog, gambar blok, dua potret (Media).

```
+--------------------------+   [ Pilih gambar ]  [ Hapus gambar ]
| ImageFrame pratinjau     |   jpg, png, webp - maks 5 MB
| (placeholder bila kosong)|   Nama: <nama berkas asli>  (hanya klien)
+--------------------------+
```

- `<input type="file" accept="image/jpeg,image/png,image/webp">` disembunyikan secara visual (tetap di pohon aksesibilitas lewat label tombol "Pilih gambar", `aria-describedby` ke petunjuk tipe/ukuran). Tombol memakai `Button` `outline`.
- Alur: pilih berkas -> cek klien cepat (ekstensi/ukuran > 5 MB -> pesan segera, tanpa kirim) -> unggah ke `POST /api/admin/uploads` (progres teks "Mengunggah...", `aria-busy`; tanpa bar animasi) -> URL hasil (WebP UUID) mengisi nilai dan pratinjau memuat dari URL server -> nilai baru ikut Simpan form (unggah bukan simpan).
- Ditolak server (415/422): pesan "Hanya jpg, png, atau webp, maksimum 5 MB" pada kontrol, bukan toast.
- **Ganti** menimpa nilai (berkas lama tetap di server; v1 tanpa pembersihan, keputusan 13.5). **Hapus gambar** hanya untuk slot opsional (cover, gambar proyek); tidak ada hapus untuk potret (UX-1 4.7) dan tidak untuk blok image (blok dihapus sebagai blok).
- Seret-dan-lepas berkas ke area pratinjau diizinkan sebagai kemudahan tambahan (Could); tombol pilih berkas wajib ada.
- Pratinjau `ImageFrame` dengan `zoomOnHover={false}` dan `alt` sesuai field alt (kosong untuk gambar dekoratif cover, "Pratinjau potret" dst.).

### 8.2 TechLogoPicker

- Memakai **kunci `TECH_LOGOS`** yang di-import langsung dari `@/constants/techLogos` (Q9), ditampilkan dengan `TechLogo` (konteks admin: `group` pada ubin sehingga warna brand muncul saat hover/fokus/terpilih).
- Radiogroup berpetak: tiap ubin `<button role="radio">` 88x88, berisi `TechLogo` 28px dan **nama teks** `logo.title` di bawah; ubin terpilih `border-ink bg-raised` + ikon centang kecil (bukan hanya warna). Navigasi panah antar-ubin (roving tabindex), Spasi memilih.
- `TechLogo` sudah punya `aria-label`; di ubin nama teks ditampilkan sehingga label tidak terbaca ganda (ikon di ubin diberi `aria-hidden` lewat pembungkus).
- **Nullable**: opsi pertama "Tanpa logo" (ubin teks) tersedia **hanya pada baris CV saja** (Q46); untuk baris yang tampil di situs wajib memilih satu logo (422 bila tidak). Pilih "Tanpa logo" pada baris situs = ditolak dengan pesan.
- Ukuran daftar kecil (belasan logo) sehingga tidak ada pencarian di v1.
- Menampilkan teks petunjuk: "Logo baru ditambahkan lewat kode (`techLogos.js`)." (Q9).

### 8.3 PeriodField (bulan dan tahun)

- Bulan: `<select>` bernama bulan (Januari..Desember, nilai 01-12). Tahun: `<input inputmode="numeric" maxlength="4">`. Tidak memakai `<input type="month">` karena tampilan dan dukungan berbeda antar-browser dan sulit digaya selaras monokrom (keputusan 13.7).
- Dua grup (`<fieldset><legend>Mulai</legend>`, "Selesai") dengan pesan error satu per grup; "Masih berlangsung" checkbox untuk selesai.
- Mode **tahun saja** (Education): hanya input tahun; bulan disimpan otomatis (Q47/Q54).
- Nilai dikirim sebagai tanggal tanggal-1 bulan itu (kontrak DB); detail format API di `api.md`.

### 8.4 BoldTextField (input `**tebal**` untuk About)

Tujuan: mengedit `about_text` yang memakai penanda `**tebal**` tanpa editor kaya.

```
[ Tebal ]   Pilih kata lalu tekan "Tebal" (atau Ctrl/Cmd+B).
+----------------------------------------------------------+
| textarea (6 baris)                                       |
+----------------------------------------------------------+
Petunjuk: bungkus kata dengan **dua bintang** untuk menebalkan.
Pratinjau:
  Saya membangun **sistem backend** yang ...      <- hasil render
```

- Satu `textarea` (sumber kebenaran: string dengan `**`), tombol **Tebal** (`outline`, kecil) yang membungkus seleksi dengan `**...**` (atau menyisipkan `****` dengan kursor di tengah bila tak ada seleksi; menekan lagi pada seleksi yang sudah dibungkus melepaskan pembungkus). Ctrl/Cmd+B sebagai pintasan. Tidak ada toolbar lain (tanpa miring, tautan, daftar).
- **Pratinjau langsung** di bawah (`aria-live="off"`, bukan live region): tanda `**x**` dirender `<strong class="text-ink">` di antara teks `text-soft`, dengan gaya yang menyerupai section About tetapi **tanpa `word-reveal`** (admin tidak memakai animasi scroll; pratinjau statis).
- Validasi: pasangan `**` harus genap; bila ganjil pesan "Ada ** yang tidak berpasangan" (peringatan klien sebelum Simpan; server tetap sumber). Penanda yang tidak tertutup tidak memblokir pratinjau, tampil apa adanya.
- Bantuan aksesibilitas: tombol Tebal punya `aria-pressed` hanya bila seleksi sedang tertebal; seleksi terbaca lewat `selectionStart/End` tanpa mengubah fokus.

### 8.5 OrderedTextList, TagInput, LinkListEditor

- `OrderedTextList`: daftar input/textarea dengan tombol Naik/Turun/Hapus per item (pola sama 4.3/7.2), tombol **Tambah** di bawah, fokus pindah ke item baru, perubahan diumumkan. Dipakai: `roles`, `highlights`, `cv_details`, `cv_languages`, item `list` blok, Prinsip tidak (daftar sendiri).
- `TagInput`: chip stack proyek, lihat 6.1.
- `LinkListEditor`: pasangan Label + URL per baris, memakai pola `OrderedTextList` dengan dua field.

## 9. Peringatan isi sensitif dan data pribadi

Komponen `InlineNotice` (kartu `border-line bg-card`, ikon peringatan + teks; **bukan toast**, selalu tampil di dekat field, `role="note"`).

| Lokasi | Teks (bahasa Indonesia) |
|---|---|
| Seksi Detail proyek (role, overview, challenge, solution, highlights, links) | "Isi ini tampil di situs publik. Jangan menulis alamat IP, kredensial, token, URL/hostname internal, nama klien atau data internal yang dirahasiakan perusahaan." |
| Editor blok (di atas daftar) | "Artikel bersifat publik. Jangan menempel kredensial, token, atau data internal, termasuk di dalam blok kode dan gambar (tangkapan layar)." |
| Blok `code` | "Periksa kode: hapus kata sandi, token, dan alamat internal sebelum disimpan." |
| Blok `image` | "Pastikan gambar tidak memuat informasi sensitif (tangkapan layar, nama pengguna, alamat IP)." |
| Untuk CV (`cv_description`, `cv_details`, `cv_row_text`) | "Isi ini masuk ke PDF CV yang bisa dibagikan. Jangan menulis data internal perusahaan." |
| `cv_summary` | "Ringkasan tampil di CV publik. Jangan menulis nomor telepon atau alamat rumah di sini." |
| `phone` (Pengaturan CV) | "Hanya muncul di halaman ini dan di CV lengkap. Tidak pernah tampil di situs atau CV publik." |

**Pemeriksa lunak (Should):** fungsi klien murni yang memeriksa teks field di atas terhadap pola umum (IPv4, `localhost`, hostname `.local`/`.internal`, `password=`, `token`, `secret`, `api_key`, awalan `sk-`, deretan 9+ digit yang mirip nomor telepon pada `cv_summary` dan bidang non-telepon). Bila cocok, `InlineNotice` kedua muncul di bawah field: "Teks ini tampak memuat <jenis>. Periksa sebelum menyimpan." **Hanya peringatan; tidak memblokir Simpan** dan tidak menggantikan Zod server. Hasil tidak dikirim ke mana pun dan tidak disimpan. Keputusan 13.8.

Tidak ada tempat admin lain yang menampilkan `phone` (UX-1 butir 12.1). Nilai telepon tidak dimasukkan ke judul dokumen, log klien, atau pesan error.

## 10. Pengaturan CV dan unduhan (`/admin/cv`)

Layout satu kolom (`max-w-3xl`) dengan tiga kartu sesuai UX-1 4.6.

### 10.1 Seksi "Kontak & ringkasan" (satu form, satu Simpan)

| Field | Kontrol | Catatan |
|---|---|---|
| `cv_summary` (W) | textarea 6 baris, hitung karakter | Plain text, tanpa `**` (kontrak: paragraf polos). Keterangan "Terpisah dari About di situs (Q24)". `InlineNotice` privasi. |
| `cv_location` (W) | input | Mis. "Karawang, West Java". Keterangan "Terpisah dari Lokasi situs". |
| `cv_languages` (O) | `OrderedTextList` | Daftar nama bahasa berurutan (tanpa tingkat kemahiran, Q27), Naik/Turun/Hapus, tambah; keterangan "Urutan di sini = urutan di CV". Batas jumlah/panjang dari server. |
| `phone` (O) | `input type="tel" autocomplete="off"` (tanpa tersedia otomatis) | Ikon kunci + `InlineNotice` privasi; nilai terlihat (tidak disamarkan; admin tunggal) tetapi tidak disalin ke halaman lain. Kosong = CV lengkap tanpa baris telepon. |

Setelah simpan: toast "Pengaturan CV disimpan".

### 10.2 Seksi "Kelengkapan CV"

Daftar centang hanya-baca sesuai UX-1 4.6 butir 2: baris per field wajib (nama, `cv_location`, email, `cv_summary`, minimal satu Work aktif di CV) dan per bagian (Education, Experience, Training & Certification, Project Experience, Personal Project, Earlier projects, Skill, Languages) dengan jumlah entri dan tautan ke daftar terfilter. Status baris selalu teks: "Lengkap" atau "Belum diisi" (+ ikon centang atau peringatan). Pertimbangkan kartu dengan `<ul>`; tidak ada interaksi selain tautan.

### 10.3 Seksi "Hasilkan CV"

```
+----------------------------------------------------------------+
| Unduh CV publik                                      [Unduh CV]  |
| Sama seperti yang diunduh pengunjung. Tanpa nomor telepon.      |
+----------------------------------------------------------------+
| (kunci) Unduh CV lengkap (dengan telepon)  [Unduh CV lengkap]   |
| Berisi nomor telepon. Jangan dibagikan atau diunggah ke tempat  |
| publik.                                                         |
+----------------------------------------------------------------+
```

- Dua kartu terpisah, dua tombol **berbeda bentuk dan label**: publik = `Button` `light` "Unduh CV publik"; lengkap = `Button` `outline` dengan `LockIcon` "Unduh CV lengkap (dengan telepon)". Urutan DOM: publik lebih dulu (aksi aman sebagai default).
- Keduanya **tautan navigasi GET** (`href` ke endpoint API; `?variant=full` untuk lengkap), bukan `fetch` (UX-1 butir 14); `Button` dengan `href` yang diawali `http` otomatis memakai `target="_blank" rel="noreferrer"`, sehingga unduhan terbuka tab baru dan cookie ikut terkirim. Nama berkas dari header server.
- Tombol lengkap **dinonaktifkan** (bukan disembunyikan) bila `phone` kosong dengan teks "Isi nomor telepon dulu; tanpa nomor, CV lengkap sama dengan CV publik." (menghindari tindakan sia-sia).
- Bila checklist 10.2 tidak lengkap: sebuah `InlineNotice` di atas kedua kartu "CV belum lengkap: <n> bagian wajib belum diisi. [Lihat daftar]"; tombol tetap aktif (UX-1 4.6 butir 4).
- Kegagalan render, waktu tunggu, dan peringatan jumlah halaman > 2 (UX-4 butir 10) diurus UX-3; di sini hanya ruang: baris status `role="status"` di bawah tiap kartu.
- Tombol "Unduh CV" yang sama dipasang di header lensa CV pada daftar proyek dan tech stack (UX-1 6.3): memakai tombol publik saja (varian lengkap hanya di halaman ini).

## 11. Inventaris komponen

### 11.1 Dipakai ulang dari `src/components/common/` (tidak diubah, kecuali dicatat)

| Komponen | Pemakaian di form/daftar |
|---|---|
| `Button` (`light`, `outline`, `ghost`) | Semua aksi. `href` dipakai untuk unduh CV dan Lihat di situs. Destruktif = `outline` + `TrashIcon` + label eksplisit (tanpa varian baru). **Perubahan kecil yang diperlukan:** gaya `disabled`/`aria-disabled` (kurangi kontras ke `text-dim`, `border-line`, `cursor-not-allowed`, tanpa hover) dan `aria-busy` untuk tombol sibuk; ukuran `sm` (`px-4 py-2 text-[13px]`) untuk aksi di baris. |
| `FilterChips` | Lensa Situs/CV/Keduanya, status, kind journey, kategori; juga segmented control Edit/Pratinjau di artikel. |
| `PageHeader` | Judul + deskripsi halaman. |
| `SectionLabel` | Judul kecil tiap seksi form dan kelompok daftar. |
| `BackLink` | Kembali ke daftar dari form. |
| `Icons` | `PlusIcon`, `MenuIcon`, `CloseIcon`, `ArrowUpRightIcon` (Lihat di situs); ikon baru ditambah di file yang sama (11.3). |
| `ThemeToggle` | Kaki sidebar. |
| `TechLogo` | Daftar tech stack dan `TechLogoPicker`. |
| `ImageFrame` | Pratinjau gambar proyek/cover/potret/blok dan `ToneField` (placeholder bergradasi). |
| `SOCIAL_ICONS` (dari `Icons`) | Pratinjau ikon di daftar tautan sosial. |
| Tidak dipakai | `Marquee`, `Orb` (tidak ada tempat di admin). |

Dari `features/blog`: **`PostContent`** (pratinjau artikel) diimpor lewat `@/features/blog`; admin tidak mengimpor `data/` langsung.

### 11.2 Komponen baru (di `src/features/admin/components/`, kecuali dicatat)

Dibagi menurut dukungan; semua named export, tanpa TypeScript.

| Komponen | Fungsi | Prioritas |
|---|---|---|
| `AdminLayout`, `SidebarNav`, `MobileDrawer`, `SkipLink` | Kerangka bagian 3 | Must |
| `AdminList`, `AdminListRow`, `SortableList` (mode urut, Naik/Turun, seret, live region) | Daftar & reorder | Must |
| `StatusBadge`, `PlacementBadge` | Badge teks Aktif/Draf/penempatan | Must |
| `SwitchToggle` | Aktif/Draf, Featured, Di CV | Must |
| `Field` (label+petunjuk+error+hitung), `TextInput`, `Textarea` (auto-grow), `SelectField`, `RadioCards`/`RadioGroup` | Form dasar | Must |
| `FormErrorSummary`, `FormActionBar`, `UnsavedGuard` | Ringkasan 422, bilah lengket, buang perubahan | Must |
| `ConfirmDialog` (hapus, nonaktifkan, terbitkan, buang), `SessionDialog` | Dialog UX-1 | Must |
| `Toast`/`LiveRegion` | Pemberitahuan dan pengumuman | Must |
| `InlineNotice`, `Banner` (spanduk khusus-CV) | Peringatan, keterangan | Must |
| `PlacementField` | Tempat tampil | Must |
| `OrderedTextList`, `TagInput`, `LinkListEditor` | Daftar bertingkat sederhana | Must |
| `PeriodField` | Bulan/tahun, tahun saja, masih berlangsung | Must |
| `TechLogoPicker`, `ToneField`, `ImageUploader` | Pemilih khusus | Must |
| `BoldTextField` | `**tebal**` | Must |
| `BlockEditor`, `BlockCard`, `AddBlockMenu`, `CodeLangSelect`, `PostPreview` | Editor blok | Must |
| `CvDownloadCards`, `CvReadiness` | Seksi 10.2-10.3 | Must |
| `sensitiveText` (fungsi pemeriksa) | 9 | Should |

Shared UI generik (`SwitchToggle`, `Field`, dialog, toast, `InlineNotice`) bisa ditaruh di `src/components/common/` bila FE menilai dipakai di luar admin; default: tetap di `features/admin` agar bundle publik tidak membesar (admin lazy-load, Q12).

### 11.3 Ikon baru (tambah ke `src/components/common/Icons.jsx`, gaya garis yang sama)

`ChevronUpIcon`, `ChevronDownIcon`, `GripIcon`, `TrashIcon`, `LockIcon`, `AlertIcon`, `CheckIcon`, `UploadIcon`. Ikon dekoratif memakai `aria-hidden` (sudah dari `base`); makna selalu lewat teks/`aria-label` tombolnya.

## 12. Aksesibilitas dan gerak (ringkas)

- Setiap input: `<label for>` (tidak hanya placeholder); petunjuk dan error di-hubungkan `aria-describedby`; wajib = `aria-required` + teks "(wajib)".
- Error 422: ringkasan di atas (role `alert`), fokus ke field pertama yang salah, tiap error di bawah field; blok editor dipetakan ke nomor blok (7.6).
- Radio/ubin (tone, ukuran, tempat tampil, logo): `radiogroup` dengan `aria-label`/legend, navigasi panah.
- Kontras: teks utama `text-ink`/`text-soft` pada `bg-card`; `text-muted` hanya untuk petunjuk non-kritis dan tetap >= 4.5:1 di tema gelap (diverifikasi UX-3); `text-dim` hanya untuk hitung karakter dan nilai dinonaktifkan (informasi sudah ada di teks lain).
- Fokus terlihat di semua kontrol; urutan tab mengikuti urutan visual (Publikasi, isi, bilah aksi).
- Pintasan: Ctrl/Cmd+S = Simpan (cegah dialog simpan browser), Ctrl/Cmd+B = Tebal pada `BoldTextField`; Esc menutup menu/dialog. Pintasan tidak menggantikan tombol.
- Gerak: tidak memakai `reveal`, `reveal-image`, `word-reveal`. Reorder dan toast tanpa animasi berarti; aturan `@media (prefers-reduced-motion: reduce)` di `globals.css` mematikan `animation`/`transition` secara global; fungsi apa pun (urut, tambah blok) harus tetap lengkap tanpa animasi. Pratinjau About tidak memakai `word-reveal`. Pratinjau artikel memakai `PostContent` tanpa `reveal`.
- Pengumuman dinamis (reorder, tambah/hapus blok/item, hasil filter) lewat satu live region sopan (`polite`) bersama, tidak menumpuk.

## 13. Keputusan otomatis (UX-2)

Untuk dicatat ke `docs/plan/` bagian "Keputusan otomatis":

1. Tidak ada autosave/draf lokal (termasuk editor artikel); hanya `UnsavedGuard`, dialog sesi berakhir (UX-1 5.3), dan Ctrl/Cmd+S. Alasan: paling sederhana; sesi tidak membuang state.
2. **Hapus hanya di form** (kartu Publikasi / panel inline), tidak ada tombol hapus di baris daftar. Mengurangi salah klik. Baris menyediakan Ubah dan toggle.
3. Reorder: tombol Naik/Turun adalah mekanisme utama; seret hanya tambahan untuk pointer halus, tanpa pustaka dnd bila memungkinkan.
4. Editor blok = formulir daftar blok (tambah/sisip/hapus/Naik/Turun, undo hapus lokal via toast); tanpa toolbar teks kaya, konversi tipe, atau seret.
5. Penggantian/hapus berkas upload tidak membersihkan berkas lama di server (tanpa tabel media, UX-1 butir 10).
6. `projects.gallery[]` tidak dikelola di UI v1 (tidak ada di plan FE-5 maupun bentuk service); kolom tetap di DB.
7. Periode memakai `select` bulan + input tahun (bukan `type="month"`); Education tahun saja dengan bulan otomatis Januari/Desember (Q47/Q54).
8. Pemeriksa isi sensitif (regex) bersifat peringatan klien saja, Should, tidak memblokir; kewenangan validasi ada di Zod.
9. Destruktif tidak memakai warna baru: varian `outline` + ikon tempat sampah + label verba; error memakai ikon + teks "Error:" + border tebal.
10. Prinsip dan kategori diedit inline (disclosure) tanpa halaman terpisah; tautan sosial hanya key yang punya ikon di `SOCIAL_ICONS`.
11. `Button` perlu gaya `disabled`/`aria-busy` dan ukuran `sm` (perubahan kecil di common, diajukan ke FE).
12. Komponen admin default tinggal di `features/admin/` (lazy-load); bukan di `components/common/`.
13. `CodeLangSelect` = `<select>` bawaan dengan allowlist Zod; default blok baru `text`.
14. Ctrl/Cmd+S (Simpan) dan Ctrl/Cmd+B (Tebal) sebagai pintasan opsional.

## 14. Dependensi dan hal untuk tim lain

- **FE-6 (blog):** `PostContent` harus ditambah `h3` dan `image`, serta tidak membuang tipe tak dikenal diam-diam (admin butuh tahu). Pratinjau bergantung ini.
- **BE-4b / BE-4:** konstanta bersama untuk batas panjang, jumlah blok, dan allowlist bahasa agar FE tidak menebak; error 422 harus memakai jalur field (`content.<index>.<field>`) agar editor memetakan ke blok.
- **BE-5:** reorder batch per kelompok (`cv_section`/`cv_group`) untuk lensa CV; toggle `show_in_cv`.
- **BE-8 / BE-10b:** `phone` hanya admin; endpoint CV publik dan `?variant=full`; kode galat render untuk UX-3.
- **UX-3:** state loading/kosong/error/sukses tiap form dan daftar, state unggah (proses/ditolak/berhasil), state generate CV, verifikasi kontras `text-muted`/`text-dim`.
- **FE-2:** `UnsavedGuard`, `SessionDialog`, `AdminLayout`, `AdminList`.

## 15. Hal yang perlu ditanyakan ke pemilik

Tidak ada yang menahan FE. Yang menyentuh isi/data pribadi/tampilan publik (default dipakai bila tidak dijawab):

1. **Teks peringatan (bagian 9)** adalah usulan wording; isi konten situs tidak berubah. Setujui atau koreksi.
2. **Nomor telepon:** disimpan dan ditampilkan apa adanya (tidak disamarkan) di Pengaturan CV; tombol CV lengkap dinonaktifkan bila telepon kosong. Pastikan tidak ada tempat admin lain yang boleh menampilkannya (UX-1 12.1; default: hanya di dua tempat).
3. **Allowlist bahasa kode (7.4)** memakai usulan default Q37 (11 bahasa); daftar final ditetapkan backend. Sebutkan bila ingin bahasa lain.
4. **Tautan sosial baru** dibatasi pada key yang punya ikon (linkedin, github, email). Bila ingin sosial lain (mis. X, Instagram), ikon baru dan perubahan tampilan situs publik diperlukan, jadi butuh persetujuan.
5. **Hapus tanpa undo** (UX-1 12.3) tetap berlaku; hanya blok editor dan item daftar yang punya undo lokal.
