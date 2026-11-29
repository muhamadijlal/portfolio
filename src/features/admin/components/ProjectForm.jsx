import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BackLink } from "@/components/common/BackLink";
import { Button } from "@/components/common/Button";
import { ImageFrame } from "@/components/common/ImageFrame";
import { TrashIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";
import { AdminPageHeader } from "./AdminPageHeader";
import { ConfirmDialog } from "./ConfirmDialog";
import { DeleteDialog } from "./DeleteDialog";
import { FormActionBar } from "./FormActionBar";
import { FormCard } from "./FormCard";
import { FormErrorSummary } from "./FormErrorSummary";
import { ImageUploadField } from "./ImageUploadField";
import { InlineNotice } from "./InlineNotice";
import { LinkListField } from "./LinkListField";
import { LoadState } from "./LoadState";
import { OrderedTextList } from "./OrderedTextList";
import { PlacementField } from "./PlacementField";
import { ProjectCardPreview } from "./ProjectCardPreview";
import { RadioOptions } from "./RadioOptions";
import { SensitiveNotice } from "./SensitiveNotice";
import { SwitchToggle } from "./SwitchToggle";
import { TagInput } from "./TagInput";
import { TextAreaField } from "./TextAreaField";
import { TextField } from "./TextField";
import { UnsavedGuard } from "./UnsavedGuard";
import { useCollectionItem } from "../hooks/useCollectionItem.js";
import { useItemForm } from "../hooks/useItemForm.js";
import { ADMIN_ROUTES } from "../constants.js";
import {
  CV_SECTION_LABELS, EMPTY_PROJECT, PROJECT_TYPE_LABELS, SIZE_LABELS, TONE_LABELS,
  cvPreviewText, fromProject, indexedErrors, linkErrors, projectErrorLabels, projectLosesVisibility, slugify, toProjectBody, validateProject,
} from "../lib/projects.js";

const ERROR_KEY_MAP = { showInSite: "placement", showInCv: "placement" };
const LABELS = {
  title: "Judul", slug: "Slug", category: "Kategori", type: "Tipe", year: "Tahun", summary: "Ringkasan", stack: "Stack", tone: "Tone", size: "Ukuran",
  isFeatured: "Unggulan", image: "Gambar", role: "Peran", overview: "Gambaran", challenge: "Tantangan", solution: "Solusi", highlights: "Sorotan", links: "Tautan",
  placement: "Tempat tampil", cvSection: "Bagian CV", cvTitle: "Judul CV", cvDescription: "Deskripsi CV",
};

/** Halaman form proyek: `/admin/projects/new` (opsional `?mode=cv`) dan `/admin/projects/:id`. */
export function ProjectForm({ id }) {
  const { status, item, meta, error, reload } = useCollectionItem("projects", id);
  const [params] = useSearchParams();
  const cvMode = params.get("mode") === "cv";

  if (status !== "ready") {
    return (
      <>
        <BackLink to={ADMIN_ROUTES.PROJECTS}>Proyek</BackLink>
        <AdminPageHeader title="Proyek" />
        <LoadState status={status} error={error} what="proyek" onRetry={reload} />
      </>
    );
  }
  return <ProjectFormBody item={item} meta={meta} cvMode={cvMode} />;
}

function ToneOptions({ value, onChange, options, error }) {
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? "tone-err" : undefined}>
      <legend className="text-[13px] text-soft">Tone <span className="text-muted">(wajib)</span></legend>
      <div className="flex flex-wrap gap-2">
        {options.map((t, i) => (
          <label
            key={t}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border py-1 pr-4 pl-1.5 text-[14px] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
              value === t ? "border-ink bg-raised text-ink" : "border-line-strong text-soft hover:border-ink hover:text-ink",
            )}
          >
            <ImageFrame tone={t} zoomOnHover={false} className="size-7 rounded-full" />
            <input id={i === 0 ? "field-tone" : undefined} type="radio" name="tone" value={t} checked={value === t} onChange={() => onChange(t)} className="sr-only" />
            {TONE_LABELS[t] ?? t}
          </label>
        ))}
      </div>
      {error && <p id="tone-err" className="text-[13px] text-ink">Error: {error}</p>}
    </fieldset>
  );
}

