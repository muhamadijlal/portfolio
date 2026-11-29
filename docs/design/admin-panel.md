# Admin Panel: Arsitektur Informasi & Flow (UX-1)

> **Catatan (2026-11-29, Q59):** bagian editor blok (tambah blok, "Sisipkan di sini", Naik/Turun per blok, Urungkan 8 detik, komponen BlockEditor) **digantikan** oleh editor artikel TipTap. Sumber kebenaran: `docs/admin-guide.md`, `docs/admin-manual-test.md` bagian 13, dan bagian "Editor TipTap…" di `docs/plan/admin-backend.md`. Dokumen ini dipertahankan sebagai riwayat desain.


Status: DRAF UX-1. Cakupan: peta halaman, alur utama, sesi, konfirmasi hapus, dan cara membedakan baris khusus-CV dari konten situs. **Tidak** mencakup layout detail, komponen form, editor blok, state loading/kosong/error per field (itu UX-2 dan UX-3).

Sumber: `docs/plan/admin-backend.md` (rev. 8; Q2, Q3, Q4, Q12, Q15, Q18, Q21-Q27, Q35, Q46, Q51), `../portfolio-api/docs/database.md`, `CLAUDE.md`.

## 1. Prinsip

1. Satu pengguna (pemilik). Alat kerja, bukan produk: padat, cepat dipindai, minim dekorasi.
2. Gaya sama dengan situs: monokrom gelap editorial, Geist, token `@theme` (`bg-bg`, `bg-card`, `text-muted`, `border-line`). Admin memakai layout sendiri, tidak memakai `AppShell`, `Navbar`, `Footer` situs.
3. **Tanpa halaman Users.** Tidak ada daftar user, register, lupa password, role. Satu-satunya fitur akun: ganti password dan keluar.
4. Semua data dari API; tidak ada fallback statis. Admin hanya menyunting; tidak ada fitur yang tidak ada di plan.
5. Penanda status dan penempatan **tidak boleh hanya warna**: selalu teks (dan ikon bila perlu) karena palet monokrom.
6. Tidak memakai animasi scroll (`reveal`, `reveal-image`, `word-reveal`) di admin. Transisi hanya fungsional (fokus, buka/tutup dialog, toast) dan dimatikan di bawah `prefers-reduced-motion: reduce` (lihat 9).
7. Seluruh `/admin/*` memakai `noindex` dan di-lazy-load (Q12).

## 2. Konvensi

- Bahasa antarmuka admin: Indonesia (pemilik berbahasa Indonesia; admin tidak terlihat pengunjung). Istilah baku tetap Inggris bila sudah dipakai kode/plan: slug, featured, tone, stack, CV.
- Path route memakai bahasa Inggris agar konsisten dengan `constants/routes`. Semua di bawah `/admin`.
- Istilah: **Aktif** = `is_active=true`; **Draf** = `is_active=false` (tidak tampil di situs maupun CV, semua jenis konten, Q18). Untuk artikel, tombol aktifkan diberi label "Terbitkan" tetapi artinya sama.
- "Tempat tampil" = kombinasi `show_in_site` dan `show_in_cv` (bagian 6).

## 3. Peta halaman

```
/admin/login                      Login (di luar layout admin)
/admin                            Dashboard
/admin/account/password           Ganti password

Konten situs
/admin/projects                   Daftar proyek (filter tempat tampil, status, urut)
/admin/projects/new               Tambah proyek / tambah butir CV
/admin/projects/:id               Ubah proyek
/admin/blog                       Daftar tulisan
/admin/blog/new                   Tulis artikel
/admin/blog/:id                   Ubah artikel (editor blok)
/admin/blog/categories            Kategori blog (daftar + tambah/ubah/hapus, satu halaman)
/admin/tech-stack                 Daftar tech stack (filter tempat tampil)
/admin/tech-stack/new | :id       Tambah / ubah
/admin/journey                    Daftar perjalanan (Work, Certification, Education)
/admin/journey/new | :id          Tambah / ubah
/admin/principles                 Prinsip kerja (daftar kecil, ubah di tempat atau form ringan)

Profil
/admin/site                       Pengaturan situs
/admin/media                      Media (potret)

CV
/admin/cv                         Pengaturan CV + generate CV
```

Tidak ada route `/admin/users`. Rute tak dikenal di bawah `/admin` menampilkan halaman "tidak ditemukan" di dalam layout admin.

### 3.1 Navigasi (sidebar; menu tombol di layar kecil)

Kelompok dan urutan tetap:

1. Dashboard
2. **Konten situs**: Proyek, Blog (anak: Tulisan, Kategori), Tech stack, Perjalanan, Prinsip kerja
3. **Profil**: Pengaturan situs, Media
4. **CV**: Pengaturan CV
5. Kaki sidebar: tautan "Lihat situs" (tab baru), ThemeToggle, Ganti password, Keluar

