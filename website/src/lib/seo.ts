import { repository } from './site';

export const CANONICAL_ORIGIN = (process.env.CANONICAL_ORIGIN || 'https://vs2015mcp.benli06.site').replace(/\/$/u, '');
export const IS_MIRROR_MODE = process.env.SITE_MIRROR_MODE === 'true';

export type Locale = 'zh-CN' | 'en';

const topicRoutes = new Set([
  '/windows-phone/',
  '/uwp/',
  '/msbuild/',
  '/ide-automation/',
  '/profiling/',
]);

const coreDocRoutes = new Set([
  '/docs/quick-start.html',
  '/docs/installation.html',
  '/docs/architecture.html',
  '/docs/compatibility.html',
  '/docs/troubleshooting.html',
  '/docs/changelog.html',
  '/docs/licenses.html',
  '/docs/tools.html',
]);

export function normalizeCanonicalPath(pathname: string, base = '/'): string {
  let clean = pathname || '/';
  const normalizedBase = base.replace(/\/$/u, '');
  if (normalizedBase && normalizedBase !== '/') {
    if (clean === normalizedBase) clean = '/';
    else if (clean.startsWith(`${normalizedBase}/`)) clean = clean.slice(normalizedBase.length);
  }
  if (!clean.startsWith('/')) clean = `/${clean}`;
  clean = clean.replace(/\/index\.html$/u, '/') || '/';
  return clean;
}

const directoryRoutePattern = /^\/(?:en\/?)?$|^\/(?:en\/)?(?:windows-phone|uwp|msbuild|ide-automation|profiling)\/?$|^\/en\/tutorials(?:\/[^/.]+)?\/?$/u;

export function normalizeSitemapPath(pathname: string, base = '/'): string {
  const clean = normalizeCanonicalPath(pathname, base);
  if (clean === '/') return '/';
  if (directoryRoutePattern.test(clean)) {
    return clean.endsWith('/') ? clean : `${clean}/`;
  }
  if (clean.endsWith('/')) return `${clean.slice(0, -1)}.html`;
  return clean.endsWith('.html') ? clean : `${clean}.html`;
}

export function canonicalUrlFor(pathname: string, base = '/'): string {
  return new URL(normalizeCanonicalPath(pathname, base), CANONICAL_ORIGIN).href;
}

export function alternatePairFor(cleanPath: string): { zh: string; en: string; xDefault: string } | undefined {
  let zhPath: string | undefined;
  let enPath: string | undefined;

  if (cleanPath === '/' || cleanPath === '/en/') {
    zhPath = '/';
    enPath = '/en/';
  } else if (cleanPath === '/features.html' || cleanPath === '/en/features.html') {
    zhPath = '/features.html';
    enPath = '/en/features.html';
  } else {
    const stripped = cleanPath.startsWith('/en/') ? cleanPath.slice(3) : cleanPath;
    if (topicRoutes.has(stripped) || coreDocRoutes.has(stripped) || /^\/docs\/tool\/[^/]+\.html$/u.test(stripped)) {
      zhPath = stripped;
      enPath = `/en${stripped}`;
    }
  }

  if (!zhPath || !enPath) return undefined;
  const zh = new URL(zhPath, CANONICAL_ORIGIN).href;
  const en = new URL(enPath, CANONICAL_ORIGIN).href;
  return { zh, en, xDefault: en };
}

export function ogImageFor(lang: Locale) {
  const file = lang === 'en' ? 'og-image.png' : 'og-image-zh.png';
  return {
    url: new URL(`/${file}`, CANONICAL_ORIGIN).href,
    width: '1200',
    height: '630',
    alt: lang === 'en'
      ? 'Visual Studio 2015 MCP Server — MSBuild 14, EnvDTE IDE, UWP & Windows Phone Emulator Automation'
      : 'VS2015 MCP — Visual Studio 2015、MSBuild 14 与 Windows Phone 模拟器本地 MCP 服务',
  };
}

