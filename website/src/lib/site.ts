import type { Locale } from './seo';

export const productName = 'VS2015 MCP';
export const repository = 'https://github.com/A-BenLi06/VS2015-MCP';
export const docsPath = 'docs/quick-start.html';
export const toolsPath = 'docs/tools.html';
export const installPath = 'docs/installation.html';
export const architecturePath = 'docs/architecture.html';
export const compatibilityPath = 'docs/compatibility.html';
export const changelogPath = 'docs/changelog.html';
export const troubleshootingPath = 'docs/troubleshooting.html';
export const licensesPath = 'docs/licenses.html';
export const featuresPath = 'features.html';

export const topicSlugs = [
  'windows-phone',
  'uwp',
  'msbuild',
  'ide-automation',
  'profiling',
] as const;

export const guides = [
  { slug: 'cli-guide', title: '命令行构建' },
  { slug: 'ide-guide', title: 'IDE 自动化' },
  { slug: 'debug-guide', title: '命令行调试' },
  { slug: 'diagnostics-performance', title: '诊断与性能' },
  { slug: 'phone-guide', title: '手机模拟器' },
  { slug: 'mobile-performance', title: '手机性能分析' },
];

export const tutorials = [
  {
    slug: 'windows-phone-apps-with-claude-code',
    title: 'How to Develop Windows Phone Apps with Claude Code',
    summary: 'End-to-end WP8.1 & Windows 10 Mobile workflow: discover SDKs, build with MSBuild 14, deploy, bind PhoneSession, and verify UI screenshots.',
  },
  {
    slug: 'automate-visual-studio-2015-with-mcp',
    title: 'How to Automate Visual Studio 2015 with MCP',
    summary: 'Attach to running VS2015 instances over ROT without a VSIX extension, edit text buffers with SHA-256 checks, drive IDE builds, and debug breakpoints.',
  },
  {
    slug: 'legacy-uwp-apps-with-ai-agents',
    title: 'Building Legacy UWP and Windows 8.1 Metro Apps with Modern AI Agents',
    summary: 'Combine MSBuild 14, Appx manifest identity checks, WinRT XAML tree inspection, and the windows81-metro-dev skill.',
  },
  {
    slug: 'windows-phone-emulators-without-computer-use',
    title: 'Automating Windows Phone Emulators without Computer Use',
    summary: 'Drive XDE guest pixel taps, hardware buttons, CoreCon app lifecycle, and WinRT XAML node actions deterministically via PhoneSession.',
  },
  {
    slug: 'debugging-and-profiling-legacy-windows-apps-with-ai',
    title: 'Debugging and Profiling Legacy Windows Apps with AI',
    summary: 'Capture offline CDB dumps with SOS heap stats, sample CPU/CLR counters, compare historical runs, and run PerfView appCpu ETL analysis.',
  },
];

export type SiteArea = 'home' | 'features' | 'solutions' | 'docs' | 'tools' | 'tutorials';

export function fromBase(path = '') {
  return `${import.meta.env.BASE_URL.replace(/\/$/u, '')}/${path}`;
}

export function withLocale(path = '', lang: Locale = 'zh-CN') {
  if (lang === 'en') return path ? `en/${path}` : 'en/';
  return path;
}

export function guidePath(slug: string) {
  return `docs/guide-${slug}.html`;
}

export function topicPath(slug: string, lang: Locale = 'zh-CN') {
  return withLocale(`${slug}/`, lang);
}

export function tutorialPath(slug = '') {
  return slug ? `en/tutorials/${slug}/` : 'en/tutorials/';
}

