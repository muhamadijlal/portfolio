# Spesifikasi Desain Template CV (UX-4)

Status: **Final untuk BE-10a (rev. 2)** · Sumber: `public/cv/Muhamad-Haidar-Ijlal-CV.pdf` (2 halaman, A4)
Konsumen: BE-10a (template HTML/CSS di `../portfolio-api/templates/cv/`), BE-10b (render Puppeteer), BE-9 (data).
Kontrak data: `../portfolio-api/docs/database.md` (objek `CvData`). Keputusan yang dipakai: Q25, Q43, Q47, Q48, Q49.

Perubahan rev. 2: periode pendidikan tahun saja (Q47); teks entri seragam situs/CV (Q48); judul section proyek dan sub-judul "Earlier projects" menjadi teks tetap template mengikuti kontrak DB-0 (menggantikan usulan "judul dari data"); pemisah lead-in butir proyek ditentukan template per kelompok; awalan "Thesis & Journal:" dari template; baris skill berlabel; data pribadi memakai placeholder.

## 0. Cara membaca dokumen ini

- **CV bukan bagian dari bahasa desain situs.** Template hidup di repo `portfolio-api`, dirender server-side menjadi PDF. Komponen React, token `@theme`, font Geist, dan animasi `reveal`/`reveal-image`/`word-reveal` **tidak dipakai**. Dokumen ini putih-hitam, satu kolom, mengikuti PDF lama. `prefers-reduced-motion` tidak relevan untuk PDF.
- **Terverifikasi dari berkas PDF:** ukuran A4 (`MediaBox 595,32 × 841,92 pt`), font (Calibri Regular, Bold, Italic; glyph bullet ArialMT), teks lengkap beserta urutan, dan pemisahan halaman.
- **Diukur dari tampilan render (perkiraan, ±1–2 pt):** margin, jarak, ukuran font, lebar kolom. Ditandai **≈**. Itu titik awal, bukan angka final. §10 menjelaskan kalibrasi.
- Satuan: `pt` (1 pt = 1/72 inci). A4 = 210 × 297 mm.
- **Privasi:** dokumen ini dan fixture tes tidak memuat nomor telepon atau alamat nyata. Nilai telepon ditulis `<phone>`. Data nyata hanya ada di database dan `seed/cv-data.json` (Q44).

## 1. Prinsip

1. **Meniru PDF lama**, kecuali di tempat yang ditandai "Penyimpangan sengaja" (§9).
2. **ATS-friendly:** satu kolom, teks asli (bukan gambar), urutan DOM = urutan baca visual, tanpa ikon, tanpa kolom ganda.
3. **Dua varian, satu tata letak.** CV lengkap hanya berbeda pada nomor telepon di baris kontak. Tidak ada penanda visual lain di dokumen.
4. **Bagian kosong tidak meninggalkan sisa** (judul tanpa isi, separator menggantung). Lihat §8.
5. **Template tidak memformat tanggal dan tidak menebak isi.** Semua string (termasuk periode) datang sudah terformat dari BE-9. Template hanya menata.

## 2. Halaman

| Properti | Nilai | Catatan |
|---|---|---|
| Ukuran | A4 portrait, 595,32 × 841,92 pt | Terverifikasi |
| Margin kiri | ≈ 51 pt (≈ 18 mm) | Tepi kiri teks pada x ≈ 51 pt |
| Margin kanan | ≈ 47 pt (≈ 16,5 mm) | Tidak simetris, hasil ekspor Word. Lebar konten ≈ 497 pt |
| Margin atas | ≈ 48 pt (≈ 17 mm) | Sama di halaman 1 dan 2 |
| Margin bawah | ≈ 28 pt (≈ 10 mm), rentang wajar 20–36 pt | Paling tidak pasti. Kalibrasi dengan fixture pemotongan halaman (§7) |
| Latar | Putih polos | `printBackground` tidak diperlukan |
| Header/footer/nomor halaman | **Tidak ada** | Halaman 2 langsung berisi konten |
| Jumlah halaman | Data seed = **2 halaman**. Halaman 2 menyisakan ≈ 90 px kosong di bawah | Lebih dari 2 halaman lihat §8 |

