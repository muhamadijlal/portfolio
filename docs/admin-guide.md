# Panduan Admin

Panduan praktis untuk pemilik situs. Satu pengguna, tanpa menu Users. Setup server, env, dan deploy ada di dokumentasi backend (`../portfolio-api/README.md`, `../portfolio-api/docs/`), bukan di sini.

Rujukan desain dan rencana: `docs/design/admin-panel.md`, `docs/design/admin-forms.md`, `docs/plan/admin-backend.md`. Checklist uji: `docs/admin-manual-test.md`.

## 1. Masuk

1. Jalankan backend (`npm run dev` di `portfolio-api`, port 4000) dan frontend (`npm run dev` di repo ini, port 5173). Frontend butuh `VITE_API_URL` (lihat `.env.example`).
2. Buka `/admin`. Tanpa sesi Anda diarahkan ke `/admin/login`.
3. Isi email dan password akun admin (dibuat seeder dari `.env` backend), klik **Masuk**. Pesan gagal sengaja tidak membedakan email salah dan password salah. Terlalu banyak percobaan gagal (default 10 per 15 menit per IP) menahan login sementara.
4. Sidebar: Dashboard, Konten situs (Proyek, Blog > Tulisan/Kategori, Tech stack, Perjalanan, Prinsip kerja), Profil (Pengaturan situs, Media), CV (Pengaturan CV). Kaki sidebar: Lihat situs, tema, Ganti password, Keluar.

Sesi: akses 15 menit diperbarui otomatis (refresh 7 hari). Bila sesi benar-benar habis, dialog **Sesi berakhir** muncul di atas halaman tanpa menghapus isian; masuk ulang lalu aksi terakhir diulang sekali. Ada perubahan belum disimpan? Dialog **Buang perubahan?** muncul saat pindah halaman atau keluar. Tidak ada autosave: simpan dengan tombol atau Ctrl/Cmd+S.

## 2. Istilah penting

- **Aktif** = tampil di situs dan CV. **Draf** = tidak tampil di mana pun. Semua konten baru dimulai sebagai Draf.
- **Tempat tampil** (proyek dan tech stack): `Situs`, `Situs + CV`, atau `CV saja`. `CV saja` = baris khusus CV (butir gabungan, skill tambahan) yang tidak pernah tampil di situs.
- Konten yang diaktifkan tampil di situs setelah tab situs dimuat ulang (situs membaca API saat dimuat).

## 3. Tambah proyek

1. **Proyek** > **Tambah proyek** (untuk butir khusus CV: **Tambah butir khusus CV**).
2. Isi Dasar (judul, slug, kategori, tipe, tahun, ringkasan, stack), Tampilan (tone, ukuran, unggulan), Gambar, Detail (peran, gambaran, tantangan, solusi, sorotan, tautan). Slug terisi otomatis dari judul dan boleh diubah.
3. **Simpan draf**. Anda dipindah ke halaman ubah proyek.
4. Siap tayang: nyalakan switch **Aktif**, lalu **Simpan perubahan**. Bila field wajib situs (slug, kategori, tipe, tahun, ringkasan) belum lengkap, simpan ditolak dengan pesan per field dan status tetap Draf.
5. Klik **Lihat di situs** untuk memeriksa. Urutan di situs diatur lewat bagian 5.

Jangan menulis IP, kredensial, atau data internal perusahaan di detail proyek; form hanya memperingatkan, tidak memblokir.

## 4. Tulis dan aktifkan artikel

1. **Blog > Tulisan** > **Tulis artikel**. Isi judul, slug, ringkasan, kategori (wajib; kelola di **Kategori** bila belum ada), tone, cover (opsional).
2. Tulis isi di editor (satu area teks dengan toolbar "Format artikel"):
   - **Jenis blok:** Paragraf, Judul bagian (H2), Judul sub-bagian (H3); tombol **Daftar**, **Kutipan**, **Kode**, **Gambar**.
   - **Format teks:** Tebal, Miring, Kode inline, **Tautan** (hanya `https://`; `http:`, `javascript:` dan skema lain ditolak). Judul dan blok kode tidak bisa diberi format. Pintasan: Ctrl+B, Ctrl+I, Ctrl+K (tautan), Ctrl+S (simpan).
   - **Blok kode:** pilih bahasa dari daftar; isinya selalu dirender sebagai teks.
   - **Gambar:** unggah (jpg/png/webp, maks 5 MB), isi **Teks alternatif** (wajib) dan keterangan (opsional).
   - **Pindah blok:** tombol **Naik**/**Turun** atau Alt+Panah atas/bawah (tidak ada seret-lepas). **Urungkan**/**Ulangi** (Ctrl+Z, Ctrl+Shift+Z) untuk membatalkan perubahan.
   - **Tempel:** isi tempelan dibersihkan; hanya format yang didukung editor yang masuk. Paragraf atau judul kosong diabaikan saat simpan.
   - Maksimal 100 blok per artikel (hitungan di bawah editor). Artikel lama yang memakai `` `kode inline` `` otomatis ditampilkan sebagai kode inline.
