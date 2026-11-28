import { useParams } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { ImageFrame } from "@/components/common/ImageFrame";
import { NextProject, ProjectHeader, ProjectStory, useProject } from "@/features/projects";
import { LetsTalk } from "@/features/contact";
import NotFoundPage from "@/pages/NotFoundPage";

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { project, next, isLoading } = useProject(slug);

  if (isLoading) return <main className="min-h-screen" />;
  if (!project) return <NotFoundPage />;

  const image = (suffix = "") => `/images/projects/${project.slug}${suffix}.jpg`;

  return (
    <main key={project.slug}>
      <ProjectHeader project={project} />

      <Container>
        <div className="animate-fade-up [animation-delay:.65s]">
          <ImageFrame src={image()} alt={project.title} tone={project.tone} label={`${project.slug}.jpg`} zoomOnHover={false} className="aspect-[16/10] w-full rounded-sm md:aspect-[16/8]" />
        </div>
      </Container>

      <ProjectStory project={project} />

      <Container className="grid gap-4 pb-28 md:grid-cols-[1fr_1.4fr] md:pb-40">
        <ImageFrame src={image("-1")} tone={project.tone} label={`${project.slug}-1.jpg`} className="reveal-image aspect-[4/5] w-full rounded-sm" />
        <ImageFrame src={image("-2")} tone={project.tone} label={`${project.slug}-2.jpg`} className="reveal-image aspect-[4/5] w-full rounded-sm md:aspect-auto" />
      </Container>

      <NextProject project={next} />
      <LetsTalk />
    </main>
  );
}
