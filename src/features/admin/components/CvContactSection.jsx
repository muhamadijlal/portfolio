import { LockIcon } from "@/components/common/Icons";
import { InlineNotice } from "./InlineNotice";
import { OrderedTextList } from "./OrderedTextList";
import { SensitiveNotice } from "./SensitiveNotice";
import { SettingsSection } from "./SettingsSection";
import { TextAreaField } from "./TextAreaField";
import { TextField } from "./TextField";
import { useSectionForm } from "../hooks/useSectionForm.js";
import { updateCvSettings } from "../services/cvService.js";
import { notifier } from "../services/notifier.js";
import { CV_LIMITS } from "../constants.js";
import { checkPhone, checkText, labelsFor } from "../lib/validation.js";

const FIELDS = ["cvSummary", "cvLocation", "cvLanguages", "phone"];
const LABELS = { cvSummary: "Ringkasan CV", cvLocation: "Lokasi CV", cvLanguages: "Bahasa", phone: "Nomor telepon" };

/** Data API (null / []) -> nilai form (string kosong). */
export const toCvForm = (d) => ({ cvSummary: d.cvSummary ?? "", cvLocation: d.cvLocation ?? "", cvLanguages: d.cvLanguages ?? [], phone: d.phone ?? "" });

/** Nilai form -> payload: teks kosong menjadi null (mengosongkan di server). */
const toPayload = (changes) =>
  Object.fromEntries(
    Object.entries(changes).map(([k, v]) => [k, k === "cvLanguages" ? v.map((x) => x.trim()) : v.trim() === "" ? null : v.trim()]),
  );

const hasControl = (s) => /\p{Cc}/u.test(s);

/** Seksi "Kontak & ringkasan" (UX-2 10.1): satu form, satu Simpan, satu PATCH berisi field yang berubah. */
export function CvContactSection({ settings, onDirtyChange, onPhoneSaved }) {
  const form = useSectionForm({
    name: "cvContact",
    fields: FIELDS,
    source: toCvForm(settings),
    onDirtyChange,
    onSaved: (saved) => {
      notifier.toast("Pengaturan CV disimpan");
      onPhoneSaved?.(Boolean(saved.phone)); // hanya status terisi/kosong; nomornya tidak disalin ke tempat lain
    },
    validate(v) {
      const e = {};
      const put = (key, msg) => {
        if (msg) e[key] = msg;
      };
      put("cvSummary", checkText(v.cvSummary, { max: CV_LIMITS.summary }) ?? (hasControl(v.cvSummary) ? "Harus satu paragraf, tanpa baris baru" : null));
      put("cvLocation", checkText(v.cvLocation, { max: CV_LIMITS.location }));
      if (v.cvLanguages.length > CV_LIMITS.languagesMax) e.cvLanguages = `Maksimal ${CV_LIMITS.languagesMax} bahasa`;
      const seen = new Set();
      v.cvLanguages.forEach((l, i) => {
        const key = l.trim().toLowerCase();
        put(`cvLanguages.${i}`, checkText(l, { required: true, max: CV_LIMITS.language }) ?? (seen.has(key) ? "Nama bahasa tidak boleh duplikat" : null));
        seen.add(key);
      });
      put("phone", checkPhone(v.phone));
      return e;
    },
    async save(changes) {
      return toCvForm(await updateCvSettings(toPayload(changes)));
    },
  });
  const { values, errors, setValue } = form;

  const languageErrors = {};
  for (const [key, msg] of Object.entries(errors)) {
    const m = /^cvLanguages\.(\d+)$/.exec(key);
    if (m) languageErrors[Number(m[1])] = msg;
  }

  return (
    <SettingsSection
      label="Kontak & ringkasan"
      title="Kontak & ringkasan"
      description="Dipakai di CV yang dibuat dari database. Terpisah dari teks About dan Lokasi di situs."
      saveLabel="Simpan pengaturan CV"
      form={form}
      errorLabels={labelsFor(errors, LABELS, { cvLanguages: "Bahasa" })}
    >
      <TextAreaField
        name="cvSummary"
        label="Ringkasan CV"
        rows={6}
        max={CV_LIMITS.summary}
        hint="Satu paragraf, teks polos (tanpa **). Kosongkan untuk menghapus."
        value={values.cvSummary}
        error={errors.cvSummary}
        onChange={(e) => setValue("cvSummary", e.target.value)}
      />
      <InlineNotice>Ringkasan tampil di CV publik. Jangan menulis nomor telepon atau alamat rumah di sini.</InlineNotice>
      <SensitiveNotice text={values.cvSummary} />
      <TextField
        name="cvLocation"
        label="Lokasi di CV"
        autoComplete="off"
        hint="Mis. kota dan provinsi. Terpisah dari Lokasi di situs."
        value={values.cvLocation}
        error={errors.cvLocation}
        onChange={(e) => setValue("cvLocation", e.target.value)}
      />
      <OrderedTextList
        name="cvLanguages"
        label="Bahasa"
        itemLabel="Bahasa"
        max={CV_LIMITS.languagesMax}
        hint="Nama bahasa saja, tanpa tingkat kemahiran. Urutan di sini = urutan di CV."
        addLabel="Tambah bahasa"
        items={values.cvLanguages}
        errors={languageErrors}
        listError={errors.cvLanguages}
        onChange={(next) => setValue("cvLanguages", next)}
      />
      <div className="flex flex-col gap-3">
        <TextField
          name="phone"
          label="Nomor telepon"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          spellCheck={false}
          hint="Kosongkan bila CV lengkap tidak perlu baris telepon."
          value={values.phone}
          error={errors.phone}
          onChange={(e) => setValue("phone", e.target.value)}
        />
        <p className="text-soft flex items-start gap-2 text-[13px]" role="note">
          <span className="mt-0.5 shrink-0"><LockIcon size={14} /></span>
          <span>Hanya muncul di halaman ini dan di CV lengkap. Tidak pernah tampil di situs atau CV publik.</span>
        </p>
      </div>
    </SettingsSection>
  );
}
