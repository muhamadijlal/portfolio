import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/common/SectionLabel";
import { DataState } from "@/components/common/DataState";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getPrinciples } from "@/services/contentService";

/** Prinsip kerja: 4 kartu bernomor. Saat di-hover, garis atas memanjang & kartu sedikit terangkat warnanya. */
export function HowIWork() {
  const { data: principles, isLoading, error, reload } = useAsyncData(getPrinciples, []);

  return (
    <Container as="section" id="how-i-work" className="flex scroll-mt-20 flex-col gap-12 pb-28 md:pb-40">
      <div className="grid items-end gap-4 md:grid-cols-[1fr_2fr]">
        <SectionLabel className="reveal">Cara kerja saya</SectionLabel>
        <h2 className="reveal text-[clamp(36px,4vw,60px)] leading-none font-medium tracking-[-0.05em]">Prinsip yang saya pegang</h2>
      </div>

      <DataState isLoading={isLoading} error={error} isEmpty={principles.length === 0} onRetry={reload} emptyText="Belum ada prinsip.">
        <ol className="reveal grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((item) => (
            <li
              key={item.id}
              className="group relative flex min-h-[280px] flex-col justify-between gap-12 bg-bg p-7 transition-colors duration-500 hover:bg-card md:min-h-[340px] md:p-8"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-ink transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100"
              />
              <span className="font-mono text-xs text-dim transition-colors duration-500 group-hover:text-ink">{item.id}</span>
              <div className="flex flex-col gap-3">
                <h3 className="text-[clamp(22px,1.9vw,28px)] leading-[1.1] font-medium tracking-[-0.03em] transition-transform duration-500 group-hover:-translate-y-1">
                  {item.title}
                </h3>
                <p className="text-sm leading-6 text-muted">{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </DataState>
    </Container>
  );
}
