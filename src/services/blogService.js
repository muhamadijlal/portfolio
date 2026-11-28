import { blogPosts } from "@/data/blogPosts";
import { blogContent } from "@/data/blogContent";

export async function getPosts() {
  return blogPosts;
}

export async function getLatestPosts(limit = 3) {
  return blogPosts.slice(0, limit);
}

/** Detail satu tulisan + tulisan lain untuk dibaca berikutnya. Null bila slug tidak ada. */
export async function getPostBySlug(slug, relatedLimit = 3) {
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) return null;
  const related = blogPosts.filter((item) => item.slug !== slug).slice(0, relatedLimit);
  return { post: { ...post, content: blogContent[slug] ?? [] }, related };
}
