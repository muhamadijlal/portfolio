import { useState } from "react";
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
import { OrderedTextList } from "./OrderedTextList";
import { PeriodField } from "./PeriodField";
import { RadioOptions } from "./RadioOptions";
import { SensitiveNotice } from "./SensitiveNotice";
import { SwitchToggle } from "./SwitchToggle";
import { TextField } from "./TextField";
import { UnsavedGuard } from "./UnsavedGuard";
import { useCollectionItem } from "../hooks/useCollectionItem.js";
import { useItemForm } from "../hooks/useItemForm.js";
import { ADMIN_ROUTES } from "../constants.js";
import { EDUCATION, formatPeriod, splitYm, toApiDates, validatePeriod } from "../lib/period.js";
import { checkText, labelsFor } from "../lib/validation.js";

const KIND_FIELDS = {
  Work: { title: "Jabatan", place: "Perusahaan", location: "Kota/negara (dipakai CV)" },
  Certification: { title: "Judul sertifikasi", place: "Penyelenggara", location: "Kota (situs menampilkan penyelenggara - kota)" },
  Education: { title: "Jurusan", place: "Institusi", location: "Kota, provinsi" },
};
const LABELS = { kind: "Jenis", title: "Judul", place: "Tempat", location: "Lokasi", startDate: "Mulai", endDate: "Selesai", gpa: "IPK", thesis: "Skripsi/Tesis", cvDetails: "Poin CV" };
const CLEAR_ON_CHANGE = {
  kind: ["startDate", "endDate"],
  startMonth: ["startDate", "endDate"],
  startYear: ["startDate", "endDate"],
  endMonth: ["endDate"],
  endYear: ["endDate"],
  ongoing: ["endDate"],
};
const INITIAL = {
  kind: "Work", title: "", place: "", location: "",
  startMonth: "", startYear: "", endMonth: "", endYear: "", ongoing: false,
  gpa: "", thesis: "", cvDetails: [], showInCv: false, isActive: false,
};

function fromItem(dto) {
  const s = splitYm(dto.startDate);
  const e = splitYm(dto.endDate);
  return {
    kind: dto.kind, title: dto.title, place: dto.place, location: dto.location ?? "",
    startMonth: s.month, startYear: s.year, endMonth: e.month, endYear: e.year, ongoing: dto.endDate === null,
    gpa: dto.gpa ?? "", thesis: dto.thesis ?? "", cvDetails: dto.cvDetails ?? [],
    showInCv: dto.showInCv, isActive: dto.isActive,
  };
}

/** Field yang tidak relevan untuk `kind` (IPK/skripsi untuk non-pendidikan, poin CV untuk pendidikan) dikirim kosong. */
function toBody(v) {
  const edu = v.kind === EDUCATION;
  const { startDate, endDate } = toApiDates(v);
  return {
    kind: v.kind,
    title: v.title.trim(),
    place: v.place.trim(),
    location: v.location.trim() || null,
    startDate,
    endDate,
    gpa: edu ? v.gpa.trim() || null : null,
    thesis: edu ? v.thesis.trim() || null : null,
    cvDetails: edu ? [] : v.cvDetails.map((d) => d.trim()),
    isActive: v.isActive,
    showInCv: v.showInCv,
  };
}

function losesVisibility(saved, v) {
  if (saved.isActive && !v.isActive) return "Entri ini akan hilang dari situs dan CV setelah disimpan.";
  if (saved.isActive && saved.showInCv && !v.showInCv) return "Entri ini akan hilang dari CV setelah disimpan.";
  return null;
}

/** Pesan bila mengganti `kind` mengosongkan field yang terisi (field dikosongkan saat disimpan). */
function kindChangeLoses(v, next) {
  if (v.kind === EDUCATION && next !== EDUCATION && (v.gpa.trim() || v.thesis.trim())) return "IPK dan judul skripsi disembunyikan dan dikosongkan saat disimpan.";
  if (v.kind !== EDUCATION && next === EDUCATION && v.cvDetails.some((d) => d.trim())) return "Poin CV disembunyikan dan dikosongkan saat disimpan (pendidikan tidak punya poin).";
  return null;
}

function periodText(v) {
  const { startDate, endDate } = toApiDates(v);
  if (!splitYm(startDate).year) return "(belum lengkap)";
  if (!v.ongoing && !splitYm(endDate).year) return "(belum lengkap)";
  return formatPeriod(v.kind, startDate, endDate);
}

