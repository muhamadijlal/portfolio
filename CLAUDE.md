# Portfolio v2 — Haidar Ijlal

React 19 + Vite + Tailwind CSS v4 + React Router 7. **JavaScript (JSX), tanpa TypeScript.**
Desain: monokrom gelap bergaya editorial (terinspirasi template "Derek"), font Geist.

## Alur data
pages/ → features/ → hooks → services/ → data/ (mock). Saat backend siap, hanya isi services/ yang diubah.

## Struktur
- `src/app/` — App, router
- `src/pages/` — HomePage, ProjectsPage, BlogPage, NotFoundPage (default export, hanya menyusun section)
- `src/features/<section>/` — hero, about, stack, projects, journey, blog, principles, contact (components/, hooks/, index.js)
- `src/components/layout/` — AppShell, Navbar, Footer, Container
- `src/components/common/` — Button, ImageFrame, Marquee, SectionLabel, PageHeader, FilterChips, Icons, Orb
- `src/components/three/` — scene 3D (GlassBubble = shader gelembung sabun, DotForm = bentuk organik dari barisan titik terang: "blob" & "wave"). Selalu dipakai lewat `<Orb>` (lazy load + cadangan CSS), jangan di-import langsung.
- `src/data/` — projects.js + projectDetails.js (isi halaman detail), blogPosts.js + blogContent.js (isi artikel, berupa blok), content.js (about, stack, perjalanan, prinsip kerja)
- `src/constants/` — routes, navigation, site

## Aturan
- Alias `@/`; import feature lewat `index.js`; komponen tidak import `data/` langsung.
- Named export, kecuali pages (default).
- Warna pakai token `@theme` di `globals.css` (`bg-bg`, `bg-card`, `text-muted`, `border-line`, …).
- Animasi saat scroll: class `reveal`, `reveal-image`, `word-reveal` (CSS scroll-driven). Hormati `prefers-reduced-motion`.
- Gambar lewat `ImageFrame`: otomatis placeholder bila file belum ada.
