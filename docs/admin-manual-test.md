# Checklist tes manual: panel admin

Dikerjakan satu orang dengan browser. Setiap butir: langkah singkat, lalu `->` hasil yang diharapkan. Centang `[x]` bila lolos; bila gagal, biarkan kosong dan catat di bagian **Catatan hasil** (akhir dokumen).

Sumber: `docs/design/admin-panel.md`, `docs/design/admin-forms.md`, `../portfolio-api/docs/api.md`, `../portfolio-api/docs/auth.md`, `../portfolio-api/docs/cv-template.md`, `docs/plan/admin-backend.md` (Q46, Q47, Q51, Q52, Q54, Q56), dan kode `src/features/admin` serta `src/pages/admin`. Label di bawah mengikuti kode aktual.

**Aturan keselamatan data:**

- Tes ini mengubah data di database lokal `portfolio_dev`. Catat nilai asli (teks CV, telepon, status aktif) sebelum diubah dan pulihkan setelahnya.
- Jangan menulis password, nomor telepon, atau secret ke dokumen ini, catatan hasil, tangkapan layar, atau chat.
- Jangan mengaktifkan konten placeholder di situs tanpa memeriksa isinya (lihat bagian 20).

**Perbedaan kode vs desain yang sudah diketahui** (butir tes mengikuti kode; bukan kegagalan bila sesuai daftar ini):

- Dashboard baru berisi email sesi, tiga pintasan, dan kartu "Segera". Hitungan aktif/draf, kesiapan CV, dan draf terbaru belum ada.
- Halaman Pengaturan CV belum punya seksi "Kelengkapan CV" (checklist). Kelengkapan hanya muncul sebagai daftar saat unduh gagal 409.
- Reorder hanya lewat tombol Naik/Turun; tidak ada pegangan seret (termasuk di editor artikel: blok dipindah dengan tombol Naik/Turun toolbar atau Alt+Panah atas/bawah).
- Editor artikel adalah satu area TipTap (bukan daftar blok); "Blok i" di pesan error = urutan blok hasil konversi ke API. Paragraf/judul kosong tidak dikirim (diabaikan), jadi tidak menimbulkan error.
- Menerbitkan tulisan lewat switch Aktif/Draf (dan konfirmasi), bukan tombol "Terbitkan" terpisah di form.
- Unduh CV (publik dan lengkap) di admin memakai `fetch` lalu blob, bukan tautan navigasi.

---

## 1. Persiapan

- [ ] **1.1** Buka `../portfolio-api/.env`. Pastikan `PORT=4000`, `FRONTEND_URL=http://localhost:5173`, `DATABASE_URL` mengarah ke `portfolio_dev`. -> Nilai sesuai; bila `.env` belum ada, salin dari `.env.example`.
- [ ] **1.2** Di `.env` backend, lihat `ADMIN_EMAIL` dan `ADMIN_PASSWORD` (jangan dikutip di mana pun). -> Keduanya terisi; ini kredensial akun admin yang dibuat seeder (`npm run db:seed`).
- [ ] **1.3** Bila password admin tidak diketahui: di `portfolio-api` jalankan `npm run admin:reset-password` (prompt tersembunyi, ketik dua kali). -> Skrip sukses tanpa mencetak password; semua sesi lama dicabut.
- [ ] **1.4** Di `portfolio-api` jalankan `npm run dev`. -> Server hidup di port 4000 tanpa error start (validasi env lolos).
- [ ] **1.5** Buka `http://localhost:4000/health`. -> JSON `success: true`, `status: "ok"`.
- [ ] **1.6** Di `portfolio-v2` pastikan `.env` berisi `VITE_API_URL=http://localhost:4000` (contoh di `.env.example`; tanpa nilai, mode dev tetap memakai `http://localhost:4000`). -> Terisi atau memakai default dev.
- [ ] **1.7** Di `portfolio-v2` jalankan `npm run dev`. -> Vite hidup di `http://localhost:5173` (sesuai `FRONTEND_URL`; port lain membuat CORS/CSRF gagal).
- [ ] **1.8** Buka `http://localhost:5173/`. -> Situs publik tampil dengan data dari API (bukan error).
- [ ] **1.9** Siapkan: DevTools terbuka (tab Network dan Application), satu berkas JPG/PNG/WebP valid kecil, satu GIF, satu PDF, satu berkas >5 MB, satu berkas teks yang diganti nama menjadi `.jpg`, dan PDF viewer yang bisa Ctrl+F. -> Siap.

## 2. Login, guard, `?next=`, logout

- [ ] **2.1** Tanpa login, buka `/admin`. -> Sekilas kerangka "Memeriksa sesi...", lalu redirect ke `/admin/login?next=%2Fadmin`.
- [ ] **2.2** Tanpa login, buka `/admin/projects?lens=cv`. -> Redirect ke `/admin/login?next=...` berisi path dan query tadi.
- [ ] **2.3** Halaman login: periksa isi. -> Ada Email, Password, tombol "Masuk"; tidak ada tautan register atau lupa password.
- [ ] **2.4** Klik "Masuk" dengan kolom kosong. -> Pesan "Email wajib diisi" / "Password wajib diisi", ringkasan error, fokus ke kolom pertama yang salah.
- [ ] **2.5** Login dengan email benar, password salah. -> Pesan gagal umum (mis. "Email atau password salah"); tombol kembali aktif.
- [ ] **2.6** Login dengan email yang tidak terdaftar dan password asal. -> Pesan identik dengan 2.5 (tidak membedakan email salah dan password salah).
- [ ] **2.7** Login dengan kredensial benar (dari `.env`). -> Tombol "Memproses...", lalu masuk ke Dashboard.
- [ ] **2.8** DevTools > Application > Cookies. -> Ada `access_token` (path `/`) dan `refresh_token` (path `/api/auth`), keduanya HttpOnly, SameSite=Lax.
- [ ] **2.9** Logout, lalu login lewat `/admin/login?next=%2Fadmin%2Ftech-stack`. -> Setelah masuk langsung ke Tech stack.
- [ ] **2.10** Logout, buka `/admin/login?next=https://example.com`. Login. -> Diabaikan; masuk ke Dashboard (hanya path `/admin/...` diterima).
- [ ] **2.11** Logout, buka `/admin/login?next=//evil.com` dan `/admin/login?next=/admin/../x`. Login. -> Keduanya diabaikan; masuk ke Dashboard.
- [ ] **2.12** Saat sudah login, buka `/admin/login`. -> Langsung diarahkan ke Dashboard (atau ke `next` yang aman).
- [ ] **2.13** Buka `/admin/tidak-ada`. -> Halaman "tidak ditemukan" di dalam layout admin (sidebar tetap ada).
- [ ] **2.14** Periksa sidebar. -> Urutan: Dashboard; Konten situs (Proyek, Blog > Tulisan/Kategori, Tech stack, Perjalanan, Prinsip kerja); Profil (Pengaturan situs, Media); CV (Pengaturan CV); kaki: Lihat situs, tema, Ganti password, Keluar. Tidak ada menu Users.
- [ ] **2.15** Klik "Lihat situs". -> Situs publik terbuka di tab baru.
- [ ] **2.16** Klik "Keluar" tanpa perubahan belum disimpan. -> Tombol "Keluar...", pindah ke `/admin/login`; cookie sesi hilang; tombol Back browser tidak menampilkan halaman admin (redirect ke login).
- [ ] **2.17** Ubah satu field di form mana pun tanpa menyimpan, klik "Keluar". -> Dialog "Buang perubahan dan keluar?" dengan "Buang dan keluar" dan "Tetap di halaman"; "Tetap di halaman" membatalkan, "Buang dan keluar" keluar.
- [ ] **2.18** Login dari dua tab. Keluar di tab A, lalu di tab B lakukan aksi (mis. buka daftar lain). -> Tab B memakai alur sesi berakhir (bagian 3), tidak crash.

## 3. Sesi berakhir dan refresh senyap

- [ ] **3.1** Setelah login, hapus hanya cookie `access_token` di DevTools. Klik menu lain (mis. Proyek). -> Daftar tetap tampil normal tanpa dialog (refresh senyap memakai `refresh_token`); di Network tampak `POST /api/auth/refresh` 200 lalu request ulang berhasil; cookie `access_token` baru muncul.
- [ ] **3.2** Alternatif 3.1: biarkan sesi menganggur 15 menit lalu klik menu. -> Hasil sama dengan 3.1 (tanpa dialog).
- [ ] **3.3** Buka form (mis. edit proyek), ubah satu field tanpa menyimpan. Hapus **kedua** cookie (`access_token` dan `refresh_token`). Klik Simpan. -> Dialog modal "Sesi berakhir" muncul di atas halaman; isian form di belakang tetap ada; email terisi dan hanya-baca; fokus di kolom Password.
- [ ] **3.4** Di dialog 3.3, tekan Esc dan klik latar gelap. -> Dialog tidak tertutup (hanya lewat dua tombolnya).
- [ ] **3.5** Isi password salah, "Masuk lagi". -> Pesan error di dalam dialog; dialog tetap terbuka; fokus kembali ke Password.
- [ ] **3.6** Isi password benar, "Masuk lagi". -> Dialog tutup; permintaan Simpan yang gagal dijalankan ulang otomatis satu kali dan hasilnya tampil seperti normal (toast tersimpan); isian form tidak hilang.
- [ ] **3.7** Ulangi 3.3, lalu klik "Keluar ke halaman login" (dengan perubahan belum disimpan). -> Dialog "Buang perubahan dan keluar?" ("Kembali" / "Buang dan keluar"); "Buang dan keluar" menuju `/admin/login?next=<path asal>`.
- [ ] **3.8** Login ulang dari 3.7. -> Kembali ke halaman asal (`next`).
- [ ] **3.9** Ulangi 3.3 saat membuka `/admin/cv`, lalu klik "Unduh CV lengkap" (telepon terisi). -> Dialog sesi berakhir; setelah masuk ulang, unduhan dilanjutkan satu kali.
- [ ] **3.10** Hapus kedua cookie lalu muat ulang (F5) halaman admin. -> Redirect ke `/admin/login?next=...` (bukan dialog).

## 4. Ganti password

Gunakan password sementara yang Anda tentukan sendiri (min. 12 karakter); jangan dicatat di dokumen. Di akhir, kembalikan ke kredensial `.env` lewat `npm run admin:reset-password` atau ganti lagi.

- [ ] **4.1** Sidebar > "Ganti password". -> Halaman dengan Password lama, Password baru (petunjuk "Minimal 12 karakter dan berbeda dari password lama."), Konfirmasi password baru, dan catatan bahwa semua sesi akan berakhir.
- [ ] **4.2** Klik "Ganti password" dengan semua kolom kosong. -> Error per kolom ("Password lama wajib diisi", "Password baru minimal 12 karakter"), ringkasan error, fokus ke kolom pertama yang salah.
- [ ] **4.3** Password baru kurang dari 12 karakter. -> Error "Password baru minimal 12 karakter".
- [ ] **4.4** Password baru sama dengan password lama. -> Error "Password baru harus berbeda dari yang lama".
- [ ] **4.5** Konfirmasi berbeda dari password baru. -> Error "Konfirmasi tidak sama dengan password baru".
- [ ] **4.6** Password lama salah (baru dan konfirmasi valid). -> Error pada kolom Password lama (server: "Password lama salah"); tetap di halaman.
- [ ] **4.7** Isi sebagian kolom lalu klik menu lain. -> Dialog "Buang perubahan?".
- [ ] **4.8** Buka sesi kedua (jendela lain/incognito) dan login. Di sesi pertama ganti password dengan benar. -> Tombol "Memproses...", lalu redirect ke `/admin/login` dengan pesan "Password diganti. Masuk lagi dengan password baru."; tidak ada autologin.
- [ ] **4.9** Di sesi kedua lakukan aksi apa pun (klik menu). -> Sesi kedua juga berakhir (semua refresh token dicabut): dialog sesi berakhir yang tidak bisa dipulihkan dengan password lama, atau redirect ke login.
- [ ] **4.10** Login dengan password lama. -> Ditolak.
- [ ] **4.11** Login dengan password baru. -> Berhasil, masuk Dashboard.
- [ ] **4.12** Kembalikan password ke nilai `.env` (ganti lewat form atau `npm run admin:reset-password`). -> Login dengan kredensial `.env` berhasil lagi.

