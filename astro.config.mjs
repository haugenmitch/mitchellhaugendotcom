import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkMdLinks from './src/lib/remark-md-links.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://mitchellhaugen.com',
  integrations: [sitemap()],
  redirects: { '/blog': '/posts/' },
  markdown: {
    // $inline$ and $$display$$ math, rendered to HTML at build time by KaTeX;
    // links to other posts' .md files become page URLs
    remarkPlugins: [remarkMath, remarkMdLinks],
    rehypePlugins: [rehypeKatex],
  },
});
