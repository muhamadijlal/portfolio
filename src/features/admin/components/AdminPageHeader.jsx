/** Judul halaman admin (padat, tanpa animasi). h1 bisa difokus agar fokus pindah ke sini setelah navigasi rute. */
export function AdminPageHeader({ title, description, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-8">
      <title>{`${title} - Admin`}</title>
      <div className="flex flex-col gap-2">
        <h1 data-admin-h1 tabIndex={-1} className="text-[clamp(28px,4vw,40px)] leading-[1.05] font-medium tracking-[-0.04em] focus:outline-none">
          {title}
        </h1>
        {description && <p className="max-w-[560px] text-[15px] leading-7 text-soft">{description}</p>}
      </div>
      {children}
    </header>
  );
}