3. Tab **Pratinjau** merender isi seperti di situs (tautan dibuka di tab baru, `rel="noopener noreferrer nofollow"`); blok yang belum valid ditandai dengan tombol **Perbaiki**. Bila simpan gagal, ringkasan "N masalah pada isi artikel" memuat butir "Blok i (...)" yang bisa diklik untuk menuju blok bermasalah.
4. **Simpan**. Menit baca dihitung otomatis saat simpan (hanya-baca).
5. Aktifkan: nyalakan switch **Aktif** (di form, atau **Terbitkan** di daftar), konfirmasi dialog. Artikel butuh kategori dan minimal satu blok.
   - `published_at` (tanggal terbit) terisi otomatis **saat pertama kali diaktifkan** dan tidak berubah lagi.
   - **Slug terkunci selama artikel Aktif.** Untuk mengubahnya, **Tarik dari situs** (jadi Draf) dulu, ubah slug, lalu terbitkan lagi. URL lama akan 404.
6. Tarik dari situs lewat switch yang sama; tanggal terbit tetap tercatat.

Artikel bersifat publik: jangan menempel kredensial, token, atau data internal.

## 5. Urut ulang

Berlaku untuk Proyek, Tech stack, Perjalanan, Prinsip kerja (dan tautan sosial di Pengaturan situs).

1. Di daftar klik **Atur urutan**. Filter dikunci selama mode ini.
2. Pindahkan baris dengan tombol **Naik** / **Turun** (tidak ada seret-lepas). Baris Draf ikut diurutkan.
3. Perubahan baru lokal. Klik **Simpan urutan** (satu aksi atomik) atau **Batal**.
4. Proyek dan Tech stack punya **lensa tampilan**: 
   - **Situs**: mengatur urutan di situs. 
   - **CV**: mengatur urutan di CV (per bagian proyek, per grup skill; baris tidak melewati batas kelompoknya). 
   - **Keduanya** (default): urutan tidak bisa diatur, pilih Situs atau CV dulu.
5. Perjalanan hanya punya urutan situs; urutan di CV mengikuti tanggal mulai terbaru.
6. Daftar usang (diubah di tab lain)? Muncul pesan dan tautan **Muat ulang daftar**.

Prinsip kerja: nomor 01, 02, ... diturunkan dari posisi di antara prinsip yang aktif.

## 6. Data CV dan unduh CV

CV dibuat dari database setiap kali diunduh. Tidak ada file CV yang diunggah dan tidak ada langkah "terbitkan CV".

### Edit data CV

| Bagian CV | Di mana mengubahnya |
|---|---|
| Ringkasan, lokasi, bahasa, telepon | **Pengaturan CV** (`/admin/cv`) |
| Education, Experience, Training & Certification | **Perjalanan**: nyalakan **Masukkan ke CV** (Di CV), isi poin CV (maks. 8), lokasi, IPK/skripsi untuk pendidikan |
| Project Experience, Personal Project, Earlier projects | **Proyek**, lensa **CV**: nyalakan Di CV, pilih Bagian CV, isi Judul CV dan Deskripsi CV. Butir gabungan = **Tambah butir khusus CV**, lalu matikan Di CV pada proyek asalnya |
| Skill | **Tech stack**, lensa **CV**: grup (Backend/Frontend/Database/Tools), label baris, teks baris. Baris tambahan = **Tambah baris khusus CV** |

Hanya entri yang **Aktif** dan **Di CV** masuk CV. Periode: Work/Certification berformat bulan (`MM/YYYY`; kosongkan selesai dengan centang **Masih berlangsung** untuk Present); Education hanya tahun.

