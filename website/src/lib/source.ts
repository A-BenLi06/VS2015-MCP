import packageData from '../../../visual-studio-2015-mcp/package.json';
import serviceReadmeEn from '../../../visual-studio-2015-mcp/README.md?raw';
import serviceReadmeZh from '../../../visual-studio-2015-mcp/README.zh-CN.md?raw';
import changelog from '../../../CHANGELOG.md?raw';
import { repository } from './site';

const guideMarkdown = import.meta.glob<string>('../../../visual-studio-2015-mcp/docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const version = packageData.version;
const nodeMatch = /\d+/u.exec(packageData.engines.node);
if (!nodeMatch) throw new Error('The service package is missing a minimum Node.js version.');
export const nodeMinimum = nodeMatch[0];

export function guideSource(slug: string) {
  if (slug === 'changelog') {
    return { markdown: changelog, documentUrl: `${repository}/blob/main/CHANGELOG.md` };
  }

  const path = `docs/${slug}.md`;
  const markdown = guideMarkdown[`../../../visual-studio-2015-mcp/${path}`];
  if (!markdown) throw new Error(`Missing Markdown guide: ${path}`);
  return { markdown, documentUrl: `${repository}/blob/main/visual-studio-2015-mcp/${path}` };
}

function parseToolRows(markdown: string, heading: RegExp) {
  const toolTable = markdown.split(/^## /mu).find((section) => heading.test(section));
  if (!toolTable) throw new Error(`Missing tool section (${heading}) in the product README.`);

  return toolTable.split(/\r?\n/u).flatMap((line) => {
    const row = /^\|\s*(`[^|]+)\|\s*([^|]+?)\s*\|$/u.exec(line);
    if (!row) return [];
    const names = Array.from(row[1].matchAll(/`((?:vs2015|phone)_[\w]+)`/gu), ([, name]) => name);
    return names.length ? [{ names, description: row[2] }] : [];
  });
}

export const toolRowsZh = parseToolRows(serviceReadmeZh, /^工具\s*\r?\n/u);
export const toolRowsEn = parseToolRows(serviceReadmeEn, /^Tools\s*\r?\n/u);
export const toolRows = toolRowsZh;