/** Halaman form journey: `/admin/journey/new` dan `/admin/journey/:id`. Field berubah menurut `kind`. */
export function JourneyForm({ id }) {
  const { status, item, meta, error, reload } = useCollectionItem("journey", id);
  if (status !== "ready") {
    return (
      <>
        <BackLink to={ADMIN_ROUTES.JOURNEY}>Perjalanan</BackLink>
        <AdminPageHeader title="Perjalanan" />
        <LoadState status={status} error={error} what="entri perjalanan" onRetry={reload} />
      </>
    );
  }
  return <JourneyFormBody item={item} meta={meta} />;
}

function JourneyFormBody({ item, meta }) {
  const limits = meta.limits.journey;
  const [askDelete, setAskDelete] = useState(false);
  const [pendingKind, setPendingKind] = useState(null);
  const form = useItemForm({
    entity: "journey",
    item,
    initial: INITIAL,
    fromItem,
    toBody,
    clearOnChange: CLEAR_ON_CHANGE,
    losesVisibility,
    listPath: ADMIN_ROUTES.JOURNEY,
    editPath: (newId) => `${ADMIN_ROUTES.JOURNEY}/${newId}`,
    savedMessage: "Entri perjalanan disimpan",
    deletedMessage: (v) => `${v.title} dihapus`,
    validate(v) {
      const e = {};
      const put = (k, msg) => msg && (e[k] = msg);
      put("title", checkText(v.title, { required: true, max: limits.title }));
      put("place", checkText(v.place, { required: true, max: limits.place }));
      put("location", checkText(v.location, { max: limits.location }));
      Object.assign(e, validatePeriod(v));
      if (v.kind === EDUCATION) {
        put("gpa", checkText(v.gpa, { max: limits.gpa }));
        put("thesis", checkText(v.thesis, { max: limits.thesis }));
      } else {
        if (v.cvDetails.length > limits.cvDetailsMax) e.cvDetails = `Maksimal ${limits.cvDetailsMax} poin`;
        v.cvDetails.forEach((d, i) => put(`cvDetails.${i}`, checkText(d, { required: true, max: limits.cvDetailItem })));
      }
      return e;
    },
  });
  const { values, setValue, errors } = form;
  const edu = values.kind === EDUCATION;
  const names = KIND_FIELDS[values.kind] ?? KIND_FIELDS.Work;
  const saved = form.savedItem;
  const period = periodText(values);

  const detailErrors = {};
  for (const [key, msg] of Object.entries(errors)) {
    const m = /^cvDetails\.(\d+)$/.exec(key);
    if (m) detailErrors[Number(m[1])] = msg;
  }

  function changeKind(next) {
    if (next === values.kind) return;
    const loses = kindChangeLoses(values, next);
    if (loses) setPendingKind({ next, loses });
    else setValue("kind", next);
  }

  return (
    <>
      <UnsavedGuard dirty={form.guardDirty} />
      <BackLink to={ADMIN_ROUTES.JOURNEY} className="mb-4">Perjalanan</BackLink>
      <AdminPageHeader title={saved ? saved.title : "Entri perjalanan baru"} description="Urutan di situs diatur di daftar. Urutan CV mengikuti tanggal mulai terbaru." />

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
        <FormErrorSummary errors={errors} labels={labelsFor(errors, LABELS, { cvDetails: "Poin CV" })} />

        <FormCard label="Publikasi" title="Status">
          <div className="flex flex-col gap-1">
            <SwitchToggle label="Status tampil: Aktif atau Draf" checked={values.isActive} onChange={(v) => setValue("isActive", v)} />
            <p className="text-[13px] text-muted">{values.isActive ? "Aktif: tampil di situs." : "Draf: tidak tampil di situs maupun CV."}</p>
          </div>
          <div className="flex flex-col gap-1">
            <SwitchToggle label="Masukkan ke CV" checked={values.showInCv} onText="Di CV" offText="Tidak di CV" onChange={(v) => setValue("showInCv", v)} />
            <p className="text-[13px] text-muted">Masukkan ke CV: entri tampil di CV (hanya bila Aktif).</p>
          </div>
          {!form.isNew && (
            <div>
              <Button variant="outline" className="min-h-11" onClick={() => setAskDelete(true)}><TrashIcon size={14} /> Hapus entri</Button>
            </div>
          )}
        </FormCard>

        <FormCard label="Dasar" title="Informasi dasar">
          <RadioOptions
            name="kind"
            label="Jenis"
            required
            options={meta.enums.journeyKinds.map((k) => ({ value: k, label: k }))}
            value={values.kind}
            error={errors.kind}
            onChange={changeKind}
          />
          <TextField name="title" label={names.title} required autoComplete="off" value={values.title} error={errors.title} onChange={(e) => setValue("title", e.target.value)} />
          <TextField name="place" label={names.place} required autoComplete="off" value={values.place} error={errors.place} onChange={(e) => setValue("place", e.target.value)} />
          <TextField name="location" label={names.location} autoComplete="off" value={values.location} error={errors.location} onChange={(e) => setValue("location", e.target.value)} />
        </FormCard>

        <FormCard label="Periode" title="Periode">
          <PeriodField kind={values.kind} values={values} setValue={setValue} errors={errors} />
          <div className="border-line rounded-xl border border-dashed p-4 text-[14px] leading-6 text-soft" role="group" aria-label="Pratinjau periode">
            <p>Di situs: <span className="font-mono">{period}</span></p>
            <p>Di CV: <span className="font-mono">{period}</span></p>
          </div>
        </FormCard>

        {edu && (
          <FormCard label="Pendidikan" title="Detail pendidikan">
            <TextField name="gpa" label="IPK" autoComplete="off" hint="Teks, mis. 3.70." value={values.gpa} error={errors.gpa} onChange={(e) => setValue("gpa", e.target.value)} />
            <TextField name="thesis" label="Judul skripsi/tesis" autoComplete="off" hint={'Judul saja; "Thesis & Journal:" ditambahkan oleh template CV.'} value={values.thesis} error={errors.thesis} onChange={(e) => setValue("thesis", e.target.value)} />
            <p className="text-[13px] text-muted">Judul di situs: {values.title.trim() || "(judul)"}{values.gpa.trim() ? ` - GPA ${values.gpa.trim()}` : ""}</p>
          </FormCard>
        )}

        {values.showInCv && (
          <FormCard label="CV" title="Untuk CV" description={edu ? "Pendidikan di CV tidak memiliki poin." : "Poin pencapaian khusus CV."}>
            {!edu && (
              <>
                <InlineNotice>Isi ini masuk ke PDF CV yang bisa dibagikan. Jangan menulis data internal perusahaan.</InlineNotice>
                <OrderedTextList
                  name="cvDetails"
                  label="Poin CV"
                  itemLabel="Poin"
                  max={limits.cvDetailsMax}
                  addLabel="Tambah poin"
                  hint="Satu poin satu baris. Urutan di sini = urutan di CV."
                  items={values.cvDetails}
                  errors={detailErrors}
                  listError={errors.cvDetails}
                  onChange={(next) => setValue("cvDetails", next)}
                />
                <SensitiveNotice text={values.cvDetails.join("\n")} />
              </>
            )}
            <div className="border-line rounded-xl border border-dashed p-4" role="group" aria-label="Pratinjau baris CV">
              <p className="mb-1 font-mono text-[11px] text-dim">Pratinjau di CV</p>
              <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-[14px] text-ink">
                <strong>{values.title.trim() || "(judul)"}</strong>
                <span className="font-mono text-[12px] text-soft">{period}</span>
              </p>
              <p className="text-[13px] text-soft">{[values.place.trim(), values.location.trim()].filter(Boolean).join(" | ") || "(tempat)"}</p>
              {!edu && values.cvDetails.some((d) => d.trim()) && (
                <ul className="mt-2 list-disc pl-5 text-[13px] leading-6 text-soft">
                  {values.cvDetails.filter((d) => d.trim()).map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              )}
              {edu && values.thesis.trim() && <p className="mt-2 text-[13px] text-soft">Thesis &amp; Journal: {values.thesis.trim()}</p>}
            </div>
          </FormCard>
        )}

        <FormActionBar dirty={form.dirty} isNew={form.isNew} busy={form.busy} cancelTo={ADMIN_ROUTES.JOURNEY} saveLabel={form.isNew ? "Simpan" : "Simpan perubahan"} />
      </form>

      <DeleteDialog
        open={askDelete}
        title={`Hapus ${saved?.title ?? ""}?`}
        deleteLabel="Hapus entri"
        consequences={<><p>Entri hilang dari situs.</p>{saved?.showInCv && <p>Entri hilang dari CV.</p>}</>}
        isActive={saved?.isActive}
        onDelete={form.remove}
        onDeactivate={form.deactivate}
        onClose={() => setAskDelete(false)}
      />
      <ConfirmDialog open={form.pendingConfirm !== null} title="Simpan perubahan ini?" confirmLabel="Simpan" onCancel={form.cancelConfirm} onConfirm={form.confirmSave}>
        {form.pendingConfirm}
      </ConfirmDialog>
      <ConfirmDialog
        open={pendingKind !== null}
        title="Ganti jenis entri?"
        confirmLabel="Ganti jenis"
        onCancel={() => setPendingKind(null)}
        onConfirm={() => {
          setValue("kind", pendingKind.next);
          setPendingKind(null);
        }}
      >
        Beberapa field akan disembunyikan. {pendingKind?.loses}
      </ConfirmDialog>
    </>
  );
}
