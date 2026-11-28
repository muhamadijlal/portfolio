import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/common/SectionLabel";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getJourney } from "@/services/contentService";

/** Riwayat pekerjaan & pendidikan dalam satu daftar. */
export function Journey() {
  const { data: items } = useAsyncData(getJourney, []);

  return (
    <Container as="section" id="journey" className="grid scroll-mt-20 gap-10 pb-28 md:grid-cols-[1fr_2fr] md:pb-40">
      <div className="flex flex-col gap-4">
        <SectionLabel className="reveal">Journey</SectionLabel>
        <h2 className="reveal text-[clamp(36px,4vw,60px)] leading-none font-medium tracking-[-0.05em]">Experience &amp; Education</h2>
      </div>
      <ul className="flex flex-col border-t border-line">
        {items.map((item) => (
          <li
            key={item.id}
            className="reveal grid gap-2 border-b border-line py-7 transition-[padding] duration-500 hover:pl-3 md:grid-cols-[1fr_2fr_auto] md:items-baseline md:gap-6"
          >
            <span className="font-mono text-xs text-muted">{item.period}</span>
            <span className="flex flex-col gap-1">
              <span className="text-[clamp(22px,2.2vw,32px)] font-medium tracking-[-0.03em]">{item.title}</span>
              <span className="text-sm text-soft">{item.place}</span>
            </span>
            <span className="inline-flex items-center gap-2 text-xs text-muted">
              {item.isCurrent && <span className="size-1.5 animate-pulse-dot rounded-full bg-live" />}
              {item.kind}
            </span>
          </li>
        ))}
      </ul>
    </Container>
  );
}
