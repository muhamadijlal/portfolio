import { useId } from "react";
import { Button } from "@/components/common/Button";
import { SectionLabel } from "@/components/common/SectionLabel";
import { FormErrorSummary } from "./FormErrorSummary";
import { InlineNotice } from "./InlineNotice";

/**
 * Satu seksi form dengan tombol Simpan sendiri (UX-2 6.2). Ctrl/Cmd+S di dalam seksi menyimpan seksi itu
 * (browser tidak membuka dialog simpan). Simpan dinonaktifkan hanya saat sibuk; tanpa perubahan, ditandai
 * `aria-disabled` dengan teks "Tidak ada perubahan".
 */
export function SettingsSection({ label, title, description, saveLabel, form, errorLabels, onSubmit, children }) {
  const titleId = useId();
  const { errors, general, busy, dirty } = form;

  return (
    <section aria-labelledby={titleId} className="bg-card border-line flex flex-col gap-5 rounded-2xl border p-5 sm:p-7">
      <header className="flex flex-col gap-2">
        <SectionLabel>{label}</SectionLabel>
        <h2 id={titleId} className="text-xl font-medium tracking-[-0.03em] sm:text-2xl">{title}</h2>
        {description && <p className="text-[14px] leading-6 text-muted">{description}</p>}
      </header>
      <form
        noValidate
        onSubmit={onSubmit ?? form.submit}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "s") {
            e.preventDefault();
            e.currentTarget.requestSubmit();
          }
        }}
        className="flex flex-col gap-5"
      >
        {general && <InlineNotice role="alert" tone="error">{general}</InlineNotice>}
        <FormErrorSummary errors={errors} labels={errorLabels} />
        {children}
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" className="min-h-11" aria-busy={busy || undefined} aria-disabled={(!dirty && !busy) || undefined} disabled={busy}>
            {busy ? "Menyimpan..." : saveLabel}
          </Button>
          <span className="text-[13px] text-muted">{dirty ? "Perubahan belum disimpan" : "Tidak ada perubahan"}</span>
        </div>
      </form>
    </section>
  );
}
