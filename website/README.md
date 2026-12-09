# VS2015 MCP 官网

官网通过 Astro 预渲染。安装、架构、兼容性及常见问题使用 MDX。六份专题手册与更新日志读取仓库原文。工具参考在构建时调用本地 MCP 服务的 `tools/list`，按服务返回的 JSON Schema 生成独立详情页。

## 本地开发

网站使用 Node.js 24.16.0 和 pnpm 11.25.0。服务运行要求见[中文项目说明](../README.zh-CN.md)（或 [English README](../README.md)）。在仓库根目录执行：

```powershell
npm ci --prefix visual-studio-2015-mcp --omit=dev
pnpm --dir website install --frozen-lockfile
pnpm --dir website dev
```

运行 `pnpm --dir website check` 检查 TypeScript 和 Astro，运行 `pnpm --dir website build` 生成 `website/dist/`。工具参考的构建只启动服务和枚举工具，Linux 构建机无需安装 VS2015 或 PowerShell。

## 发布

[官网工作流](../.github/workflows/deploy-website.yml)使用 GitHub Pages 的项目地址构建并上传静态产物。生产部署从仓库允许的分支运行。预览同样的 Pages 路径可执行：

```powershell
$env:SITE_ORIGIN = 'https://a-benli06.github.io'
$env:SITE_BASE = '/VS2015-MCP'
pnpm --dir website build
pnpm --dir website preview
```

未设置 `SITE_BASE` 的构建用于托管在域名根目录的站点。

## 样式和兼容性

Metroweb 提供手机端 Pivot、AppBar 和触控动画。桌面扩展位于 `src/styles/desktop.css`。主题用 CSS 变量，Shiki 样式位于 `src/lib/editor-themes.ts`。使用 Metroweb 自带的 OFL Selawik 衍生字体，中文交由系统字体回退。随发布产物分发的许可在 [public/licenses](public/licenses/metroweb/THIRD-PARTY-NOTICES.md)。

基础首页、文档、工具详情和下载链接以 HTML 提供。React 岛屿用于手机导航、主题切换和工具筛选。打包目标含 Chrome / Edge 109 与 Firefox 115。缺少 Metroweb 所用动画能力时，手机导航保留普通链接。桌面扩展参考 [Windows 8.1 Hub 与 NavBar](https://blogs.windows.com/windowsdeveloper/2013/08/13/designing-and-building-user-interfaces-for-windows/)、[WinJS 3.0 控件样式](https://github.com/winjs/winjs/tree/release/3.0.1/src/less) 与 [Windows Phone 8.1 的 Pivot 和 AppBar](https://blogs.windows.com/windowsdeveloper/2014/04/18/winjs-on-windows-phone-8-1/)。
