import { ImageUploadField } from "./ImageUploadField";
import { SettingsSection } from "./SettingsSection";
import { useSectionForm } from "../hooks/useSectionForm.js";
import { updateSiteSettings } from "../services/siteService.js";
import { notifier } from "../services/notifier.js";
import { VIEW_SITE_LINK } from "../constants.js";

/**
 * Satu slot potret (field `portrait` atau `portraitLight`). Alur: pilih berkas -> unggah -> pratinjau ->
 * Simpan (PATCH hanya field slot ini). Hanya ganti, tanpa hapus (UX-1 4.7).
 */
export function PortraitSlot({ field, title, description, tone, settings, onDirtyChange }) {
  const form = useSectionForm({
    name: field,
    fields: [field],
    source: settings,
    onDirtyChange,
    onSaved: () => notifier.toast(`${title} disimpan`, { link: VIEW_SITE_LINK }),
    validate: (v) => (v[field] ? {} : { [field]: "Pilih dan unggah gambar dulu." }),
    save: (changes) => updateSiteSettings(changes),
  });

  return (
    <SettingsSection label="Potret" title={title} description={description} saveLabel={`Simpan ${title.toLowerCase()}`} form={form} errorLabels={{ [field]: title }}>
      <ImageUploadField
        name={field}
        label="Gambar"
        value={form.values[field]}
        alt={`Pratinjau ${title.toLowerCase()}`}
        tone={tone}
        error={form.errors[field]}
        onChange={(url) => form.setValue(field, url)}
        disabled={form.busy}
        hint="jpg, png, atau webp, maksimum 5 MB. Unggah belum menyimpan: tekan Simpan agar tampil di situs. Berkas lama tetap di server."
      />
    </SettingsSection>
  );
}