Pengaturan CV: ringkasan satu paragraf polos (maks. 1200 karakter), lokasi, daftar bahasa (maks. 10, urutan = urutan di CV), telepon. Nomor telepon hanya tampil di halaman ini dan di CV lengkap, tidak pernah di situs atau CV publik.

### Unduh

- **Unduh CV publik**: tanpa telepon. Sama dengan tombol "Download CV" di bagian About situs. Pintasan **Unduh CV** juga ada di header lensa CV pada daftar Proyek dan Tech stack.
- **Unduh CV lengkap (dengan telepon)**: hanya di `/admin/cv` dan hanya setelah login. Nonaktif bila telepon kosong. Jangan dibagikan atau diunggah ke tempat publik.
- Nama berkas `Muhamad-Haidar-Ijlal-CV.pdf` ditentukan server. PDF A4, teks bisa diseleksi.
- Bila data wajib belum lengkap (ringkasan, lokasi, nama/email, minimal satu entri Work aktif dan Di CV), unduhan gagal dengan daftar field yang kosong dan tautan perbaikan. CV lebih dari 2 halaman menampilkan peringatan.
- Permintaan CV dibatasi (default 10 per 10 menit per IP); lewat batas muncul pesan tunggu.

Setelah mengubah data, unduh ulang dan periksa PDF-nya.

## 7. Unggah gambar

Berlaku untuk potret (**Media**), gambar proyek, cover artikel, dan gambar dalam artikel.

- Format: **jpg, png, atau webp**. Maksimal **5 MB**.
- Jenis berkas dibaca dari isinya, bukan ekstensi; GIF, PDF, atau berkas palsu ditolak dengan pesan jelas. Server mengubah gambar menjadi WebP, membuang EXIF, dan memberi nama acak (UUID).
- Unggah bukan simpan: potret perlu **Simpan potret gelap/terang**; gambar proyek dan artikel tersimpan bersama form. Berkas lama tidak dihapus dari server saat diganti.
- **Media** hanya berisi dua slot (potret gelap dan terang); tidak ada pustaka media.

## 8. Ganti password

1. Sidebar > **Ganti password**.
2. Isi password lama, password baru (minimal 12 karakter, berbeda dari yang lama), dan konfirmasi.
3. Setelah berhasil, semua sesi (termasuk di perangkat lain) berakhir dan Anda diarahkan ke halaman login. Masuk lagi dengan password baru. Tidak ada autologin.

## 9. Reset password lewat CLI (lupa password)

Tidak ada "lupa password" di UI. Reset dilakukan dari terminal server backend:

```
cd portfolio-api
npm run admin:reset-password
```

Prompt tersembunyi meminta password baru dua kali. Opsi lain dan detail: `../portfolio-api/docs/auth.md`. Semua sesi lama dicabut. Jangan menulis password di chat, catatan, atau riwayat shell.

## 10. Yang tidak ada

- Menu **Users**, register, lupa password via email, role lain, 2FA.
- **Undo hapus**: hapus selalu permanen (dialog menyebutnya). Hapus hanya ada di halaman form item, bukan di baris daftar, dan tanpa hapus massal. Untuk item Aktif tersedia **Nonaktifkan saja** (jadi Draf) sebagai alternatif aman.
- Seret-lepas untuk urutan (hanya Naik/Turun), autosave, pustaka media, unggah CV.
- Jadwal terbit dan audit log.
- Dashboard berisi hitungan aktif/draf, kesiapan CV, atau draf terbaru: baru email sesi dan pintasan. Checklist "Kelengkapan CV" belum ada; kelengkapan hanya tampil sebagai daftar saat unduh gagal.
- Pengelolaan `gallery` proyek dan pembuatan logo tech stack baru (logo baru ditambahkan lewat kode di `src/constants/techLogos.js`).
- Kategori blog yang masih dipakai tulisan tidak bisa dihapus.

## 11. Perhatian

- **Placeholder seed:** proyek `travoypark` (tahun "TODO cek") dan empat tulisan blog masih Draf. Periksa isinya sebelum mengaktifkan.
- **Jangan menjalankan ulang `npm run db:seed:cv` di backend setelah go-live**: menimpa suntingan kolom CV yang dibuat lewat admin.
- Nonaktifkan atau ubah tempat tampil konten yang sedang tampil akan langsung menghilangkannya dari situs (situs tanpa data cadangan); admin meminta konfirmasi untuk ini.