## 5. Dashboard

- [ ] **5.1** Buka `/admin`. -> `h1` "Dashboard"; teks "Masuk sebagai <email>".
- [ ] **5.2** Periksa pintasan. -> Tiga tombol: "Tambah proyek", "Tulis artikel", "Buat CV".
- [ ] **5.3** Klik tiap pintasan. -> Menuju `/admin/projects/new`, `/admin/blog/new`, `/admin/cv`.
- [ ] **5.4** Periksa kartu "Ringkasan konten". -> Menampilkan "Segera" (hitungan aktif/draf, kesiapan CV, draf terbaru belum diimplementasikan; catat sebagai kekurangan terhadap `admin-panel.md` 3.2, bukan kegagalan).

## 6. Pengaturan situs (`/admin/site`)

Catat nilai asli setiap seksi sebelum mengubah.

- [ ] **6.1** Buka halaman. -> "Memuat pengaturan situs...", lalu empat seksi: Identitas, Bio hero, About, Tautan sosial. Tidak ada field telepon.
- [ ] **6.2** Seksi Identitas tanpa perubahan. -> "Tidak ada perubahan"; tombol "Simpan identitas" ditandai tidak aktif.
- [ ] **6.3** Kosongkan Brand, Nama lengkap, Peran utama, Lokasi, Email lalu "Simpan identitas". -> Error per field, ringkasan, fokus ke yang pertama; tidak ada request tersimpan.
- [ ] **6.4** Isi Email dengan teks tanpa `@`. -> Error format email.
- [ ] **6.5** Daftar peran: "Tambah peran", isi, "Naik"/"Turun", hapus satu; kosongkan semua. -> Pengurutan diumumkan; menghapus sampai nol memunculkan "Minimal satu peran"; melebihi batas maksimum memunculkan pesan batas.
- [ ] **6.6** Ubah Brand (mis. tambah akhiran uji) dan Lokasi, "Simpan identitas" (atau Ctrl+S). -> Toast "Identitas disimpan" dengan tautan "Lihat di situs".
- [ ] **6.7** Muat ulang tab situs publik. -> Navbar/Footer/Hero memakai brand, lokasi, dan roles baru.
- [ ] **6.8** Ketik di Lokasi nilai berformat IP (mis. `10.0.0.1`). -> Peringatan lunak (SensitiveNotice) muncul; Simpan tidak diblokir. Kembalikan nilai.
- [ ] **6.9** Kembalikan Identitas ke nilai asli dan simpan. -> Tersimpan.
- [ ] **6.10** Bio hero: kosongkan lalu simpan. -> Error wajib diisi. Isi, ubah sedikit, "Simpan bio hero". -> Toast "Bio hero disimpan"; hero situs berubah setelah reload. Kembalikan.
- [ ] **6.11** About: periksa kontrol. -> Textarea, tombol "Tebal", petunjuk Ctrl/Cmd+B, area "Pratinjau".
- [ ] **6.12** Pilih satu kata di About, klik "Tebal". -> Kata dibungkus `**kata**`; pratinjau menebalkannya; tombol "Tebal" `aria-pressed` saat seleksi tebal.
- [ ] **6.13** Klik "Tebal" lagi pada seleksi yang sama (atau Ctrl+B). -> Pembungkus dilepas.
- [ ] **6.14** Tanpa seleksi, tekan Ctrl+B. -> Disisipkan `****` dengan kursor di tengah.
- [ ] **6.15** Ketik `**` ganjil (satu penanda). -> Notice "Ada ** yang tidak berpasangan..."; pratinjau tetap tampil apa adanya.
- [ ] **6.16** Simpan About dengan `**` ganjil. -> Server menolak (422) dengan error pada Teks About; data tidak berubah.
- [ ] **6.17** Pasangkan `**`, "Simpan about". -> Toast "About disimpan"; di situs publik (bagian About) kata tersebut tampil tebal. Kembalikan teks asli.
- [ ] **6.18** Tautan sosial: periksa daftar. -> Baris per tautan (ikon, nama, key, switch aktif, Naik/Turun, Label, URL, "Hapus tautan").
- [ ] **6.19** Ubah URL GitHub menjadi `ftp://x` lalu "Simpan tautan". -> Error pada URL (harus `https://`); tautan Email hanya menerima `mailto:alamat@email`.
- [ ] **6.20** Klik "Turun" pada tautan pertama. -> Posisi berpindah, fokus tetap di tombol yang sama, diumumkan "Tautan ... pindah ke posisi 2 dari N"; tombol di baris pertama/terakhir `aria-disabled`.
- [ ] **6.21** "Simpan tautan". -> Toast "Tautan sosial disimpan"; reload situs: urutan tautan di Footer/kontak berubah. Kembalikan urutan dan simpan.
- [ ] **6.22** Matikan switch satu tautan, "Simpan tautan". -> Dialog "Nonaktifkan tautan?" ("Nonaktifkan dan simpan"); setelah konfirmasi tautan hilang dari situs publik. Aktifkan kembali dan simpan.
- [ ] **6.23** Hapus satu tautan lewat "Hapus tautan". -> Dialog "Hapus tautan <nama>?" menyebut tidak bisa dikembalikan; setelah "Hapus tautan" baris hilang dan toast muncul.
- [ ] **6.24** Bagian "Tambah tautan": pilih jenis yang sudah dihapus, "Tambah". -> Baris baru berlabel "(baru, belum disimpan)" dengan Label dan URL berisi awalan (`https://` atau `mailto:`); isi URL benar, "Simpan tautan". -> Tersimpan; jenis yang sudah ada tidak muncul lagi di pilihan; bila semua jenis ada, teks "Semua jenis tautan yang punya ikon sudah ada.".
- [ ] **6.25** Tambah baris baru lalu klik "Batalkan tautan" sebelum simpan. -> Baris hilang lokal tanpa request ke server.
- [ ] **6.26** Ubah field di salah satu seksi lalu klik menu lain. -> Dialog "Buang perubahan?" ("Tetap di halaman" / "Buang"); satu dialog untuk seluruh halaman. Tutup tab dengan perubahan belum disimpan -> peringatan bawaan browser.

## 7. Media (potret)

- [ ] **7.1** Buka `/admin/media`. -> Dua kartu: "Potret gelap" dan "Potret terang", masing-masing dengan pratinjau, tombol "Ganti gambar" (atau "Pilih gambar"), petunjuk "jpg, png, atau webp, maksimum 5 MB". Tidak ada tombol hapus.
- [ ] **7.2** Unggah JPG/PNG/WebP valid ke "Potret gelap". -> Tombol "Mengunggah...", lalu pratinjau memuat gambar baru, tampil "Nama: <berkas>"; belum tersimpan (status "Perubahan belum disimpan").
- [ ] **7.3** Tekan "Simpan potret gelap". -> Toast "Potret gelap disimpan".
- [ ] **7.4** Buka situs publik (tema gelap), reload. -> Potret di Hero/About berubah sesuai gambar baru.
- [ ] **7.5** Ganti tema ke terang lewat ThemeToggle, ulangi 7.2-7.4 untuk "Potret terang". -> Potret terang berubah pada tema terang.
- [ ] **7.6** Pilih berkas GIF. -> Ditolak di klien: "Berkas ditolak: hanya jpg, png, atau webp, maksimum 5 MB."; tidak ada request upload di Network.
- [ ] **7.7** Pilih PDF. -> Ditolak dengan pesan yang sama.
- [ ] **7.8** Pilih berkas gambar >5 MB. -> "Berkas ditolak: ukuran lebih dari 5 MB." tanpa request.
- [ ] **7.9** Pilih berkas teks yang diganti nama `.jpg`. -> Lolos cek klien, ditolak server (415 "Jenis berkas tidak didukung..." atau 422 "Berkas bukan gambar yang valid atau rusak."); pesan tampil di kontrol; nilai potret tidak berubah.
- [ ] **7.10** Ganti nama GIF asli menjadi `.jpg` dan unggah. -> Ditolak server (tipe dibaca dari isi, bukan nama).
- [ ] **7.11** Unggah gambar valid lalu pindah halaman tanpa menyimpan. -> Dialog "Buang perubahan?".
- [ ] **7.12** Buka URL gambar hasil unggah (`http://localhost:4000/uploads/<uuid>.webp`). -> Gambar WebP tampil; nama berkas UUID; header `X-Content-Type-Options: nosniff`.
- [ ] **7.13** Kembalikan potret ke gambar semula (unggah ulang berkas asli) dan simpan. -> Situs tampil seperti semula.

## 8. Tech stack

Daftar `/admin/tech-stack`.