Item daftar menampilkan jumlah Draf bila > 0 (teks "3 draf", bukan titik warna). Item aktif ditandai garis/teks tebal dan `aria-current="page"`.

### 3.2 Isi per halaman (IA saja)

| Halaman | Isi | Sumber data (database.md) | Catatan |
|---|---|---|---|
| Login | email, password, tombol masuk, pesan error umum | `users` | Tanpa register, tanpa lupa password. Pesan gagal tidak membedakan email salah/password salah. Rate limit 429 → pesan "terlalu banyak percobaan, coba lagi nanti". |
| Dashboard | (a) hitungan per entitas: aktif / draf; (b) panel kesiapan CV; (c) pintasan: Tambah proyek, Tulis artikel, Buat CV; (d) daftar draf terbaru (maks 5, tertaut) | agregat dari endpoint daftar | Tanpa grafik/analitik. Tidak ada endpoint baru; dihitung dari daftar yang sudah ada (catatan untuk FE; BE boleh menyediakan ringkasan bila lambat). |
| Ganti password | password lama, baru, konfirmasi | `users` | Setelah sukses, semua refresh token dicabut (Q51) → sesi berakhir, lihat 5.4. |
| Proyek | daftar + form A+B (+ gambar, + blok CV) | `projects` | Daftar punya filter Situs/CV/Keduanya (bagian 6). |
| Blog > Tulisan | daftar + form + editor blok | `blog_posts`, `blog_categories` | Filter status Semua/Aktif/Draf, filter kategori. |
| Blog > Kategori | daftar nama + slug; tambah/ubah/hapus | `blog_categories` | Kolom "dipakai oleh N tulisan"; hapus dinonaktifkan bila N > 0 (A11). |
| Tech stack | daftar + form (nama, pemilih logo, tempat tampil, bagian CV) | `tech_stack` | Filter Situs/CV/Keduanya. Baris khusus-CV tanpa logo. |
| Perjalanan | daftar + form (kind, title, place, location, periode bulan, gpa, thesis, `show_in_cv`, `cv_details`) | `journey` | Tidak ada baris khusus-CV (tidak ada `show_in_site`); semua baris selalu di situs. Filter berbeda: lihat 6.6. |
| Prinsip kerja | daftar 4 item (judul, isi), urut, aktif | `principles` | Nomor "01..." tampil sebagai posisi hanya-baca (diturunkan, tidak disimpan). |
| Pengaturan situs | seksi: Identitas (brand, nama, role, daftar roles, lokasi, email), Bio hero, About (mendukung `**tebal**`), Tautan sosial (daftar berurut, aktif) | `site_settings`, `social_links` | Satu halaman, tiap seksi punya tombol simpan sendiri (BE-8 memvalidasi per field). Tanpa `phone` dan field `cv_*` (ada di Pengaturan CV). |
| Media | dua slot: potret gelap, potret terang; ganti/unggah | `site_settings.portrait*` + upload | Tidak ada pustaka media (tidak ada tabel media). Gambar proyek, cover blog, gambar artikel diunggah di form masing-masing. Tidak ada unggah CV. |
| Pengaturan CV | seksi: Kontak & ringkasan (`cv_summary`, `cv_location`, `cv_languages`, `phone`), Kelengkapan CV (checklist + tautan ke daftar terfilter CV), Hasilkan CV | `site_settings`, ringkasan baris `show_in_cv` | Lihat alur 4.6. |

## 4. Alur utama

Notasi: [Halaman] → aksi → hasil. Semua alur menyimpan lewat aksi eksplisit "Simpan" (tidak ada autosave, kecuali bila UX-2 memutuskan draf lokal untuk editor artikel). Gagal validasi (422) menandai field terkait dan memindahkan fokus ke field pertama yang salah.

### 4.1 Login → edit → simpan → lihat di situs

1. [Login] isi email + password → Masuk.
2. Sukses → [Dashboard], atau ke halaman asal bila datang dari `?next=` (hanya path `/admin/...` yang diterima; selain itu diabaikan).
3. Pilih entitas dari sidebar → [Daftar] → pilih baris → [Form ubah].
4. Ubah field → **Simpan**. Tombol tampil sibuk selama request; setelah sukses muncul pemberitahuan "Tersimpan" (live region, tidak hilang sebelum 5 detik atau bisa ditutup) dengan aksi **Lihat di situs** (tab baru) bila konten Aktif dan `show_in_site`. Bila Draf atau khusus-CV, aksi diganti keterangan "Draf, belum tampil di situs" / "Khusus CV, tidak tampil di situs".
5. Situs publik membaca API saat dimuat; pengguna cukup memuat ulang tab situs.
6. Meninggalkan form dengan perubahan belum disimpan memunculkan konfirmasi "Buang perubahan?" (navigasi dalam aplikasi dan penutupan tab).

### 4.2 Tambah proyek

