import { repository } from './site.mjs';
import { nodeMinimum } from './source.mjs';

export const quickStart = {
  title: "快速开始",
  description: "在 Windows 上安装 VS2015 MCP，将它接入支持 stdio 的客户端，然后用本机的 MSBuild 14 预览第一次构建。",
  sections: [
    {
      id: "requirements",
      title: "环境要求",
      body: `<ul>
<li>Windows、Node.js ${nodeMinimum} 或更高版本及 PowerShell 7（<code>pwsh</code>）。</li>
<li>完整的 Visual Studio 2015 和项目需要的目标 SDK。项目已在 Windows 10 22H2 与 VS2015 Update 3 上验证。单独安装的 Build Tools 2015 目前超出安装发现范围。</li>
<li>如需使用手机模拟器，还需要对应的 SDK、已安装的模拟器镜像、Hyper-V 和相关权限。参见<a href="./guide-phone-guide.html">手机模拟器指南</a>。</li>
</ul>`,
    },
    {
      id: "install",
      title: "安装服务端",
      body: `<p>在普通 PowerShell 7 窗口中克隆仓库，进入服务端目录并安装生产依赖。</p>
<pre><code class="language-powershell">git clone ${repository}.git
Set-Location .\\VS2015-MCP\\visual-studio-2015-mcp
npm ci --omit=dev</code></pre>
<p>也可以从 GitHub Release 下载 <strong>Source code (zip)</strong>。解压后进入仓库中的 <code>visual-studio-2015-mcp</code> 目录，再执行 <code>npm ci --omit=dev</code>。<a href="${repository}/releases/latest">查看最新 Release</a></p>`,
    },
    {
      id: "configure",
      title: "配置客户端",
      body: `<p>在服务端目录运行配置脚本。它读取本机路径并输出 JSON，由你将结果合并到 MCP 客户端配置。</p>
<pre><code class="language-powershell">pwsh -NoProfile -File .\\scripts\\Print-McpConfig.ps1</code></pre>
<p>支持 <code>mcpServers</code> 的客户端可使用下面的结构。路径请以你的脚本输出为准。使用其他格式的客户端时，将 <code>command</code>、<code>args</code>、<code>env</code> 填入对应的 stdio 设置。</p>
<pre><code class="language-json">{
  "mcpServers": {
    "visual-studio-2015": {
      "command": "C:\\\\Program Files\\\\nodejs\\\\node.exe",
      "args": [
        "C:\\\\Projects\\\\VS2015-MCP\\\\visual-studio-2015-mcp\\\\src\\\\server.mjs"
      ],
      "env": {
        "VS2015_MCP_PWSH": "C:\\\\Program Files\\\\PowerShell\\\\7\\\\pwsh.exe"
      }
    }
  }
}</code></pre>
<p>客户端直接启动 Node.js 与服务端入口。这个入口使用标准输入输出传输 MCP 消息。通常需要在保存配置后重新加载或重启客户端。</p>`,
    },
    {
      id: "verify",
      title: "验证连接",
      body: `<p>从普通 PowerShell 环境启动客户端，打开已配置的 <code>visual-studio-2015</code> 服务并调用 <code>vs2015_discover</code>。首次验证可以传入空参数对象 <code>{}</code>。</p>
<p>在返回结果中查看 <code>capabilities.developerEnvironment</code>、<code>tools.msbuild.version</code>、工具路径和组件缺失提示。已安装且可用的 MSBuild 14 会返回以 <code>14.</code> 开头的版本号。<a href="./tools.html">浏览工具参考</a></p>`,
    },
    {
      id: "first-build",
      title: "预览并执行构建",
      body: `<p>在 MCP 客户端调用 <code>vs2015_inspect_solution</code> 查看解决方案中的项目、配置和平台。将示例路径换成你的 <code>.sln</code> 文件。</p>
<pre><code class="language-json">{
  "path": "C:\\\\Projects\\\\Example\\\\Example.sln"
}</code></pre>
<p>把结果中实际存在的配置和平台填入 <code>vs2015_msbuild</code>。下面用 <code>Debug</code>、<code>Any CPU</code> 演示。<code>dryRun</code> 初始化工具环境并返回计划，适合先核对命令行。</p>
<pre><code class="language-json">{
  "path": "C:\\\\Projects\\\\Example\\\\Example.sln",
  "targets": [
    "Build"
  ],
  "properties": {
    "Configuration": "Debug",
    "Platform": "Any CPU"
  },
  "verbosity": "minimal",
  "dryRun": true
}</code></pre>
<p>确认计划后，将 <code>dryRun</code> 改为 <code>false</code> 执行构建，并检查退出码和超时状态。参见<a href="./guide-cli-guide.html">命令行构建指南</a>。</p>`,
    },
    {
      id: "optional-tools",
      title: "安装可选工具",
      body: `<p>离线 ETL 报告可使用 PerfView，命令行 dump 和进程快照分析可使用 CDB。项目附带的获取脚本会验证下载并安装到独立的用户目录。</p>
<pre><code class="language-powershell">pwsh -NoProfile -File .\\scripts\\Get-PerfView.ps1 -Version 4.0.0
pwsh -NoProfile -File .\\scripts\\Get-WindowsDebugger.ps1</code></pre>
<p>将脚本返回的实际路径通过 <code>-PerfViewPath</code> 和 <code>-DebuggerRoot</code> 传给 <code>Print-McpConfig.ps1</code>，再更新客户端配置。可以用 <code>-HistoryRoot</code> 指定运行记录与诊断产物的目录。参见<a href="./guide-diagnostics-performance.html">诊断与性能指南</a>和<a href="./guide-debug-guide.html">命令行调试指南</a>。</p>`,
    },
  ],
};

