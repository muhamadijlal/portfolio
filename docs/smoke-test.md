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
- [ ] **3.** Login dengan password salah, lalu dengan email tak terdaftar, lalu dengan kredensial `.env`. -> Dua pesan gagal identik dan umum (tanpa tautan register); login benar masuk Dashboard dengan cookie `access_token` dan `refresh_token` (path `/api/auth`) HttpOnly, SameSite=Lax. → 2.5-2.8
- [ ] **4.** Logout, buka `/admin/login?next=https://example.com` dan `?next=//evil.com`, login; setelah itu klik "Keluar" lalu tombol Back. -> Kedua `next` diabaikan (masuk Dashboard); setelah keluar cookie hilang dan Back tidak menampilkan halaman admin. → 2.10, 2.11, 2.16
- [ ] **5.** Tanpa cookie: `curl.exe -i $API/api/admin/projects`, `/api/admin/cv-settings`, `/api/admin/site-settings`, `/api/auth/me`. -> Semuanya 401 `UNAUTHORIZED`. → 19.2-19.4
- [ ] **6.** `curl.exe -i -X POST $API/api/admin/projects -H "Content-Type: application/json" -d "{}"` (tanpa `X-Requested-With`). -> 403 `CSRF_REJECTED`; ulangi dengan `-H "X-Requested-With: XMLHttpRequest" -H "Origin: http://localhost:5173"` tanpa cookie -> 401. → 19.5, 19.6

## C. Sesi dan ganti password

- [ ] **7.** Login, hapus hanya cookie `access_token`, klik menu lain. -> Daftar tampil normal tanpa dialog; `POST /api/auth/refresh` 200 di Network. → 3.1
- [ ] **8.** Buka form edit, ubah satu field, hapus kedua cookie, klik Simpan. -> Dialog "Sesi berakhir" (Esc/klik latar tidak menutup); isian form tetap; setelah "Masuk lagi" dengan password benar, simpan dijalankan ulang otomatis. → 3.3, 3.4, 3.6
- [ ] **9.** "Ganti password": kirim kosong, lalu password baru <12 karakter, sama dengan lama, konfirmasi berbeda. -> Error per kolom untuk tiap kasus; tidak ada password yang berubah. → 4.2-4.5

## D. Pengaturan dan upload

- [ ] **10.** `/admin/media`: unggah gambar valid ke "Potret gelap", simpan, reload situs. -> Toast tersimpan; potret berubah di situs. Setelahnya unggah ulang berkas asli dan simpan. → 7.2-7.4, 7.13
- [ ] **11.** Pilih GIF, PDF, lalu berkas >5 MB. -> Ditolak di klien ("Berkas ditolak ..."); tidak ada request upload di Network. Penolakan di server (>5 MB → 413, GIF/PDF → 415) tidak terlihat dari UI; diverifikasi otomatis oleh `npm test` di `portfolio-api` (`tests/uploads.test.js`) — jalankan itu sekali sebelum smoke test. → 7.6-7.8
- [ ] **12.** Pilih berkas teks bernama `.jpg`, lalu GIF asli bernama `.jpg`. -> Ditolak server (415/422); nilai potret tidak berubah (tipe dibaca dari isi). → 7.9, 7.10

## E. Membuat dan mengubah konten (data uji)

- [ ] **13.** Buat proyek `ZZ-uji-proyek` (semua wajib terisi) lalu "Simpan draf". -> Toast tersimpan; URL ke `/admin/projects/<id>`; status Draf; tidak tampil di `/projects`. → 11.4.17
- [ ] **14.** Buat kategori `ZZ-uji-kategori` (`/admin/blog/categories`), lalu tulisan `ZZ-uji-tulisan` dengan kategori itu dan satu paragraf di editor, simpan sebagai draf. -> Kategori terbuat (nama/slug ganda -> 409); tulisan tersimpan, "Menit baca" terhitung otomatis; `/blog/zz-uji-tulisan` 404. → 12.6, 12.7, 13.2.7, 13.2.8

## F. Toggle aktif dan efeknya di situs publik

- [ ] **15.** Aktifkan proyek uji dan simpan; buka "Lihat di situs". -> `/projects/zz-uji-proyek` terbuka dan tampil di `/projects`; Slug menjadi hanya-baca (terkunci). → 11.5.1-11.5.3
- [ ] **16.** Nonaktifkan proyek uji (dialog konfirmasi), reload `/projects` dan `/projects/zz-uji-proyek`. -> Hilang dari `/projects`; halaman detail 404 (bukan error), `/api/projects/<slug>` 404 JSON. → 11.2.4, 16.1, 16.2
- [ ] **17.** Aktifkan tulisan uji (dialog "Simpan perubahan status?"), lalu tarik dari daftar, lalu aktifkan lagi. -> Aktif: tampil di `/blog` dan tanggal terbit terisi; ditarik: 404 di situs; aktif ulang: tanggal terbit sama dengan yang pertama. → 13.6.1-13.6.6

## G. Validasi strict

