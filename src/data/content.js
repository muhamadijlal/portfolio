/** Konten statis halaman Home. Ganti teksnya sesuai kamu. */

export const about = {
  // Bagian di dalam **...** ditampilkan tebal (kalimat penting), sisanya tipis.
  text: "I'm Haidar, a **fullstack web developer** who helps teams and businesses turn **complex processes** into **simple, reliable web apps**. From database design and APIs to the final interface, every project is built with **attention to detail**.",
};

// `logo` = kunci di src/constants/techLogos.js
export const techStack = [
  { name: "Laravel", logo: "laravel" },
  { name: "React", logo: "react" },
  { name: "Node.js", logo: "nodejs" },
  { name: "Vue.js", logo: "vue" },
  { name: "Express", logo: "express" },
  { name: "Vite", logo: "vite" },
  { name: "Git", logo: "git" },
  { name: "Tailwind CSS", logo: "tailwindcss" },
  { name: "PostgreSQL", logo: "postgresql" },
  { name: "MySQL", logo: "mysql" },
];

export const journey = [
  { id: "j1", kind: "Work", period: "[Year] — Present", title: "Fullstack Web Developer", place: "Jasamarga Tollroad Operator", isCurrent: true },
  // TODO: tambahkan pengalaman sebelumnya di sini.
  { id: "j2", kind: "Education", period: "[Year] — [Year]", title: "[Major]", place: "[University]", isCurrent: false },
];

// Prinsip kerja di section "How I work". TODO: sesuaikan dengan cara kerjamu.
export const principles = [
  { id: "01", title: "Understand before building", body: "I start by learning how people actually work today, so the app solves the real problem — not the one I assumed." },
  { id: "02", title: "Clean code, clear structure", body: "Readable code and predictable folders, so the next developer — often future me — can move fast without fear." },
  { id: "03", title: "Ship small, ship often", body: "Small releases you can try right away beat one big launch. Feedback comes early, and so do the fixes." },
  { id: "04", title: "Communicate clearly", body: "Regular updates, honest estimates, and plain-language explanations. No surprises at the end." },
];
