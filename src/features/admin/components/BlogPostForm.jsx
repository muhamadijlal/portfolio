import { lazy, Suspense, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import { BackLink } from "@/components/common/BackLink";
import { AdminButton } from "./AdminButton";
import { FilterChips } from "@/components/common/FilterChips";
import { TrashIcon } from "@/components/common/Icons";
import { formatDate } from "@/lib/formatDate";
import { toPost } from "@/constants/routes";
import { AdminPageHeader } from "./AdminPageHeader";
import { ConfirmDialog } from "./ConfirmDialog";
import { DeleteDialog } from "./DeleteDialog";
import { FormActionBar } from "./FormActionBar";
import { FormCard } from "./FormCard";
import { FormErrorSummary } from "./FormErrorSummary";
import { ImageUploadField } from "./ImageUploadField";
import { InlineNotice } from "./InlineNotice";
import { LoadState } from "./LoadState";
import { PostPreview } from "./PostPreview";
import { RadioOptions } from "./RadioOptions";
import { SelectField } from "./SelectField";
import { SwitchToggle } from "./SwitchToggle";
import { TextAreaField } from "./TextAreaField";
import { TextField } from "./TextField";
import { UnsavedGuard } from "./UnsavedGuard";
import { useBlogCategories } from "../hooks/useBlogCategories.js";
import { useCollectionItem } from "../hooks/useCollectionItem.js";
import { useItemForm } from "../hooks/useItemForm.js";
import { ADMIN_ROUTES } from "../constants.js";
import { EMPTY_POST, blockIndexOf, fromPost, postErrorLabels, postVisibilityChange, toPostBody, validatePost } from "../lib/blogPosts.js";
import { slugify } from "../lib/slug.js";

// Editor TipTap dimuat lazy: hanya diunduh saat form artikel dibuka (tidak membesarkan chunk admin awal).
const ArticleEditor = lazy(() => import("./editor/ArticleEditor").then((m) => ({ default: m.ArticleEditor })));

const TABS = [
  { id: "edit", label: "Edit" },
  { id: "preview", label: "Pratinjau" },
];
const EDIT_PANEL = "post-edit-panel";
const PREVIEW_PANEL = "post-preview-panel";

/** Halaman form tulisan: `/admin/blog/new` dan `/admin/blog/:id`. */
export function BlogPostForm({ id }) {
  const { status, item, meta, error, reload } = useCollectionItem("blogPosts", id);
  const cats = useBlogCategories();
  const header = (
    <>
      <BackLink to={ADMIN_ROUTES.BLOG}>Tulisan</BackLink>
      <AdminPageHeader title="Tulisan" />
    </>
  );
  if (status !== "ready") {
    return (
      <>
        {header}
        <LoadState status={status} error={error} what="tulisan" onRetry={reload} />
      </>
    );
  }
  if (cats.status !== "ready") {
    return (
      <>
        {header}
        <LoadState status={cats.status} error={cats.error} what="kategori" onRetry={cats.reload} />
      </>
    );
  }
  return <BlogPostFormBody item={item} meta={meta} categories={cats.categories} />;
}

function BlogPostFormBody({ item, meta, categories }) {
  const limits = meta.limits.blogPost;
  const blog = meta.limits.blog;
  const languages = meta.codeLanguages;
  const ctx = { post: limits, blog, langs: languages.map((l) => l.value) };
  const [tab, setTab] = useState("edit");
  const [askDelete, setAskDelete] = useState(false);
  const [uploads, setUploads] = useState(0);
  const slugTouched = useRef(Boolean(item?.slug));
  const editorRef = useRef(null);

  const form = useItemForm({
    entity: "blogPosts",
    item,
    initial: EMPTY_POST,
    fromItem: fromPost,
    toBody: toPostBody,
    losesVisibility: postVisibilityChange,
    listPath: ADMIN_ROUTES.BLOG,
    editPath: (newId) => `${ADMIN_ROUTES.BLOG}/${newId}`,
    savedMessage: "Tulisan disimpan",
    deletedMessage: (v) => `${v.title} dihapus`,
    validate: (v) => validatePost(v, ctx),
  });
  const { values, setValue, errors } = form;
  const saved = form.savedItem;
  const slugLocked = Boolean(saved?.isActive);
  const categoryName = categories.find((c) => String(c.id) === values.categoryId)?.name ?? "";
  const toneOptions = meta.enums.tones.map((t) => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) }));

  function changeTitle(v) {
    setValue("title", v);
    if (!slugTouched.current && !slugLocked) setValue("slug", slugify(v, limits.slug));
  }

  function submit(e) {
    e.preventDefault();
    if (uploads > 0) return;
    // Pesan error dan fokus ada di tab Edit; pindah dulu agar field bisa difokus.
    if (tab !== "edit") flushSync(() => setTab("edit"));
    form.submit(e);
  }

  function fixBlock(index, key) {
    flushSync(() => setTab("edit"));
    editorRef.current?.focusBlock(index, key);
  }

  // Error blok (content.<i>...) tampil di ringkasan editor; sisanya di ringkasan form di atas.
  const blockErrors = Object.fromEntries(Object.entries(errors).filter(([k]) => blockIndexOf(k) !== null));
  const pageErrors = Object.fromEntries(Object.entries(errors).filter(([k]) => blockIndexOf(k) === null));
  const errorLabels = postErrorLabels(errors, values.content);

  return (
    <>
      <UnsavedGuard dirty={form.guardDirty} />
      <BackLink to={ADMIN_ROUTES.BLOG} className="mb-4">Tulisan</BackLink>
      <AdminPageHeader title={saved ? saved.title : "Tulisan baru"} description="Tulisan aktif tampil di blog publik; draf tidak." />

      <form
        noValidate
        onSubmit={submit}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "s") {
            e.preventDefault();
            e.currentTarget.requestSubmit();
          }
        }}
        className="flex max-w-3xl flex-col gap-6"
      >
        {form.general && <InlineNotice role="alert" tone="error">{form.general}</InlineNotice>}
        <FormErrorSummary errors={pageErrors} labels={errorLabels} />
        {uploads > 0 && <InlineNotice>Gambar sedang diunggah. Tunggu selesai sebelum menyimpan.</InlineNotice>}

        <FormCard label="Publikasi" title="Status">
          <div className="flex flex-col gap-1">
            <SwitchToggle label="Status tulisan: Aktif atau Draf" checked={values.isActive} onChange={(v) => setValue("isActive", v)} />
            <p className="text-[13px] text-muted">
              {values.isActive ? "Aktif: tampil di blog publik (wajib punya minimal satu blok)." : "Draf: tidak tampil di situs publik."}
            </p>
            {errors.isActive && <p className="text-[13px] text-ink">Error: {errors.isActive}</p>}
          </div>
          <TextField
            name="publishedAt"
            label="Tanggal terbit"
            readOnly
            value={saved?.publishedAt ? `Diterbitkan ${formatDate(saved.publishedAt.slice(0, 10))}` : "Belum pernah diterbitkan"}
            hint="Dicatat otomatis saat pertama kali diaktifkan; tidak berubah saat ditarik dan diaktifkan lagi."
            tabIndex={-1}
          />
          {saved?.isActive && (
            <p className="text-[14px]">
              <a href={toPost(saved.slug)} target="_blank" rel="noreferrer" className="underline underline-offset-4">Lihat di situs</a>
            </p>
          )}
          {!form.isNew && (
            <div>
              <AdminButton variant="outline" onClick={() => setAskDelete(true)}><TrashIcon size={14} /> Hapus tulisan</AdminButton>
            </div>
          )}
        </FormCard>

        <FormCard label="Dasar" title="Informasi dasar">
          <TextField name="title" label="Judul" required autoComplete="off" value={values.title} error={errors.title} onChange={(e) => changeTitle(e.target.value)} />
          <TextField
            name="slug"
            label="Slug"
            required
            autoComplete="off"
            spellCheck={false}
            readOnly={slugLocked}
            hint={slugLocked ? "Slug terkunci selama tulisan aktif. Tarik dari situs dulu bila perlu mengubahnya." : "Dipakai pada alamat tulisan (/blog/slug). Terkunci setelah tulisan diaktifkan."}
            value={values.slug}
            error={errors.slug}
            onChange={(e) => {
              slugTouched.current = true;
              setValue("slug", e.target.value);
            }}
          />
          <TextAreaField name="excerpt" label="Ringkasan" required rows={3} max={limits.excerpt} value={values.excerpt} error={errors.excerpt} onChange={(e) => setValue("excerpt", e.target.value)} />
          <SelectField
            name="categoryId"
            label="Kategori"
            required
            placeholder="Pilih kategori"
            options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
            value={values.categoryId}
            error={errors.categoryId}
            hint={
              categories.length === 0 ? (
                <>Belum ada kategori. <Link to={ADMIN_ROUTES.BLOG_CATEGORIES} className="underline underline-offset-2">Kelola kategori</Link> dulu.</>
              ) : undefined
            }
            onChange={(v) => setValue("categoryId", v)}
          />
          <RadioOptions name="tone" label="Tone (warna placeholder bila cover kosong)" required options={toneOptions} value={values.tone} error={errors.tone} onChange={(v) => setValue("tone", v)} />
          <div className="flex flex-col gap-3">
            <ImageUploadField
              name="coverImage"
              label="Cover (opsional)"
              value={values.coverImage || null}
              alt={values.title}
              tone={values.tone}
              error={errors.coverImage}
              previewClassName="aspect-[16/9] w-64"
              onChange={(url) => setValue("coverImage", url)}
              onUploadingChange={(u) => setUploads((n) => Math.max(0, n + (u ? 1 : -1)))}
            />
            {values.coverImage && (
              <div>
                <AdminButton variant="outline" onClick={() => setValue("coverImage", "")}>Hapus cover</AdminButton>
              </div>
            )}
          </div>
          <TextField
            name="readingMinutes"
            label="Menit baca"
            readOnly
            tabIndex={-1}
            value={saved ? `${saved.readingMinutes} menit (dihitung otomatis saat simpan)` : "Dihitung otomatis saat disimpan"}
          />
        </FormCard>

        <FormCard label="Isi" title="Isi artikel">
          <FilterChips size="adm" label="Mode isi artikel" items={TABS} activeId={tab} onSelect={setTab} />
          {errors.content && (
            <p id="field-content" tabIndex={-1} className="text-[13px] text-ink focus:outline-none">Error: {errors.content}</p>
          )}
          <div id={EDIT_PANEL} hidden={tab !== "edit"}>
            <BlockErrorSummary errors={blockErrors} labels={errorLabels} onSelect={fixBlock} />
            <Suspense fallback={<p className="text-[15px] text-soft">Memuat editor...</p>}>
              <ArticleEditor
                ref={editorRef}
                blocks={values.content}
                onChange={(next) => setValue("content", next)}
                errors={blockErrors}
                blog={blog}
                languages={languages}
                onUploadingChange={(u) => setUploads((n) => Math.max(0, n + (u ? 1 : -1)))}
              />
            </Suspense>
          </div>
          <div id={PREVIEW_PANEL} hidden={tab !== "preview"}>
            <PostPreview values={values} categoryName={categoryName} saved={saved} ctx={ctx} onFix={(i) => fixBlock(i)} />
          </div>
        </FormCard>

        <FormActionBar dirty={form.dirty} isNew={form.isNew} busy={form.busy} cancelTo={ADMIN_ROUTES.BLOG} saveLabel={form.isNew ? "Simpan" : "Simpan perubahan"} />
      </form>

      <DeleteDialog
        open={askDelete}
        title={`Hapus ${saved?.title ?? ""}?`}
        deleteLabel="Hapus tulisan"
        consequences={<p>Tulisan hilang dari situs, beserta seluruh isinya.</p>}
        isActive={saved?.isActive}
        onDelete={form.remove}
        onDeactivate={form.deactivate}
        onClose={() => setAskDelete(false)}
      />
      <ConfirmDialog open={form.pendingConfirm !== null} title="Simpan perubahan status?" confirmLabel="Simpan" onCancel={form.cancelConfirm} onConfirm={form.confirmSave}>
        {form.pendingConfirm}
      </ConfirmDialog>
    </>
  );
}

/** Ringkasan error per blok di atas editor: "Blok i (...): pesan"; klik memfokuskan/menyorot node ke-i. */
function BlockErrorSummary({ errors, labels, onSelect }) {
  const keys = Object.keys(errors);
  if (keys.length === 0) return null;
  return (
    <InlineNotice role="alert" tone="error">
      <p className="font-medium text-ink">{keys.length} masalah pada isi artikel</p>
      <ul className="mt-1 list-disc pl-5">
        {keys.map((key) => (
          <li key={key}>
            <a
              id={`field-${key}`}
              href={`#field-${key}`}
              className="underline underline-offset-2"
              onClick={(e) => {
                e.preventDefault();
                onSelect(blockIndexOf(key), key);
              }}
            >
              {labels[key] ?? key}
            </a>
            : {errors[key]}
          </li>
        ))}
      </ul>
    </InlineNotice>
  );
}
