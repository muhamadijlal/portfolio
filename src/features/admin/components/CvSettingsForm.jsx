import { useCallback, useState } from "react";
import { AdminButton } from "./AdminButton";
import { CvContactSection } from "./CvContactSection";
import { InlineNotice } from "./InlineNotice";
import { CvDownloadCards } from "./CvDownloadCards";
import { UnsavedGuard } from "./UnsavedGuard";
import { useCvSettings } from "../hooks/useCvSettings.js";

/** Isi halaman Pengaturan CV (FE-9) dan unduh CV publik/lengkap (FE-10). */
export function CvSettingsForm() {
  const { status, data, error, reload } = useCvSettings();
  const [dirtyMap, setDirtyMap] = useState({});
  const [phoneSaved, setHasPhone] = useState(null); // null = ikut data yang dimuat; boolean = setelah simpan
  const hasPhone = phoneSaved ?? Boolean(data?.phone);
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
        <AdminButton variant="outline" onClick={reload}>Coba lagi</AdminButton>
      </div>
    );
  }

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <UnsavedGuard dirty={Object.values(dirtyMap).some(Boolean)} />
      <CvContactSection settings={data} onDirtyChange={onDirtyChange} onPhoneSaved={setHasPhone} />
      <CvDownloadCards hasPhone={hasPhone} />
    </div>
  );
}