Margin ditentukan lewat `@page`, dan Puppeteer memakai ukuran dari CSS (`preferCSSPageSize`). Jangan menumpuk margin di Puppeteer dan CSS sekaligus.

## 3. Tipografi

### 3.1 Font

- **PDF lama:** Calibri. Berlisensi Microsoft, tidak tersedia di VPS.
- **Pengganti: Carlito** (OFL, metrik identik Calibri, sesuai usulan Q43). Lebar glyph sama sehingga pemenggalan baris seharusnya sama.
- Embed Regular, Bold, Italic dari berkas lokal di `templates/cv/fonts/`. Bold Italic tidak dipakai. Tanpa CDN atau Google Fonts.
- Jangan fallback diam-diam ke font sistem. Bila Carlito gagal dimuat, render harus **gagal** (BE-10b), karena font lain mengubah pemenggalan dan jumlah halaman.
- Matikan ligatur (`fi`, `fl`), `letter-spacing` selalu 0 (ligatur dan spasi huruf bisa merusak ekstraksi teks ATS). Tanpa hyphenation otomatis.

### 3.2 Hierarki

| Elemen | Ukuran | Bobot/gaya | Perataan | Tinggi baris | Warna |
|---|---|---|---|---|---|
| Nama | ≈ 20 pt | Bold, **KAPITAL SEMUA** (template mengubah dari `fullName`) | Tengah | ≈ 24 pt | #000 |
| Baris kontak | 10 pt | Regular | Tengah | ≈ 14 pt | #000. Tautan lihat §3.3 |
| Judul section | ≈ 11 pt | Bold | Kiri | ≈ 15 pt | #000 |
| Judul entri (jabatan, nama sertifikasi) | 10 pt | Bold | Kiri | ≈ 14 pt | #000 |
| Baris organisasi `Org \| Lokasi` | 10 pt | Regular | Kiri | ≈ 14 pt | #000 |
| Periode | 10 pt | Regular | **Rata kanan** | ≈ 14 pt | #000 |
| Teks isi / bullet | 10 pt | Regular | Lihat di bawah | ≈ 14 pt (≈ 1,4) | #000 |
| Lead-in butir proyek | 10 pt | **Bold** | Sebaris dengan teks | — | #000 |
| Sub-judul "Earlier projects (…):" | 10 pt | Bold, tanpa garis | Kiri | ≈ 14 pt | #000 |
| Skripsi/jurnal (education) | 10 pt | *Italic* (seluruh baris termasuk awalan) | Kiri, di kolom kedua | ≈ 14 pt | #000 |
| Label skill ("Backend:") | 10 pt | Bold | Kiri | ≈ 14 pt | #000 |

Perataan teks isi:
- Paragraf **About Me: rata kiri-kanan (justify)**, baris terakhir rata kiri.
- **Semua bullet dan teks lain: rata kiri** (tepi kanan bergerigi). Jangan di-justify.

### 3.3 Warna dan tautan

- Semua teks **hitam murni #000**. Tanpa warna aksen.
- Tautan (email, GitHub) biru dan bergaris bawah, ≈ **#0563C1** (biru hyperlink Word, perkiraan). Email = `mailto:`, GitHub = URL dari `header.github.url`. Nomor telepon **teks biasa**, bukan tautan `tel:`.
- Teks tautan GitHub memakai `header.github.label` = URL tanpa skema dan slash akhir, mis. `github.com/muhamadijlal` (K-1 diputuskan di Q56); `href` tetap URL lengkap.

## 4. Struktur dan urutan section

Urutan tetap, dikunci template, sama dengan PDF lama. Education **sebelum** Experience.

