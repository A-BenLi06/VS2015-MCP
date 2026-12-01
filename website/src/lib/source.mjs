import packageData from '../../../visual-studio-2015-mcp/package.json';
import serviceReadme from '../../../visual-studio-2015-mcp/README.md?raw';
import { guides, guidePath, groups, repository } from './site.mjs';

const guideMarkdown = import.meta.glob('../../../visual-studio-2015-mcp/docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
export const version = packageData.version;
export const nodeMinimum = packageData.engines.node.match(/\d+/u)[0];

export const sidebar = groups.map((group) => group.links.length ? group : {
  ...group,
  links: guides.map(({ slug, title }) => ({ title, href: guidePath(slug) })),
});

export function guideSource(slug) {
  const path = `docs/${slug}.md`;
  const markdown = guideMarkdown[`../../../visual-studio-2015-mcp/${path}`];
  if (!markdown) throw new Error(`Missing Markdown guide: ${path}`);
  return {
    markdown,
    documentUrl: `${repository}/blob/main/visual-studio-2015-mcp/${path}`,
  };
}

const toolTable = serviceReadme.split(/^## /mu).find((section) => /^工具\s*\r?\n/u.test(section));
if (!toolTable) throw new Error('Missing tool section in the product README.');

export const toolRows = toolTable.split(/\r?\n/u).flatMap((line) => {
  const row = /^\|\s*(`[^|]+)\|\s*([^|]+?)\s*\|$/u.exec(line);
  if (!row) return [];
  const names = Array.from(row[1].matchAll(/`((?:vs2015|phone)_[\w]+)`/gu), ([, name]) => name);
  return names.length ? [{ names, description: row[2] }] : [];
});
export const toolCount = new Set(toolRows.flatMap(({ names }) => names)).size;
if (!toolCount) throw new Error('No tools found in the product README.');