- [ ] **18.** Simpan form proyek kosong (slug `Slug Salah`/`a--b`) dan tulisan dengan gambar tanpa Teks alternatif (paragraf kosong diabaikan, bukan error). -> Error per field/blok (422), ringkasan "Blok i" yang bisa diklik, fokus ke yang pertama; aktifkan tulisan tanpa isi ditolak. → 11.4.2, 11.4.5, 13.4.1-13.4.4
- [ ] **19.** Dengan cookie sesi valid (Copy as cURL dari DevTools): `PATCH /api/admin/projects/<id>` body `{ "title": "x" }`, dan kirim JSON >100 kb. -> 422 "Field tidak dikenal" dan 413 `PAYLOAD_TOO_LARGE`. → 19.21, 19.22
- [ ] **20.** Ubah slug tulisan Aktif lewat curl; di form proyek Draf pakai slug yang sudah dipakai proyek lain. -> Slug Aktif ditolak 422 `details.slug` (terkunci); slug ganda -> error 409 di field Slug. → 13.6.7, 11.5.6
- [ ] **21.** Isi `javascript:alert(1)` pada URL tautan proyek; ketik `<script>alert(1)</script>` pada paragraf dan blok kode (`html`) tulisan uji, lihat di situs. -> Tautan ditolak 422; konten tampil sebagai teks literal, tidak ada alert. → 11.4.15, 13.7.2, 13.7.3
- [ ] **21a.** Di editor tulisan uji: beri bold, miring, kode inline, dan tautan `https://example.com`; coba tautan `http://example.com` dan `javascript:alert(1)` di dialog Tautan; tempel HTML berbahaya (`<script>`, `<img onerror>`, `<a href="javascript:...">`). Simpan, aktifkan, buka di situs. -> Tautan http/javascript ditolak di dialog; tempelan berbahaya tidak masuk; bold/miring/kode/tautan tampil benar, tautan `target="_blank"` `rel="noopener noreferrer nofollow"`; artikel lama tampil tidak berubah. → 13.9.1-13.9.8, 13.7.8, 13.7.9
- [ ] **21b.** Tab keyboard melalui form tulisan dan editor (toolbar, area isi, alt gambar, dialog Ctrl+K). -> Fokus halus 1px terlihat di semua kontrol; tombol admin 44px di mobile, 34-38px di desktop. → 18.1.7-18.1.9, 18.4.9

## H. CV dua varian

- [ ] **22.** Situs publik, About, "Download CV"; juga `curl.exe -i $API/api/cv` tanpa login. -> PDF terunduh (200, `application/pdf`) dari endpoint API, bukan file statis. → 15.1.1, 15.1.5
- [ ] **23.** Tab incognito: buka `$API/api/cv?variant=full`. -> 401 `UNAUTHORIZED` (bukan PDF). → 15.2.3
- [ ] **24.** Di `/admin/cv` (Telepon terisi) unduh "Unduh CV publik" dan "Unduh CV lengkap". -> Dua berkas `Muhamad-Haidar-Ijlal-CV.pdf`; header `Content-Disposition: attachment; filename="Muhamad-Haidar-Ijlal-CV.pdf"`; varian lengkap `Cache-Control: no-store`. → 15.1.3, 15.2.2, 15.3.9
- [ ] **25.** PDF publik: Ctrl+F `github.com/muhamadijlal` dan `Karawang, West Java`, lalu 6-7 digit awal nomor telepon. -> Dua teks pertama ditemukan dan teks bisa diseleksi; digit telepon tidak ditemukan (juga tidak di Properties). PDF lengkap: digit yang sama ditemukan. → 15.3.1-15.3.5

## I. Reset password via CLI

- [ ] **26.** Login di jendela incognito (sesi B) dan jendela utama (sesi A). Di `portfolio-api` jalankan `npm run admin:reset-password` (prompt tersembunyi; password sementara tentukan sendiri, jangan dicatat). -> Skrip sukses tanpa mencetak password. → 1.3
- [ ] **27.** Di sesi A dan B hapus cookie `access_token`, klik menu lain; lalu login dengan password lama dan dengan password sementara. -> Kedua sesi lama tercabut (dialog sesi berakhir/redirect login); password lama ditolak, yang baru berhasil. → 4.9-4.11
- [ ] **28.** Kembalikan ke kredensial `.env` (jalankan lagi `npm run admin:reset-password` dengan nilai `ADMIN_PASSWORD`), login. -> Login kredensial `.env` berhasil. → 4.12

## J. Hapus (permanen) dan pembersihan

- [ ] **29.** Di `/admin/blog/categories` buka `ZZ-uji-kategori` yang dipakai tulisan uji; lalu `DELETE /api/admin/blog-categories/<id>` via curl (cookie + `X-Requested-With`). -> Tombol "Hapus kategori" nonaktif ("Dipakai N tulisan..."); API 409 `CONFLICT`. → 12.10, 12.13
- [ ] **30.** Hapus tulisan uji, proyek uji, lalu kategori uji lewat dialog konfirmasi (tekan Esc sekali dahulu), lalu pastikan semua pengaturan asli pulih. -> Dialog `alertdialog` (fokus awal "Batal", "tidak bisa dibatalkan"); Esc tidak menghapus; konfirmasi menghapus dengan toast, URL publik 404; tidak ada `ZZ-uji-` tersisa; potret, CV, status aktif, password kembali seperti awal. → 13.8, 11.7.1, 11.7.2, 11.7.4, 12.12, 20.3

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
