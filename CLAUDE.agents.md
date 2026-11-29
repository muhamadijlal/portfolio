# Tim agent

Agent didefinisikan di `.claude/agents/*.md` (frontmatter `name`, `description`).
Agent yang tersedia: project-manager, database-engineer, backend-developer, uiux-designer, frontend-developer, technical-writer.

## Alur kerja fitur baru yang butuh backend (mis. fitur admin)
1. project-manager — pecah requirement jadi task di `docs/plan/`
2. database-engineer — skema dan migration
3. backend-developer — API
4. uiux-designer — flow dan layout di `docs/design/`
5. frontend-developer — implementasi UI
6. technical-writer — perbarui dokumentasi

Perubahan UI kecil (section, styling, konten) tidak perlu alur ini. Langsung ke frontend-developer.
