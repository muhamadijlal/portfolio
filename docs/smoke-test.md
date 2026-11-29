# Smoke test: panel admin

## Tujuan

Memeriksa jalur paling berisiko (auth, akses tanpa login, toggle aktif, upload, validasi strict, CV dua varian, reset password, hapus) dalam satu kali jalan berurutan. Ini subset dari `docs/admin-manual-test.md` (382 butir); rujukan "→ nomor" menunjuk butir lengkapnya.

**Perkiraan waktu:** 45-60 menit.

## Prasyarat

- Backend: di `../portfolio-api` jalankan `npm run dev` (port 4000).
- Frontend: di `portfolio-v2` jalankan `npm run dev` (port 5173; `VITE_API_URL=http://localhost:4000`, atau kosong untuk default dev).
- Kredensial admin ada di `.env` backend (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). Jangan dikutip di mana pun.
- Berkas uji: satu JPG/PNG/WebP valid kecil, satu GIF, satu PDF, satu berkas >5 MB, satu berkas teks yang diganti nama menjadi `.jpg`.
- PDF viewer dengan Ctrl+F; DevTools terbuka (Network dan Application). Di PowerShell pakai `curl.exe`; `$API` = `http://localhost:4000`.

## Peringatan data

- Jangan menghapus data nyata atau data seed. Buat data uji dengan awalan **`ZZ-uji-`** (judul, nama, slug `zz-uji-...`) dan hapus di akhir.
- **Jangan jalankan ulang `db:seed:cv`** (menimpa data CV).
- Catat nilai asli (ringkasan CV, lokasi, telepon, status aktif) sebelum diubah dan pulihkan setelahnya.
- Jangan menulis password, nomor telepon, atau secret di dokumen ini, catatan hasil, tangkapan layar, atau chat.
- Jangan mengaktifkan konten placeholder seed (lihat bagian 20 di admin-manual-test.md).

---

## A. Persiapan

- [ ] **1.** Buka `http://localhost:4000/health` dan `http://localhost:5173/`. -> Health `success: true`; situs publik tampil dengan data API (bukan error). → 1.5, 1.8

## B. Login, guard, akses tanpa login

- [ ] **2.** Tanpa login, buka `/admin` dan `/admin/projects/new`. -> Redirect ke `/admin/login?next=...`; tidak ada data admin sempat tampil. → 2.1, 19.1
- [ ] **3.** Login dengan password salah, lalu dengan email tak terdaftar. -> Dua pesan gagal identik dan umum; tidak ada tautan register/lupa password. → 2.3, 2.5, 2.6
- [ ] **4.** Login dengan kredensial `.env`. -> Masuk ke Dashboard; cookie `access_token` dan `refresh_token` (path `/api/auth`) HttpOnly, SameSite=Lax. → 2.7, 2.8
- [ ] **5.** Logout, buka `/admin/login?next=https://example.com` dan `?next=//evil.com`, login. -> Kedua `next` diabaikan; masuk ke Dashboard. → 2.10, 2.11
- [ ] **6.** Klik "Keluar", lalu tombol Back browser. -> Cookie sesi hilang; Back tidak menampilkan halaman admin (redirect ke login). → 2.16
- [ ] **7.** Tanpa cookie: `curl.exe -i $API/api/admin/projects`, `/api/admin/cv-settings`, `/api/admin/site-settings`, `/api/auth/me`. -> Semuanya 401 `UNAUTHORIZED`. → 19.2-19.4
- [ ] **8.** `curl.exe -i -X POST $API/api/admin/projects -H "Content-Type: application/json" -d "{}"` (tanpa `X-Requested-With`). -> 403 `CSRF_REJECTED`; dengan `-H "X-Requested-With: XMLHttpRequest" -H "Origin: http://localhost:5173"` tanpa cookie -> 401. → 19.5, 19.6
- [ ] **9.** Respons publik (`/api/site-settings`, `/api/about`, `/api/journey`, `/api/projects`, `/api/tech-stack`, `/api/blog`) dicek. -> Tidak ada field `phone`, `cv_*`, `show_in_cv`, `cv_details`. → 19.11

## C. Sesi dan ganti password

