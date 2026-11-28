import { useAsyncData } from "@/hooks/useAsyncData";
import { getPosts, getLatestPosts, getPostBySlug } from "@/services/blogService";

export function usePosts() {
  const { data, isLoading } = useAsyncData(getPosts, []);
  return { posts: data, isLoading };
}

export function useLatestPosts(limit) {
  const { data, isLoading } = useAsyncData(() => getLatestPosts(limit), []);
  return { posts: data, isLoading };
}

/** Detail tulisan berdasarkan slug di URL. */
export function usePost(slug) {
  const { data, isLoading } = useAsyncData(() => getPostBySlug(slug), null, [slug]);
  return { post: data?.post ?? null, related: data?.related ?? [], isLoading };
}
