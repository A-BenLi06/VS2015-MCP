# VS2015 MCP 官网

官网通过 Astro 预渲染，默认面向独立域名根目录 `https://vs2015mcp.benli06.site/` 构建，并提供完整的简体中文与英文双语路由（`/en/`）、5 组场景专题页、5 篇英文实战教程及 94 项工具详情页。安装、架构、兼容性及常见问题使用 MDX，专题手册与更新日志读取仓库原文，工具参考在构建时调用本地 MCP 服务的 `tools/list` 生成。

## 本地开发与 SEO 校验

网站使用 Node.js 24.16.0 和 pnpm 11.25.0。服务运行要求见[中文项目说明](../README.zh-CN.md)（或 [English README](../README.md)）。在仓库根目录执行：

```powershell
npm ci --prefix visual-studio-2015-mcp --omit=dev
pnpm --dir website install --frozen-lockfile
pnpm --dir website dev
```

运行 `pnpm --dir website check` 检查 TypeScript 和 Astro，运行 `pnpm --dir website build` 生成 `website/dist/`（含 `sitemap-index.xml`、`sitemap.xml`、`robots.txt`、`og-image.png` 与 `og-image-zh.png`），运行 `pnpm --dir website verify:seo` 对全站页面做自动化 SEO 与内部链接校验。工具参考的构建只启动服务和枚举工具，Linux 构建机无需安装 VS2015 或 PowerShell。

## 发布与镜像模式

[官网工作流](../.github/workflows/deploy-website.yml)会同时构建两份产物：

1. **主站根路径产物（`vs2015-mcp-website-root`）**：`SITE_ORIGIN=https://vs2015mcp.benli06.site`、`SITE_BASE=/`，可直接部署至主站 nginx 根目录。
2. **GitHub Pages 镜像产物**：`SITE_BASE=/VS2015-MCP` 且开启 `SITE_MIRROR_MODE=true`，所有页面保留指向 `https://vs2015mcp.benli06.site` 的 `canonical`，并输出 `noindex, follow` 与自动跳转至主站。

本地模拟 GitHub Pages 镜像构建可执行：

```powershell
$env:SITE_ORIGIN = 'https://a-benli06.github.io'
$env:SITE_BASE = '/VS2015-MCP'
$env:CANONICAL_ORIGIN = 'https://vs2015mcp.benli06.site'
$env:SITE_MIRROR_MODE = 'true'
pnpm --dir website build
pnpm --dir website verify:seo
```

## 样式和兼容性

Metroweb 提供手机端 Pivot、AppBar 和触控动画。桌面扩展位于 `src/styles/desktop.css`。主题用 CSS 变量，Shiki 样式位于 `src/lib/editor-themes.ts`。使用 Metroweb 自带的 OFL Selawik 衍生字体，中文交由系统字体回退。随发布产物分发的许可在 [public/licenses](public/licenses/metroweb/THIRD-PARTY-NOTICES.md)。

基础首页、文档、工具详情和下载链接以 HTML 提供。React 岛屿用于手机导航、主题切换和工具筛选。打包目标含 Chrome / Edge 109 与 Firefox 115。缺少 Metroweb 所用动画能力时，手机导航保留普通链接。桌面扩展参考 [Windows 8.1 Hub 与 NavBar](https://blogs.windows.com/windowsdeveloper/2013/08/13/designing-and-building-user-interfaces-for-windows/)、[WinJS 3.0 控件样式](https://github.com/winjs/winjs/tree/release/3.0.1/src/less) 与 [Windows Phone 8.1 的 Pivot 和 AppBar](https://blogs.windows.com/windowsdeveloper/2014/04/18/winjs-on-windows-phone-8-1/)。
