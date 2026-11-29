import { BoldTextField } from "./BoldTextField";
import { SettingsSection } from "./SettingsSection";
import { SensitiveNotice } from "./SensitiveNotice";
import { useSectionForm } from "../hooks/useSectionForm.js";
import { updateSiteSettings } from "../services/siteService.js";
import { notifier } from "../services/notifier.js";
import { VIEW_SITE_LINK } from "../constants.js";
import { checkText } from "../lib/validation.js";

/** Seksi About: teks dengan penanda **tebal** (tombol Tebal, Ctrl+B, pratinjau). Isi publik: ada peringatan sensitif. */
export function AboutTextSection({ settings, limits, onDirtyChange }) {
  const form = useSectionForm({
    name: "about",
    fields: ["aboutText"],
    source: settings,
    onDirtyChange,
    onSaved: () => notifier.toast("About disimpan", { link: VIEW_SITE_LINK }),
    validate: (v) => {
      const msg = checkText(v.aboutText, { required: true, max: limits.aboutText });
      return msg ? { aboutText: msg } : {};
    },
    async save(changes) {
      return updateSiteSettings(changes);
    },
  });

  return (
    <SettingsSection label="About" title="About" description="Tampil di bagian About me. Kata bertanda ** tampil tebal." saveLabel="Simpan about" form={form} errorLabels={{ aboutText: "Teks About" }}>
      <BoldTextField name="aboutText" label="Teks About" required max={limits.aboutText} value={form.values.aboutText} error={form.errors.aboutText} onChange={(v) => form.setValue("aboutText", v)} />
      <p className="text-[13px] text-muted">Isi ini tampil di situs publik. Jangan menulis nomor telepon, alamat rumah, atau data internal perusahaan.</p>
      <SensitiveNotice text={form.values.aboutText} />
    </SettingsSection>
  );
}
