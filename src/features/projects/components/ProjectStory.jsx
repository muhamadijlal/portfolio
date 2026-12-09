import { Container } from "@/components/layout/Container";
import { CheckIcon } from "@/components/common/Icons";

/** Cerita proyek: gambaran, tantangan, solusi, lalu daftar yang dibangun. */
export function ProjectStory({ project }) {
  const sections = [
    { title: "Gambaran", body: project.overview },
    { title: "Tantangan", body: project.challenge },
    { title: "Solusi", body: project.solution },
  ].filter((section) => section.body);

  return (
    <Container as="section" className="flex flex-col py-20 md:py-28">
      {sections.map((section, i) => (
        <div key={section.title} className="reveal grid gap-4 border-t border-line py-10 md:grid-cols-[1fr_1.6fr] md:gap-10 md:py-14">
          <h2 className="flex items-baseline gap-4 text-2xl font-medium tracking-[-0.03em] md:text-3xl">
            <span className="font-mono text-xs text-dim">0{i + 1}</span>
            {section.title}
          </h2>
          <p className="max-w-[720px] text-[clamp(18px,1.6vw,23px)] leading-[1.6] font-light text-soft">{section.body}</p>
        </div>
      ))}

      {project.highlights?.length > 0 && (
        <div className="flex flex-col gap-10 border-t border-line pt-10 md:gap-14 md:pt-14">
          <div className="reveal flex flex-wrap items-end justify-between gap-4">
            <h2 className="flex items-baseline gap-4 text-[clamp(34px,5vw,64px)] leading-none font-medium tracking-[-0.05em]">
              <span className="font-mono text-xs tracking-normal text-dim">0{sections.length + 1}</span>
              Yang saya bangun
            </h2>
            <p className="font-mono text-[11px] tracking-wide text-dim uppercase">
              {project.highlights.length} {project.highlights.length === 1 ? "sorotan" : "sorotan"}
            </p>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {project.highlights.map((item, i) => (
              <li
                key={item}
                className="reveal group relative flex min-h-[200px] flex-col justify-between gap-10 overflow-hidden rounded-2xl border border-line bg-card p-6 transition-[transform,border-color,background-color] duration-500 ease-out hover:-translate-y-1 hover:border-line-strong hover:bg-raised md:p-7"
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[44px] leading-none font-light tracking-[-0.06em] text-dim transition-colors duration-500 group-hover:text-ink">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="grid size-8 place-items-center rounded-full border border-line-strong text-muted transition-colors duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-bg">
                    <CheckIcon size={15} />
                  </span>
                </div>
                <p className="text-[18px] leading-snug tracking-[-0.015em] text-ink">{item}</p>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ink transition-transform duration-700 ease-out group-hover:scale-x-100"
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Container>
  );
}
