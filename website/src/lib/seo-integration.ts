import type { AstroIntegration } from 'astro';
import { copyFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export function seoIntegration(): AstroIntegration {
  return {
    name: 'vs2015-mcp-seo',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const outDir = fileURLToPath(dir);
        const sitemap0 = path.join(outDir, 'sitemap-0.xml');
        const sitemap1 = path.join(outDir, 'sitemap-1.xml');
        const sitemapIndex = path.join(outDir, 'sitemap-index.xml');
        const sitemapAlias = path.join(outDir, 'sitemap.xml');

        const has = async (file: string) => {
          try {
            await access(file);
            return true;
          } catch {
            return false;
          }
        };

        if ((await has(sitemap0)) && !(await has(sitemap1))) {
          await copyFile(sitemap0, sitemapAlias);
        } else if (await has(sitemapIndex)) {
          await copyFile(sitemapIndex, sitemapAlias);
        }
      },
    },
  };
}