1. [Daftar proyek] → **Tambah proyek** (tombol utama). Di samping ada tombol sekunder **Tambah butir khusus CV** (lihat 6.4) yang membuka form yang sama dengan tempat tampil terkunci "CV saja".
2. [Form baru]: bagian berurut Dasar (judul, slug, kategori, tipe, tahun, ringkasan, stack), Kartu (tone, size, featured), Detail (role, overview, challenge, solution, highlights, links), Gambar (unggah), CV (`show_in_cv` + bagian CV). Detail layout: UX-2.
3. Slug disarankan otomatis dari judul dan boleh diubah selama Draf (Q15, Q35).
4. Status awal selalu **Draf**. **Simpan draf** → halaman pindah ke `/admin/projects/:id` (mode ubah), pemberitahuan sukses.
5. Siap tayang: ubah **Status → Aktif** lalu Simpan. Bila field wajib situs belum lengkap (CHECK `show_in_site`: slug, kategori, tipe, tahun, ringkasan) server menjawab 422 dengan error per field, form menolak aktivasi, status tetap Draf.
6. Aktif → slug **terkunci** (field nonaktif + keterangan "Nonaktifkan dulu untuk mengubah slug; URL lama akan 404", Q35). Proyek baru ditaruh di urutan terakhir situs; admin mengatur urutan lewat 4.4.
7. Aksi akhir: **Lihat di situs** → halaman detail proyek publik.

Peringatan wajib di form detail: "Jangan menulis IP, kredensial, atau data internal perusahaan" (risiko di plan bagian 6).

### 4.3 Tulis artikel & aktifkan

1. [Blog > Tulisan] → **Tulis artikel** → [Form baru] (Draf).
2. Isi judul, slug, ringkasan, kategori (dropdown; tautan "Kelola kategori" bila belum ada yang cocok; tidak membuat kategori inline di v1), tone, cover (opsional), lalu **editor blok** (tujuh tipe: `p`, `h2`, `h3`, `list`, `code`, `quote`, `image`; tambah/hapus/urut; detail UX-2).
3. **Simpan draf**. `readingMinutes` tampil hanya-baca dan diperbarui setelah simpan (Q16).
4. **Pratinjau**: render isi dengan renderer `PostContent` yang sama dengan situs di dalam layout admin (draf tidak bisa dibuka di situs publik, slug nonaktif = 404). Pratinjau memperlihatkan peringatan jika ada blok yang belum valid.
5. **Terbitkan** (aktifkan): dialog konfirmasi ringkas yang menyebut konsekuensi: tampil di situs, slug terkunci, tanggal terbit akan dicatat otomatis bila ini pertama kali. Sukses → `published_at` tampil hanya-baca, pemberitahuan dengan **Lihat di situs**.
6. **Tarik dari situs** (nonaktifkan) dengan konfirmasi; `published_at` tetap; slug bisa diubah lagi; menerbitkan ulang tidak mengubah tanggal terbit.
7. Bila artikel dibuat tanpa kategori atau tanpa blok, tombol Terbitkan ditolak dengan pesan per field (422).

### 4.4 Ubah urutan

Berlaku untuk proyek, tech stack, journey, prinsip (dan urutan CV bila lensa CV aktif).

1. Di daftar, tombol **Atur urutan** mengaktifkan mode urut (daftar lain-lain: filter dan edit dinonaktifkan selama mode ini).
2. Setiap baris memiliki pegangan seret **dan** tombol "Naik" / "Turun" (aksesibel dengan keyboard; setiap perpindahan diumumkan lewat live region, mis. "Proyek RAMS pindah ke posisi 3 dari 14"). Seret saja tidak cukup.
3. Perubahan **hanya staging lokal** sampai **Simpan urutan** (satu request batch atomik, BE-5). **Batal** mengembalikan urutan semula. Meninggalkan halaman saat staging memunculkan konfirmasi.
4. Aturan lensa (lihat 6.3): urutan situs hanya diubah pada lensa **Situs**; urutan CV hanya pada lensa **CV**; pada lensa **Keduanya** tombol Atur urutan nonaktif dengan keterangan "Pilih Situs atau CV untuk mengatur urutan".
5. Proyek: baris menampilkan nomor posisi dan badge ukuran (`sm`/`lg`) karena layout "Selected Work" berpasangan sm-lg / lg-sm; admin melihat dampak urutan terhadap pasangan. Pratinjau pasangan: UX-2.
6. Baris Draf ikut dalam urutan (tampil redup, diberi badge) agar posisinya sudah benar saat diaktifkan.
7. Setelah sukses: pemberitahuan "Urutan disimpan" + **Lihat di situs**.

Aktif/nonaktif dan Featured adalah toggle langsung di baris daftar (satu klik, optimistis tidak dipakai; menunggu respons, lalu perbarui baris). Nonaktifkan butuh konfirmasi bila konten sedang tampil di situs (lihat 7.2).