- [ ] **8.1** Buka daftar. -> Judul "Tech stack"; tombol "Tambah tech stack", "Tambah baris khusus CV", "Atur urutan"; filter "Lensa tampilan" (Situs/CV/Keduanya dengan hitungan) dan "Status" (Semua/Aktif/Draf).
- [ ] **8.2** Lensa "Keduanya" (default). -> Semua baris; baris khusus CV (jika ada) berkerangka putus-putus dengan keterangan "Tidak tampil di situs".
- [ ] **8.3** Pilih "Situs". -> Hanya baris tampil-di-situs; URL berisi `?lens=site`; jumlah baris diumumkan ("Menampilkan N baris").
- [ ] **8.4** Pilih "CV". -> Hanya baris `show_in_cv`, dikelompokkan per grup (Backend, Frontend, Database, Tools); muncul tombol "Unduh CV" dan teks "Urutan di sini adalah urutan di CV, per grup."
- [ ] **8.5** Periksa badge. -> Tiap baris punya badge teks `Situs`, `Situs + CV`, atau `CV saja`; baris draf juga ber-badge `Draf`.
- [ ] **8.6** Buka `/admin/tech-stack?lens=cv` langsung dari URL. -> Lensa CV terpilih; tombol Back browser bekerja antar lensa.
- [ ] **8.7** Pilih "Keduanya", klik "Atur urutan". -> Tombol tidak aktif dan teks "Pilih Situs atau CV untuk mengatur urutan."
- [ ] **8.8** Lensa "Situs", "Atur urutan". -> Muncul bilah "Mode atur urutan"; filter dinonaktifkan; tiap baris punya nomor posisi dan tombol Naik/Turun (draf ikut).
- [ ] **8.9** Klik "Turun" pada baris pertama. -> Pindah posisi, fokus tetap di tombol, diumumkan "<nama> pindah ke posisi 2 dari N"; belum tersimpan ("Urutan berubah, belum disimpan.").
- [ ] **8.10** Klik "Batal". -> Urutan kembali semula.
- [ ] **8.11** Ubah urutan lalu "Simpan urutan". -> Toast "Urutan disimpan"; reload situs publik: urutan grid stack berubah. Kembalikan urutan.
- [ ] **8.12** Dalam mode urut, pindah halaman tanpa simpan. -> Dialog "Buang perubahan?".
- [ ] **8.13** Lensa "CV", "Atur urutan". -> Baris dikelompokkan per grup; Naik/Turun tidak melewati batas grup. Ubah, "Simpan urutan" -> tersimpan per grup.
- [ ] **8.14** Matikan switch Aktif pada baris yang tampil di situs. -> Dialog "Nonaktifkan baris ini?" dengan penjelasan hilang dari situs/CV; "Nonaktifkan" -> baris jadi `Draf`, hilang dari situs publik setelah reload.
- [ ] **8.15** Aktifkan lagi baris itu. -> Aktif tanpa dialog; tampil kembali di situs.
- [ ] **8.16** Tambah tech stack: klik "Tambah tech stack". -> Form "Tech stack baru": kartu Publikasi (switch status Draf, tempat tampil "Situs saja", "Situs + CV", "CV saja"), Nama, Logo.
- [ ] **8.17** "Simpan" tanpa nama dan tanpa logo. -> Error "Pilih satu logo untuk baris yang tampil di situs" dan error Nama; ringkasan, fokus ke field pertama.
- [ ] **8.18** Pemilih logo: tab ke kisi, tekan panah kiri/kanan. -> Pilihan berpindah antar ubin (roving tabindex), ubin terpilih bertanda centang dan border tebal; tiap ubin berlabel nama teks; petunjuk "Logo baru ditambahkan lewat kode (techLogos.js)."
- [ ] **8.19** Isi nama uji dan pilih logo, "Simpan". -> Toast "Tech stack disimpan"; URL pindah ke `/admin/tech-stack/<id>`; status tetap Draf.
- [ ] **8.20** Pilih tempat tampil "Situs + CV" pada form ini. -> Muncul seksi "Untuk CV" (Grup CV radio Backend/Frontend/Database/Tools, Label baris, Teks baris, pratinjau, tautan "Atur di daftar"); simpan tanpa Grup/Teks -> error per field.
- [ ] **8.21** Isi Grup CV dan Teks baris, aktifkan switch, "Simpan perubahan". -> Tersimpan; baris tampil di lensa CV pada grup yang dipilih; unduh CV memuat baris Skill itu.
- [ ] **8.22** Ketik di Teks baris string mirip IP/token (mis. `token`). -> Peringatan lunak muncul; tidak memblokir simpan.
- [ ] **8.23** Daftar > "Tambah baris khusus CV". -> Form "Baris khusus CV baru" dengan tempat tampil terkunci "CV saja" (kartu lain tidak bisa dipilih, teks penjelas), label "Nama baris (internal)", tanpa seksi Logo.
- [ ] **8.24** Simpan baris CV-saja tanpa Grup CV / Teks baris. -> Error per field; isi lalu simpan -> tersimpan; di daftar ber-badge `CV saja`, kerangka putus-putus, keterangan "Tidak tampil di situs".
- [ ] **8.25** Ubah baris situs aktif menjadi "CV saja" lalu "Simpan perubahan". -> Dialog "Simpan perubahan ini?" memberi tahu baris hilang dari situs publik; setelah konfirmasi, hilang dari grid stack.
- [ ] **8.26** Edit baris, ubah nama, klik "Batal" (atau pindah menu). -> Dialog "Buang perubahan?" bila ada perubahan; tanpa perubahan langsung kembali.
- [ ] **8.27** Pada form baris aktif klik "Hapus tech stack" (atau "Hapus baris" untuk CV-saja). -> Dialog "Hapus <nama>?" memuat konsekuensi ("hilang dari grid stack situs"/"hilang dari CV"), "Tindakan ini permanen dan tidak bisa dibatalkan.", fokus awal di "Batal", opsi "Nonaktifkan saja".
- [ ] **8.28** Pilih "Nonaktifkan saja". -> Baris jadi Draf, dialog tutup, tidak dihapus.
- [ ] **8.29** Hapus baris uji lewat "Hapus tech stack"/"Hapus baris". -> Kembali ke daftar, toast "<nama> dihapus"; baris hilang. Baris asli (data seed) jangan dihapus.
- [ ] **8.30** Buka `/admin/tech-stack/99999`. -> Pesan item tidak ditemukan/gagal dimuat dengan tombol kembali/Coba lagi, bukan crash.

## 9. Perjalanan (journey)

- [ ] **9.1** Buka `/admin/journey`. -> Judul "Perjalanan", keterangan "Urutan CV mengikuti tanggal mulai terbaru."; tombol "Tambah entri" dan "Atur urutan"; filter "Tampil di CV" (Semua / Di CV / Tidak di CV) dan "Status".
- [ ] **9.2** Periksa baris. -> Meta berisi jenis dan periode; badge "Di CV"/"Tidak di CV" dan "Draf" bila draf; switch Aktif dan "Di CV"/"Tidak di CV"; tidak ada badge `CV saja`.
- [ ] **9.3** Periode di daftar. -> Work/Certification `MM/YYYY — MM/YYYY|Present`; Education tahun saja `YYYY – YYYY`; judul Education memuat GPA, Certification menampilkan lokasi sesuai format situs.
- [ ] **9.4** Filter "Di CV" lalu "Tidak di CV". -> Daftar menyaring; hitungan sesuai; jumlah diumumkan.
- [ ] **9.5** Klik "Tambah entri". -> Form "Entri perjalanan baru": Publikasi (Aktif/Draf, "Masukkan ke CV"), Dasar (Jenis radio Work/Certification/Education), Periode.
- [ ] **9.6** Jenis Work: periksa label. -> "Jabatan", "Perusahaan", "Kota/negara (dipakai CV)".
- [ ] **9.7** Jenis Certification. -> Label "Judul sertifikasi", "Penyelenggara", "Kota (situs menampilkan penyelenggara - kota)".
- [ ] **9.8** Jenis Education. -> Label "Jurusan", "Institusi", "Kota, provinsi"; periode jadi tahun saja (tanpa bulan); muncul seksi "Detail pendidikan" (IPK, Judul skripsi/tesis).
- [ ] **9.9** Simpan form kosong. -> Error Judul, Tempat, Mulai; ringkasan; fokus ke field pertama.
- [ ] **9.10** Work: isi Mulai bulan "Maret" + tahun `2024`, centang "Masih berlangsung (tampil "Present")". -> Selesai nonaktif dan kosong; pratinjau "Di situs: 03/2024 — Present" dan "Di CV: ...".
- [ ] **9.11** Hilangkan centang, isi Selesai lebih awal dari Mulai. -> Error pada Selesai; server juga menolak bila dipaksa.
- [ ] **9.12** Isi tahun dengan huruf. -> Hanya angka yang diterima (maks 4 digit).
- [ ] **9.13** Education: isi Mulai `2018` dan Selesai `2022`. -> Pratinjau "2018 – 2022"; teks "Pendidikan tampil sebagai tahun saja"; "Judul di situs: <jurusan> - GPA <ipk>" muncul saat IPK diisi.
- [ ] **9.14** Ganti Jenis setelah ada isi IPK/skripsi dari Education ke Work. -> Dialog "Ganti jenis entri?" ("Beberapa field akan disembunyikan. IPK dan judul skripsi disembunyikan dan dikosongkan saat disimpan."); "Ganti jenis" melanjutkan, periode dikosongkan.
- [ ] **9.15** Nyalakan "Masukkan ke CV" pada Work. -> Muncul seksi "Untuk CV": notice privasi, "Poin CV" (Tambah poin, Naik/Turun/Hapus), pratinjau baris CV (judul, periode, tempat | lokasi, bullet).
- [ ] **9.16** Tambah poin `cv_details` lebih dari batas (8). -> Pesan "Maksimal 8 poin"/tombol tambah dibatasi; poin kosong -> error wajib diisi.
- [ ] **9.17** Nyalakan "Masukkan ke CV" pada Education. -> Seksi CV berisi "Pendidikan di CV tidak memiliki poin."; pratinjau menampilkan "Thesis & Journal: <judul>" bila diisi.
- [ ] **9.18** Simpan entri baru sebagai Draf. -> URL pindah ke `/admin/journey/<id>`, toast "Entri perjalanan disimpan"; tidak tampil di situs publik.
- [ ] **9.19** Aktifkan lewat switch di form, simpan. -> Tampil di bagian Journey situs dengan format periode yang sama dengan pratinjau form (reload situs).
- [ ] **9.20** Di daftar, matikan toggle "Di CV" entri uji lalu unduh CV. -> Entri tidak ada di PDF; nyalakan lagi -> ada di PDF.
- [ ] **9.21** Matikan Aktif entri yang tampil. -> Dialog "Nonaktifkan entri ini?" ("hilang dari situs dan CV"); konfirmasi -> hilang dari situs.
- [ ] **9.22** Atur urutan journey: Naik/Turun, Simpan urutan. -> Toast "Urutan disimpan"; urutan di situs berubah; urutan di CV tetap mengikuti tanggal mulai terbaru. Kembalikan.
- [ ] **9.23** Hapus entri uji ("Hapus entri"). -> Dialog dengan konsekuensi "hilang dari situs" (+ "dari CV" bila di CV), opsi "Nonaktifkan saja" bila aktif; setelah hapus kembali ke daftar.

## 10. Prinsip kerja

- [ ] **10.1** Buka `/admin/principles`. -> Daftar dengan nomor "01.." (hanya untuk yang aktif; draf "-"); tombol "Tambah prinsip" dan "Atur urutan".
- [ ] **10.2** Klik judul satu prinsip. -> Panel inline terbuka di bawah baris (`aria-expanded`): Judul, Isi, "Simpan", "Batal", "Hapus prinsip".
- [ ] **10.3** Kosongkan Judul/Isi lalu "Simpan". -> Error per field, fokus ke yang pertama.
- [ ] **10.4** Ubah isi, "Simpan". -> Toast "Prinsip disimpan"; panel menutup; baris diperbarui; situs publik (How I work) berubah setelah reload. Kembalikan.
- [ ] **10.5** Buka panel, ubah isi, klik menu lain. -> Dialog "Buang perubahan?".
- [ ] **10.6** "Tambah prinsip". -> Panel "Prinsip baru"; isi dan "Buat prinsip" -> toast "Prinsip dibuat sebagai draf. Aktifkan dari daftar."; baris baru ber-badge `Draf`, nomor "-".
- [ ] **10.7** Nyalakan switch Aktif prinsip baru. -> Aktif tanpa dialog; nomor menjadi berikutnya; tampil di situs setelah reload.
- [ ] **10.8** Matikan switch Aktif. -> Dialog "Nonaktifkan prinsip ini?" ("nomor prinsip lain bergeser"); konfirmasi -> hilang dari situs.
- [ ] **10.9** Saat panel terbuka/terisi, klik "Atur urutan". -> Tidak aktif dengan teks "Simpan atau tutup form yang terbuka sebelum mengatur urutan."
- [ ] **10.10** Tutup panel, "Atur urutan", Naik/Turun, "Simpan urutan". -> Toast "Urutan disimpan"; nomor 01.. mengikuti urutan baru di situs. Kembalikan.
- [ ] **10.11** Hapus prinsip uji lewat panel > "Hapus prinsip". -> Dialog memuat "Nomor 01.. pada prinsip lain akan bergeser.", tidak bisa dibatalkan, opsi "Nonaktifkan saja" bila aktif; baris hilang setelah hapus.

