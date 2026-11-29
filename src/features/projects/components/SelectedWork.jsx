import { ROUTES } from "@/constants/routes";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/common/Button";
import { SectionLabel } from "@/components/common/SectionLabel";
import { DataState } from "@/components/common/DataState";
import { ArrowRightIcon } from "@/components/common/Icons";
import { ProjectCard } from "@/features/projects/components/ProjectCard";
import { useFeaturedProjects } from "@/features/projects/hooks/useProjects";
import { cn } from "@/lib/utils";

/** Grid asimetris: tiap baris berisi satu kartu kecil + satu kartu besar, posisinya bergantian. */
export function SelectedWork() {
  const { projects, isLoading, error, reload } = useFeaturedProjects();
  const rows = [];
  for (let i = 0; i < projects.length; i += 2) rows.push(projects.slice(i, i + 2));

  return (
    <Container as="section" id="projects" className="flex scroll-mt-20 flex-col gap-14 pb-28 md:pb-40">
      <div className="grid items-end gap-6 md:grid-cols-[1fr_2fr_auto]">
        <SectionLabel className="reveal">Projects</SectionLabel>
        <h2 className="reveal text-[clamp(44px,5.5vw,84px)] leading-[0.95] font-medium tracking-[-0.05em]">
          Selected
          <br />
          Work
        </h2>
        <Button to={ROUTES.PROJECTS} variant="outline" className="reveal self-start md:self-end">
          All projects <ArrowRightIcon size={14} />
        </Button>
      </div>

      <DataState isLoading={isLoading} error={error} isEmpty={projects.length === 0} onRetry={reload} emptyText="No projects yet.">
        <div className="flex flex-col gap-14 md:gap-20">
          {rows.map((pair, rowIndex) => {
            const smallFirst = rowIndex % 2 === 0;
            return (
              <div key={pair[0].id} className="grid items-start gap-10 md:grid-cols-12 md:gap-6">
                {pair.map((project, i) => {
                  const isSmall = smallFirst ? i === 0 : i === 1;
                  return (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      aspect={isSmall ? "aspect-[4/3]" : "aspect-[5/4]"}
                      className={cn(isSmall ? "md:col-span-5" : "md:col-span-7", isSmall && !smallFirst && "md:mt-24")}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </DataState>
    </Container>
  );
}