### 4.5 Kelola kategori blog

[Blog > Kategori] satu halaman: daftar + form tambah di atas. Ubah nama/slug di tempat. Hapus: dinonaktifkan dan diberi keterangan bila dipakai tulisan (menampilkan jumlah); bila tetap lolos klien tetapi server menjawab 409, tampilkan pesan yang sama. Kategori tidak punya urutan (diurutkan nama).

### 4.6 Edit data CV → generate CV

Halaman **Pengaturan CV** adalah pusat; data CV sendiri tersebar di tabel yang sama dengan situs, jadi halaman ini menautkan ke daftar terfilter.

1. Seksi **Kontak & ringkasan**: `cv_summary`, `cv_location`, `cv_languages` (daftar nama, tambah/hapus/urut), `phone`. Tiap field diberi keterangan sumber dan privasi: ringkasan dan lokasi CV terpisah dari About dan Lokasi situs (Q24); nomor telepon "hanya terlihat di sini dan di CV lengkap; tidak pernah ada di situs atau CV publik". Simpan seperti form biasa.
2. Seksi **Kelengkapan CV** (checklist, hanya-baca) dengan tautan:
   - Field wajib (nama dari Pengaturan situs, `cv_location`, email, `cv_summary`, minimal 1 entri Work aktif+di CV). Yang kosong ditandai "Belum diisi" + tautan ke tempat mengisinya.
   - Per bagian CV: Education, Experience, Training & Certification (→ Perjalanan, lensa "Di CV"), Project Experience / Personal Project / Earlier projects (→ Proyek, lensa CV, dikelompokkan per bagian), Skill (→ Tech stack, lensa CV, per grup), Languages (seksi di halaman ini). Tiap baris menampilkan jumlah entri yang akan masuk CV.
   - "Proyek situs yang tidak masuk CV" (p13/p14 dan sejenisnya): daftar ringkas hanya-baca agar admin sadar, bukan error.
3. Seksi **Hasilkan CV** dengan dua tombol berbeda jelas:
   - **Unduh CV publik** (tanpa nomor telepon): sama dengan yang diunduh pengunjung.
   - **Unduh CV lengkap (dengan telepon)**: tanda kunci, keterangan "Berisi nomor telepon. Jangan dibagikan atau diunggah ke tempat publik." Hanya aktif setelah login.
   Keduanya adalah tautan navigasi GET ke endpoint API (tab baru/unduh), bukan fetch, sehingga cookie ikut terkirim. Nama berkas `Muhamad-Haidar-Ijlal-CV.pdf` ditentukan server.
4. Bila data wajib belum lengkap, tombol tetap tersedia tetapi didahului peringatan yang merujuk checklist; kegagalan render (error standar dari server) ditampilkan sebagai pesan yang bisa dicoba ulang. Detail state proses/gagal/berhasil: UX-3.
5. Alur lengkap: Ubah entri CV (Perjalanan / Proyek lensa CV / Tech stack lensa CV / Pengaturan CV) → Simpan → buka **Pengaturan CV** (atau tombol "Unduh CV" yang dipasang di header lensa CV pada tiap daftar) → Unduh → periksa PDF. CV selalu dibuat ulang dari database (A14), jadi tidak ada langkah "terbitkan CV".

### 4.7 Media (potret)

[Media] → pilih slot (gelap/terang) → pilih berkas → pratinjau → Simpan. Penolakan tipe/ukuran (jpg/png/webp, maks 5 MB) tampil sebagai pesan jelas pada slot. Tidak ada hapus, hanya ganti. Gambar proyek, cover blog, dan gambar artikel memakai kontrol unggah yang sama tetapi berada di form masing-masing (UX-2 mendefinisikan komponennya).

## 5. Sesi, autentikasi, dan guard

### 5.1 Guard
- Semua `/admin/*` kecuali `/admin/login` dilindungi. Tanpa sesi valid → redirect ke `/admin/login?next=<path>`.
- Sesi valid di `/admin/login` → redirect ke Dashboard.
- Status pemuatan awal: tampilkan kerangka kosong layout admin (bukan halaman login berkedip) sambil memeriksa sesi.

### 5.2 Refresh senyap (access 15 menit, refresh 7 hari)
Request ber-401 mencoba refresh sekali, lalu mengulang request asli. Pengguna tidak melihat apa pun bila berhasil. Request mengubah data yang diulang tidak boleh terkirim ganda (satu percobaan ulang saja).

