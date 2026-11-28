import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/common/SectionLabel";

/** Judul besar untuk halaman selain Home. */
export function PageHeader({ label, title, description }) {
  return (
    <Container as="header" className="flex flex-col gap-6 pt-36 pb-14 md:pt-44 md:pb-20">
      <SectionLabel className="animate-fade-up [animation-delay:.2s]">{label}</SectionLabel>
      <h1 className="overflow-hidden pb-[0.05em] text-[clamp(56px,10vw,160px)] leading-[0.88] font-medium tracking-[-0.065em]">
        <span className="inline-block animate-rise [animation-delay:.3s]">{title}</span>
      </h1>
      {description && (
        <p className="max-w-[520px] animate-fade-up text-[15px] leading-7 text-soft [animation-delay:.6s]">{description}</p>
      )}
    </Container>
  );
}
