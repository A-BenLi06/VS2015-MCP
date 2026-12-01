export const productName = 'VS2015 MCP';
export const repository = 'https://github.com/A-BenLi06/VS2015-MCP';
export const docsPath = 'docs/quick-start.html';
export const toolsPath = 'docs/tools.html';

export const groups = [
  { title: '入门', links: [
    { title: '快速开始', href: docsPath },
    { title: '常见问题', href: 'docs/troubleshooting.html' },
  ] },
  { title: '专题指南', links: [] },
  { title: '参考', links: [{ title: '工具参考', href: toolsPath }] },
];

export const guides = [
  { slug: 'cli-guide', title: '命令行构建' },
  { slug: 'ide-guide', title: 'IDE 自动化' },
  { slug: 'debug-guide', title: '命令行调试' },
  { slug: 'diagnostics-performance', title: '诊断与性能' },
  { slug: 'phone-guide', title: '手机模拟器' },
  { slug: 'mobile-performance', title: '手机性能分析' },
];

export const navigation = [
  { title: '首页', href: '', area: 'home' },
  { title: '使用文档', href: docsPath, area: 'docs' },
  { title: '工具参考', href: toolsPath, area: 'tools' },
];

export function fromBase(path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path}`;
}

export function guidePath(slug) {
  return `docs/guide-${slug}.html`;
}