### 5.3 Sesi berakhir (refresh gagal/kedaluwarsa)
Tujuan: **tidak kehilangan pekerjaan yang belum disimpan**.
1. Tampilkan dialog modal "Sesi berakhir" di atas halaman saat ini (halaman dan state form tetap di belakang, tidak dimuat ulang). Fokus ke kolom password; email terisi, hanya-baca.
2. Masuk ulang sukses → dialog tutup, request yang gagal dijalankan ulang otomatis sekali dan hasilnya ditampilkan seperti normal.
3. Gagal masuk → pesan error di dialog, rate limit berlaku.
4. Tombol sekunder "Keluar ke halaman login" → `/admin/login?next=<path>`; bila ada perubahan belum disimpan, konfirmasi dulu.
5. Bila dialog muncul saat sedang Simpan urutan atau unggah, aksi itu dianggap belum selesai dan dijalankan ulang setelah login (unggah: pengguna diminta memilih ulang berkas bila request tidak bisa diulang).
6. Tab lain: bila sesi dicabut di tab lain (mis. Keluar), tab ini baru tahu pada request berikutnya dan memakai alur yang sama.

### 5.4 Ganti password
Form: password lama, baru, konfirmasi; error per field (salah password lama = error pada kolom itu). Sukses → server mencabut semua refresh token (Q51) → klien mengakhiri sesi dan menuju `/admin/login` dengan pemberitahuan "Password diganti. Masuk lagi dengan password baru." Tidak ada autologin.

### 5.5 Keluar
Tombol Keluar di kaki sidebar: panggil logout, kosongkan state klien, ke `/admin/login`. Bila ada perubahan belum disimpan: konfirmasi "Buang perubahan dan keluar?".

### 5.6 Lupa password
Tidak ada di UI. Halaman login tidak menampilkan tautan; reset lewat script CLI di server (BE-2b, didokumentasikan TW-2).

## 6. Membedakan baris khusus-CV dari konten situs (Q46, opsi A)

### 6.1 Latar
`projects` dan `tech_stack` menampung dua jenis baris: konten situs, dan baris **khusus-CV** (`show_in_site=false`, `show_in_cv=true`; mis. butir gabungan, GetContact CLI, "Others", Earlier projects, skill tanpa padanan, baris kalimat Database). Daftar yang sama menampilkan keduanya, jadi pembeda harus terlihat di daftar, di form, dan saat membuat baris baru. `journey` hanya punya `show_in_cv` (semua baris selalu tampil di situs).

### 6.2 Tiga status penempatan
Dihitung dari `show_in_site` dan `show_in_cv` (CHECK: minimal salah satu true):

| Status | show_in_site | show_in_cv | Label badge |
|---|---|---|---|
| Situs saja | true | false | `Situs` |
| Situs + CV | true | true | `Situs + CV` |
| CV saja | false | true | `CV saja` |

Nilai terakhir adalah "baris khusus-CV". Selain itu ada badge status terpisah **Draf** (`is_active=false`), yang artinya tidak tampil di situs **maupun** CV. Badge penempatan dan status dirancang sebagai dua label berdampingan, mis. `CV saja` · `Draf`.

### 6.3 Filter **Situs / CV / Keduanya**
Dipasang di atas daftar **Proyek** dan **Tech stack** memakai `FilterChips` (role radiogroup, satu pilihan, dengan hitungan). Makna (lensa tampilan, bukan kategori eksklusif):

| Pilihan | Baris yang tampil | Urutan & reorder |
|---|---|---|
| **Situs** | `show_in_site = true` (termasuk "Situs + CV") | `sort_order`; reorder situs |
| **CV** | `show_in_cv = true` (termasuk "Situs + CV") | `cv_sort_order`, dikelompokkan per `cv_section` / `cv_group`; reorder CV hanya di dalam kelompoknya |
| **Keduanya** (default) | semua baris | `sort_order` lalu baris CV saja di bagian bawah, dalam kelompok "Khusus CV"; reorder dinonaktifkan |

- Filter ini terpisah dari filter **Status** (Semua / Aktif / Draf) dan filter tipe proyek; ketiganya bisa digabung.
- Pilihan filter tersimpan di query string (`?lens=site|cv|both`) agar tautan dari checklist CV (4.6) membuka lensa yang benar dan tombol Kembali bekerja.
- Lensa CV adalah tempat yang dituju dari Pengaturan CV. Di header lensa CV muncul tombol **Unduh CV** (tautan sama dengan 4.6) dan keterangan "Urutan di sini adalah urutan di CV".
- Hitungan pada chip memakai angka nyata dari data (mis. Situs 14, CV 16, Keduanya 25).

### 6.4 Penanda di baris daftar
- Badge penempatan (6.2) di setiap baris, dalam teks. Pada lensa **Situs** semua baris pasti punya akses ke situs sehingga badge tetap ditampilkan (tidak disembunyikan) demi konsistensi.
- Baris **CV saja** juga memakai: kerangka garis putus-putus (`border-dashed border-line`) dan teks pendek di bawah judul, "Tidak tampil di situs". Kerangka putus-putus hanya pelengkap; makna sudah ada di teks badge.
- Baris proyek yang `show_in_cv=false` dan punya padanan gabungan (mis. p7, p8) diberi keterangan lemah "Tidak masuk CV" pada lensa Keduanya agar admin tahu itu sengaja, bukan lupa.
- Kolom yang tidak relevan untuk baris CV saja (slug, tipe, tahun, tone, size) ditampilkan "-" pada daftar, tidak disembunyikan, agar kolom tidak bergeser. Judul pada baris CV saja memakai `cv_title`.
- Toggle langsung di baris hanya untuk **Aktif/Draf** dan **Featured** (Featured disembunyikan untuk baris CV saja karena tidak punya makna).

