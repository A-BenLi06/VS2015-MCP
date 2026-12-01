import { createHighlighter, type BundledLanguage } from 'shiki';
import { themes } from './editor-themes';

const aliases: Record<string, BundledLanguage> = {
  bat: 'bat',
  csharp: 'csharp',
  js: 'javascript',
  javascript: 'javascript',
  json: 'json',
  ps1: 'powershell',
  powershell: 'powershell',
  bash: 'shellscript',
  console: 'shellscript',
  shell: 'shellscript',
  xml: 'xml',
};

let editor: ReturnType<typeof createHighlighter> | undefined;

export async function highlight(code: string, language = '') {
  editor ??= createHighlighter({ themes: Object.values(themes), langs: [...new Set(Object.values(aliases))] });
  const highlighter = await editor;
  return highlighter.codeToHtml(code, {
    themes: { light: themes.light.name, dark: themes.dark.name },
    defaultColor: false,
    lang: aliases[language] ?? 'text',
    transformers: [{ pre(node) { node.properties.dataLanguage = language || 'text'; } }],
  });
}