## 11. Proyek

### 11.1 Daftar dan filter

- [ ] **11.1.1** Buka `/admin/projects`. -> Judul "Proyek"; tombol "Tambah proyek", "Tambah butir khusus CV", "Atur urutan"; filter "Lensa tampilan" dan "Status" dengan hitungan.
- [ ] **11.1.2** Lensa "Situs". -> Hanya `show_in_site`; teks "Urutan di sini adalah urutan di situs publik."; baris `Situs` dan `Situs + CV`.
- [ ] **11.1.3** Lensa "CV". -> Hanya `show_in_cv`, dikelompokkan per bagian CV; tombol "Unduh CV"; teks "Urutan di sini adalah urutan di CV, per bagian."
- [ ] **11.1.4** Lensa "Keduanya" lalu "Atur urutan". -> Tidak aktif dengan teks "Pilih Situs atau CV untuk mengatur urutan."
- [ ] **11.1.5** Gabungkan lensa dan Status (mis. Situs + Draf). -> Hasil gabungan benar; query `?lens=site&status=draft`; hitungan diumumkan.
- [ ] **11.1.6** Periksa baris. -> Judul tertaut; sub `/projects/<slug>` (atau "Slug belum diisi"); meta tipe/tahun/ukuran; badge penempatan, `Unggulan`, `Draf`; baris CV-saja berkerangka putus-putus dan keterangan "Tidak tampil di situs".
- [ ] **11.1.7** Baris CV-saja. -> Tidak ada toggle Unggulan dan "Di CV" (hanya Aktif).

### 11.2 Toggle

- [ ] **11.2.1** Nyalakan "Unggulan" pada proyek situs. -> Badge `Unggulan` muncul; reload situs: proyek masuk Selected Work. Matikan kembali.
- [ ] **11.2.2** Matikan "Di CV" pada proyek yang Aktif dan Situs + CV. -> Dialog "Ubah proyek ini?" ("Proyek ini akan hilang dari CV."); konfirmasi -> badge jadi `Situs`, hilang dari lensa CV. Nyalakan lagi.
- [ ] **11.2.3** Nyalakan "Di CV" pada proyek yang belum punya Bagian CV/Judul CV. -> Ditolak 422: pesan di baris dengan tautan ke form untuk melengkapi; toggle kembali ke semula.
- [ ] **11.2.4** Matikan Aktif proyek yang tampil. -> Dialog "Proyek ini akan hilang dari situs dan CV sampai diaktifkan lagi."; konfirmasi -> `Draf`.
- [ ] **11.2.5** Aktifkan proyek draf yang field situsnya belum lengkap (slug/kategori/tipe/tahun/ringkasan). -> Ditolak 422; pesan di baris + tautan "Lengkapi di form"; tetap Draf.

### 11.3 Atur urutan

- [ ] **11.3.1** Lensa "Situs" > "Atur urutan". -> Bilah mode urut; semua proyek situs (termasuk draf) dengan nomor, Naik/Turun; filter nonaktif.
- [ ] **11.3.2** Pindahkan satu proyek ke bawah. -> Diumumkan "<judul> pindah ke posisi N dari M"; ditandai belum tersimpan.
- [ ] **11.3.3** "Simpan urutan". -> Toast "Urutan disimpan"; reload `/projects` dan Selected Work: urutan berubah. Kembalikan urutan.
- [ ] **11.3.4** Lensa "CV" > "Atur urutan" per bagian. -> Naik/Turun tidak melewati batas bagian; "Simpan urutan" menyimpan; urutan butir di PDF CV berubah sesuai.
- [ ] **11.3.5** Buka daftar di dua tab; di tab B ubah satu proyek menjadi CV-saja/ubah himpunan lensa; di tab A "Simpan urutan" dengan daftar usang. -> Pesan "Daftar sudah berubah di tempat lain, jadi urutan tidak disimpan." dengan tautan "Muat ulang daftar" (409).

### 11.4 Form lengkap

- [ ] **11.4.1** "Tambah proyek". -> Form "Proyek baru": Publikasi (Draf, tempat tampil "Situs saja"), Dasar, Tampilan, Gambar, Detail; tombol "Simpan draf".
- [ ] **11.4.2** "Simpan draf" kosong. -> Error Judul, Slug, Kategori, Tipe, Tahun, Ringkasan; ringkasan error; fokus ke field pertama.
- [ ] **11.4.3** Ketik Judul. -> Slug terisi otomatis (saran) dan pratinjau URL `/projects/<slug>`.
- [ ] **11.4.4** Ubah Slug manual lalu ubah Judul. -> Slug tidak lagi mengikuti judul.
- [ ] **11.4.5** Slug `Slug Salah` / `a--b`. -> Error format (huruf kecil, angka, tanda hubung).
- [ ] **11.4.6** Pilih Tipe: Web App/Dashboard/Integration/Personal. -> Radio; wajib.
- [ ] **11.4.7** Stack: ketik `Laravel 12`, Enter lalu `Java (Ant)`, koma. -> Berubah jadi chip; chip bisa dihapus dengan tombol; Backspace pada input kosong menghapus chip terakhir.
- [ ] **11.4.8** Tone: pilih salah satu dari 7 (nama teks di samping). -> Pratinjau kartu menyesuaikan.
- [ ] **11.4.9** Ukuran: "Kecil"/"Lebar". -> Tersimpan; badge ukuran di daftar.
- [ ] **11.4.10** Unggah gambar kartu valid. -> "Mengunggah...", pratinjau berubah; tombol Simpan/submit menunggu unggahan selesai ("Gambar sedang diunggah. Tunggu selesai sebelum menyimpan.").
- [ ] **11.4.11** Unggah GIF/PDF/>5 MB/`.jpg` palsu. -> Pesan penolakan sama seperti 7.6-7.10; nilai gambar tidak berubah.
- [ ] **11.4.12** Klik "Hapus gambar". -> Gambar dikosongkan; kartu memakai placeholder bertone.
- [ ] **11.4.13** Seksi Detail: periksa peringatan. -> Notice "Jangan menulis info internal perusahaan..."; field Peran, Gambaran, Tantangan, Solusi.
- [ ] **11.4.14** Sorotan: tambah butir, Naik/Turun, hapus. -> Berfungsi; fokus berpindah ke butir baru; perubahan diumumkan.
- [ ] **11.4.15** Tautan: tambah baris Label + URL; isi URL tanpa `https://`; isi `javascript:alert(1)`. -> Error "harus diawali https:// atau http://" / ditolak server (422 `links.N.href`).
- [ ] **11.4.16** Isi Gambaran dengan teks berisi IP (`192.168.0.1`). -> Peringatan lunak; tidak memblokir.
- [ ] **11.4.17** "Simpan draf" dengan semua wajib terisi. -> Toast "Proyek disimpan"; URL pindah ke `/admin/projects/<id>`; status Draf; tidak tampil di `/projects`.
- [ ] **11.4.18** Pilih tempat tampil "Situs + CV". -> Muncul seksi "Untuk CV": Bagian CV (3 pilihan), Judul CV (terisi otomatis dari judul bila kosong), Deskripsi CV (wajib kecuali bagian Earlier projects), pratinjau butir CV, tautan "Atur di daftar proyek".
- [ ] **11.4.19** Kosongkan Judul CV dan Deskripsi CV (bagian JMTO/Personal), simpan. -> Error per field.
- [ ] **11.4.20** Isi dan simpan. -> Tersimpan; proyek muncul di lensa CV pada bagian yang dipilih.

### 11.5 Slug terkunci dan aktivasi

- [ ] **11.5.1** Aktifkan proyek uji (switch Aktif) dan "Simpan perubahan". -> Tersimpan; muncul tautan "Lihat di situs"; Slug menjadi hanya-baca dengan keterangan terkunci karena Aktif.
- [ ] **11.5.2** Klik "Lihat di situs". -> Tab baru membuka `/projects/<slug>` dengan detail proyek (kartu muncul di `/projects` dan, bila Unggulan, di Selected Work).
- [ ] **11.5.3** Coba ubah Slug saat Aktif. -> Field tidak bisa diedit.
- [ ] **11.5.4** Nonaktifkan (switch Draf) lalu simpan. -> Dialog "Simpan perubahan ini?" ("hilang dari situs dan CV" sesuai kondisi); setelah itu Slug bisa diedit lagi.
- [ ] **11.5.5** Ubah slug saat Draf, simpan, aktifkan lagi. -> Slug baru berlaku; URL lama 404 (lihat bagian 20).
- [ ] **11.5.6** Gunakan slug yang sudah dipakai proyek lain. -> Error di field Slug (409 "sudah dipakai").
- [ ] **11.5.7** Ubah tempat tampil proyek Aktif dari "Situs saja" ke "CV saja", simpan. -> Dialog peringatan hilang dari situs publik; setelah konfirmasi, field situs disembunyikan, URL proyek 404.
- [ ] **11.5.8** Ubah baris CV-saja ke "Situs saja" tanpa melengkapi field situs. -> Field situs muncul dan wajib; simpan gagal 422 per field; tetap Draf.
- [ ] **11.5.9** Matikan Unggulan saat tempat tampil "CV saja" (jika field terlihat). -> Server menolak `isFeatured` tanpa `showInSite` (422) atau field tidak ditampilkan.

### 11.6 Butir khusus CV

- [ ] **11.6.1** "Tambah butir khusus CV". -> Form "Butir khusus CV baru": tempat tampil terkunci "CV saja"; notice "Butir gabungan: buat baris ini, lalu matikan Di CV pada proyek-proyek asalnya."; field situs (slug, kategori, tipe, tahun, tone, ukuran, gambar, detail) tidak ada.
- [ ] **11.6.2** Simpan tanpa Bagian CV/Judul CV/Deskripsi. -> Error per field.
- [ ] **11.6.3** Isi Judul (internal), Bagian CV "Earlier projects", Judul CV; Deskripsi opsional untuk Earlier. Simpan. -> Tersimpan; di daftar `CV saja` berkerangka putus-putus.
- [ ] **11.6.4** Aktifkan butir. -> Muncul di lensa CV dan di PDF CV (bagian Earlier), tidak di situs publik.
- [ ] **11.6.5** Cek `/api/projects` publik. -> Butir CV-saja tidak ada di respons.

### 11.7 Hapus

- [ ] **11.7.1** Pada proyek uji Aktif, "Hapus proyek". -> Dialog "Hapus <judul>?" dengan "Kartu dan halaman detail hilang dari situs." dan "Butir hilang dari CV." sesuai kondisi, "Tindakan ini permanen...", fokus awal "Batal", opsi "Nonaktifkan saja".
- [ ] **11.7.2** Klik Esc/klik latar. -> Dialog tertutup, tidak ada yang terhapus.
- [ ] **11.7.3** Hapus butir CV-saja ("Hapus butir"). -> Dihapus; kembali ke daftar dengan toast "<judul> dihapus".
- [ ] **11.7.4** Hapus proyek uji. -> Kembali ke daftar; hitungan chip berkurang; URL publik proyek 404. (Jangan hapus proyek asli.)
- [ ] **11.7.5** Buka `/admin/projects/99999`. -> Pesan tidak ditemukan/gagal dimuat dengan tombol kembali/Coba lagi.