### 6.5 Penanda & kontrol di form
- Spanduk hanya-baca di atas form saat membuka baris CV saja: "Baris khusus CV: hanya muncul di CV, tidak di situs publik." Form menampilkan field CV saja (judul CV, deskripsi, bagian, urutan lewat daftar) dan **menyembunyikan** field situs (slug, kategori, tipe, tahun, ringkasan, tone, size, featured, detail, gambar).
- Kontrol **Tempat tampil** (radio tiga pilihan: Situs saja / Situs + CV / CV saja) ada di form proyek dan tech stack. Aturan:
  - Memilih **CV saja** pada baris situs yang sudah Aktif: dialog peringatan "Baris ini akan hilang dari situs publik" (7.2) dan slug yang terkunci dibebaskan saat Draf; field situs disembunyikan tetapi nilainya tidak dihapus.
  - Memilih **Situs saja / Situs + CV** pada baris CV saja: field situs muncul dan wajib diisi; bila kurang, 422 per field (CHECK DB). Baris tetap Draf sampai wajib situs lengkap.
  - Bagian CV (`cv_section`/`cv_group`, judul, deskripsi/teks baris) muncul hanya bila `show_in_cv` dipilih; wajib diisi bagian dan judul (CV) atau grup dan teks (skill).
- Tombol pembuatan terpisah mencegah salah tempat sejak awal: **Tambah proyek** (default Situs saja, Draf) dan **Tambah butir khusus CV** (tempat tampil terkunci CV saja). Hal yang sama untuk Tech stack: **Tambah tech stack** dan **Tambah baris khusus CV**.
- Tidak ada kontrol "gabungkan proyek". Butir gabungan adalah baris khusus-CV biasa; admin membuatnya manual dan memilih sendiri proyek asal yang di-set tidak masuk CV. Pesan bantuan di form: "Butir gabungan: buat baris ini, lalu matikan 'Di CV' pada proyek-proyek asalnya."

### 6.6 Journey
`journey` tidak punya baris CV saja. Pembeda cukup: badge `Di CV` / `Tidak di CV` per baris dan toggle `show_in_cv` di baris. Filter di daftar memakai FilterChips terpisah: **Semua / Di CV / Tidak di CV** (bukan Situs/CV/Keduanya agar tidak menyiratkan baris khusus-CV). Urutan CV = tanggal mulai terbaru (tidak bisa diatur); daftar journey hanya punya urutan situs. Keterangan di header: "Urutan CV mengikuti tanggal mulai terbaru."

### 6.7 Prinsip penjagaan
- Daftar publik/situs tidak pernah bergantung pada filter admin; filter hanya tampilan.
- Perubahan penempatan yang mengubah apa yang tampil di situs publik selalu meminta konfirmasi (7.2).
- Pada lensa **Situs**, baris CV saja tidak pernah tampil, sehingga urutan situs yang diatur tidak tercampur baris CV.

## 7. Konfirmasi

### 7.1 Konfirmasi hapus
Satu pola dialog untuk semua entitas (proyek, tulisan, kategori, tech stack, baris khusus-CV, journey, prinsip, tautan sosial):

- Dialog modal (`role="alertdialog"`), judul "Hapus *<nama item>*?", isi menyebut konsekuensi spesifik, dan fokus awal ada di **Batal** (bukan tombol hapus).
- Tombol destruktif diberi label kata kerja eksplisit "Hapus proyek", "Hapus tulisan", dst., bukan "Ya"/"OK"; di sebelahnya Batal. Esc dan klik di luar = Batal.
- **Hapus permanen**, tanpa tempat sampah/undo (tidak ada soft delete di skema). Teks dialog harus menyebutnya: "Tindakan ini tidak bisa dibatalkan."
- Bila item **Aktif**, ada pilihan tengah **Nonaktifkan saja** (jadikan Draf) sebagai alternatif aman.
- Konsekuensi spesifik per entitas:

