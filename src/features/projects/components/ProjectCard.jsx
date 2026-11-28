import { Link } from "react-router-dom";
import { toProject } from "@/constants/routes";
import { ImageFrame } from "@/components/common/ImageFrame";
import { ArrowUpRightIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

/**
 * Kartu proyek: gambar + nama, kategori, tahun.
 * @param {{ project: import("@/data/projects").Project, aspect?: string, className?: string }} props
 */
export function ProjectCard({ project, aspect = "aspect-[4/3]", className }) {
  return (
    <Link to={toProject(project.slug)} className={cn("group flex flex-col gap-3", className)}>
      <div className="reveal-image relative">
        <ImageFrame
          src={`/images/projects/${project.slug}.jpg`}
          alt={project.title}
          tone={project.tone}
          label={`${project.slug}.jpg`}
          className={cn("w-full", aspect)}
        />
        <span className="absolute top-4 right-4 grid size-10 scale-75 place-items-center rounded-full bg-ink text-bg opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">
          <ArrowUpRightIcon />
        </span>
      </div>
      <div className="flex items-start justify-between gap-4">
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-medium tracking-[-0.01em]">{project.title}</span>
          <span className="text-xs text-muted">{project.category}</span>
        </span>
        <span className="font-mono text-xs text-muted">/{project.year}</span>
      </div>
    </Link>
  );
}
