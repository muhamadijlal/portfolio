import { useCallback, useState } from "react";
import { Button } from "@/components/common/Button";
import { InlineNotice } from "./InlineNotice";
import { PortraitSlot } from "./PortraitSlot";
import { UnsavedGuard } from "./UnsavedGuard";
import { usePortraits } from "../hooks/usePortraits.js";

/** Isi halaman Media: dua slot potret (gelap dan terang), tiap slot Simpan sendiri; satu UnsavedGuard. */
export function MediaForm() {
  const { status, data, error, reload } = usePortraits();
  const [dirtyMap, setDirtyMap] = useState({});
  const onDirtyChange = useCallback((name, dirty) => {
    setDirtyMap((m) => (m[name] === dirty ? m : { ...m, [name]: dirty }));
  }, []);

  if (status === "loading") return <p role="status" className="text-[15px] text-soft">Memuat media...</p>;
  if (status === "error") {
    return (
      <div className="flex max-w-xl flex-col items-start gap-4">
        <InlineNotice role="alert" tone="error">Media gagal dimuat. {error}</InlineNotice>
        <Button variant="outline" className="min-h-11" onClick={reload}>Coba lagi</Button>
      </div>
    );
  }

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <UnsavedGuard dirty={Object.values(dirtyMap).some(Boolean)} />
      <PortraitSlot field="portrait" title="Potret gelap" description="Dipakai pada tema gelap." tone="mono" settings={data} onDirtyChange={onDirtyChange} />
      <PortraitSlot field="portraitLight" title="Potret terang" description="Dipakai pada tema terang." tone="sand" settings={data} onDirtyChange={onDirtyChange} />
    </div>
  );
}