export const troubleshooting = {
  title: "常见问题",
  description: "从客户端连接、工具链发现、IDE 会话到手机模拟器，按当前状态定位问题。",
  sections: [
    {
      id: "stdio",
      title: "客户端无法启动服务",
      body: `<ul>
<li>检查 <code>node.exe</code>、<code>pwsh.exe</code> 和 <code>src/server.mjs</code> 是否存在，并确认客户端使用配置脚本生成的绝对路径。</li>
<li>若日志提示找不到模块，进入服务端目录再次运行 <code>npm ci --omit=dev</code>。如果移动了源码目录，重新生成客户端配置。</li>
<li>在终端手动运行 <code>npm start</code> 时，服务会等待读入 MCP 消息。客户端应直接启动 Node.js，避免把 npm 的启动输出写入协议标准输出。</li>
</ul>`,
    },
    {
      id: "discovery",
      title: "找不到 VS2015 或目标 SDK",
      body: `<p>先用 <code>vs2015_discover</code> 检查安装路径、工具版本和缺失组件。若使用自定义安装位置，运行 <code>Print-McpConfig.ps1</code> 时提供 <code>-VsRoot</code>，或者向工具请求传入 <code>vsRoot</code>。</p>
<p>启动客户端前，请打开普通 PowerShell，避免继承另一个 VS Developer Prompt 的 <code>INCLUDE</code>、<code>LIB</code> 和 <code>PATH</code>。如果发现了 VS2015，但缺少项目需要的 Windows SDK、目标包或 VC 工具，按项目依赖安装对应组件。</p>
<p>项目的配置和平台可用 <code>vs2015_inspect_solution</code> 核对。<code>architecture</code> 选择开发环境，<code>hostArchitecture</code> 选择运行 MSBuild 的进程位数，<code>properties.Platform</code> 对应项目平台。参见<a href="./guide-cli-guide.html">命令行构建指南</a>。</p>`,
    },
    {
      id: "build",
      title: "构建超时、报错或日志被截断",
      body: `<p><code>setupTimeoutMs</code> 默认允许 60 秒初始化开发环境，<code>timeoutMs</code> 默认允许目标工具运行 120 秒。按失败的阶段调整对应字段，并给客户端请求留出初始化、执行和启动时间。</p>
<p>优先检查退出码、<code>timedOut</code> 及 <code>truncated</code>。如果需要完整日志，可以让原生工具写入文件。用 <code>vs2015_build_diagnostics</code> 采集 MSBuild 结构化错误、警告和目标耗时，再用 <code>vs2015_diagnostics_read</code> 分页查看。参见<a href="./guide-diagnostics-performance.html">诊断与性能指南</a>。</p>`,
    },
    {
      id: "ide",
      title: "IDE 会话连接失败或中断",
      body: `<p>先打开 Visual Studio 2015，再用 <code>vs2015_instances</code> 获取进程 ID 与启动时间。确保 IDE 与 MCP 在同一用户和可访问的完整性级别下运行。如果 IDE 显示模态对话框，请在 IDE 中处理后再检查实例状态。</p>
<p><code>SESSION_BUSY</code> 表示另一个 MCP 会话持有该实例的租约。连接中断后，重新发现并连接实例，先确认当前构建或调试状态。若返回 <code>operationMayContinue</code>，原 IDE 操作可能仍在运行。参见<a href="./guide-ide-guide.html">IDE 自动化指南</a>。</p>`,
    },
    {
      id: "phone",
      title: "模拟器已运行，输入或截图仍失败",
      body: `<p>调用 <code>phone_discover</code> 和 <code>phone_status</code>，检查当前 XDE 进程身份以及 <code>shellReady</code>、<code>toolsReady</code>。如果启动请求超时，先刷新运行状态再决定是否重试，因为 SDK 可能已启动实例。</p>
<p>截图与输入以客体屏幕的像素坐标为准。模拟器重启后需要刷新进程 ID，部署目标则应从对应版本的 SDK 部署工具获取。参见<a href="./guide-phone-guide.html">手机模拟器指南</a>。</p>`,
    },
  ],
};