| Entitas | Teks tambahan / aturan |
|---|---|
| Proyek | "Detail proyek ikut terhapus." Bila Aktif: "URL `/projects/<slug>` akan 404." Bila Featured: "Hilang dari Selected Work." Bila `show_in_cv`: "Hilang dari CV." |
| Baris khusus-CV | "Butir ini akan hilang dari CV." |
| Tulisan | Bila Aktif: URL akan 404. |
| Kategori | Dipakai N tulisan → tombol hapus nonaktif + penjelasan (tidak sampai dialog). Tidak dipakai → dialog standar. 409 dari server tetap ditangani. |
| Tech stack | "Hilang dari grid stack." / "Hilang dari CV." sesuai penempatan. |
| Journey | "Hilang dari situs" dan "dari CV" bila `show_in_cv`. |
| Prinsip | Nomor 01.. akan bergeser. |
| Tautan sosial | Tautan hilang dari Navbar/Footer/Hero situs. |

- Tidak ada hapus untuk: pengaturan situs (singleton), pengguna (tidak ada), potret (hanya ganti).
- Setelah hapus sukses: kembali ke daftar, fokus ke judul halaman, pemberitahuan "Dihapus".
- Hapus masal tidak ada di v1.

### 7.2 Konfirmasi perubahan yang memengaruhi situs publik
Dialog ringan (sama pola dengan 7.1, tombol non-destruktif) untuk:
- **Nonaktifkan** konten yang sedang tampil (proyek, tulisan, tech stack, journey, prinsip, tautan sosial): "Konten ini akan hilang dari situs/CV."
- Ubah tempat tampil sehingga **hilang dari situs** (6.5).
- **Terbitkan** artikel (4.3) dan **Tarik dari situs**.
- **Aktifkan** tidak butuh dialog kecuali artikel.

Alasan: situs tanpa fallback; kesalahan klik langsung terlihat pengunjung (aturan "tampilan situs publik").

### 7.3 Konfirmasi buang perubahan
Navigasi/penutupan tab dengan perubahan belum disimpan: dialog "Buang perubahan?" dengan **Tetap di halaman** (default) dan **Buang**. Berlaku untuk form, editor blok, dan mode Atur urutan.

## 8. Alur kegagalan umum (hanya penetapan perilaku; state visual: UX-3)

| Situasi | Perilaku |
|---|---|
| 422 validasi | Pesan di bawah field; fokus ke field pertama yang salah; ringkasan "N field perlu diperbaiki" di atas form untuk pembaca layar. |
| 409 (kategori dipakai) | Pesan khusus di baris, bukan toast generik. |
| 401 | Alur 5.2/5.3. |
| 403 | Tidak seharusnya terjadi (satu role); tampilkan "Tidak diizinkan" dan tawarkan masuk ulang. |
| 404 baris (sudah dihapus di tab lain) | Pesan "Item tidak ditemukan" + tombol kembali ke daftar. |
| 429 login | Pesan jelas dengan petunjuk menunggu. |
| API mati/jaringan | Pesan bisa dicoba ulang; form dan input tidak hilang. |

## 9. Aksesibilitas & `prefers-reduced-motion`

- Admin tidak memakai `reveal`, `reveal-image`, `word-reveal`. Semua elemen langsung terlihat. Tidak perlu fallback scroll-driven.
- Transisi (buka dialog, toast, drawer sidebar, pergeseran saat reorder) berdurasi singkat dan **dimatikan** pada `prefers-reduced-motion: reduce` (muncul/hilang instan, tanpa geser atau fade panjang). Animasi seret baris saat reorder hanya memindahkan posisi tanpa efek pegas.
- Semua fungsi seret memiliki padanan keyboard (tombol Naik/Turun) dan umumkan lewat live region (4.4).
- Dialog: fokus terjebak di dalam, kembali ke pemicu saat tutup, `aria-modal`, Esc menutup; dialog sesi berakhir tidak bisa ditutup dengan Esc (hanya lewat dua tombolnya).
- Badge status/penempatan selalu teks; kontras mengikuti token `text-muted` pada `bg-card` minimal 4.5:1 (UX-3 memverifikasi).
- Landmark: `nav` (sidebar), `main`, tautan "Lewati ke konten" di awal halaman, judul halaman `h1` unik, judul dokumen berubah per halaman (mis. "Proyek - Admin"), fokus dipindah ke `h1` setelah navigasi rute.
- Filter Situs/CV/Keduanya dan filter lain memakai `FilterChips` (radiogroup) dan hasilnya diumumkan ("Menampilkan 16 baris").
- Pemberitahuan sukses/gagal lewat `role="status"` / `role="alert"`; tidak hilang otomatis untuk error.

## 10. Komponen yang dipakai ulang (dari `src/components/common/`)

