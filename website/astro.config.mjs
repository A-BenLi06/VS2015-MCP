import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { themes } from './src/lib/editor-themes';
import { alternatePairFor, CANONICAL_ORIGIN, normalizeSitemapPath } from './src/lib/seo';
import { seoIntegration } from './src/lib/seo-integration';

const browserTargets = ['edge109', 'chrome109', 'firefox115'];
const siteBase = process.env.SITE_BASE || '/';
const siteOrigin = process.env.SITE_ORIGIN || CANONICAL_ORIGIN;

export default defineConfig({
  output: 'static',
  base: siteBase,
  site: siteOrigin,
  build: { format: 'preserve' },
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [
    mdx(),
    react(),
    sitemap({
      serialize(item) {
        const parsed = new URL(item.url);
        const cleanPath = normalizeSitemapPath(parsed.pathname, siteBase);
        const canonicalUrl = new URL(cleanPath, CANONICAL_ORIGIN).href;
        const pair = alternatePairFor(cleanPath);
        return {
          ...item,
          url: canonicalUrl,
          links: pair
            ? [
                { lang: 'zh-CN', url: pair.zh },
                { lang: 'en', url: pair.en },
                { lang: 'x-default', url: pair.xDefault },
              ]
            : undefined,
        };
      },
    }),
    seoIntegration(),
  ],
  markdown: { shikiConfig: { themes, defaultColor: false } },
  vite: {
    build: { target: browserTargets, cssTarget: browserTargets },
    server: {
      fs: {
        allow: [
          fileURLToPath(new URL('./', import.meta.url)),
          fileURLToPath(new URL('../assets/logo.png', import.meta.url)),
          fileURLToPath(new URL('../visual-studio-2015-mcp/package.json', import.meta.url)),
          fileURLToPath(new URL('../visual-studio-2015-mcp/README.md', import.meta.url)),
          fileURLToPath(new URL('../visual-studio-2015-mcp/README.zh-CN.md', import.meta.url)),
          fileURLToPath(new URL('../visual-studio-2015-mcp/docs/', import.meta.url)),
          fileURLToPath(new URL('../CHANGELOG.md', import.meta.url)),
        ],
      },
    },
  },
});