- [ ] **10.** Login, hapus hanya cookie `access_token`, klik menu lain. -> Daftar tampil normal tanpa dialog; `POST /api/auth/refresh` 200 di Network. → 3.1
- [ ] **11.** Buka form edit, ubah satu field, hapus kedua cookie, klik Simpan. -> Dialog "Sesi berakhir" (Esc/klik latar tidak menutup); isian form tetap; setelah "Masuk lagi" dengan password benar, simpan jalan ulang otomatis. → 3.3, 3.4, 3.6
- [ ] **12.** Buka "Ganti password": kirim kosong, password baru <12 karakter, sama dengan lama, konfirmasi berbeda. -> Error per kolom untuk tiap kasus, tanpa request tersimpan. → 4.2-4.5

## D. Pengaturan dan upload

- [ ] **13.** `/admin/media`: unggah gambar valid ke "Potret gelap", simpan, reload situs. -> Toast tersimpan; potret berubah. Setelahnya unggah ulang berkas asli dan simpan. → 7.2-7.4, 7.13
- [ ] **14.** Pilih GIF, lalu PDF, lalu berkas >5 MB. -> Ditolak di klien dengan pesan "Berkas ditolak ..."; tidak ada request upload di Network. → 7.6-7.8
- [ ] **15.** Pilih berkas teks yang diganti nama `.jpg`, lalu GIF asli yang diganti nama `.jpg`. -> Ditolak server (415/422); nilai potret tidak berubah (tipe dibaca dari isi). → 7.9, 7.10
- [ ] **16.** `curl.exe -i $API/uploads/../.env` dan `$API/uploads/`. -> 404; tidak ada listing direktori. → 19.19

## E. Membuat dan mengubah konten (data uji)

- [ ] **17.** Buat kategori blog `ZZ-uji-kategori` di `/admin/blog/categories`. -> Toast "Kategori dibuat"; slug otomatis; nama/slug duplikat memberi error 409. → 12.2-12.7
- [ ] **18.** Buat proyek `ZZ-uji-proyek` (semua wajib terisi) lalu "Simpan draf". -> Toast tersimpan; URL ke `/admin/projects/<id>`; status Draf; tidak tampil di `/projects`. → 11.4.2, 11.4.17
- [ ] **19.** Buat tulisan `ZZ-uji-tulisan` dengan kategori uji dan satu blok paragraf, simpan sebagai draf. -> Toast tersimpan; "Menit baca" terhitung otomatis (N >= 1); `/blog/zz-uji-tulisan` 404. → 13.2.7, 13.2.8

## F. Toggle aktif dan efeknya di situs publik

- [ ] **20.** Aktifkan proyek uji dan simpan; buka "Lihat di situs". -> `/projects/zz-uji-proyek` terbuka dan tampil di `/projects`; Slug menjadi hanya-baca (terkunci). → 11.5.1-11.5.3
- [ ] **21.** Nonaktifkan proyek uji (dialog konfirmasi), reload `/projects/zz-uji-proyek`. -> Hilang dari `/projects`; halaman detail 404 (bukan error), `/api/projects/<slug>` 404 JSON. → 11.2.4, 16.1, 16.2
- [ ] **22.** Aktifkan tulisan uji (dialog "Simpan perubahan status?"), lalu tarik kembali dari daftar. -> Setelah aktif: tampil di `/blog`, `published_at` terisi; setelah ditarik: 404 di situs; aktifkan ulang -> tanggal terbit sama. → 13.6.1-13.6.6

## G. Validasi strict

- [ ] **23.** Simpan form proyek/tulisan/journey kosong dan isi slug `Slug Salah` / `a--b`. -> Error per field + ringkasan, fokus ke field pertama; tidak ada data tersimpan. → 11.4.2, 11.4.5, 13.2.2
- [ ] **24.** Blok tulisan: satu paragraf kosong dan satu blok Gambar tanpa alt, "Simpan". -> 422 tampil per blok (`content.N...`); aktifkan tulisan tanpa blok ditolak. → 13.4.1, 13.4.2, 13.4.4
- [ ] **25.** Dengan cookie sesi valid (Copy as cURL dari DevTools): `PATCH /api/admin/projects/<id>` body `{ "title": "x" }` dan kirim JSON >100 kb. -> 422 "Field tidak dikenal" dan 413 `PAYLOAD_TOO_LARGE`. → 19.21, 19.22
- [ ] **26.** Ubah slug tulisan Aktif lewat curl/API; juga coba slug yang sudah dipakai di form proyek Draf. -> Slug Aktif ditolak 422 `details.slug` (terkunci); slug ganda -> error 409 di field Slug. → 13.6.7, 11.5.6
- [ ] **27.** Isi `javascript:alert(1)` pada URL tautan proyek; isi `<script>alert(1)</script>` pada paragraf dan blok kode (bahasa `html`) tulisan uji lalu lihat di situs. -> Tautan ditolak 422; konten tampil sebagai teks literal, tidak ada alert. → 11.4.15, 13.7.2, 13.7.3

