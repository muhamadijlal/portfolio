import { InlineNotice } from "./InlineNotice";
import { OrderedTextList } from "./OrderedTextList";
import { SettingsSection } from "./SettingsSection";
import { SensitiveNotice } from "./SensitiveNotice";
import { TextField } from "./TextField";
import { useSectionForm } from "../hooks/useSectionForm.js";
import { updateSiteSettings } from "../services/siteService.js";
import { notifier } from "../services/notifier.js";
import { VIEW_SITE_LINK } from "../constants.js";
import { checkEmail, checkText, labelsFor } from "../lib/validation.js";

const FIELDS = ["brand", "fullName", "role", "roles", "location", "email"];
const LABELS = { brand: "Brand", fullName: "Nama lengkap", role: "Peran utama", roles: "Daftar peran", location: "Lokasi", email: "Email" };

/** Seksi Identitas: brand, nama, peran, daftar peran hero, lokasi, email (tanpa telepon; itu di Pengaturan CV). */
export function IdentitySection({ settings, limits, onDirtyChange }) {
  const form = useSectionForm({
    name: "identity",
    fields: FIELDS,
    source: settings,
    onDirtyChange,
    onSaved: () => notifier.toast("Identitas disimpan", { link: VIEW_SITE_LINK }),
    validate(v) {
      const e = {};
      const put = (key, msg) => {
        if (msg) e[key] = msg;
      };
      put("brand", checkText(v.brand, { required: true, max: limits.brand }));
      put("fullName", checkText(v.fullName, { required: true, max: limits.fullName }));
      put("role", checkText(v.role, { required: true, max: limits.role }));
      if (v.roles.length === 0) e.roles = "Minimal satu peran";
      else if (v.roles.length > limits.rolesMax) e.roles = `Maksimal ${limits.rolesMax} peran`;
      v.roles.forEach((r, i) => put(`roles.${i}`, checkText(r, { required: true, max: limits.roleItem })));
      put("location", checkText(v.location, { required: true, max: limits.location }));
      put("email", checkEmail(v.email, limits.email));
      return e;
    },
    async save(changes) {
      return updateSiteSettings(changes);
    },
  });
  const { values, errors, setValue } = form;

  const roleErrors = {};
  for (const [key, msg] of Object.entries(errors)) {
    const m = /^roles\.(\d+)$/.exec(key);
    if (m) roleErrors[Number(m[1])] = msg;
  }

  return (
    <SettingsSection
      label="Identitas"
      title="Identitas"
      description="Tampil di Navbar, Footer, dan Hero situs publik."
      saveLabel="Simpan identitas"
      form={form}
      errorLabels={labelsFor(errors, LABELS, { roles: "Peran" })}
    >
      <TextField name="brand" label="Brand" required value={values.brand} error={errors.brand} onChange={(e) => setValue("brand", e.target.value)} />
      <TextField name="fullName" label="Nama lengkap" required autoComplete="off" value={values.fullName} error={errors.fullName} onChange={(e) => setValue("fullName", e.target.value)} />
      <TextField name="role" label="Peran utama" required value={values.role} error={errors.role} onChange={(e) => setValue("role", e.target.value)} />
      <OrderedTextList
        name="roles"
        label="Daftar peran"
        itemLabel="Peran"
        required
        min={1}
        max={limits.rolesMax}
        hint="Daftar peran yang bergantian di hero. Urutan di sini = urutan tampil."
        addLabel="Tambah peran"
        items={values.roles}
        errors={roleErrors}
        listError={errors.roles}
        onChange={(next) => setValue("roles", next)}
      />
      <TextField name="location" label="Lokasi (tampil di situs)" required value={values.location} error={errors.location} onChange={(e) => setValue("location", e.target.value)} />
      <SensitiveNotice text={values.location} />
      <TextField
        name="email"
        label="Email"
        type="email"
        required
        autoComplete="off"
        hint="Tampil publik di situs dan kontak. Bukan nomor telepon."
        value={values.email}
        error={errors.email}
        onChange={(e) => setValue("email", e.target.value)}
      />
      <InlineNotice>
        Semua isi seksi ini tampil di situs publik. Jangan menulis nomor telepon atau alamat rumah. Nomor telepon hanya diatur di Pengaturan CV.
      </InlineNotice>
    </SettingsSection>
  );
}