## 12. Blog: kategori

- [ ] **12.1** Sidebar > Blog > Kategori (`/admin/blog/categories`). -> Judul "Kategori blog"; daftar urut nama, sub slug (mono), meta "Dipakai N tulisan"/"Belum dipakai".
- [ ] **12.2** "Tambah kategori". -> Panel "Kategori baru": Nama, Slug (otomatis dari nama), "Tambah kategori", "Batal".
- [ ] **12.3** Simpan kosong. -> Error Nama/Slug.
- [ ] **12.4** Ketik Nama `Kategori Uji`. -> Slug terisi `kategori-uji`; edit slug manual menghentikan pengikutan ("Diubah manual").
- [ ] **12.5** Slug `Salah Format`. -> Error "Hanya huruf kecil, angka, dan tanda hubung...".
- [ ] **12.6** Tambah kategori valid. -> Toast "Kategori dibuat"; baris baru terurut menurut nama; "Belum dipakai".
- [ ] **12.7** Tambah kategori dengan nama/slug yang sudah ada. -> Error 409 di field Nama/Slug terkait.
- [ ] **12.8** Klik nama kategori. -> Panel inline Nama + Slug + "Simpan"/"Batal"/"Hapus kategori".
- [ ] **12.9** Ubah nama, "Simpan". -> Toast "Kategori disimpan"; panel menutup.
- [ ] **12.10** Kategori yang dipakai tulisan: buka panelnya. -> Tombol "Hapus kategori" nonaktif; teks "Dipakai N tulisan; pindahkan tulisannya dulu." dengan tautan "Lihat tulisannya" ke `/admin/blog?categoryId=<id>`.
- [ ] **12.11** Klik tautan itu. -> Daftar tulisan terfilter ke kategori tersebut.
- [ ] **12.12** Kategori tak terpakai: "Hapus kategori". -> Dialog "Hapus kategori <nama>?", fokus awal "Batal", tidak bisa dibatalkan; konfirmasi menghapus, toast "<nama> dihapus".
- [ ] **12.13** (Opsional, API) Untuk kategori terpakai, kirim `DELETE /api/admin/blog-categories/<id>` dengan cookie sesi dan header CSRF. -> 409 `CONFLICT` "Kategori masih dipakai N tulisan...".

## 13. Blog: tulisan

### 13.1 Daftar

- [ ] **13.1.1** Sidebar > Blog > Tulisan. -> Judul "Tulisan", "<N> tulisan, terbaru dulu."; tombol "Tulis artikel", "Kelola kategori"; filter Kategori (dengan hitungan) dan Status.
- [ ] **13.1.2** Baris: periksa. -> Judul tertaut; sub "<kategori> - Diterbitkan <tanggal>" atau "Belum pernah diterbitkan"; meta "<n> menit"; badge `Aktif` atau `Draf`; switch berlabel "Terbitkan <judul>"/"Tarik <judul>".
- [ ] **13.1.3** Filter kategori dan status. -> Menyaring benar; jumlah diumumkan.

### 13.2 Form dan draf

- [ ] **13.2.1** "Tulis artikel". -> Form "Tulisan baru": Publikasi (Draf; Tanggal terbit "Belum pernah diterbitkan"), Dasar, Isi artikel dengan tab Edit/Pratinjau.
- [ ] **13.2.2** "Simpan" kosong. -> Error Judul, Slug, Ringkasan, Kategori (wajib); ringkasan error.
- [ ] **13.2.3** Bila belum ada kategori. -> Hint "Belum ada kategori. Kelola kategori dulu." dengan tautan.
- [ ] **13.2.4** Isi Judul. -> Slug terisi otomatis; ubah manual menghentikan pengikutan.
- [ ] **13.2.5** Pilih kategori, tone, (opsional) Cover. -> Cover: unggah valid berhasil; "Hapus cover" mengosongkan; penolakan berkas seperti 7.6-7.10.
- [ ] **13.2.6** Periksa "Menit baca". -> Read-only "Dihitung otomatis saat disimpan".
- [ ] **13.2.7** Simpan draf dengan minimal satu blok paragraf. -> Toast "Tulisan disimpan"; URL ke `/admin/blog/<id>`; "Menit baca" kini "N menit (dihitung otomatis saat simpan)" (N >= 1).
- [ ] **13.2.8** Buka `/blog/<slug>` di situs publik (draf). -> 404/tidak ditemukan (draf tidak tampil); `/blog` tidak memuatnya.

### 13.3 Editor artikel (TipTap)

Satu area teks dengan toolbar "Format artikel" (grup: Blok, Format teks, Struktur, Posisi blok, Riwayat). Tidak ada tombol "Tambah blok", "Sisipkan di sini", pemilih tipe blok, atau seret-lepas.

- [ ] **13.3.1** Tab Edit: periksa notice dan bantuan. -> "Artikel bersifat publik. Jangan menempel kredensial, token, atau data internal..."; editor kosong menampilkan placeholder "Mulai menulis artikel..."; di bawah editor ada baris pintasan (Ctrl+B, Ctrl+I, Ctrl+K, Alt+Panah atas/bawah) dan hitungan "N/100 blok".
- [ ] **13.3.2** Periksa toolbar. -> Pilihan "Jenis blok" (Paragraf, Judul bagian (H2), Judul sub-bagian (H3)); tombol Tebal (B), Miring (I), Kode inline, Tautan; Daftar, Kutipan, Kode, Gambar; Naik, Turun; Urungkan, Ulangi. Tombol toggle ber-`aria-pressed` mengikuti posisi kursor.
- [ ] **13.3.3** Paragraf, H2, H3: ketik teks, ganti lewat pilihan "Jenis blok". -> Tampilan berubah; H2/H3 tidak bisa diberi bold/italic/kode/tautan (tombol format `aria-disabled`).
- [ ] **13.3.4** Daftar: klik "Daftar", ketik dua item dengan Enter, Enter pada item kosong untuk keluar. -> Daftar poin satu tingkat; Tab tidak membuat sub-daftar dan tidak menjebak fokus; Shift+Enter tidak menambah baris di dalam item.
- [ ] **13.3.5** Kutipan: klik "Kutipan", ketik dua paragraf. -> Blockquote; muncul sebagai satu blok kutipan.
- [ ] **13.3.6** Blok kode: klik "Kode". -> Muncul pilihan "Bahasa blok kode" (Teks polos, Bash/shell, JavaScript, JSX, JSON, HTTP, Nginx, SQL, YAML, HTML, CSS), default `text`; isi monospace; tombol format teks dan tautan nonaktif; Tab tidak menjebak fokus.
- [ ] **13.3.7** Gambar: klik "Gambar", pilih berkas valid. -> Tombol "Mengunggah...", lalu blok gambar dengan pratinjau; fokus pindah ke "Teks alternatif (wajib)"; "Keterangan gambar (opsional)" tersedia; "Hapus gambar" menghapus blok. Alt kosong -> kolom berborder tebal.
- [ ] **13.3.8** Pilih GIF/PDF/>5 MB lewat tombol "Gambar". -> Pesan error di bawah editor seperti 7.6-7.8; tidak ada blok gambar baru.
- [ ] **13.3.9** Pindah blok: kursor di satu paragraf, klik "Naik"/"Turun" dan tekan Alt+Panah atas/bawah. -> Blok berpindah; diumumkan "Blok dipindah ke posisi X dari Y"; di blok paling atas/bawah diumumkan "Sudah di blok paling atas/bawah". Blok gambar yang dipilih juga bisa dipindah.
- [ ] **13.3.10** Seret blok dengan mouse (teks atau gambar). -> Tidak ada pegangan seret; tidak ada pemindahan lewat seret.
- [ ] **13.3.11** Undo/redo: ketik, hapus, klik "Urungkan" lalu "Ulangi"; coba Ctrl+Z dan Ctrl+Shift+Z. -> Perubahan dibatalkan/diulang; tombol `aria-disabled` bila tidak ada riwayat. Tidak ada lagi tombol "Urungkan" per blok yang dihapus.
- [ ] **13.3.12** Pintasan: Ctrl+B, Ctrl+I, Ctrl+K pada seleksi; Ctrl+S di editor. -> Tebal, miring, dialog tautan; Ctrl+S menyimpan form (dialog simpan browser tidak muncul).
- [ ] **13.3.13** Batas blok: perbanyak blok sampai 100 (opsional: cukup bila praktis; tempel banyak paragraf). -> Hitungan "100/100 blok"; muncul "Batas 100 blok tercapai. Gabungkan atau hapus blok sebelum menambah yang baru."; Enter/tempel/sisip gambar yang menambah blok ditolak.

### 13.4 Error 422 per blok dan validasi

- [ ] **13.4.1** Sisipkan paragraf/judul kosong di sela isi, lalu "Simpan". -> Blok kosong diabaikan (tidak dikirim, tidak ada error); simpan berhasil. Bila seluruh isi kosong dan status Aktif -> lihat 13.4.4.
- [ ] **13.4.2** Sisipkan gambar, biarkan Teks alternatif kosong, "Simpan". -> Ringkasan "N masalah pada isi artikel" (`role="alert"`) berisi butir seperti "Blok 4 (Gambar): Teks alternatif: ..."; node gambar bergaris tepi; tidak ada request tersimpan bila gagal di klien.
- [ ] **13.4.3** Klik butir "Blok i" di ringkasan error. -> Editor menggulir ke node yang dimaksud dan menyorotnya sesaat (untuk gambar, fokus ke kolom alt/keterangan bila errornya di sana).
- [ ] **13.4.4** Aktifkan tulisan tanpa blok sama sekali. -> Ditolak (422 `content`) dengan pesan; status tetap Draf.
- [ ] **13.4.5** (Opsional, API/devtools) Kirim `content` dengan mark salah (mis. link `http://` atau `to` melewati panjang teks) lewat `PUT /api/admin/blog-posts/<id>` dengan cookie sesi dan header CSRF. -> 422 dengan error berjalur `content.<i>.marks.<j>.href` / `.to` (juga `content.<i>.items.<k>.marks.<j>...` untuk item daftar); bila dikembalikan ke UI, ringkasan menunjuk "Blok i" yang benar dan bisa diklik.

### 13.5 Pratinjau

- [ ] **13.5.1** Klik tab "Pratinjau". -> Tampil judul, kategori, ringkasan, dan isi dirender sama dengan situs (`PostContent`); teks "Menit baca dihitung ulang saat disimpan."
- [ ] **13.5.2** Pratinjau saat ada blok belum valid (mis. gambar tanpa alt). -> Kotak putus-putus "Blok N (Tipe) belum valid: <alasan>" dengan tombol "Perbaiki".
- [ ] **13.5.3** Klik "Perbaiki". -> Kembali ke tab Edit dan fokus/sorot ke blok itu.
- [ ] **13.5.4** Pratinjau memuat H3 dan gambar. -> Keduanya tampil (tidak hilang diam-diam).
- [ ] **13.5.5** Pratinjau memuat teks bold, miring, kode inline, dan tautan (lihat 13.9). -> Keempatnya tampil; tautan https dirender sebagai `<a>` dengan `target="_blank"` dan `rel="noopener noreferrer nofollow"`.

### 13.6 Aktifkan, published_at, slug lock

