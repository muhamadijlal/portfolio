import { Button } from "@/components/common/Button";
import { SectionLabel } from "@/components/common/SectionLabel";
import { PlusIcon } from "@/components/common/Icons";
import { SHORTCUTS } from "../constants.js";
import { useSession } from "../hooks/useSession";

/** Kerangka dashboard (tanpa analitik). Hitungan aktif/draf dan draf terbaru menyusul bersama halaman entitas. */
export function DashboardOverview() {
  const { user } = useSession();

  return (
    <div className="flex flex-col gap-10">
      <p className="text-[15px] text-soft">Masuk sebagai <span className="font-mono text-[14px] text-ink">{user?.email}</span></p>

      <section aria-labelledby="dash-shortcuts" className="flex flex-col gap-4">
        <SectionLabel>Pintasan</SectionLabel>
        <h2 id="dash-shortcuts" className="sr-only">Pintasan</h2>
        <ul className="flex flex-wrap gap-3">
          {SHORTCUTS.map((s) => (
            <li key={s.to}>
              <Button to={s.to} variant="outline" className="min-h-11"><PlusIcon size={14} /> {s.label}</Button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dash-content" className="bg-card border-line flex flex-col gap-2 rounded-2xl border p-6">
        <SectionLabel>Ringkasan konten</SectionLabel>
        <h2 id="dash-content" className="text-xl font-medium tracking-[-0.03em]">Segera</h2>
        <p className="max-w-[560px] text-[15px] leading-7 text-soft">
          Hitungan konten aktif dan draf, kesiapan CV, dan daftar draf terbaru akan tampil di sini setelah halaman
          kelolanya selesai.
        </p>
      </section>
    </div>
  );
}