| # | Section | Judul (teks tetap template) | Properti `CvData` | Wajib? |
|---|---|---|---|---|
| 0 | Header: nama + kontak | — (tanpa judul/garis) | `header` | Nama, lokasi, email wajib |
| 1 | About Me | `About Me` | `summary` | Wajib |
| 2 | Education | `Education` | `education` | Opsional |
| 3 | Experience | `Experience` | `experience` | Wajib (≥ 1) |
| 4 | Project Experience | `Project Experience (PT Jasamarga Tollroad Operator)` | `projectExperience` | Opsional |
| 5 | Personal Project | `Personal Project` | `personalProjects` + `earlierProjects` | Opsional |
| 6 | Training & Certification | `Training & Certification` | `certifications` | Opsional |
| 7 | Skill | `Skill` (tunggal) | `skills` | Opsional (data seed ada) |
| 8 | Languages | `Languages` (jamak) | `languages` | Opsional |

Catatan:
- Semua judul adalah **teks tetap di template**, sesuai kontrak DB-0 (aturan 5), termasuk judul 4 yang memuat nama perusahaan. Ditulis persis seperti tabel, dengan kapitalisasi dan tanda baca yang sama. Bila pemilik kelak ingin judul 4 berubah, itu perubahan template, bukan data.
- Section 5 punya dua bagian: butir berlead-in lalu sub-judul `Earlier projects (Laravel, MySQL, Bootstrap):` dengan butir polos. Teks sub-judul berasal dari `earlierProjects.subtitle` bila ada, bila kosong dipakai teks tetap yang sama. Bila `earlierProjects.items` kosong, sub-judul tidak dirender. Section 5 dibuang hanya bila **keduanya** (`personalProjects` dan `earlierProjects.items`) kosong.
- Pemetaan `kind` → section mengikuti PDF lama: Junior Web Developer di UBP (10/2020–10/2021) adalah **Work**, bukan Education.
- Urutan dalam section: sesuai urutan array dari BE-9 (kronologis terbalik untuk karier, urutan CV untuk proyek dan skill). Template tidak mengurutkan ulang.

## 5. Tata letak per komponen

### 5.1 Header
- Nama di tengah, satu baris. Di bawahnya baris kontak di tengah dengan separator ` | ` (spasi, pipa U+007C, spasi).
- Urutan item: **Lokasi | Telepon | Email | GitHub**. Contoh varian lengkap: `<location> | <phone> | <email> | github.com/<user>`. Varian publik membuang Telepon **beserta** separatornya: `<location> | <email> | github.com/<user>`.
- Separator hanya di antara item yang terisi. Lokasi di header memakai `header.location` (cv_location), terpisah dari lokasi situs.
- Tidak ada LinkedIn atau alamat lengkap di header (Q49, keputusan DB-0 no. 11).
- Jarak nama → kontak ≈ 2 pt. Tidak ada garis di bawah header. Jarak kontak → judul section pertama ≈ 10 pt.
- Baris kontak harus muat satu baris. Bila terlalu panjang, wrap di batas separator (item tidak dipecah di tengah) dan tetap tengah.

### 5.2 Judul section
- Judul bold di kiri, **garis horizontal penuh selebar konten** tepat di bawahnya: tebal ≈ 1 pt, #000, solid.
- Jarak teks judul → garis ≈ 2 pt. Garis → konten pertama ≈ 4 pt. Jarak atas judul (dari konten sebelumnya) ≈ 10 pt.
- Judul **tidak** pernah sendirian di akhir halaman (§7).

### 5.3 About Me
Satu paragraf, justify, tanpa indentasi, 6 baris pada data seed. Teks polos (tanpa `**tebal**`).

### 5.4 Education (grid tiga kolom, dua baris)

