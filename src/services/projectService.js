import { projects, projectTypes } from "@/data/projects";
import { projectDetails } from "@/data/projectDetails";

// Sekarang dari mock data. Nanti cukup ganti isinya dengan fetch ke API.
export async function getProjects() {
  return projects;
}

export async function getFeaturedProjects() {
  return projects.filter((project) => project.isFeatured);
}

export async function getProjectTypes() {
  return projectTypes;
}

/** Detail satu proyek + proyek berikutnya (berputar ke awal). Null bila slug tidak ada. */
export async function getProjectBySlug(slug) {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  const project = { ...projects[index], ...projectDetails[slug] };
  const next = projects[(index + 1) % projects.length];
  return { project, next };
}