## H. CV dua varian

- [ ] **28.** Situs publik, About, "Download CV"; juga `curl.exe -i $API/api/cv` tanpa login. -> PDF terunduh (200, `application/pdf`) dari endpoint API, bukan file statis. → 15.1.1, 15.1.5
- [ ] **29.** Tab incognito: buka `$API/api/cv?variant=full`. -> 401 `UNAUTHORIZED` (bukan PDF). → 15.2.3
- [ ] **30.** Di `/admin/cv` (Telepon terisi) unduh "Unduh CV publik" dan "Unduh CV lengkap". -> Dua berkas bernama `Muhamad-Haidar-Ijlal-CV.pdf`; header `Content-Disposition: attachment; filename="Muhamad-Haidar-Ijlal-CV.pdf"`; varian lengkap `Cache-Control: no-store`. → 15.1.3, 15.2.2, 15.3.9
- [ ] **31.** PDF publik: Ctrl+F `github.com/muhamadijlal` dan `Karawang, West Java`; lalu cari 6-7 digit awal nomor telepon. -> Dua teks pertama ditemukan; digit telepon tidak ditemukan (tidak juga di Properties); teks bisa diseleksi. → 15.3.1-15.3.3, 15.3.5
- [ ] **32.** PDF lengkap: cari digit yang sama. -> Ditemukan di header. → 15.3.4

## I. Reset password via CLI

- [ ] **33.** Login di jendela incognito (sesi B). Di jendela utama (sesi A) tetap login. Di `portfolio-api` jalankan `npm run admin:reset-password` (prompt tersembunyi; password sementara tentukan sendiri, jangan dicatat). -> Skrip sukses tanpa mencetak password. → 1.3
- [ ] **34.** Di sesi A dan B hapus cookie `access_token`, lalu klik menu lain. -> Kedua sesi lama tercabut (dialog sesi berakhir/redirect ke login; refresh ditolak). → 4.9
- [ ] **35.** Login dengan password lama, lalu dengan password sementara. -> Lama ditolak; baru berhasil. → 4.10, 4.11
- [ ] **36.** Kembalikan ke kredensial `.env` (jalankan lagi `npm run admin:reset-password` dengan nilai `ADMIN_PASSWORD`), login. -> Login kredensial `.env` berhasil. → 4.12

## J. Hapus (permanen) dan pembersihan

- [ ] **37.** Di `/admin/blog/categories` buka kategori `ZZ-uji-kategori` yang dipakai tulisan uji. -> "Hapus kategori" nonaktif ("Dipakai N tulisan..."); `DELETE /api/admin/blog-categories/<id>` via curl (cookie + `X-Requested-With`) -> 409 `CONFLICT`. → 12.10, 12.13
- [ ] **38.** Hapus tulisan uji ("Hapus tulisan"): buka dialog, tekan Esc, lalu buka lagi dan konfirmasi. -> Dialog `alertdialog` (fokus awal "Batal", "tidak bisa dibatalkan", opsi "Nonaktifkan saja"); Esc tidak menghapus; konfirmasi -> daftar, `/blog/<slug>` 404. → 13.8, 11.7.2
- [ ] **39.** Hapus proyek uji ("Hapus proyek") lewat dialog konfirmasi. -> Toast "... dihapus"; URL publik 404. → 11.7.1, 11.7.4
- [ ] **40.** Hapus kategori `ZZ-uji-kategori` (kini tak terpakai). -> Dialog konfirmasi; terhapus dengan toast. → 12.12
- [ ] **41.** Pembersihan: pastikan tidak ada baris `ZZ-uji-` tersisa; potret, ringkasan/lokasi/telepon CV, status aktif, dan password admin kembali ke nilai asli. -> Situs publik dan `/admin/cv` kembali seperti sebelum tes. → 20.3

---

## Catatan hasil

Isi baris untuk butir yang gagal, diragukan, atau tidak diuji. Jangan menulis password, nomor telepon, atau secret.

| Tanggal | Butir | Status (Gagal / Ragu / Tidak diuji) | Aktual vs diharapkan | Browser | Tindak lanjut |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

| Ringkasan | Nilai |
|---|---|
| Penguji |  |
| Tanggal mulai / selesai |  |
| Versi commit frontend / backend |  |
| Total butir lolos / gagal / tidak diuji |  |