```
[2018 – 2022]   [Informatics Engineering – Universitas Buana Perjuangan Karawang]   [GPA 3.70]
                [Thesis & Journal: <teks thesis> (italic, boleh wrap)]
```

- Kolom 1 (periode): lebar ≈ 91 pt, rata kiri, teks mulai di tepi kiri konten. Kolom 2 mulai ≈ 91 pt dari tepi kiri konten. Kolom 3 (IPK) rata kanan di tepi kanan konten, `nowrap`, diisi `GPA <gpa>` (template menambah awalan "GPA ").
- Pemisah jurusan dan institusi: ` – ` (en dash dengan spasi), dibuat template dari `major` dan `institution`.
- Baris 2 (skripsi/jurnal) hanya di kolom 2, italic. Awalan `Thesis & Journal: ` ditambahkan **template**; `thesis` hanya berisi judul, titik akhir tetap bagian data. Pemenggalan baris 2 **tidak** dibatasi kolom IPK (di PDF lama wrap hingga mendekati tepi kanan).
- **Periode pendidikan tahun saja**: `2018 – 2022` (Q47). BE-9 mengirim string ini, lihat §6.
- Urutan DOM: periode → judul → IPK → skripsi.
- Teks seragam dengan situs (Q48): "Informatics Engineering", "Universitas Buana Perjuangan Karawang" (bukan "Informatic Engineering" / "Buana Perjuangan Karawang University" seperti PDF lama). Konsekuensi: baris judul education tidak lagi sama persis dengan PDF lama, jadi baris ini **dikecualikan** dari kriteria perbandingan visual (§10).

### 5.5 Entri Experience / Training (komponen yang sama)

```
IT Consultant / Fullstack Web Developer                                      (bold)
<organization> | <location>                                 04/2024 – Present   (periode rata kanan)
  • bullet …
  • bullet … (wrap dengan hanging indent)
```

- Baris 1: judul bold, kiri. Judul panjang boleh wrap.
- Baris 2: `Organisasi | Lokasi` kiri (regular), periode kanan (regular, `nowrap`, tidak menyusut). Bila bagian kiri terlalu panjang, bagian kiri yang wrap, periode tetap di kanan baris pertama.
- Bullet langsung di bawah baris 2, tanpa jarak ekstra.
- Urutan DOM: judul → org|lokasi → periode → bullet.
- Jarak antar entri ≈ 5 pt di atas judul entri berikutnya.

### 5.6 Bullet
- Marker `•` pada indent ≈ 8 pt dari tepi kiri konten. **Teks seluruh baris (pertama dan lanjutan) mulai ≈ 24 pt** dari tepi kiri (hanging indent).
- PDF lama menempelkan baris pertama ke marker (cacat ekspor Word). Lihat P-1 di §9.
- Jarak antar bullet Experience/Training ≈ 1 pt. Jarak antar butir proyek ≈ 3 pt.
- Marker tetap teks (`•` dari font tertanam, bukan gambar) agar muncul pada ekstraksi ATS.

### 5.7 Butir proyek (Project Experience, Personal Project)
- Bullet sama dengan §5.6. Isi: **lead-in bold** + teks regular dalam satu paragraf, dipisah satu spasi.
- Data menyimpan `title` dan `description` terpisah. Template menyusun lead-in = `title` + pemisah, **pemisah ditentukan per kelompok** (diserahkan ke template oleh DB-0):
  - Project Experience: `title` + `.` → `RAMS – Rest Area Monitoring System.` (titik ikut bold; `title` tidak memuat titik akhir)
  - Personal Project: `title` + ` –` (spasi + en dash) → `Tudos –` (tanda ikut bold)
- Bila `title` sudah diakhiri tanda baca (`. – : !`), jangan menambah pemisah (hindari `..`).
- Butir tanpa lead-in (daftar "Earlier projects") hanya teks regular dari `earlierProjects.items`.
- Sub-judul "Earlier projects (…):" bold, **tanpa garis**, rata kiri tanpa indent, di atas butir polos. Jarak atas ≈ 4 pt.

