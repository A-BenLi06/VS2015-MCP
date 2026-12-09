import type { ThemeRegistration } from 'shiki';

function theme(name: string, type: 'light' | 'dark', palette: Record<string, string>): ThemeRegistration {
  return {
    name,
    type,
    colors: { 'editor.background': palette.background, 'editor.foreground': palette.foreground },
    tokenColors: [
      { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: palette.comment } },
      { scope: ['keyword', 'storage', 'constant.language', 'support.function'], settings: { foreground: palette.keyword } },
      { scope: ['string', 'constant.character'], settings: { foreground: palette.string } },
      { scope: ['entity.name.type', 'support.type', 'meta.object-literal.key', 'support.type.property-name'], settings: { foreground: palette.type } },
      { scope: ['constant.numeric', 'variable.other.constant'], settings: { foreground: palette.numeric } },
    ],
  };
}

export const themes = {
  light: theme('vs2015-light', 'light', {
    background: '#ffffff', foreground: '#1e1e1e', comment: '#008000',
    keyword: '#0000ff', string: '#a31515', type: '#267f99', numeric: '#2d6c3a',
  }),
  dark: theme('vs2015-dark', 'dark', {
    background: '#1e1e1e', foreground: '#d4d4d4', comment: '#57a64a',
    keyword: '#569cd6', string: '#d69d85', type: '#9cdcfe', numeric: '#b5cea8',
  }),
};
