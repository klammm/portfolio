declare module 'virtual:blog-meta' {
  const posts: import('./features/blog/frontmatter').BlogPostMeta[];
  export default posts;
}
