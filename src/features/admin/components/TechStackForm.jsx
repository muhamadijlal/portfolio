import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BackLink } from "@/components/common/BackLink";
import { Button } from "@/components/common/Button";
import { TrashIcon } from "@/components/common/Icons";
import { AdminPageHeader } from "./AdminPageHeader";
import { ConfirmDialog } from "./ConfirmDialog";
import { DeleteDialog } from "./DeleteDialog";
import { FormActionBar } from "./FormActionBar";
import { FormCard } from "./FormCard";
import { FormErrorSummary } from "./FormErrorSummary";
import { InlineNotice } from "./InlineNotice";
import { LoadState } from "./LoadState";
import { PlacementField } from "./PlacementField";
import { RadioOptions } from "./RadioOptions";
import { SensitiveNotice } from "./SensitiveNotice";
import { SwitchToggle } from "./SwitchToggle";
import { TechLogoPicker } from "./TechLogoPicker";
import { TextAreaField } from "./TextAreaField";
import { TextField } from "./TextField";
import { UnsavedGuard } from "./UnsavedGuard";
import { useCollectionItem } from "../hooks/useCollectionItem.js";
import { useItemForm } from "../hooks/useItemForm.js";
import { ADMIN_ROUTES } from "../constants.js";
import { CV_GROUP_LABELS, fromPlacement, placementOf } from "../lib/listing.js";
import { checkText } from "../lib/validation.js";

const ERROR_KEY_MAP = { showInSite: "placement", showInCv: "placement" };
const LABELS = { name: "Nama", logo: "Logo", placement: "Tempat tampil", cvGroup: "Grup CV", cvRowLabel: "Label baris", cvRowText: "Teks baris" };
const INITIAL = { name: "", logo: "", placement: "site", isActive: false, cvGroup: "", cvRowLabel: "", cvRowText: "" };

const fromItem = (dto) => ({
  name: dto.name,
  logo: dto.logo ?? "",
  placement: placementOf(dto),
  isActive: dto.isActive,
  cvGroup: dto.cvGroup ?? "",
  cvRowLabel: dto.cvRowLabel ?? "",
  cvRowText: dto.cvRowText ?? "",
});

/** PUT penuh: field situs yang disembunyikan (logo) dan field CV tetap dikirim agar nilainya tidak hilang. */
const toBody = (v) => ({
  name: v.name.trim(),
  logo: v.logo || null,
  isActive: v.isActive,
  ...fromPlacement(v.placement),
  cvGroup: v.cvGroup || null,
  cvRowLabel: v.cvRowLabel.trim() || null,
  cvRowText: v.cvRowText.trim() || null,
});

/** Konfirmasi ringan (UX-1 7.2): simpan yang membuat baris hilang dari situs atau CV. */
function losesVisibility(saved, v) {
  const parts = [];
  if (saved.isActive && saved.showInSite && !(v.isActive && v.placement !== "cv")) parts.push("situs publik");
  if (saved.isActive && saved.showInCv && !(v.isActive && v.placement !== "site")) parts.push("CV");
  return parts.length ? `Baris ini akan hilang dari ${parts.join(" dan ")} setelah disimpan.` : null;
}

/** Halaman form tech stack: `/admin/tech-stack/new` (opsional `?mode=cv`) dan `/admin/tech-stack/:id`. */
export function TechStackForm({ id }) {
  const { status, item, meta, error, reload } = useCollectionItem("techStack", id);
  const [params] = useSearchParams();
  const cvMode = params.get("mode") === "cv";

  if (status !== "ready") {
    return (
      <>
        <BackLink to={ADMIN_ROUTES.TECH_STACK}>Tech stack</BackLink>
        <AdminPageHeader title="Tech stack" />
        <LoadState status={status} error={error} what="tech stack" onRetry={reload} />
      </>
    );
  }
  return <TechStackFormBody item={item} meta={meta} cvMode={cvMode} />;
}

