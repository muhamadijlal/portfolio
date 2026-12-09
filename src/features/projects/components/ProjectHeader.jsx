import { ROUTES } from "@/constants/routes";
import { Container } from "@/components/layout/Container";
import { BackLink } from "@/components/common/BackLink";
import { SectionLabel } from "@/components/common/SectionLabel";
import { cn } from "@/lib/utils";

function Meta({ label, className, children }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span className="font-mono text-[11px] tracking-wide text-dim uppercase">{label}</span>
      <div className="text-sm text-soft">{children}</div>
    </div>
  );
}

/** Judul besar + ringkasan + info singkat proyek. */
export function ProjectHeader({ project }) {
  return (
    <Container as="header" className="flex flex-col gap-10 pt-32 pb-12 md:pt-40 md:pb-16">
      <BackLink to={ROUTES.PROJECTS} className="animate-fade-up">Semua proyek</BackLink>

      <div className="flex flex-col gap-5">
        <SectionLabel className="animate-fade-up [animation-delay:.15s]">{project.category}</SectionLabel>
        <h1 className="overflow-hidden pb-[0.06em] text-[clamp(48px,9vw,148px)] leading-[0.9] font-medium tracking-[-0.065em]">
          <span className="inline-block animate-rise [animation-delay:.25s]">{project.title}</span>
        </h1>
      </div>

      <div className="grid animate-fade-up gap-8 border-t border-line pt-8 [animation-delay:.5s] grid-cols-2 sm:grid-cols-3 md:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <p className="max-w-[480px] text-[17px] leading-7 text-soft col-span-2 sm:col-span-3 md:col-span-1">{project.summary}</p>
        <Meta label="Tahun">{project.year}</Meta>
        <Meta label="Peran">{project.role ?? "—"}</Meta>
        <Meta label="Stack" className="col-span-2 sm:col-span-1">
          <ul className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <li key={tech} className="rounded-full border border-line-strong px-2.5 py-1 text-xs">{tech}</li>
            ))}
          </ul>
        </Meta>
      </div>
    </Container>
  );
}