export function getNavigation(lang: Locale = 'zh-CN') {
  if (lang === 'en') {
    return [
      { title: 'Home', href: withLocale('', 'en'), area: 'home' as const },
      { title: 'Features', href: withLocale(featuresPath, 'en'), area: 'features' as const },
      { title: 'Solutions', href: topicPath('windows-phone', 'en'), area: 'solutions' as const },
      { title: 'Docs', href: withLocale(docsPath, 'en'), area: 'docs' as const },
      { title: 'Tools', href: withLocale(toolsPath, 'en'), area: 'tools' as const },
      { title: 'Tutorials', href: tutorialPath(), area: 'tutorials' as const },
    ];
  }
  return [
    { title: '首页', href: '', area: 'home' as const },
    { title: '功能', href: featuresPath, area: 'features' as const },
    { title: '专题', href: topicPath('windows-phone', 'zh-CN'), area: 'solutions' as const },
    { title: '使用文档', href: docsPath, area: 'docs' as const },
    { title: '工具参考', href: toolsPath, area: 'tools' as const },
  ];
}

export function getProjectLinks(lang: Locale = 'zh-CN') {
  if (lang === 'en') {
    return [
      { title: 'Architecture', href: withLocale(architecturePath, 'en'), icon: 'branch' },
      { title: 'Compatibility', href: withLocale(compatibilityPath, 'en'), icon: 'check' },
      { title: 'Changelog', href: withLocale(changelogPath, 'en'), icon: 'document' },
    ];
  }
  return [
    { title: '项目架构', href: architecturePath, icon: 'branch' },
    { title: '兼容性', href: compatibilityPath, icon: 'check' },
    { title: '更新日志', href: changelogPath, icon: 'document' },
  ];
}

export const navigation = getNavigation('zh-CN');
export const projectLinks = getProjectLinks('zh-CN');

export function getSidebar(lang: Locale = 'zh-CN') {
  if (lang === 'en') {
    return [
      {
        title: 'Getting Started',
        links: [
          { title: 'Quick Start', href: withLocale(docsPath, 'en') },
          { title: 'Installation', href: withLocale(installPath, 'en') },
          { title: 'Troubleshooting', href: withLocale(troubleshootingPath, 'en') },
        ],
      },
      {
        title: 'Solutions',
        links: [
          { title: 'Windows Phone MCP', href: topicPath('windows-phone', 'en') },
          { title: 'UWP & Metro AI', href: topicPath('uwp', 'en') },
          { title: 'MSBuild 14 MCP', href: topicPath('msbuild', 'en') },
          { title: 'VS2015 DTE IDE', href: topicPath('ide-automation', 'en') },
          { title: 'Debug & PerfView', href: topicPath('profiling', 'en') },
        ],
      },
      {
        title: 'Tutorials',
        links: [
          { title: 'All Tutorials', href: tutorialPath() },
          ...tutorials.map((t) => ({ title: t.title, href: tutorialPath(t.slug) })),
        ],
      },
      {
        title: 'Reference',
        links: [
          { title: 'Tool Reference (94)', href: withLocale(toolsPath, 'en') },
          ...getProjectLinks('en'),
        ],
      },
    ];
  }

  return [
    {
      title: '入门',
      links: [
        { title: '快速开始', href: docsPath },
        { title: '安装与配置', href: installPath },
        { title: '常见问题', href: troubleshootingPath },
      ],
    },
    {
      title: '场景专题',
      links: [
        { title: 'Windows Phone 模拟器', href: topicPath('windows-phone', 'zh-CN') },
        { title: 'UWP 与 Metro 应用', href: topicPath('uwp', 'zh-CN') },
        { title: 'MSBuild 14 构建', href: topicPath('msbuild', 'zh-CN') },
        { title: 'VS2015 IDE 自动化', href: topicPath('ide-automation', 'zh-CN') },
        { title: '调试与 PerfView 分析', href: topicPath('profiling', 'zh-CN') },
      ],
    },
    { title: '专题指南（中文原件）', links: guides.map(({ slug, title }) => ({ title, href: guidePath(slug) })) },
    { title: '项目参考', links: [{ title: '工具参考', href: toolsPath }, ...getProjectLinks('zh-CN')] },
  ];
}

export const sidebar = getSidebar('zh-CN');