### 5.8 Skill (grid dua kolom)
- Kolom label ≈ 69 pt lebar, **bold** (`Backend:`, `Frontend:`, `Database:`, `Tools:`; titik dua ditambah template dari `skills[].label`). Kolom nilai di kanannya, regular, wrap di dalam kolom nilai.
- Satu grup punya satu atau beberapa baris (`rows[]`). Baris pertama sejajar dengan label, baris berikutnya di kolom nilai tanpa label.
- `rows[].label` (mis. `RDBMS`, `Design`, `Querying`, `Integration`) dirender **regular** sebagai awalan `label: text` pada baris itu. Bukan bold. Baris tanpa `label` hanya teks.
- Jarak antar grup ≈ 2 pt. Urutan DOM: label grup → baris-baris nilai.

### 5.9 Languages
Satu baris teks regular, nama bahasa digabung ", " (`languages.join(", ")`), tanpa indent, tanpa bullet, tanpa tingkat kemahiran (Q27).

## 6. Format periode

Template menerima string `period` jadi dari BE-9 dan **tidak** memformat tanggal.

| Konteks | Format | Contoh |
|---|---|---|
| Experience, Training & Certification | `MM/YYYY – MM/YYYY` atau `MM/YYYY – Present` | `04/2024 – Present`, `09/2021 – 10/2021` |
| Education | `YYYY – YYYY` (tahun saja, bulan tidak tampil, Q47) | `2018 – 2022` |

- Pemisah **en dash (U+2013)** dengan spasi di kedua sisi. Pakai NBSP di sekitar dash agar periode tidak terpecah. Situs memakai em dash (U+2014); untuk CV selalu en dash, formatter BE-9 terpisah dari situs.
- Bulan selalu dua digit. `end_date = null` → `Present` (entri non-pendidikan).
- **Kontrak untuk BE-9 (perlu dicatat di `database.md`, bagian `education[].period`):** komentar `"MM/YYYY – MM/YYYY" [Q47]` pada kontrak sekarang sudah usang. Nilainya `YYYY – YYYY`. Bila `end_date` pendidikan null (masih berjalan), `YYYY – Present`.

## 7. Aturan pemotongan halaman

Berlaku untuk seluruh section. Implementasi CSS: `break-after: avoid` pada judul, `break-inside: avoid` pada blok yang tak boleh dipotong, `orphans: 2; widows: 2`.

1. **Judul section keep-with-next:** judul beserta garisnya tidak boleh jadi baris terakhir halaman. Minimal judul + satu entri/bullet pertama di halaman yang sama.
2. **Baris header entri** (judul + org|lokasi + periode) tidak terpisah dari bullet pertamanya.
3. **Satu bullet / butir proyek tidak dipotong** bila tingginya ≤ 4 baris. Teks lebih panjang: minimal 2 baris di tiap sisi.
4. **Baris Education** (kedua baris-nya) dan **satu baris Skill (label + nilai)** tidak dipotong. Satu grup Skill boleh terpotong antar baris, kecuali baris pertama (label) tidak ditinggal sendirian.
5. Pemotongan boleh **antar bullet** dalam satu entri atau **antar butir proyek** (seperti PDF lama: halaman 1 berakhir di tengah daftar Project Experience).
6. Tidak ada page break paksa antar section.
7. Halaman 2 dst. mulai tepat di margin atas yang sama. Tidak ada header lanjutan.
8. Sub-judul "Earlier projects" ikut aturan keep-with-next: tidak sendirian di akhir halaman.

**Fixture pemotongan (data seed):** halaman 1 berakhir setelah butir `TravoyHub & Travoy Rest.` (2 baris terakhir `…Tailwind v4, Zustand, React Query.`). Halaman 2 dimulai dari butir `Travoy Park (Core Parking Web) & TMII Dashboard.` dan berakhir dengan `Languages` (`Indonesian, English`).

