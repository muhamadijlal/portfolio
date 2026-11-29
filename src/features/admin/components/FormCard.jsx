import { useId } from "react";
import { SectionLabel } from "@/components/common/SectionLabel";

/** Kartu seksi form (SectionLabel + h2 + isi), satu kolom; bagian dari form halaman penuh dengan FormActionBar. */
export function FormCard({ label, title, description, children }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="bg-card border-line flex flex-col gap-5 rounded-2xl border p-5 sm:p-7">
      <header className="flex flex-col gap-2">
        <SectionLabel>{label}</SectionLabel>
        <h2 id={titleId} className="text-xl font-medium tracking-[-0.03em] sm:text-2xl">{title}</h2>
        {description && <p className="text-[14px] leading-6 text-muted">{description}</p>}
      </header>
      {children}
    </section>
  );
}
