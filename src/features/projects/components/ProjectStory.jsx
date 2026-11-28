import { Container } from "@/components/layout/Container";

/** Cerita proyek: gambaran, tantangan, solusi, lalu daftar yang dibangun. */
export function ProjectStory({ project }) {
  const sections = [
    { title: "Overview", body: project.overview },
    { title: "Challenge", body: project.challenge },
    { title: "Solution", body: project.solution },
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
        <div className="reveal grid gap-4 border-t border-line pt-10 md:grid-cols-[1fr_1.6fr] md:gap-10 md:pt-14">
          <h2 className="flex items-baseline gap-4 text-2xl font-medium tracking-[-0.03em] md:text-3xl">
            <span className="font-mono text-xs text-dim">0{sections.length + 1}</span>
            What I built
          </h2>
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {project.highlights.map((item, i) => (
              <li key={item} className="flex items-start gap-4 bg-bg p-6 transition-colors duration-300 hover:bg-card">
                <span className="font-mono text-[11px] text-dim">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[17px] leading-snug tracking-[-0.01em]">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Container>
  );
}