- [ ] **13.6.1** Siapkan tulisan uji lengkap (kategori, blok valid), draf. Nyalakan switch Aktif di form, "Simpan perubahan". -> Dialog "Simpan perubahan status?" menyebut tampil di situs, slug dikunci, tanggal terbit dicatat otomatis (pertama kali); "Simpan" melanjutkan.
- [ ] **13.6.2** Setelah tersimpan. -> Tanggal terbit terisi "Diterbitkan <tanggal hari ini>"; muncul tautan "Lihat di situs"; Slug hanya-baca.
- [ ] **13.6.3** Buka `/blog` dan `/blog/<slug>` (reload). -> Tulisan tampil di daftar dan halaman detail; tanggal sesuai.
- [ ] **13.6.4** Di daftar admin, matikan switch "Tarik <judul>". -> Dialog "Ubah status tulisan?" ("Tarik dari situs") menjelaskan tanggal terbit tetap tercatat; konfirmasi -> `Draf`; di situs publik 404.
- [ ] **13.6.5** Slug kembali bisa diubah saat Draf; ubah dan simpan. -> Tersimpan.
- [ ] **13.6.6** Aktifkan lagi lewat switch daftar ("Terbitkan <judul>"). -> Dialog "Ubah status tulisan?" (konfirmasi "Terbitkan") menyebut tanggal terbit pertama dipertahankan; setelah aktif, tanggal terbit **sama** dengan sebelumnya.
- [ ] **13.6.7** Ubah slug tulisan Aktif lewat devtools/API (opsional). -> Server menolak 422 `details.slug`.

### 13.7 Situs publik: syntax highlighting dan XSS

- [ ] **13.7.1** Tulisan uji berisi blok Kode `js` (mis. `const a = 1; // tes`), `bash`, `json`. Aktifkan, buka `/blog/<slug>`. -> Kode berwarna (token tersorot) dengan font monospace; blok `text` tidak disorot.
- [ ] **13.7.2** Blok Kode (bahasa `html`) berisi `<script>alert(1)</script>` dan `<img src=x onerror=alert(1)>`. -> Tampil sebagai teks literal; tidak ada alert; tidak ada elemen `<script>`/`<img>` baru di DOM blok itu (cek Elements).
- [ ] **13.7.3** Paragraf berisi `<script>alert(1)</script>` dan `<b>tebal?</b>`. -> Tampil sebagai teks literal; tidak ada alert; tidak menebalkan.
- [ ] **13.7.4** Daftar/Kutipan/H2 berisi `<img src=x onerror=alert(1)>`. -> Teks literal, tidak ada alert.
- [ ] **13.7.5** Kode dengan karakter `&lt;` dan `&amp;` literal. -> Tampil apa adanya (tidak di-decode).
- [ ] **13.7.6** Blok Gambar dengan alt berisi tanda kutip dan `<`. -> Atribut alt aman; tidak merusak markup.
- [ ] **13.7.7** Setelah selesai, hapus atau nonaktifkan tulisan uji. -> Tidak tampil lagi di situs.
- [ ] **13.7.8** Artikel lama (mis. salah satu artikel seed yang sudah aktif; jangan diubah) dibuka di `/blog/<slug>`. -> Tampil identik seperti sebelum editor baru (paragraf, `kode inline`, daftar, kutipan, kode, gambar); tidak ada backtick tersisa yang salah render.
- [ ] **13.7.9** Tulisan uji aktif berisi bold, miring, kode inline, dan tautan https (lihat 13.9.1-13.9.4), buka di situs. -> Tampil benar; tautan membuka tab baru, `rel="noopener noreferrer nofollow"`; tidak ada `dangerouslySetInnerHTML`/HTML mentah (cek Elements).

### 13.8 Hapus tulisan

- [ ] **13.8.1** "Hapus tulisan" pada tulisan uji Aktif. -> Dialog dengan "Tulisan hilang dari situs, beserta seluruh isinya.", tidak bisa dibatalkan, opsi "Nonaktifkan saja".
- [ ] **13.8.2** Hapus. -> Kembali ke daftar; URL `/blog/<slug>` 404.

### 13.9 Marks inline, paste, dan blok lama

Gunakan tulisan uji draf. Batas: maks 100 marks per blok/item (`meta.limits.blog.marksMax`); `href` maks 2048 karakter.

- [ ] **13.9.1** Pilih kata, klik "B" (atau Ctrl+B), lalu klik lagi. -> Kata menjadi tebal (tombol `aria-pressed`), lalu kembali normal.
- [ ] **13.9.2** Pilih kata, klik "I" (atau Ctrl+I). -> Miring; pratinjau (13.5.5) dan situs setelah simpan menampilkan miring.
- [ ] **13.9.3** Pilih kata, klik "</>" (Kode inline). -> Tampil monospace; mark kode tidak digabung dengan bold/italic/tautan di editor (perilaku default); setelah simpan dan buka ulang, kode inline tetap ada.
- [ ] **13.9.4** Pilih kata, klik "Tautan" (atau Ctrl+K), isi `https://example.com`, "Terapkan". -> Teks bertautan; kursor di dalam tautan lalu Ctrl+K menampilkan dialog "Ubah tautan" dengan "Hapus tautan"; tanpa seleksi, alamat disisipkan sebagai teks bertautan.
- [ ] **13.9.5** Di dialog tautan isi `contoh.com`. -> Diterima sebagai `https://contoh.com`.
- [ ] **13.9.6** Di dialog tautan isi `http://example.com`, lalu `javascript:alert(1)`, `data:text/html,x`, `//evil.com`, `mailto:a@b.c`, `https://user:pass@example.com`, dan alamat dengan spasi. -> Semuanya ditolak dengan pesan "Gunakan alamat https:// yang valid, tanpa spasi atau username/password"; dialog tetap terbuka; kosong -> "Alamat tautan wajib diisi".
- [ ] **13.9.7** Tombol "Tautan" dan Ctrl+K di dalam H2/H3 atau blok kode. -> Tidak membuka dialog (nonaktif).
- [ ] **13.9.8** Tempel HTML berbahaya (mis. dari halaman uji: `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`, `<iframe src=...>`, `<a href="javascript:alert(1)">x</a>`, `<a href="http://example.com">x</a>`, teks ber-`style`). -> Tidak ada alert; elemen aktif/`<img>` asing/`<iframe>` tidak masuk; link `javascript:`/`http:` menjadi teks biasa; gaya inline dibuang. Tempel teks dari situs lain berformat tebal/miring -> hanya bold/italic/tautan https yang dikenal skema yang tersisa.
- [ ] **13.9.9** Tempel isi dengan judul H1/H4, daftar bernomor, tabel, atau garis pemisah. -> Disaring ke tipe yang didukung (paragraf/teks); tidak ada elemen di luar skema.
- [ ] **13.9.10** Offset setelah trim: ketik paragraf `   halo dunia   ` (spasi di tepi) dan beri bold pada "dunia"; simpan lalu buka ulang (atau lihat respons di Network). -> `text` ter-trim `halo dunia`; mark bold tepat pada "dunia" (offset bergeser, bukan 422 "text" dan bukan bergeser ke kata lain). Ulangi dengan emoji sebelum kata bermark -> offset benar, tanpa 422.
- [ ] **13.9.11** Mark yang seluruh cakupannya adalah spasi tepi (mis. bold hanya pada spasi di ujung). -> Mark dibuang otomatis; simpan berhasil.
- [ ] **13.9.12** Dua tautan bersebelahan/tumpang tindih. -> Tautan tidak tumpang tindih saat dikirim (tidak ada 422 `marks`).
- [ ] **13.9.13** Muat tulisan lama yang punya `` `kode inline` `` (blok tanpa `marks`; mis. salah satu artikel seed, jangan disimpan bila bukan uji). -> Backtick dimuat sebagai teks kode inline (tanpa tanda backtick di editor). Bila disimpan (pada salinan/tulisan uji), blok p/item list/quote selalu terkirim dengan `marks` (cek Network: `"marks":[...]`, kode inline = mark `code`); di situs tampilan tetap sama.
- [ ] **13.9.14** Item daftar dan kutipan berisi bold/tautan. -> Tersimpan dan tampil di pratinjau/situs; Shift+Enter di item daftar tidak menambah baris.
- [ ] **13.9.15** Buka kembali tulisan yang disimpan dengan marks. -> Marks tampil sama di editor (bold, miring, kode, tautan).
- [ ] **13.9.16** Konten dengan teks sangat panjang (opsional). -> Mendekati batas 80.000 karakter JSON (termasuk marks) -> 422 `content`; di atas ~100 KB body -> 413 (perilaku lama).

## 14. Pengaturan CV (`/admin/cv`)

Catat nilai asli Ringkasan, Lokasi, Bahasa, Telepon sebelum mengubah (simpan di tempat pribadi, bukan di dokumen ini).

- [ ] **14.1** Buka halaman. -> "Memuat pengaturan CV...", lalu seksi "Kontak & ringkasan" dan "Hasilkan CV" ("Unduh CV"). Tidak ada seksi checklist "Kelengkapan CV" (diketahui).
- [ ] **14.2** Periksa seksi kontak. -> Ringkasan CV (6 baris, petunjuk "Satu paragraf, teks polos (tanpa **)"), notice "Ringkasan tampil di CV publik. Jangan menulis nomor telepon atau alamat rumah di sini.", Lokasi di CV, Bahasa (daftar berurut), Nomor telepon (ikon kunci dan teks "Hanya muncul di halaman ini dan di CV lengkap. Tidak pernah tampil di situs atau CV publik.").
- [ ] **14.3** Ringkasan berisi baris baru (Enter lalu teks). -> Error "Harus satu paragraf, tanpa baris baru".
- [ ] **14.4** Ringkasan lebih dari 1200 karakter. -> Error batas karakter; hitung karakter tampil.
- [ ] **14.5** Ringkasan berisi deretan 9+ digit atau IP. -> Peringatan lunak muncul; Simpan tidak diblokir.
- [ ] **14.6** Lokasi lebih dari 120 karakter. -> Error batas.
- [ ] **14.7** Bahasa: tambah `Indonesian` dan `Inggris`, lalu duplikat `indonesian`. -> Error "Nama bahasa tidak boleh duplikat" (tak peka huruf besar/kecil).
- [ ] **14.8** Bahasa: tambah lebih dari 10, atau item kosong, atau >40 karakter. -> Error batas / wajib diisi.
- [ ] **14.9** Bahasa: Naik/Turun/Hapus. -> Berfungsi dan diumumkan; keterangan "Urutan di sini = urutan di CV."
- [ ] **14.10** Telepon: isi `abc`, `12`, dan `++++`. -> Error validasi (7-20 karakter, hanya angka/spasi/`+`/`-`/`.`/kurung, min. 7 digit).
- [ ] **14.11** Telepon: isi nomor Anda yang valid. -> Tidak ada error.
- [ ] **14.12** "Simpan pengaturan CV" (atau Ctrl+S). -> Toast "Pengaturan CV disimpan"; status "Tidak ada perubahan".
- [ ] **14.13** Muat ulang halaman. -> Nilai tersimpan tampil; respons `GET /api/admin/cv-settings` ber-header `Cache-Control: no-store` (Network).
- [ ] **14.14** Kosongkan Telepon, simpan. -> Tersimpan (null); tombol "Unduh CV lengkap" menjadi tidak aktif (bagian 15.7). Isi kembali nomor asli dan simpan setelah tes itu.
- [ ] **14.15** Ubah field lalu pindah menu tanpa simpan. -> Dialog "Buang perubahan?".

## 15. Unduh CV

### 15.1 Publik (situs) dan admin

