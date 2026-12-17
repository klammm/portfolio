import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { profile } from './src/data/profile.ts';
import { parsePostMeta, sortPosts, type BlogPostMeta } from './src/features/blog/frontmatter.ts';

const BLOG_DIR = join(import.meta.dirname, 'src/data/blog');
const VIRTUAL_ID = 'virtual:blog-meta';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

function readPosts(): BlogPostMeta[] {
  const files = readdirSync(BLOG_DIR).filter((file) => file.endsWith('.md'));
  return sortPosts(files.map((file) => parsePostMeta(file, readFileSync(join(BLOG_DIR, file), 'utf8'))));
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** @internal exported for tests */
export function buildSitemap(posts: BlogPostMeta[]): string {
  const paths = ['/', '/blog', '/playground', ...posts.map((post) => `/blog/${post.slug}`)];
  const urls = paths.map((path) => `  <url><loc>${profile.siteUrl}${path}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** @internal exported for tests */
export function buildRss(posts: BlogPostMeta[]): string {
  const items = posts
    .map((post) => {
      const link = `${profile.siteUrl}/blog/${post.slug}`;
      const date = new Date(post.date);
      const pubDate = Number.isNaN(date.getTime()) ? '' : `<pubDate>${date.toUTCString()}</pubDate>`;
      return `    <item><title>${escapeXml(post.title)}</title><link>${link}</link><guid>${link}</guid>${pubDate}<description>${escapeXml(post.excerpt)}</description></item>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>${escapeXml(profile.name)}</title>\n    <link>${profile.siteUrl}/blog</link>\n    <description>Notes on frontend work, mostly.</description>\n${items}\n  </channel>\n</rss>\n`;
}

// Serves post metadata as `virtual:blog-meta` and writes sitemap.xml and rss.xml at build time.
export function blogPlugin(): Plugin {
  return {
    name: 'blog-meta',
    resolveId: (id) => (id === VIRTUAL_ID ? RESOLVED_ID : undefined),
    load: (id) => (id === RESOLVED_ID ? `export default ${JSON.stringify(readPosts())}` : undefined),
    handleHotUpdate({ file, server }) {
      if (!file.startsWith(BLOG_DIR)) return;
      const module = server.moduleGraph.getModuleById(RESOLVED_ID);
      if (module) server.moduleGraph.invalidateModule(module);
      server.ws.send({ type: 'full-reload' });
    },
    generateBundle() {
      const posts = readPosts();
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap(posts) });
      this.emitFile({ type: 'asset', fileName: 'rss.xml', source: buildRss(posts) });
    },
  };
}