function ProjectFormBody({ item, meta, cvMode }) {
  const limits = meta.limits.project;
  const lockPlacement = !item && cvMode;
  const [askDelete, setAskDelete] = useState(false);
  const [uploading, setUploading] = useState(false);
  const slugTouched = useRef(Boolean(item?.slug));
  const form = useItemForm({
    entity: "projects",
    item,
    initial: { ...EMPTY_PROJECT, placement: cvMode ? "cv" : "site" },
    fromItem: fromProject,
    toBody: toProjectBody,
    errorKeyMap: ERROR_KEY_MAP,
    losesVisibility: projectLosesVisibility,
    listPath: ADMIN_ROUTES.PROJECTS,
    editPath: (newId) => `${ADMIN_ROUTES.PROJECTS}/${newId}`,
    savedMessage: "Proyek disimpan",
    deletedMessage: (v) => `${v.title} dihapus`,
    validate: (v) => validateProject(v, limits),
  });
  const { values, setValue, errors } = form;
  const saved = form.savedItem;
  const showSite = values.placement !== "cv";
  const showCv = values.placement !== "site";
  const cvOnly = values.placement === "cv";
  const slugLocked = Boolean(saved?.isActive);
  const title = saved ? saved.title : cvOnly ? "Butir khusus CV baru" : "Proyek baru";

  function changeTitle(v) {
    setValue("title", v);
    if (!slugTouched.current && !slugLocked && showSite) setValue("slug", slugify(v, limits.slug));
  }

  function changePlacement(next) {
    setValue("placement", next);
    if (next !== "cv" && !slugTouched.current && !slugLocked && !values.slug.trim()) setValue("slug", slugify(values.title, limits.slug));
    if (next !== "site" && !values.cvTitle.trim() && values.title.trim()) setValue("cvTitle", values.title.trim());
  }

  const consequences = (
    <>
      {saved?.showInSite && <p>Kartu dan halaman detail hilang dari situs.</p>}
      {saved?.showInCv && <p>Butir hilang dari CV.</p>}
    </>
  );
  const deleteLabel = cvOnly ? "Hapus butir" : "Hapus proyek";

  return (
    <>
      <UnsavedGuard dirty={form.guardDirty} />
      <BackLink to={ADMIN_ROUTES.PROJECTS} className="mb-4">Proyek</BackLink>
      <AdminPageHeader
        title={title}
        description={cvOnly ? "Butir khusus CV: hanya muncul di CV, tidak di situs publik." : "Kartu proyek, halaman detail, dan opsional butir di CV."}
      />

      <form
        noValidate
        onSubmit={(e) => {
          if (uploading) {
            e.preventDefault(); // tunggu unggahan selesai agar gambar baru ikut tersimpan
            return;
          }
          form.submit(e);
        }}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "s") {
            e.preventDefault();
            e.currentTarget.requestSubmit();
          }
        }}
        className="flex max-w-3xl flex-col gap-6"
      >
        {form.general && <InlineNotice role="alert" tone="error">{form.general}</InlineNotice>}
        <FormErrorSummary errors={errors} labels={projectErrorLabels(errors, LABELS)} />
        {uploading && <InlineNotice>Gambar sedang diunggah. Tunggu selesai sebelum menyimpan.</InlineNotice>}

        <FormCard label="Publikasi" title="Status dan tempat tampil">
          {cvOnly && (
            <InlineNotice>
              Butir khusus CV: hanya muncul di CV, tidak di situs publik. Butir gabungan: buat baris ini, lalu matikan Di CV pada proyek-proyek asalnya.
            </InlineNotice>
          )}
          <div className="flex flex-col gap-1">
            <SwitchToggle label="Status tampil: Aktif atau Draf" checked={values.isActive} onChange={(v) => setValue("isActive", v)} />
            <p className="text-[13px] text-muted">
              {values.isActive ? "Aktif: tampil di situs (dan CV bila diizinkan)." : "Draf: tidak tampil di situs maupun CV."}
            </p>
          </div>
          <PlacementField value={values.placement} onChange={changePlacement} locked={lockPlacement} error={errors.placement} />
          {saved?.slug && saved.showInSite && saved.isActive && (
            <p className="text-[13px]">
              <a href={`/projects/${saved.slug}`} target="_blank" rel="noreferrer" className="underline underline-offset-2">Lihat di situs</a>
            </p>
          )}
          {!form.isNew && (
            <div>
              <Button variant="outline" className="min-h-11" onClick={() => setAskDelete(true)}>
                <TrashIcon size={14} /> {deleteLabel}
              </Button>
            </div>
          )}
        </FormCard>

        <FormCard label="Dasar" title={cvOnly ? "Judul" : "Informasi dasar"}>
          <TextField
            name="title"
            label={cvOnly ? "Judul (internal)" : "Judul"}
            required
            autoComplete="off"
            hint={cvOnly ? "Nama butir untuk admin. Judul yang tampil di CV diisi di bagian Untuk CV." : undefined}
            value={values.title}
            error={errors.title}
            onChange={(e) => changeTitle(e.target.value)}
          />
          {showSite && (
            <>
              <TextField
                name="slug"
                label="Slug"
                required
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                readOnly={slugLocked}
                hint={
                  slugLocked
                    ? "Slug terkunci karena proyek Aktif. Nonaktifkan dulu (simpan sebagai draf) untuk mengubahnya. URL lama akan 404."
                    : `Saran otomatis dari judul sampai Anda mengubahnya. URL: /projects/${values.slug.trim() || "<slug>"}`
                }
                value={values.slug}
                error={errors.slug}
                onChange={(e) => {
                  slugTouched.current = true;
                  setValue("slug", e.target.value);
                }}
              />
              <TextField name="category" label="Kategori" required autoComplete="off" hint="Teks bebas, mis. Platform." value={values.category} error={errors.category} onChange={(e) => setValue("category", e.target.value)} />
              <RadioOptions
                name="type"
                label="Tipe"
                required
                options={meta.enums.projectTypes.map((t) => ({ value: t, label: PROJECT_TYPE_LABELS[t] ?? t }))}
                value={values.type}
                error={errors.type}
                onChange={(v) => setValue("type", v)}
              />
              <TextField name="year" label="Tahun" required autoComplete="off" hint='Teks pendek, mis. "2024" atau "2023-2024".' value={values.year} error={errors.year} onChange={(e) => setValue("year", e.target.value)} />
              <TextAreaField name="summary" label="Ringkasan" required rows={3} max={limits.summary} value={values.summary} error={errors.summary} onChange={(e) => setValue("summary", e.target.value)} />
              <TagInput
                name="stack"
                label="Stack"
                itemLabel="teknologi"
                hint='Teks bebas, mis. "Laravel 12", "Java (Ant)". Enter atau koma menambah.'
                items={values.stack}
                max={limits.stackMax}
                maxItemLength={limits.stackItem}
                error={errors.stack}
                errors={indexedErrors(errors, "stack")}
                onChange={(next) => setValue("stack", next)}
              />
            </>
          )}
        </FormCard>

        {showSite && (
          <FormCard label="Tampilan" title="Kartu di Selected Work">
            <ToneOptions value={values.tone} onChange={(t) => setValue("tone", t)} options={meta.enums.tones} error={errors.tone} />
            <RadioOptions
              name="size"
              label="Ukuran"
              required
              hint="Berpasangan dengan kartu di sebelahnya di Selected Work."
              options={meta.enums.sizes.map((s) => ({ value: s, label: SIZE_LABELS[s] ?? s }))}
              value={values.size}
              error={errors.size}
              onChange={(v) => setValue("size", v)}
            />
            <div className="flex flex-col gap-1">
              <SwitchToggle id="field-isFeatured" label="Unggulan" checked={values.isFeatured} onText="Unggulan" offText="Biasa" onChange={(v) => setValue("isFeatured", v)} />
              <p className="text-[13px] text-muted">Proyek unggulan masuk bagian Selected Work di beranda.</p>
              {errors.isFeatured && <p className="text-[13px] text-ink">Error: {errors.isFeatured}</p>}
            </div>
          </FormCard>
        )}

        {showSite && (
          <FormCard label="Gambar" title="Gambar proyek">
            <ImageUploadField
              name="image"
              label="Gambar kartu"
              value={values.image}
              alt={values.title}
              tone={values.tone}
              error={errors.image}
              previewClassName="aspect-[16/10] w-64"
              hint="Opsional. Tanpa gambar, kartu memakai placeholder bernada tone. Unggah bukan simpan: gambar ikut tersimpan saat Simpan."
              onChange={(url) => setValue("image", url)}
              onUploadingChange={setUploading}
            />
            {values.image && (
              <div>
                <Button variant="outline" size="sm" className="min-h-11" onClick={() => setValue("image", "")}>Hapus gambar</Button>
              </div>
            )}
            <ProjectCardPreview title={values.title} category={values.category} year={values.year} tone={values.tone} image={values.image} slug={values.slug.trim()} />
          </FormCard>
        )}

        {showSite && (
          <FormCard label="Detail" title="Halaman detail proyek" description="Teks di bawah tampil publik di halaman detail proyek.">
            <InlineNotice>Jangan menulis info internal perusahaan: nama klien yang dirahasiakan, alamat server atau IP, nama host internal, kredensial.</InlineNotice>
            <TextField name="role" label="Peran" autoComplete="off" value={values.role} error={errors.role} onChange={(e) => setValue("role", e.target.value)} />
            <TextAreaField name="overview" label="Gambaran" rows={5} max={limits.overview} value={values.overview} error={errors.overview} onChange={(e) => setValue("overview", e.target.value)} />
            <TextAreaField name="challenge" label="Tantangan" rows={5} max={limits.challenge} value={values.challenge} error={errors.challenge} onChange={(e) => setValue("challenge", e.target.value)} />
            <TextAreaField name="solution" label="Solusi" rows={5} max={limits.solution} value={values.solution} error={errors.solution} onChange={(e) => setValue("solution", e.target.value)} />
            <SensitiveNotice text={[values.role, values.overview, values.challenge, values.solution].join("\n")} />
            <OrderedTextList
              name="highlights"
              label="Sorotan"
              itemLabel="Butir"
              addLabel="Tambah butir"
              max={limits.highlightsMax}
              hint={`Satu butir satu baris, maksimal ${limits.highlightItem} karakter.`}
              items={values.highlights}
              errors={indexedErrors(errors, "highlights")}
              listError={errors.highlights}
              onChange={(next) => setValue("highlights", next)}
            />
            <SensitiveNotice text={values.highlights.join("\n")} />
            <LinkListField
              name="links"
              label="Tautan"
              max={limits.linksMax}
              hint="URL harus diawali https:// atau http://."
              items={values.links}
              errors={linkErrors(errors)}
              listError={errors.links}
              onChange={(next) => setValue("links", next)}
            />
          </FormCard>
        )}

        {showCv && (
          <FormCard label="CV" title="Untuk CV" description="Teks CV terpisah dari teks situs (paragraf lebih panjang, teknologi di dalam kalimat).">
            <InlineNotice>Isi ini masuk ke PDF CV yang bisa dibagikan. Jangan menulis data internal perusahaan.</InlineNotice>
            <RadioOptions
              name="cvSection"
              label="Bagian CV"
              required
              options={meta.enums.cvSections.map((s) => ({ value: s, label: CV_SECTION_LABELS[s] ?? s }))}
              value={values.cvSection}
              error={errors.cvSection}
              onChange={(v) => setValue("cvSection", v)}
            />
            <TextField
              name="cvTitle"
              label="Judul CV"
              required
              autoComplete="off"
              hint="Tanpa titik atau tanda hubung di akhir; template CV menambah pemisah."
              value={values.cvTitle}
              error={errors.cvTitle}
              onChange={(e) => setValue("cvTitle", e.target.value)}
            />
            <TextAreaField
              name="cvDescription"
              label="Deskripsi CV"
              required={values.cvSection !== "EARLIER"}
              rows={5}
              max={limits.cvDescription}
              hint="Teks polos. Wajib kecuali untuk bagian Earlier projects."
              value={values.cvDescription}
              error={errors.cvDescription}
              onChange={(e) => setValue("cvDescription", e.target.value)}
            />
            <SensitiveNotice text={`${values.cvTitle}\n${values.cvDescription}`} />
            <div className="border-line rounded-xl border border-dashed p-4" role="group" aria-label="Pratinjau butir CV">
              <p className="mb-1 font-mono text-[11px] text-dim">Pratinjau di CV (perkiraan)</p>
              <p className="text-[14px] leading-6 text-soft">{cvPreviewText(values) || "(judul CV kosong)"}</p>
            </div>
            <p className="text-[13px] text-muted">
              Urutan CV diatur di daftar, lensa CV: <Link className="underline underline-offset-2" to={`${ADMIN_ROUTES.PROJECTS}?lens=cv`}>Atur di daftar proyek</Link>.
            </p>
          </FormCard>
        )}

        <FormActionBar dirty={form.dirty} isNew={form.isNew} busy={form.busy} cancelTo={ADMIN_ROUTES.PROJECTS} saveLabel={form.isNew ? (values.isActive ? "Simpan" : "Simpan draf") : "Simpan perubahan"} />
      </form>

      <DeleteDialog
        open={askDelete}
        title={`Hapus ${saved?.title ?? ""}?`}
        deleteLabel={deleteLabel}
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