## 8. State dan penanganan data

Template tidak punya state interaktif; yang ada variasi data. State proses generate ada di UX-3 dan FE-10.

| Kondisi data | Perilaku template |
|---|---|
| Field wajib kosong (`fullName`, `location`, `email`, `summary`, ≥ 1 experience) | **Jangan render CV rusak.** BE-9 melempar error yang menyebut field. Template tidak menerima data tak lengkap |
| Section opsional kosong (Education, Project Experience, Personal Project, Training, Skill, Languages) | Seluruh section dibuang, **termasuk judul dan garisnya** |
| Telepon kosong (varian lengkap) | Item dibuang beserta separatornya |
| Varian publik | Kunci `phone` tidak ada; template tidak boleh punya nilai bawaan atau placeholder telepon |
| GitHub kosong | Item dibuang beserta separatornya |
| Lokasi entri kosong | `Organisasi` saja, tanpa ` \| ` menggantung |
| `end_date = null` | `Present` (dari BE-9) |
| IPK kosong | Kolom IPK kosong, kolom judul tetap lebar penuh |
| Skripsi kosong | Baris 2 education dibuang |
| `bullets` kosong pada entri | Entri tetap tampil (judul + org + periode) |
| Skill grup tanpa baris | Grup dilewati |
| Teks sangat panjang | Wrap normal. Periode tetap `nowrap` di kanan. Tanpa elipsis, tanpa pengecilan font otomatis |
| Hasil > 2 halaman | Tetap dirender, tidak dipaksa muat. BE-10b sebaiknya mengembalikan jumlah halaman agar admin diberi peringatan (kaitkan UX-3). Font tidak diturunkan |
| Karakter spesial (`–`, `&`, `/`, kutip, `<`) | Tampil benar dan di-escape. Semua isi data adalah teks, bukan HTML |

## 9. Bagian yang tidak bisa ditiru persis, dan penyimpangan sengaja

| ID | Hal | Alasan | Pengganti / keputusan |
|---|---|---|---|
| F-1 | Font Calibri | Berlisensi, tidak ada di VPS | **Carlito**, di-embed. Bentuk huruf sedikit berbeda, metrik sama |
| F-2 | Algoritma justify & kerning Word vs Chromium | Mesin tata letak berbeda | Terima selisih sub-pt. Kriteria sukses = pemenggalan baris sama (§10), bukan piksel identik |
| F-3 | Margin kanan asimetris (47 vs 51 pt) | Artefak Word | Ditiru apa adanya karena memengaruhi pemenggalan |
| F-4 | Jarak baris "1,15" ala Word | Beda model line-height | ≈ 14 pt tetap untuk teks 10 pt. Kalibrasi |
| F-5 | Warna tautan | Tema Word | ≈ #0563C1, perkiraan |
| P-1 | **Bullet menempel ke teks** di baris pertama | Cacat ekspor | **Perbaiki:** hanging indent bersih (§5.6). Posisi teks tetap ≈ 24 pt agar pemenggalan sama |
| P-2 | Glyph bullet ArialMT | Artefak | Pakai `•` dari Carlito |
| P-3 | PDF lama tanpa struktur semantik | Hasil Word | Template memakai heading (h1/h2/h3) dan daftar asli. Puppeteer menghasilkan PDF bertag. `lang="en"`, judul metadata `Muhamad Haidar Ijlal – CV`, **tanpa** telepon di metadata varian publik |
| P-4 | Teks education berbeda dari PDF lama | Q48 (ejaan dan nama institusi diseragamkan dengan situs) | Sengaja. Baris ini dikecualikan dari perbandingan |
| P-5 | Pemisah lead-in tidak seragam ("." vs "–") | Sudah begitu di PDF lama | Dipertahankan, ditentukan per kelompok oleh template (§5.7) |

