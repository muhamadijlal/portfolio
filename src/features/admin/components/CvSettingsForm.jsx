import { useCallback, useState } from "react";
import { Button } from "@/components/common/Button";
import { CvContactSection } from "./CvContactSection";
import { InlineNotice } from "./InlineNotice";
import { SectionLabel } from "@/components/common/SectionLabel";
import { UnsavedGuard } from "./UnsavedGuard";
import { useCvSettings } from "../hooks/useCvSettings.js";

/** Isi halaman Pengaturan CV (FE-9). Tombol unduh CV menyusul di FE-10 (menunggu BE-10b). */
export function CvSettingsForm() {
  const { status, data, error, reload } = useCvSettings();
  const [dirtyMap, setDirtyMap] = useState({});
  const onDirtyChange = useCallback((name, dirty) => {
    setDirtyMap((m) => (m[name] === dirty ? m : { ...m, [name]: dirty }));
  }, []);

  if (status === "loading") {
    return <p role="status" className="text-[15px] text-soft">Memuat pengaturan CV...</p>;
  }
  if (status === "error") {
    return (
      <div className="flex max-w-xl flex-col items-start gap-4">
        <InlineNotice role="alert" tone="error">Pengaturan CV gagal dimuat. {error}</InlineNotice>
        <Button variant="outline" className="min-h-11" onClick={reload}>Coba lagi</Button>
      </div>
    );
  }

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <UnsavedGuard dirty={Object.values(dirtyMap).some(Boolean)} />
      <CvContactSection settings={data} onDirtyChange={onDirtyChange} />
      {/* Slot unduhan CV (publik dan lengkap): diisi FE-10 setelah BE-10b. Sengaja tanpa tautan aktif. */}
      <section aria-labelledby="cv-download-title" className="bg-card border-line flex flex-col gap-2 rounded-2xl border p-5 sm:p-7">
        <SectionLabel>Hasilkan CV</SectionLabel>
        <h2 id="cv-download-title" className="text-xl font-medium tracking-[-0.03em] sm:text-2xl">Unduh CV</h2>
        <p className="text-[14px] leading-6 text-muted">Tombol unduh CV publik dan CV lengkap akan tersedia di sini setelah pembuatan CV siap.</p>
      </section>
    </div>
  );
}
