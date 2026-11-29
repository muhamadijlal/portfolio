import { useAsyncData } from "@/hooks/useAsyncData";
import { getProjects, getFeaturedProjects, getProjectTypes, getProjectBySlug } from "@/services/projectService";

export function useProjects() {
  const { data, isLoading, error, reload } = useAsyncData(getProjects, []);
  return { projects: data, isLoading, error, reload };
}

export function useFeaturedProjects() {
  const { data, isLoading, error, reload } = useAsyncData(getFeaturedProjects, []);
  return { projects: data, isLoading, error, reload };
}

export function useProjectTypes() {
  const { data, error, reload } = useAsyncData(getProjectTypes, []);
  return { types: data, error, reload };
}

/** Detail proyek berdasarkan slug di URL. `project` null + tanpa error = slug tidak ada (404). */
export function useProject(slug) {
  const { data, isLoading, error, reload } = useAsyncData(() => getProjectBySlug(slug), null, [slug]);
  return { project: data?.project ?? null, next: data?.next ?? null, isLoading, error, reload };
}