- [ ] **15.1.1** Situs publik: di bagian About klik "Download CV ↓". -> Tombol "Preparing CV…", lalu berkas `Muhamad-Haidar-Ijlal-CV.pdf` terunduh; pesan status "CV diunduh"/tidak ada error.
- [ ] **15.1.2** Ctrl+klik tombol itu. -> Tautan `.../api/cv` terbuka di tab baru (PDF terunduh/terbuka); tombol bukan file statis (cek `href` mengarah ke API).
- [ ] **15.1.3** Admin `/admin/cv` > "Unduh CV publik". -> "Membuat CV…", lalu pesan "CV diunduh. Periksa berkas PDF-nya."; berkas `Muhamad-Haidar-Ijlal-CV.pdf`.
- [ ] **15.1.4** Di `/admin/projects?lens=cv` dan `/admin/tech-stack?lens=cv` klik "Unduh CV". -> Mengunduh CV varian publik dengan pesan status yang sama.
- [ ] **15.1.5** Unduh via URL langsung `http://localhost:4000/api/cv` tanpa login (tab incognito). -> Terunduh PDF publik (200, `Content-Type: application/pdf`).

### 15.2 Varian lengkap

- [ ] **15.2.1** Pastikan Telepon terisi dan tersimpan. -> Tombol "Unduh CV lengkap" aktif (ikon kunci); keterangan "Berisi nomor telepon. Jangan dibagikan atau diunggah ke tempat publik."
- [ ] **15.2.2** Klik "Unduh CV lengkap". -> "Membuat CV…" lalu unduhan `Muhamad-Haidar-Ijlal-CV.pdf`.
- [ ] **15.2.3** Tab incognito (tanpa login): buka `http://localhost:4000/api/cv?variant=full`. -> 401 JSON `UNAUTHORIZED` (bukan PDF).
- [ ] **15.2.4** Tombol "CV lengkap" hanya ada di admin. -> Situs publik dan lensa CV di daftar hanya memiliki varian publik.
- [ ] **15.2.5** Kosongkan Telepon dan simpan (lihat 14.14). -> "Unduh CV lengkap" `aria-disabled`; teks "Isi nomor telepon dulu; tanpa nomor, CV lengkap sama dengan CV publik."; klik tidak mengirim request. Pulihkan nomor setelahnya.
- [ ] **15.2.6** Query tak valid: `/api/cv?variant=lain` dan `/api/cv?x=1`. -> 422 `VALIDATION_ERROR` dengan `details`.

### 15.3 Isi PDF

Buka PDF di viewer yang bisa Ctrl+F. Jangan mencantumkan nomor di catatan; cukup lihat ada atau tidaknya.

- [ ] **15.3.1** PDF publik: Ctrl+F `github.com/muhamadijlal`. -> Ditemukan (tautan GitHub tampil tanpa skema, mengarah ke URL lengkap).
- [ ] **15.3.2** PDF publik: Ctrl+F `Karawang, West Java`. -> Ditemukan (header lokasi CV).
- [ ] **15.3.3** PDF publik: cari beberapa digit awal nomor telepon Anda (cukup 6-7 digit pertama), juga dalam bentuk `+62`/`0`. -> Tidak ditemukan di mana pun (teks dan Properties > Judul/Subjek/Kata kunci).
- [ ] **15.3.4** PDF lengkap: cari digit yang sama. -> Ditemukan (baris telepon ada di header).
- [ ] **15.3.5** Teks bisa diseleksi dan disalin (bukan gambar). -> Ya.
- [ ] **15.3.6** Properties dokumen. -> Judul "<Nama lengkap> – CV"; ukuran halaman A4.
- [ ] **15.3.7** Isi sesuai data: nama, email, ringkasan, Experience, Education (tahun saja), Training & Certification, proyek per bagian, Skill per grup (urutan sama dengan lensa CV), Languages (urutan sama dengan Pengaturan CV). -> Cocok dengan data admin; butir `Draf` atau `Di CV` mati tidak muncul.
- [ ] **15.3.8** Ubah data (mis. satu butir CV), unduh ulang. -> PDF baru mencerminkan perubahan (tanpa cache server).
- [ ] **15.3.9** Header respons (Network, `GET /api/cv`). -> `Content-Disposition: attachment; filename="Muhamad-Haidar-Ijlal-CV.pdf"`, `X-CV-Pages: <n>`; varian lengkap `Cache-Control: no-store`, publik `no-cache`.

### 15.4 Gagal 409 dan halaman

- [ ] **15.4.1** Salin ringkasan CV asli ke tempat aman, kosongkan "Ringkasan CV", simpan. Klik "Unduh CV publik". -> Pesan "Data CV belum lengkap." dengan daftar "1 bagian wajib belum diisi:" -> "Ringkasan CV: Belum diisi. Isi di seksi Kontak & ringkasan di halaman ini."; tidak ada PDF.
- [ ] **15.4.2** Situs publik: klik "Download CV ↓" dalam kondisi 15.4.1. -> Pesan "My CV isn't available yet. Please check back soon."
- [ ] **15.4.3** Kosongkan Lokasi CV dan simpan; unduh. -> Daftar mencantumkan "Lokasi di CV"; item tanpa tautan (diisi di halaman ini).
- [ ] **15.4.4** Nonaktifkan semua entri Work yang di CV (atau matikan "Di CV") sementara; unduh. -> Daftar mencantumkan "Pengalaman kerja (minimal satu aktif dan di CV)" dengan tautan "Buka" ke Perjalanan. Pulihkan.
- [ ] **15.4.5** Pulihkan ringkasan, lokasi, dan entri; unduh lagi. -> Berhasil.
- [ ] **15.4.6** Buat CV >2 halaman (mis. nyalakan banyak butir "Di CV" sementara); unduh di admin. -> Setelah sukses muncul peringatan "CV lebih dari 2 halaman (N halaman). Kurangi butir ..." ; (opsional bila sulit dibuat; catat "tidak diuji"). Pulihkan.
- [ ] **15.4.7** Rate limit CV (opsional): unduh lebih dari 10 kali dalam 10 menit. -> 429; pesan "Terlalu banyak permintaan. Coba lagi dalam N detik." (admin) / "Too many requests..." (situs).
- [ ] **15.4.8** Matikan backend saat klik "Unduh CV publik". -> Pesan "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi."; situs publik: "Couldn't reach the server...".
- [ ] **15.4.9** Tombol Unduh saat proses berjalan. -> `aria-busy`, teks "Membuat CV…"; status `role="status"` diumumkan.

## 16. Efek perubahan admin di situs publik

Muat ulang tab situs setelah tiap perubahan (situs membaca API saat dimuat).

- [ ] **16.1** Nonaktifkan satu proyek Aktif+Situs (bukan yang unggulan penting). -> Hilang dari `/projects` dan Selected Work; jumlah proyek berkurang satu; "next" proyek lain menyesuaikan.
- [ ] **16.2** Buka `/projects/<slug proyek yang dinonaktifkan>`. -> Halaman tidak ditemukan (404), bukan error; `/api/projects/<slug>` -> 404 JSON.
- [ ] **16.3** Aktifkan kembali proyek itu. -> Tampil lagi; URL detail terbuka.
- [ ] **16.4** Proyek p7 "Travoy Park" (slug `travoypark`) masih Draf sejak seed karena tahun "TODO cek": pastikan situs publik hanya menampilkan 13 dari 14 proyek. -> Sesuai; `/projects/travoypark` 404.
- [ ] **16.5** Tanyakan/pastikan tahun Travoy Park yang benar kepada pemilik, lalu di `/admin/projects` buka proyek tersebut, perbaiki Tahun (bukan "TODO cek"), lengkapi ringkasan/detail yang placeholder. -> Tahun terisi nilai benar.
- [ ] **16.6** Aktifkan p7 Travoy Park (switch Aktif) dan simpan. -> Tersimpan tanpa 422; `/projects` kini 14 proyek; `/projects/travoypark` terbuka; urutan "next" ikut memasukkan proyek ini. (Lakukan hanya setelah tahun dikonfirmasi pemilik.)
- [ ] **16.7** Aktifkan sebuah tulisan blog (draf seed berisi placeholder: periksa judul/tanggal/isi dulu, bagian 20). -> Setelah aktif: `/blog` dan section Blog di beranda menampilkan tulisan; state "No posts yet" hilang; tanggal terbit sesuai saat pertama diaktifkan; kategori publik `/api/blog/categories` memuat kategorinya.
- [ ] **16.8** Nonaktifkan semua tulisan. -> `/blog` menampilkan "No posts yet. Check back soon."
- [ ] **16.9** Ubah teks tech stack/prinsip/journey lalu reload. -> Perubahan terlihat di bagian terkait; tampilan tetap konsisten (format periode, GPA, "place · location").
- [ ] **16.10** Nonaktifkan satu tautan sosial dan satu prinsip. -> Hilang dari situs; kembalikan.
- [ ] **16.11** Pulihkan semua perubahan uji di bagian ini ke keadaan awal yang diinginkan pemilik (kecuali aktivasi yang disetujui). -> Situs kembali konsisten.

## 17. API mati, error dan Retry

- [ ] **17.1** Hentikan backend (Ctrl+C di terminal `npm run dev` backend). Muat ulang `http://localhost:5173/`. -> Section yang membaca API menampilkan pesan error ("Couldn't load ...") dengan tombol **Retry**; tidak ada data cadangan, tidak ada layar kosong tanpa pesan.
- [ ] **17.2** Buka `/projects`, `/blog`, `/blog/<slug>`, `/projects/<slug>` saat backend mati. -> Masing-masing menampilkan pesan error + Retry (bukan 404 palsu).
- [ ] **17.3** Hidupkan backend lagi, klik **Retry**. -> Data termuat tanpa reload halaman.
- [ ] **17.4** Admin: matikan backend, lalu buka daftar (mis. `/admin/projects`). -> Pesan gagal dimuat dengan tombol "Coba lagi"; aplikasi tidak crash.
- [ ] **17.5** Admin: isi form, matikan backend, klik Simpan. -> Pesan jaringan ("Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi."); isian form tidak hilang; hidupkan backend, Simpan ulang -> berhasil.
- [ ] **17.6** Admin: matikan backend lalu muat ulang `/admin`. -> Tidak masuk loop; ditampilkan error/redirect ke login yang wajar, tanpa layar kosong permanen.
- [ ] **17.7** Login saat backend mati. -> Pesan jaringan di form login; tombol kembali aktif.

## 18. Aksesibilitas

### 18.1 Keyboard dan fokus

