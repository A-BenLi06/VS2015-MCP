import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { themes } from './src/lib/editor-themes';

const browserTargets = ['edge109', 'chrome109', 'firefox115'];

export default defineConfig({
  output: 'static',
  base: process.env.SITE_BASE || '/',
  site: process.env.SITE_ORIGIN || undefined,
  build: { format: 'file' },
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [mdx(), react()],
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
