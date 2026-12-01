export const productName = 'VS2015 MCP';
export const repository = 'https://github.com/A-BenLi06/VS2015-MCP';
export const docsPath = 'docs/quick-start.html';
export const toolsPath = 'docs/tools.html';
export const installPath = 'docs/installation.html';
export const architecturePath = 'docs/architecture.html';
export const compatibilityPath = 'docs/compatibility.html';
export const changelogPath = 'docs/changelog.html';
export const troubleshootingPath = 'docs/troubleshooting.html';
export const featuresPath = 'features.html';

export const guides = [
  { slug: 'cli-guide', title: '命令行构建' },
  { slug: 'ide-guide', title: 'IDE 自动化' },
  { slug: 'debug-guide', title: '命令行调试' },
  { slug: 'diagnostics-performance', title: '诊断与性能' },
  { slug: 'phone-guide', title: '手机模拟器' },
  { slug: 'mobile-performance', title: '手机性能分析' },
];

export type SiteArea =
  | 'home'
  | 'features'
  | 'docs'
  | 'install'
  | 'tools'
  | 'compatibility'
  | 'architecture'
  | 'changelog';

export const navigation: { title: string; href: string; area: SiteArea }[] = [
  { title: '首页', href: '', area: 'home' },
  { title: '功能', href: featuresPath, area: 'features' },
  { title: '快速开始', href: docsPath, area: 'docs' },
  { title: '安装', href: installPath, area: 'install' },
  { title: '工具参考', href: toolsPath, area: 'tools' },
  { title: '兼容性', href: compatibilityPath, area: 'compatibility' },
];

export const projectLinks = [
  { title: '项目架构', href: architecturePath, icon: 'branch' },
  { title: '兼容性', href: compatibilityPath, icon: 'check' },
  { title: '更新日志', href: changelogPath, icon: 'document' },
];

export const appBarLinks = [
  { title: '快速开始', href: docsPath, icon: 'play' },
  { title: '安装配置', href: installPath, icon: 'download' },
  { title: '工具参考', href: toolsPath, icon: 'terminal' },
  { title: '项目架构', href: architecturePath, icon: 'branch' },
  { title: '兼容性', href: compatibilityPath, icon: 'check' },
  { title: '更新日志', href: changelogPath, icon: 'document' },
];

export const sidebar = [
  {
    title: '入门',
    links: [
      { title: '快速开始', href: docsPath },
      { title: '安装与配置', href: installPath },
      { title: '常见问题', href: troubleshootingPath },
    ],
  },
  {
    title: '专题指南',
    links: guides.map(({ slug, title }) => ({ title, href: guidePath(slug) })),
  },
  {
    title: '项目参考',
    links: [{ title: '工具参考', href: toolsPath }, ...projectLinks],
  },
];

export function fromBase(path = '') {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
}

export function guidePath(slug: string) {
  return `docs/guide-${slug}.html`;
}
