# VS2015 MCP 官网

官网使用 Astro 生成静态网页。专题指南读取服务端的 `visual-studio-2015-mcp/docs/`，工具参考来自同目录的中文版 README。新增工具或指南时，请同步维护服务端文档。

## 本地开发

网站构建需要 Node.js 22.23.4 或更高版本。MCP 服务的运行要求见[项目说明](../README.md)。

在仓库根目录运行 `npm --prefix website ci` 安装锁定的依赖，再运行 `npm --prefix website run dev` 启动本地开发服务器。运行 `npm --prefix website run build` 生成 `website/dist/`，或运行 `npm --prefix website run preview` 检查构建产物。

## 发布

默认构建适用于站点根路径。部署到项目级 GitHub Pages 时，先设置站点的根地址与项目路径。

```powershell
$env:SITE_ORIGIN = 'https://a-benli06.github.io'
$env:SITE_BASE = '/VS2015-MCP'
npm --prefix website run build
```

GitHub Pages 从 `gh-pages` 分支的根目录部署。将 `website/dist/` 的完整内容发布到该目录，并保留空的 `.nojekyll` 文件，让 GitHub Pages 直接托管 Astro 生成的文件。