## 10. Kalibrasi dan kriteria penerimaan (untuk BE-10a)

Ukuran §2–§5 adalah perkiraan; kalibrasi dengan urutan ini, berhenti begitu semua kriteria terpenuhi.

1. **Pemenggalan baris (utama).** Dengan Carlito dan data seed, baris pecah di kata yang sama dengan PDF lama:
   - About Me (6 baris) berakhir pada: `…applications. Currently` · `…parking and` · `…Strong in both backend and` · `…PostgreSQL, and MySQL, plus` · `…quick to adapt to new technologies` · `…maintainable solutions.`
   - Experience JMTO bullet 1 pecah setelah `…PostgreSQL/MySQL`, bullet 4 setelah `…central data`. `Others –` pecah setelah `…Docker + React, WebSocket`.
   - Bila berbeda, ubah **margin kanan ±2 pt** lebih dulu, lalu ukuran font ±0,25 pt. Jangan sentuh letter-spacing.
   - Catatan: bila teks `summary` di seed sudah diedit pemilik (PM-2), fixture ini dihitung ulang; kriteria berlaku terhadap teks PDF lama.
2. **Jumlah dan titik pemotongan halaman** sama dengan PDF lama (§7, fixture). Bila berbeda, atur margin bawah dalam 20–36 pt.
3. **Perbandingan visual berdampingan** (render kedua PDF ke gambar pada resolusi sama, tumpuk atau selisih). Toleransi: vertikal ≤ 3 pt per section, horizontal ≤ 2 pt pada tepi kiri/kanan/periode. Dikecualikan: baris judul education (P-4).
4. **Urutan baca saat ekstraksi teks** sama dengan §4 dan DOM per komponen (§5). Periode berdekatan dengan org|lokasi.
5. **Varian publik:** string telepon tidak ada di isi teks maupun metadata (kaitkan BE-10b). Fixture tes memakai nilai palsu, bukan nomor nyata.
6. Tanpa skrip atau sumber eksternal (CDN/font jarak jauh).
7. **Uji variasi data** (selain seed): section opsional kosong, GitHub kosong, entri tanpa bullet, periode pendidikan tahun saja, judul entri sangat panjang. Tiap kasus sesuai §8.

## 11. Keputusan terbuka untuk pemilik

| ID | Pertanyaan | Saran |
|---|---|---|
| K-1 | Teks tautan "GitHub" menyembunyikan URL. Banyak ATS hanya membaca teks, jadi URL tidak tertangkap. Tetap "GitHub" atau tampilkan URL pendek (mis. `github.com/<user>`)? | **Diputuskan (Q56):** tampilkan `github.com/muhamadijlal` (tanpa skema), tautan tetap aktif ke URL lengkap |
| K-3 | Penurunan ukuran font otomatis bila lewat 2 halaman? | Tidak. Cukup peringatan di admin |
| K-4 | Perlu terjemah mengubah label tetap (mis. "Skill" jadi "Skills", "Languages")? | Tidak. Ikuti PDF lama |

K-2 (judul kelompok proyek sebagai data) **dicabut**: diputuskan sebagai teks tetap template mengikuti kontrak DB-0. Perubahan teks judul menjadi perubahan template.

### Catatan konten PDF lama (bukan ruang lingkup template, untuk PM-2/PM-3)
- "Informatic Engineering" dan nama institusi sudah diseragamkan oleh Q48.
- ~~Lokasi campur bahasa~~ **Selesai (Q56):** `cv_location` = "Karawang, West Java". Sebelumnya "Karawang, Jawa Barat" (header, `cv_location`) vs "Karawang, West Java" (entri UBP). Q48 hanya menyeragamkan entri; header menunggu pemilik di PM-2.
- Kalimat "over 3 years of professional experience" bergantung waktu; perbarui di data, bukan di template.
- Bentuk kata kerja bullet campur: `Develop…` dan `Built…`.
