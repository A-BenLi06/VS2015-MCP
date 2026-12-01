import MarkdownIt, { type Token } from 'markdown-it';
import { highlight } from './editor';

const parser = new MarkdownIt({ html: false });

function headingText(tokens: Token[]): string {
  return tokens.map((token) => {
    if (token.type === 'text' || token.type === 'code_inline') return token.content;
    if (token.type === 'softbreak' || token.type === 'hardbreak') return ' ';
    return token.children ? headingText(token.children) : '';
  }).join('');
}

function headingId(title: string, usedIds: Set<string>) {
  const base = title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replaceAll(' ', '-');
  let id = base || 'section';
  for (let suffix = 1; usedIds.has(id); suffix += 1) {
    id = `${base || 'section'}-${suffix}`;
  }
  usedIds.add(id);
  return id;
}

function rewriteDestinations(tokens: Token[], documentUrl: URL, guideIds: string[]) {
  const guideDirectory = new URL('.', documentUrl).href;
  const guidePaths = new Map(guideIds.map((id) => [
    new URL(`${id}.md`, guideDirectory).pathname,
    `./guide-${id}.html`,
  ]));

  for (const token of tokens) {
    for (const child of token.children ?? []) {
      const attribute = child.type === 'link_open' ? 'href' : child.type === 'image' ? 'src' : null;
      if (!attribute) continue;
      const destination = child.attrGet(attribute);
      if (typeof destination !== 'string' || !destination || /^(?:#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(destination)) continue;

      const url = new URL(destination, documentUrl);
      const localGuide = url.origin === documentUrl.origin && guidePaths.get(url.pathname);
      if (child.type === 'link_open' && localGuide) {
        child.attrSet(attribute, localGuide + url.search + url.hash);
      } else {
        child.attrSet(attribute, url.href);
      }
    }
  }
}

const renderFence = parser.renderer.rules.fence;
const highlightedFences = new WeakMap<Token, string>();
parser.renderer.rules.fence = (tokens, index, options, env, self) =>
  highlightedFences.get(tokens[index]) ?? renderFence?.(tokens, index, options, env, self) ?? '';

interface GuideOptions { documentUrl: string; guideIds: string[] }

export async function renderGuide(markdown: string, { documentUrl, guideIds }: GuideOptions) {
  const sourceUrl = new URL(documentUrl);
  const environment = {};
  const tokens = parser.parse(markdown, environment);
  rewriteDestinations(tokens, sourceUrl, guideIds);
  await Promise.all(tokens.filter((token) => token.type === 'fence').map(async (token) => {
    const html = await highlight(token.content.replace(/\n$/u, ''), token.info.split(/\s+/u)[0]);
    highlightedFences.set(token, html);
  }));

  const usedIds = new Set<string>();
  const blocks: { start: number; end?: number; id?: string; title?: string }[] = [{ start: 0 }];
  let title;

  for (const [index, token] of tokens.entries()) {
    if (token.type !== 'heading_open') continue;

    const text = headingText(tokens[index + 1].children ?? []);
    const id = headingId(text, usedIds);
    const previous = blocks[blocks.length - 1];
    if (token.level === 0 && token.tag === 'h1' && title === undefined) {
      title = text;
      previous.end = index;
      blocks.push({ start: index + 3 });
    } else if (token.level === 0 && token.tag === 'h2') {
      previous.end = index;
      blocks.push({ id, title: text, start: index + 3 });
    } else {
      token.attrSet('id', id);
    }
  }

  if (!title) throw new Error(`Missing guide title in ${sourceUrl.href}`);

  const sections = [];
  const intro = [];
  for (const block of blocks) {
    const body = parser.renderer.render(tokens.slice(block.start, block.end), parser.options, environment);
    if (block.id && block.title) sections.push({ id: block.id, title: block.title, body });
    else intro.push(body);
  }

  return { title, intro: intro.join(''), sections };
}
