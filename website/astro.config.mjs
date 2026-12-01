import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  output: 'static',
  base: process.env.SITE_BASE || '/',
  site: process.env.SITE_ORIGIN || undefined,
  build: { format: 'file' },
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  vite: {
    server: {
      fs: {
        allow: [
          fileURLToPath(new URL('./', import.meta.url)),
          fileURLToPath(new URL('../assets/logo.png', import.meta.url)),
          fileURLToPath(new URL('../visual-studio-2015-mcp/package.json', import.meta.url)),
          fileURLToPath(new URL('../visual-studio-2015-mcp/README.md', import.meta.url)),
          fileURLToPath(new URL('../visual-studio-2015-mcp/docs/', import.meta.url)),
        ],
      },
    },
  },
});