- [ ] **18.1.1** Muat halaman admin, tekan Tab sekali. -> Tautan "Lewati ke konten" muncul; Enter memindah fokus ke konten utama.
- [ ] **18.1.2** Pindah antar halaman lewat sidebar. -> Fokus dipindah ke `h1` halaman baru; judul dokumen berubah.
- [ ] **18.1.3** Tab melalui seluruh form proyek. -> Urutan fokus logis (Publikasi, isi, bilah aksi); outline fokus selalu terlihat.
- [ ] **18.1.4** Item aktif sidebar. -> Bertanda `aria-current="page"` (cek Elements) dan teks tebal.
- [ ] **18.1.5** Ctrl+S di form (proyek, journey, tech stack, tulisan, seksi pengaturan). -> Menyimpan; dialog simpan browser tidak muncul.
- [ ] **18.1.6** Seluruh alur tanpa mouse: login, buka daftar, buka form, simpan, hapus dengan dialog. -> Semua bisa dicapai lewat keyboard.
- [ ] **18.1.7** Fokus halus di admin: Tab ke input teks, textarea, select, lalu ke tombol, tautan, switch. -> Kontrol isian berborder `ink` (warna teks) plus ring 1px; tombol/tautan beroutline 1px dengan offset 2px hanya pada fokus keyboard (`:focus-visible`), tidak muncul saat klik mouse; tetap terlihat di tema gelap dan terang. Dengan `forced-colors` (Windows High Contrast) fokus tetap terlihat.
- [ ] **18.1.8** Fokus di area editor artikel: Tab ke toolbar, ke area "Isi artikel", ke kolom alt/keterangan gambar, ke dialog tautan. -> Semua mendapat gaya fokus halus yang sama (area editor: border/outline 1px; tidak ada outline tebal bawaan browser); toolbar berperan `toolbar` dan area `textbox` (cek Elements/pembaca layar); fokus tidak terjebak di editor (Tab keluar); tombol toolbar yang berubah status tetap memegang fokus (`aria-disabled`, bukan `disabled`).
- [ ] **18.1.9** Dialog tautan: buka dengan Ctrl+K, Tab berputar di dalam, Esc menutup. -> Fokus awal di kolom alamat, kembali ke editor setelah ditutup; error tampil `role="alert"`.
- [ ] **18.1.10** Fokus situs publik tidak berubah (Tab di `/` dan `/blog`). -> Gaya fokus publik sama seperti sebelum perubahan; gaya halus hanya berlaku di `[data-admin]`.

### 18.2 Reorder Naik/Turun

- [ ] **18.2.1** Mode "Atur urutan" hanya keyboard: Tab ke "Turun: <judul>, posisi 1 dari N", Enter. -> Baris pindah, fokus tetap di tombol yang sama di posisi baru.
- [ ] **18.2.2** Dengarkan/cek live region (atau lihat elemen `aria-live`). -> Pengumuman "<judul> pindah ke posisi 2 dari N".
- [ ] **18.2.3** Tombol "Naik" di baris pertama dan "Turun" di baris terakhir. -> `aria-disabled`, tidak memindahkan apa pun.
- [ ] **18.2.4** Tidak ada pegangan seret; semua urutan bisa diatur hanya dengan tombol. -> Sesuai (fitur seret memang tidak ada).

### 18.3 Dialog

- [ ] **18.3.1** Buka dialog hapus. -> `role="alertdialog"`, fokus awal pada "Batal", fokus terjebak di dalam (Tab berputar), Esc menutup dan fokus kembali ke tombol pemicu.
- [ ] **18.3.2** Dialog konfirmasi lain ("Buang perubahan?", "Nonaktifkan ...?"). -> Perilaku fokus sama; klik di luar = batal.
- [ ] **18.3.3** Dialog "Sesi berakhir". -> Esc tidak menutup; fokus di Password.
- [ ] **18.3.4** Pesan error form. -> Ringkasan error `role="alert"` dengan tautan ke field; field bermasalah `aria-invalid`.
- [ ] **18.3.5** Toast sukses. -> `role="status"`, bisa ditutup ("Tutup pemberitahuan"), hilang otomatis; pesan error tidak hilang otomatis.

### 18.4 Reduced motion dan mobile

- [ ] **18.4.1** Aktifkan `prefers-reduced-motion: reduce` (DevTools > Rendering > Emulate CSS media). Buka admin dan lakukan reorder, buka/tutup dialog, toast. -> Semua fungsi tetap lengkap; tidak ada animasi/transisi berarti.
- [ ] **18.4.2** Situs publik dengan reduced motion. -> Konten tetap terlihat (tidak tersembunyi oleh animasi scroll).
- [ ] **18.4.3** DevTools lebar 360px, buka `/admin`. -> Sidebar menjadi drawer: bilah atas dengan tombol "Buka menu" (`aria-expanded`), "Admin", "Lihat situs".
- [ ] **18.4.4** Buka drawer. -> Fokus ke "Tutup menu"; Esc/klik latar menutup; berpindah halaman menutup drawer otomatis.
- [ ] **18.4.5** Daftar proyek/tech stack/journey/tulisan di 360px. -> Baris menyusun ulang (judul, meta, badge, toggle, Ubah); tidak ada scroll horizontal pada halaman (hanya FilterChips/blok kode yang boleh).
- [ ] **18.4.6** Form di 360px. -> Satu kolom, bilah aksi lengket di bawah (Batal/Simpan), target sentuh min. 44px (tombol admin `min-h-11`), input tidak memicu zoom.
- [ ] **18.4.7** Editor artikel di 360px. -> Toolbar membungkus ke beberapa baris tanpa scroll horizontal halaman; tombol toolbar dan pilihan "Jenis blok" min. 44px; Naik/Turun, Urungkan/Ulangi, Gambar dapat ditekan; dialog tautan terbaca dan bisa dioperasikan.
- [ ] **18.4.9** Ukuran kontrol admin di lebar >= `sm` (640px). -> Tombol admin ~34px, field ~38px, tombol toolbar editor ~32px (min-h-8); di bawah `sm` 44px (field 50px). Tombol/komponen publik tidak berubah ukurannya.
- [ ] **18.4.8** Tema terang (ThemeToggle di sidebar). -> Seluruh admin terbaca; teks, badge, dan batas kontras memadai.

## 19. Keamanan

Ganti `$API` dengan `http://localhost:4000`. Di PowerShell pakai `curl.exe`. Jangan menyertakan cookie/password dalam catatan.

- [ ] **19.1** Tanpa login, buka `/admin/projects/new`. -> Redirect ke login; tidak ada data admin yang sempat tampil.
- [ ] **19.2** `curl -i $API/api/admin/projects` (tanpa cookie). -> 401 `UNAUTHORIZED`.
- [ ] **19.3** `curl -i $API/api/admin/cv-settings` dan `$API/api/admin/site-settings`. -> 401 keduanya (telepon tidak bocor).
- [ ] **19.4** `curl -i $API/api/admin/meta`, `$API/api/auth/me`. -> 401.
- [ ] **19.5** `curl -i -X POST $API/api/admin/projects -H "Content-Type: application/json" -d "{}"` (tanpa header `X-Requested-With`). -> 403 `CSRF_REJECTED` (CSRF diperiksa lebih dulu daripada login).
- [ ] **19.6** Ulangi 19.5 dengan `-H "X-Requested-With: XMLHttpRequest" -H "Origin: http://localhost:5173"` tapi tanpa cookie. -> 401 `UNAUTHORIZED`.
- [ ] **19.7** Dengan cookie sesi valid (DevTools > Network > Copy as cURL dari request admin), ulangi mutasi tanpa header `X-Requested-With` (hapus header itu). -> 403 `CSRF_REJECTED`.
- [ ] **19.8** Dengan cookie valid dan `Origin: http://evil.example`, header CSRF ada. -> 403 `CSRF_REJECTED`.
- [ ] **19.9** `curl -i -X PUT $API/api/admin/projects/order ...` tanpa cookie. -> 401/403 (tidak bisa mengubah urutan).
- [ ] **19.10** `curl -i -X POST $API/api/admin/uploads -F "file=@foto.jpg"` tanpa cookie/header. -> 403 `CSRF_REJECTED` atau 401.
- [ ] **19.11** Cek respons publik tidak memuat telepon: `curl $API/api/site-settings`, `/api/about`, `/api/journey`, `/api/projects`, `/api/tech-stack`, `/api/principles`, `/api/blog`. -> Tidak ada field `phone`, `cv_*`, `show_in_cv`, `cv_details`; cari digit awal nomor Anda dengan pencarian teks pada hasil -> tidak ditemukan.
- [ ] **19.12** Telepon tidak ada di bundle frontend: jalankan `npm run build` di `portfolio-v2`, lalu cari digit awal nomor Anda (dan kata `phone`) di `dist/` memakai pencarian editor. -> Tidak ditemukan nomor; bundle publik tidak memuat kode admin (admin dipecah ke chunk lazy-load terpisah).
- [ ] **19.13** Buka situs publik dan lihat sumber halaman/Network tab di semua halaman. -> Tidak ada nomor telepon di HTML, JSON, maupun PDF publik.
- [ ] **19.14** Telepon di admin hanya tampil di `/admin/cv`. -> Tidak muncul di Dashboard, daftar, judul tab, toast, atau pesan error mana pun.
- [ ] **19.15** Rate limit login: di login, kirim password salah berulang (default 10 percobaan gagal dalam 15 menit per IP; lihat `LOGIN_RATE_LIMIT_MAX`). -> Setelah melewati batas muncul pesan terlalu banyak percobaan (429) dengan petunjuk menunggu (`Retry-After`); login benar pun tertahan selama jendela berlaku.
- [ ] **19.16** Setelah 19.15, tunggu jendela habis (15 menit) atau restart backend bila batas ada di memori. -> Login normal kembali.
- [ ] **19.17** Cookie `refresh_token`. -> Path `/api/auth`, HttpOnly; tidak terbaca lewat `document.cookie`.
- [ ] **19.18** Setelah logout, ulangi `GET /api/admin/projects` dengan cookie lama (copy as cURL sebelum logout). -> 401 (access token mungkin masih valid hingga 15 menit; refresh lama ditolak). Catat bila access token lama masih diterima sampai kedaluwarsa (perilaku JWT yang diharapkan).
- [ ] **19.19** `curl -i $API/uploads/../.env` dan `$API/uploads/` (listing). -> 404; tidak ada listing direktori.
- [ ] **19.20** Konten XSS di semua field teks admin (proyek: judul/ringkasan/detail; journey; prinsip; kategori) berisi `<script>alert(1)</script>` lalu lihat di situs publik. -> Tampil sebagai teks, tidak ada alert (jika field publik).
- [ ] **19.21** Batas body: kirim JSON >100 kb ke endpoint admin (dengan sesi valid). -> 413 `PAYLOAD_TOO_LARGE`.
- [ ] **19.22** Field tak dikenal: `PATCH /api/admin/projects/<id>` dengan body `{ "title": "x" }` (bukan field toggle). -> 422 "Field tidak dikenal".

## 20. Data placeholder dan batas aman (cek sebelum mengaktifkan)

- [ ] **20.1** Draf blog dari seed: buka tiap tulisan draf. -> Periksa judul, tanggal, isi, kategori; bila masih berisi placeholder (judul TODO, `[date]`), jangan aktifkan; tanyakan pemilik.
- [ ] **20.2** Journey/proyek ber-TODO (mis. tahun "TODO cek") yang masih draf. -> Tetap Draf sampai isi dipastikan pemilik.
- [ ] **20.3** Akhir sesi tes. -> Semua nilai asli (ringkasan CV, lokasi, bahasa, telepon, urutan, status aktif, potret, tautan) dipulihkan; data uji dihapus; password admin kembali ke kredensial `.env`.

---

## Catatan hasil

Isi baris untuk setiap butir yang gagal, diragukan, atau tidak dapat diuji. Jangan menulis password, nomor telepon, atau secret.

| Tanggal | Butir | Status (Gagal / Ragu / Tidak diuji) | Yang terlihat (aktual vs diharapkan) | Browser dan lebar layar | Tindak lanjut |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

| Ringkasan | Nilai |
|---|---|
| Penguji |  |
| Tanggal mulai / selesai |  |
| Versi commit frontend / backend |  |
| Total butir lolos / gagal / tidak diuji |  |
