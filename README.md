# Portfolio v2 — Haidar Ijlal

Website portfolio monokrom bergaya editorial. React + Vite + Tailwind CSS v4 (JavaScript).

## Menjalankan
```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Halaman
- `/` — Hero, marquee, tentang, tech stack, karya pilihan, perjalanan, tulisan, how I work, kontak
- `/projects` — semua proyek + filter
- `/projects/:slug` — detail proyek (gambaran, tantangan, solusi, fitur, galeri, proyek berikutnya)
- `/blog` — semua tulisan + filter
- `/blog/:slug` — detail tulisan (progress baca, isi artikel, tulisan lainnya)

## Yang perlu diisi (cari `TODO` / `[...]`)
- `src/constants/site.js` — email, GitHub, CV
- `src/data/content.js` — teks tentang, pengalaman, pendidikan, prinsip kerja
- `src/data/projects.js` & `blogPosts.js` — tahun, judul tulisan asli
- Gambar di `public/images/` (lihat `public/images/README.txt`): `portrait.jpg`, `projects/<slug>.jpg`, `blog/<slug>.jpg`.
  Selama belum ada, tampil placeholder berwarna.
