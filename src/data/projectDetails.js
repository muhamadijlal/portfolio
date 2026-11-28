/**
 * Isi halaman detail proyek, dipisah dari projects.js supaya daftar proyek tetap ringkas.
 * Kunci = slug proyek. Gambar galeri: /images/projects/<slug>-1.jpg dan <slug>-2.jpg.
 *
 * @typedef {Object} ProjectDetail
 * @property {string} role
 * @property {string} overview
 * @property {string} challenge
 * @property {string} solution
 * @property {string[]} highlights
 * @property {{ label: string, href: string }[]} [links]
 */

// TODO: teks di bawah masih draf umum — sesuaikan dengan cerita asli tiap proyek
// (dan pastikan detail proyek kantor boleh dibagikan ke publik).
/** @type {Record<string, ProjectDetail>} */
export const projectDetails = {
  travoypark: {
    role: "Fullstack developer",
    overview: "TravoyPark is a digital parking system that records vehicles entering and leaving, calculates rates, and gives the operations team reliable reports.",
    challenge: "Transactions at the gate have to be fast, rates must follow the rules exactly, and the operations team needs reports they can trust without manual recaps.",
    solution: "I built the API for entry/exit transactions and rate calculation, a compact web interface for gate officers, and a reporting page for management.",
    highlights: ["Entry & exit transactions", "Automatic rate calculation", "Daily operations reports", "User & role management"],
  },
  "tmii-dashboard": {
    role: "Fullstack developer",
    overview: "A dashboard that monitors visitors coming in through turnstile gates in real time.",
    challenge: "Data from many turnstiles arrives continuously. The team on the ground needs numbers that are always up to date, easy to read, and comparable over time.",
    solution: "Turnstile data is processed through an API and shown as summary numbers and charts that refresh automatically, so gate conditions can be read at a glance.",
    highlights: ["Real-time visitor count", "Hourly & daily charts", "Per-gate summary", "Monitor-ready display"],
  },
  "kartu-dinas": {
    role: "Fullstack developer",
    overview: "An app for registering service cards and whitelisting vehicles, with a complete submission and verification flow.",
    challenge: "Card requests used to pass through many hands, so their status was hard to track and vehicle data was easily duplicated.",
    solution: "I designed a submit → verify → active flow in one app, with backend validation and a clear status history for every request.",
    highlights: ["Card request form", "Step-by-step verification", "Vehicle whitelist", "Request status history"],
  },
  "mobile-reader-parkir": {
    role: "Frontend developer",
    overview: "A web app running as a web view on handheld devices, used by officers to process parking transactions when queues get long.",
    challenge: "Small screens, unstable connections, and officers who need to finish each transaction as fast as possible while standing next to the vehicle.",
    solution: "The interface uses large controls and as few steps as possible, and talks to the same API as the main parking system so the data stays consistent.",
    highlights: ["One-handed handheld UI", "Entry & exit transactions", "Connected to the parking API", "Fast flow during queues"],
  },
  "travoyhub-travoy-rest": {
    role: "Fullstack developer",
    overview: "A tenant management app for rest areas: tenant data, revenue reports, and partnership schemes.",
    challenge: "Each tenant has a different partnership scheme, which made revenue reports hard to calculate and compare.",
    solution: "Partnership schemes are modeled in the database, so revenue per tenant is calculated automatically and shown on a single page.",
    highlights: ["Centralized tenant data", "Tenant revenue reports", "Flexible partnership schemes", "Report export"],
  },
  "nodejs-starter-pack": {
    role: "Author",
    overview: "A Node.js + Express starter project with a clean folder structure and best-practice rules in every folder.",
    challenge: "Every new project started with the same time spent on structure, validation, error handling, and conventions.",
    solution: "I collected the patterns I always use — routes, controllers, services, repositories, validators — into one starter pack that's ready to clone.",
    highlights: ["Clear layered structure", "Centralized error handling", "Request validation", "Per-folder guidelines"],
  },
  portfolio: {
    role: "Design & development",
    overview: "The portfolio website you're looking at right now.",
    challenge: "I wanted something simple and elegant that still feels alive, without looking like a template.",
    solution: "Built with React and Tailwind CSS, scroll-driven animations, Three.js illustrations, and data kept behind a service layer so it's easy to connect to a backend later.",
    highlights: ["Scroll-driven animation", "Three.js illustrations", "Project & blog pages", "Light, dark & system themes"],
  },
};
