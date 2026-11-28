import { useState } from "react";
import { Container } from "@/components/layout/Container";
import { FilterChips } from "@/components/common/FilterChips";
import { PageHeader } from "@/components/common/PageHeader";
import { ProjectCard, useProjects, useProjectTypes } from "@/features/projects";
import { LetsTalk } from "@/features/contact";

export default function ProjectsPage() {
  const { projects } = useProjects();
  const types = useProjectTypes();
  const [typeId, setTypeId] = useState("all");

  const filters = types.map((type) => ({
    ...type,
    count: type.id === "all" ? projects.length : projects.filter((p) => p.type === type.id).length,
  }));
  const visible = typeId === "all" ? projects : projects.filter((p) => p.type === typeId);

  return (
    <main>
      <PageHeader
        label="Projects"
        title="All work"
        description="Web apps, dashboards, and personal projects I have built and am building."
      />
      <Container className="flex flex-col gap-12 pb-28 md:pb-40">
        <div className="animate-fade-up [animation-delay:.7s]">
          <FilterChips label="Project type" items={filters} activeId={typeId} onSelect={setTypeId} />
        </div>
        <div className="grid gap-x-6 gap-y-14 md:grid-cols-2">
          {visible.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              aspect={i % 4 === 0 || i % 4 === 3 ? "aspect-[5/4]" : "aspect-[4/3]"}
              className={i % 2 === 1 ? "md:mt-24" : undefined}
            />
          ))}
        </div>
      </Container>
      <LetsTalk />
    </main>
  );
}
