# Portfolio

Kevin Lam's personal site: [klam.space](https://www.klam.space). Home page, blog and a playground of small React demos.

Built with React 19, TypeScript, Vite, styled-components and React Router. Deployed on Vercel.

## Develop

```bash
npm ci
npm run dev      # local dev server
npm run lint
npm test         # node:test, no extra dependencies (needs Node 24)
npm run build    # type-check + production build into dist/
```

## Where things live

- `src/data/` — the content: `profile.ts`, `experience.ts`, `projects.ts`, `skills.ts`, and blog posts as markdown in `blog/`.
- `src/features/blog/` — frontmatter parsing and post loading. Post bodies are lazy-loaded one chunk per post.
- `blog-plugin.ts` — Vite plugin that serves post metadata to the app and writes `sitemap.xml` and `rss.xml` at build time.
- `src/features/playground/` — live demos, registered in `registry.ts`.

## Adding a blog post

Add `src/data/blog/NN-slug.md` with frontmatter:

```md
---
title: "Post title"
date: "2026-01-31"
excerpt: "One line for the index and RSS feed."
tags: ["react"]
demo: "debounced-search" # optional: embeds a playground demo
---
```
