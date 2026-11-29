import { useCallback, useState } from "react";
import { Button } from "@/components/common/Button";
import { AboutTextSection } from "./AboutTextSection";
import { HeroBioSection } from "./HeroBioSection";
import { IdentitySection } from "./IdentitySection";
import { InlineNotice } from "./InlineNotice";
import { SocialLinksSection } from "./SocialLinksSection";
import { UnsavedGuard } from "./UnsavedGuard";
import { useSiteSettings } from "../hooks/useSiteSettings.js";

/**
 * Isi halaman Pengaturan situs: empat seksi dengan tombol Simpan sendiri. Satu UnsavedGuard untuk seluruh
 * halaman (react-router hanya mengizinkan satu blocker), dirty digabung dari semua seksi.
 */
export function SiteSettingsForm() {
  const { status, data, error, reload } = useSiteSettings();
  const [dirtyMap, setDirtyMap] = useState({});
  const onDirtyChange = useCallback((name, dirty) => {
    setDirtyMap((m) => (m[name] === dirty ? m : { ...m, [name]: dirty }));
  }, []);

  if (status === "loading") {
    return <p role="status" className="text-[15px] text-soft">Memuat pengaturan situs...</p>;
  }
  if (status === "error") {
    return (
      <div className="flex max-w-xl flex-col items-start gap-4">
        <InlineNotice role="alert" tone="error">Pengaturan situs gagal dimuat. {error}</InlineNotice>
        <Button variant="outline" className="min-h-11" onClick={reload}>Coba lagi</Button>
      </div>
    );
  }

  const { settings, links, meta } = data;
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <UnsavedGuard dirty={Object.values(dirtyMap).some(Boolean)} />
      <IdentitySection settings={settings} limits={meta.limits.site} onDirtyChange={onDirtyChange} />
      <HeroBioSection settings={settings} limits={meta.limits.site} onDirtyChange={onDirtyChange} />
      <AboutTextSection settings={settings} limits={meta.limits.site} onDirtyChange={onDirtyChange} />
      <SocialLinksSection links={links} limits={meta.limits.socialLink} socialKeys={meta.enums.socialKeys} onDirtyChange={onDirtyChange} />
    </div>
  );
}
