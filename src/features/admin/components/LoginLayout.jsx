/** Pembungkus halaman login: di luar layout admin (tanpa sidebar), satu kartu di tengah. */
export function LoginLayout({ children }) {
  return (
    <main data-admin className="grid min-h-dvh place-items-center bg-bg px-4 py-10 text-ink">
      <title>Masuk - Admin</title>
      <div className="bg-card border-line w-full max-w-sm rounded-2xl border p-6 sm:p-8">
        <h1 className="mb-6 text-[28px] leading-none font-medium tracking-[-0.04em]">Masuk</h1>
        {children}
      </div>
    </main>
  );
}
