import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/common/SectionLabel";
import { TechLogo } from "@/components/common/TechLogo";
import { DataState } from "@/components/common/DataState";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getTechStack } from "@/services/contentService";

export function StackGrid() {
  const { data: stack, isLoading, error, reload } = useAsyncData(getTechStack, []);

  return (
    <Container as="section" className="flex flex-col items-center gap-8 pb-28 md:pb-40">
      <SectionLabel className="reveal">Teknologi yang saya pakai</SectionLabel>
      <DataState isLoading={isLoading} error={error} isEmpty={stack.length === 0} onRetry={reload} emptyText="Belum ada teknologi." className="w-full">
        <ul className="reveal grid w-full grid-cols-2 border-t border-l border-line sm:grid-cols-3 md:grid-cols-5">
          {stack.map(({ name, logo }) => (
            <li
              key={name}
              className="group flex h-32 flex-col items-center justify-center gap-3 border-r border-b border-line px-3 text-center md:h-36"
            >
              <TechLogo name={logo} className="size-9 md:size-10" />
              <span className="text-sm font-medium tracking-[-0.02em] text-dim transition-colors duration-500 group-hover:text-ink">
                {name}
              </span>
            </li>
          ))}
        </ul>
      </DataState>
    </Container>
  );
}
