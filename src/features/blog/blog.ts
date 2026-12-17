import posts from 'virtual:blog-meta';
import { parseFrontmatter, type BlogPostMeta } from './frontmatter';

export type { BlogPostMeta };

// Metadata comes from the build plugin (blog-plugin.ts) so the blog index
// doesn't download every post's body; each body is its own lazy chunk.
const loaders = import.meta.glob('/src/data/blog/*.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>;

const contentCache = new Map<string, Promise<string>>();

export function getAllPosts(): BlogPostMeta[] {
  return posts;
}

export function getPostBySlug(slug: string): BlogPostMeta | undefined {
  return posts.find((post) => post.slug === slug);
}

/** Cached so the same promise can be passed to React's `use()` on every render. */
export function loadPostContent(slug: string): Promise<string> {
  let content = contentCache.get(slug);
  if (!content) {
    content = loaders[`/src/data/blog/${slug}.md`]().then((raw) => parseFrontmatter(raw).content);
    contentCache.set(slug, content);
  }
  return content;
}
