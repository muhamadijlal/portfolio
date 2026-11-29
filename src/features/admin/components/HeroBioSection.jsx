import { SettingsSection } from "./SettingsSection";
import { SensitiveNotice } from "./SensitiveNotice";
import { TextAreaField } from "./TextAreaField";
import { useSectionForm } from "../hooks/useSectionForm.js";
import { updateSiteSettings } from "../services/siteService.js";
import { notifier } from "../services/notifier.js";
import { VIEW_SITE_LINK } from "../constants.js";
import { checkText } from "../lib/validation.js";

/** Seksi Bio hero: satu paragraf pendek di Hero (terpisah dari About). */
export function HeroBioSection({ settings, limits, onDirtyChange }) {
  const form = useSectionForm({
    name: "heroBio",
    fields: ["heroBio"],
    source: settings,
    onDirtyChange,
    onSaved: () => notifier.toast("Bio hero disimpan", { link: VIEW_SITE_LINK }),
    validate: (v) => {
      const msg = checkText(v.heroBio, { required: true, max: limits.heroBio });
      return msg ? { heroBio: msg } : {};
    },
    async save(changes) {
      return updateSiteSettings(changes);
    },
  });

  return (
    <SettingsSection label="Bio hero" title="Bio hero" description="Tampil di bagian Hero. Teks polos; teks About diatur di seksi berikutnya." saveLabel="Simpan bio hero" form={form} errorLabels={{ heroBio: "Bio hero" }}>
      <TextAreaField
        name="heroBio"
        label="Bio hero"
        required
        rows={3}
        max={limits.heroBio}
        hint="Isi ini tampil di situs publik. Jangan menulis nomor telepon, alamat rumah, atau data internal perusahaan."
        value={form.values.heroBio}
        error={form.errors.heroBio}
        onChange={(e) => form.setValue("heroBio", e.target.value)}
      />
      <SensitiveNotice text={form.values.heroBio} />
    </SettingsSection>
  );
}