| Komponen | Pemakaian di admin |
|---|---|
| `Button` | Semua tombol aksi (varian ada; varian destruktif: UX-2 menentukan tanpa warna baru yang melanggar monokrom, mis. garis tegas + label) |
| `FilterChips` | Filter Situs/CV/Keduanya, Status, kind journey, kategori (sudah mendukung `count`) |
| `PageHeader` | Judul halaman dan deskripsi singkat |
| `SectionLabel` | Judul seksi di dalam form (Dasar, Detail, CV, dst.) |
| `BackLink` | Kembali ke daftar dari form |
| `Icons` | `PlusIcon`, `MenuIcon`, `CloseIcon`, `ArrowUpRightIcon` (Lihat di situs); ikon baru (kunci, seret, panah naik/turun, kebawah) ditambahkan di file yang sama bila perlu |
| `ThemeToggle` | Kaki sidebar |
| `TechLogo` | Pratinjau logo di daftar dan pemilih logo tech stack |
| `ImageFrame` | Pratinjau gambar proyek/cover/potret (placeholder otomatis bila kosong) |
| Tidak dipakai | `Marquee`, `Orb` (tidak ada tempat di admin) |

Komponen baru (pola dikerjakan UX-2): kerangka layout admin (sidebar + konten), tabel/daftar baris, badge, dialog, toast/live region, field form, editor blok, kontrol urut.

## 11. Keputusan otomatis (UX-1)

Untuk dicatat ke `docs/plan/` bagian "Keputusan otomatis":

1. Admin hanya mengubah route `/admin/*`; path dalam bahasa Inggris, label UI bahasa Indonesia.
2. Filter Situs/CV/Keduanya = lensa tampilan: Situs (`show_in_site`), CV (`show_in_cv`), Keduanya (semua, default). Baris "Situs + CV" muncul di lensa Situs dan CV. Penempatan eksak ditunjukkan badge teks `Situs` / `Situs + CV` / `CV saja`.
3. Reorder hanya pada lensa Situs atau CV (sesuai pemisahan `sort_order` / `cv_sort_order`); dinonaktifkan pada lensa Keduanya.
4. Reorder = staging lokal + satu aksi "Simpan urutan" (batch atomik), bukan simpan per seret; keyboard wajib.
5. Aktif/Draf dan Featured adalah toggle langsung di baris; konfirmasi hanya bila mengubah apa yang tampil di situs/CV.
6. Hapus selalu permanen dengan dialog konfirmasi; alternatif "Nonaktifkan saja" untuk item Aktif.
7. Sesi berakhir ditangani dengan dialog masuk ulang di tempat agar tidak kehilangan perubahan; setelah ganti password sesi sengaja berakhir (Q51).
8. Pembuatan baris khusus-CV lewat tombol terpisah ("Tambah butir khusus CV", "Tambah baris khusus CV") dan field situs disembunyikan pada baris tersebut.
9. Tidak ada kontrol "gabungkan proyek"; butir gabungan = baris khusus-CV manual.
10. Media page berisi hanya dua slot potret; tidak ada pustaka media (tidak ada tabel media); gambar lain diunggah di form masing-masing.
11. Kategori blog dikelola di satu halaman (daftar + form tambah), tanpa pembuatan kategori inline dari form artikel.
12. Prinsip kerja: daftar kecil dengan form ringan; nomor "01.." hanya-baca.
13. Seksi Pengaturan situs disimpan per seksi; field telepon dan `cv_*` hanya di Pengaturan CV.
14. Tautan unduh CV (publik dan lengkap) berupa tautan navigasi GET, bukan fetch, sehingga cookie ikut dan unduhan memakai nama dari server.
15. Dashboard tanpa analitik; hitungan dari endpoint daftar.
16. Draf artikel/proyek dipratinjau di dalam admin (draf = 404 di situs publik); butuh admin GET untuk draf (sudah ada lewat endpoint admin CRUD).
17. `/admin/*` noindex.

## 12. Hal yang perlu dikonfirmasi pemilik

Tidak ada yang menghalangi UX-2. Yang menyentuh data pribadi/tampilan publik:

1. **Data pribadi (telepon):** desain menetapkan nomor telepon hanya muncul di Pengaturan CV dan CV lengkap. Tolong konfirmasi bahwa tidak ada tempat admin lain (dashboard, daftar, log) yang boleh menampilkan nomor tersebut. Default yang dipakai: hanya di dua tempat itu.
2. **Tampilan situs publik:** keputusan 7.2 (konfirmasi sebelum menonaktifkan konten yang sedang tampil) dan baris CV saja tidak pernah tampil di situs adalah penjaga; tidak mengubah tampilan publik.
3. **Menghapus data:** semua hapus permanen tanpa undo (skema tidak punya soft delete). Bila ingin tempat sampah/undo, itu perubahan skema dan harus diputuskan pemilik.
4. **Isi konten:** teks keterangan di admin (mis. peringatan "jangan tulis IP/kredensial") adalah usulan, bukan konten situs.

## 13. Handoff ke UX-2

UX-2 perlu menjawab (di luar cakupan dokumen ini): layout desktop/mobile sidebar, desain baris daftar dan badge, kontrol Tempat tampil, form per entitas, editor blok, kontrol upload, varian tombol destruktif dalam palet monokrom, dan pola dialog/toast. Semua perilaku di bagian 4-9 menjadi persyaratan.