export function buildHomeJsonLd(lang: Locale, version: string, toolCount: number) {
  const isEn = lang === 'en';
  const url = new URL(isEn ? '/en/' : '/', CANONICAL_ORIGIN).href;
  const image = ogImageFor(lang).url;
  const logo = new URL('/logo.png', CANONICAL_ORIGIN).href;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'Visual Studio 2015 MCP Server',
        alternateName: ['VS2015-MCP', 'VS2015 MCP', '@benli06/visual-studio-2015-mcp', 'visual-studio-2015-mcp'],
        applicationCategory: 'DeveloperApplication',
        applicationSubCategory: 'Model Context Protocol Server',
        operatingSystem: 'Windows 10, Windows 11',
        softwareVersion: version,
        inLanguage: lang,
        url,
        codeRepository: repository,
        sameAs: [
          repository,
          'https://www.npmjs.com/package/@benli06/visual-studio-2015-mcp',
          'https://registry.modelcontextprotocol.io/v0.1/servers/io.github.A-BenLi06%2Fvisual-studio-2015-mcp/versions/latest',
        ],
        downloadUrl: `${repository}/releases/tag/v${version}`,
        license: 'https://opensource.org/licenses/MIT',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        image,
        screenshot: image,
        author: {
          '@type': 'Person',
          name: 'A-BenLi06',
          url: 'https://github.com/A-BenLi06',
        },
        keywords: 'Visual Studio 2015 MCP, VS2015 MCP Server, Windows Phone MCP, Windows Phone emulator automation, MSBuild 14, UWP AI coding, Visual Studio DTE MCP, PerfView MCP',
        description: isEn
          ? `Local stdio Model Context Protocol (MCP) server with ${toolCount} tools for Visual Studio 2015 Update 3, MSBuild 14, EnvDTE IDE automation, UWP, Windows Phone 8.1 / Windows 10 Mobile emulators, CDB, and PerfView.`
          : `面向 Windows 的本地 stdio MCP 服务，提供 ${toolCount} 项工具驱动 Visual Studio 2015 Update 3、MSBuild 14、EnvDTE IDE 自动化、UWP、Windows Phone 8.1 / Windows 10 Mobile 模拟器、CDB 与 PerfView。`,
        featureList: isEn
          ? [
              'MSBuild 14 builds, dryRun planning, and structured ILogger diagnostics',
              '33 persistent Visual Studio 2015 EnvDTE IDE automation tools without VSIX',
              'Windows Phone 8.1 and Windows 10 Mobile XDE/CoreCon emulator control & screenshots',
              'WinRT XAML visual tree inspection and action execution',
              'CDB dump analysis, CPU/memory/CLR sampling, and PerfView ETL appCpu hotspot attribution',
            ]
          : [
              'MSBuild 14 构建、dryRun 计划与结构化 ILogger 编译诊断',
              '无需 VSIX 插件的 33 项常驻 Visual Studio 2015 EnvDTE IDE 自动化工具',
              'Windows Phone 8.1 与 Windows 10 Mobile XDE/CoreCon 模拟器操控与截图',
              'WinRT XAML 视觉树检查与节点动作执行',
              'CDB 离线转储分析、CPU/内存/CLR 采样与 PerfView ETL appCpu 热点归因',
            ],
      },
      {
        '@type': 'WebSite',
        name: isEn ? 'Visual Studio 2015 MCP Documentation' : 'VS2015 MCP 官方文档',
        url,
        inLanguage: lang,
        publisher: {
          '@type': 'Person',
          name: 'A-BenLi06',
          image: logo,
        },
      },
    ],
  };
}

export function buildArticleJsonLd(options: {
  lang: Locale;
  title: string;
  description: string;
  canonicalUrl: string;
  breadcrumbs: { name: string; url: string }[];
}) {
  const { lang, title, description, canonicalUrl, breadcrumbs } = options;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: title,
        description,
        inLanguage: lang,
        url: canonicalUrl,
        image: ogImageFor(lang).url,
        author: {
          '@type': 'Person',
          name: 'A-BenLi06',
          url: 'https://github.com/A-BenLi06',
        },
        about: {
          '@type': 'SoftwareApplication',
          name: 'Visual Studio 2015 MCP Server',
          url: new URL(lang === 'en' ? '/en/' : '/', CANONICAL_ORIGIN).href,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: crumb.url,
        })),
      },
    ],
  };
}
