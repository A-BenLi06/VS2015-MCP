import type { ThemeRegistration } from 'shiki';

interface EditorPalette {
  background: string;
  foreground: string;
  comment: string;
  keyword: string;
  string: string;
  type: string;
  property: string;
  variable: string;
  fn: string;
  numeric: string;
  punctuation: string;
}

function theme(name: string, type: 'light' | 'dark', palette: EditorPalette): ThemeRegistration {
  return {
    name,
    type,
    colors: {
      'editor.background': palette.background,
      'editor.foreground': palette.foreground,
    },
    tokenColors: [
      {
        scope: ['comment', 'punctuation.definition.comment'],
        settings: { foreground: palette.comment },
      },
      {
        scope: [
          'keyword',
          'storage',
          'storage.type',
          'storage.modifier',
          'constant.language',
          'keyword.operator.new',
          'keyword.control',
        ],
        settings: { foreground: palette.keyword },
      },
      {
        scope: ['string', 'constant.character', 'string.quoted'],
        settings: { foreground: palette.string },
      },
      {
        scope: [
          'entity.name.type',
          'entity.name.class',
          'entity.name.struct',
          'entity.name.interface',
          'support.type',
          'support.class',
        ],
        settings: { foreground: palette.type },
      },
      {
        scope: [
          'support.type.property-name',
          'meta.object-literal.key',
          'entity.name.tag',
          'meta.property-name',
        ],
        settings: { foreground: palette.property },
      },
      {
        scope: ['variable', 'variable.other', 'variable.parameter', 'entity.other.attribute-name'],
        settings: { foreground: palette.variable },
      },
      {
        scope: ['entity.name.function', 'support.function', 'meta.function-call'],
        settings: { foreground: palette.fn },
      },
      {
        scope: ['constant.numeric', 'variable.other.constant'],
        settings: { foreground: palette.numeric },
      },
      {
        scope: ['punctuation', 'meta.brace'],
        settings: { foreground: palette.punctuation },
      },
    ],
  };
}

export const themes = {
  light: theme('vs2015-light', 'light', {
    background: '#ffffff',
    foreground: '#1e1e1e',
    comment: '#008000',
    keyword: '#0000ff',
    string: '#a31515',
    type: '#2b91af',
    property: '#a31515',
    variable: '#001080',
    fn: '#795e26',
    numeric: '#098658',
    punctuation: '#1e1e1e',
  }),
  dark: theme('vs2015-dark', 'dark', {
    background: '#1e1e1e',
    foreground: '#dcdcdc',
    comment: '#57a64a',
    keyword: '#569cd6',
    string: '#d69d85',
    type: '#4ec9b0',
    property: '#9cdcfe',
    variable: '#9cdcfe',
    fn: '#dcdcaa',
    numeric: '#b5cea8',
    punctuation: '#d4d4d4',
  }),
};
