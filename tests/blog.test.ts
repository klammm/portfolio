import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildRss, buildSitemap } from '../blog-plugin.ts';
import { parseFrontmatter, parsePostMeta, sortPosts } from '../src/features/blog/frontmatter.ts';

test('parses scalars, inline lists and multi-line lists', () => {
  const { data, content } = parseFrontmatter(
    '---\ntitle: "Hello"\ntags: ["react", \'ts\']\nkeywords:\n- \'a\'\n- b\n---\n\nBody text.\n',
  );
  assert.deepEqual(data, { title: 'Hello', tags: ['react', 'ts'], keywords: ['a', 'b'] });
  assert.equal(content, 'Body text.');
});

test('a long dash closing fence does not leak into the content', () => {
  const { data, content } = parseFrontmatter('---\n\ntitle: "T"\n--------------------------------\n\nBody.');
  assert.equal(data.title, 'T');
  assert.equal(content, 'Body.');
});

test('no frontmatter returns the raw text', () => {
  assert.deepEqual(parseFrontmatter('# Just markdown'), { data: {}, content: '# Just markdown' });
});

test('meta falls back to the slug and a derived excerpt', () => {
  const meta = parsePostMeta('/src/data/blog/01-hi.md', '---\ndate: "2020-01-01"\n---\n# Heading\n\nFirst *real* paragraph.');
  assert.equal(meta.slug, '01-hi');
  assert.equal(meta.title, '01-hi');
  assert.equal(meta.excerpt, 'First real paragraph.');
  assert.deepEqual(meta.tags, []);
});

test('sorts newest first, and feeds escape XML', () => {
  const posts = sortPosts([
    parsePostMeta('a.md', '---\ntitle: "Old"\ndate: "2020-01-01"\n---\nx'),
    parsePostMeta('b.md', '---\ntitle: "Tom & Jerry <3"\ndate: "2026-01-01"\n---\nx'),
  ]);
  assert.deepEqual(posts.map((post) => post.slug), ['b', 'a']);
  assert.match(buildRss(posts), /<title>Tom &amp; Jerry &lt;3<\/title>/);
  assert.match(buildSitemap(posts), /<loc>https:\/\/www\.klam\.space\/blog\/b<\/loc>/);
});
