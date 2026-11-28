import { useAsyncData } from "@/hooks/useAsyncData";
import { getProjects, getFeaturedProjects, getProjectTypes, getProjectBySlug } from "@/services/projectService";

export function useProjects() {
  const { data, isLoading } = useAsyncData(getProjects, []);
  return { projects: data, isLoading };
}

export function useFeaturedProjects() {
  const { data, isLoading } = useAsyncData(getFeaturedProjects, []);
  return { projects: data, isLoading };
}

export function useProjectTypes() {
  return useAsyncData(getProjectTypes, []).data;
}

/** Detail proyek berdasarkan slug di URL. */
export function useProject(slug) {
  const { data, isLoading } = useAsyncData(() => getProjectBySlug(slug), null, [slug]);
  return { project: data?.project ?? null, next: data?.next ?? null, isLoading };
}