function TechStackFormBody({ item, meta, cvMode }) {
  const limits = meta.limits.techStack;
  const lockPlacement = !item && cvMode;
  const [askDelete, setAskDelete] = useState(false);
  const form = useItemForm({
    entity: "techStack",
    item,
    initial: { ...INITIAL, placement: cvMode ? "cv" : "site" },
    fromItem,
    toBody,
    errorKeyMap: ERROR_KEY_MAP,
    losesVisibility,
    listPath: ADMIN_ROUTES.TECH_STACK,
    editPath: (newId) => `${ADMIN_ROUTES.TECH_STACK}/${newId}`,
    savedMessage: "Tech stack disimpan",
    deletedMessage: (v) => `${v.name} dihapus`,
    validate(v) {
      const e = {};
      const put = (k, msg) => msg && (e[k] = msg);
      put("name", checkText(v.name, { required: true, max: limits.name }));
      if (v.placement !== "cv" && !v.logo) e.logo = "Pilih satu logo untuk baris yang tampil di situs";
      if (v.placement !== "site") {
        if (!v.cvGroup) e.cvGroup = "Pilih grup CV";
        put("cvRowLabel", checkText(v.cvRowLabel, { max: limits.cvRowLabel }));
        put("cvRowText", checkText(v.cvRowText, { required: true, max: limits.cvRowText }));
      }
      return e;
    },
  });
  const { values, setValue, errors } = form;
  const showSite = values.placement !== "cv";
  const showCv = values.placement !== "site";
  const cvOnly = values.placement === "cv";
  const title = form.savedItem ? form.savedItem.name : cvOnly ? "Baris khusus CV baru" : "Tech stack baru";
  const saved = form.savedItem;

  const consequences = (
    <>
      {saved?.showInSite && <p>Baris hilang dari grid stack situs.</p>}
      {saved?.showInCv && <p>Baris hilang dari CV.</p>}
    </>
  );

  return (
    <>
      <UnsavedGuard dirty={form.guardDirty} />
      <BackLink to={ADMIN_ROUTES.TECH_STACK} className="mb-4">Tech stack</BackLink>
      <AdminPageHeader title={title} description={cvOnly ? "Baris khusus CV: hanya muncul di CV, tidak di situs publik." : "Logo di grid stack situs, dan opsional baris Skill di CV."} />

      <form
        noValidate
        onSubmit={form.submit}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "s") {
            e.preventDefault();
            e.currentTarget.requestSubmit();
          }
        }}
        className="flex max-w-3xl flex-col gap-6"
      >
        {form.general && <InlineNotice role="alert" tone="error">{form.general}</InlineNotice>}
        <FormErrorSummary errors={errors} labels={LABELS} />

        <FormCard label="Publikasi" title="Status dan tempat tampil">
          <div className="flex flex-col gap-1">
            <SwitchToggle label="Status tampil: Aktif atau Draf" checked={values.isActive} onChange={(v) => setValue("isActive", v)} />
            <p className="text-[13px] text-muted">
              {values.isActive ? "Aktif: tampil di situs (dan CV bila diizinkan)." : "Draf: tidak tampil di situs maupun CV."}
            </p>
          </div>
          <PlacementField value={values.placement} onChange={(v) => setValue("placement", v)} locked={lockPlacement} error={errors.placement} />
          {!form.isNew && (
            <div>
              <Button variant="outline" className="min-h-11" onClick={() => setAskDelete(true)}>
                <TrashIcon size={14} /> {cvOnly ? "Hapus baris" : "Hapus tech stack"}
              </Button>
            </div>
          )}
        </FormCard>

        <FormCard label="Dasar" title="Nama">
          <TextField
            name="name"
            label={cvOnly ? "Nama baris (internal)" : "Nama"}
            required
            autoComplete="off"
            hint={cvOnly ? "Hanya untuk admin. Saran awalan: CV Skill: ..." : "Tampil sebagai nama logo di situs."}
            value={values.name}
            error={errors.name}
            onChange={(e) => setValue("name", e.target.value)}
          />
        </FormCard>

        {showSite && (
          <FormCard label="Logo" title="Logo di situs">
            <TechLogoPicker value={values.logo} allowed={meta.techLogos} error={errors.logo} onChange={(k) => setValue("logo", k)} />
          </FormCard>
        )}

        {showCv && (
          <FormCard label="CV" title="Untuk CV" description="Teks CV terpisah dari situs. Satu baris di bagian Skill pada CV.">
            <InlineNotice>Isi ini masuk ke PDF CV yang bisa dibagikan. Jangan menulis data internal perusahaan.</InlineNotice>
            <RadioOptions
              name="cvGroup"
              label="Grup CV"
              required
              options={meta.enums.cvGroups.map((g) => ({ value: g, label: CV_GROUP_LABELS[g] ?? g }))}
              value={values.cvGroup}
              error={errors.cvGroup}
              onChange={(v) => setValue("cvGroup", v)}
            />
            <TextField
              name="cvRowLabel"
              label="Label baris"
              autoComplete="off"
              hint="Kosongkan untuk grup tanpa label (Backend, Frontend, Tools). Mis. Database: RDBMS, Design, Querying."
              value={values.cvRowLabel}
              error={errors.cvRowLabel}
              onChange={(e) => setValue("cvRowLabel", e.target.value)}
            />
            <TextAreaField
              name="cvRowText"
              label="Teks baris"
              required
              rows={3}
              max={limits.cvRowText}
              hint="Teks polos, mis. PHP (Laravel, CodeIgniter), Node.js (Express, Prisma), Python."
              value={values.cvRowText}
              error={errors.cvRowText}
              onChange={(e) => setValue("cvRowText", e.target.value)}
            />
            <SensitiveNotice text={values.cvRowText} />
            <div className="border-line rounded-xl border border-dashed p-4" aria-label="Pratinjau baris CV" role="group">
              <p className="mb-1 font-mono text-[11px] text-dim">Pratinjau di CV</p>
              <p className="text-[14px] leading-6 text-soft">
                {values.cvRowLabel.trim() && <strong className="text-ink">{values.cvRowLabel.trim()}: </strong>}
                {values.cvRowText.trim() || "(teks baris kosong)"}
              </p>
            </div>
            <p className="text-[13px] text-muted">
              Urutan CV diatur di daftar, lensa CV: <Link className="underline underline-offset-2" to={`${ADMIN_ROUTES.TECH_STACK}?lens=cv`}>Atur di daftar</Link>.
            </p>
          </FormCard>
        )}

        <FormActionBar dirty={form.dirty} isNew={form.isNew} busy={form.busy} cancelTo={ADMIN_ROUTES.TECH_STACK} saveLabel={form.isNew ? "Simpan" : "Simpan perubahan"} />
      </form>

      <DeleteDialog
        open={askDelete}
        title={`Hapus ${saved?.name ?? ""}?`}
        deleteLabel={cvOnly ? "Hapus baris" : "Hapus tech stack"}
        consequences={consequences}
        isActive={saved?.isActive}
        onDelete={form.remove}
        onDeactivate={form.deactivate}
        onClose={() => setAskDelete(false)}
      />
      <ConfirmDialog open={form.pendingConfirm !== null} title="Simpan perubahan ini?" confirmLabel="Simpan" onCancel={form.cancelConfirm} onConfirm={form.confirmSave}>
        {form.pendingConfirm}
      </ConfirmDialog>
    </>
  );
}
