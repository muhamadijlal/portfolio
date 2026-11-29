import { useAsyncData } from "@/hooks/useAsyncData";
import { getPosts, getLatestPosts, getPostBySlug } from "@/services/blogService";

export function usePosts() {
  const { data, isLoading, error, reload } = useAsyncData(getPosts, []);
  return { posts: data, isLoading, error, reload };
}

export function useLatestPosts(limit) {
  const { data, isLoading, error, reload } = useAsyncData(() => getLatestPosts(limit), []);
  return { posts: data, isLoading, error, reload };
}

/** Detail tulisan berdasarkan slug di URL. `post` null + tanpa error = slug tidak ada (404). */
export function usePost(slug) {
  const { data, isLoading, error, reload } = useAsyncData(() => getPostBySlug(slug), null, [slug]);
  return { post: data?.post ?? null, related: data?.related ?? [], isLoading, error, reload };
}
