import type { Locale } from './seo';
import { guidePath, topicPath } from './site';

export function getFeatures(lang: Locale = 'zh-CN') {
  if (lang === 'en') {
    return [
      {
        icon: 'code',
        title: 'Build & Test',
        tone: 'accent',
        href: topicPath('msbuild', 'en'),
        summary: 'Run MSBuild 14, devenv, VSTest, and MSTest with dry-run previews and structured diagnostics.',
        detail: 'Discover VS2015 and installed SDKs, inspect real solution configurations and platforms, and capture multi-node MSBuild 14 errors, warnings, and target timings.',
      },
      {
        icon: 'monitor',
        title: 'IDE & Debugging',
        tone: 'slate',
        href: topicPath('ide-automation', 'en'),
        summary: 'Attach to running VS2015 instances via EnvDTE, edit buffers, and control breakpoints.',
        detail: 'Connect by process ID and start time without a VSIX plugin, apply SHA-256 range edits, step through threads/frames, or run offline CDB dump and SOS heap analysis.',
      },
      {
        icon: 'boxes',
        title: 'Phone & UWP',
        tone: 'blue',
        href: topicPath('windows-phone', 'en'),
        summary: 'Automate Windows Phone 8.1 and Windows 10 Mobile emulators, XAML trees, and Appx deploys.',
        detail: 'Manage XDE and CoreCon targets, bind persistent PhoneSession instances, inject guest pixel input, inspect WinRT XAML trees, and capture verified PNG screenshots.',
      },
      {
        icon: 'pulse',
        title: 'Diagnostics & Profiling',
        tone: 'graphite',
        href: topicPath('profiling', 'en'),
        summary: 'Sample CPU, memory, and CLR counters, compare baselines, and analyze PerfView ETLs.',
        detail: 'Store immutable run histories, capture WP8.1/Win10M guest WPR traces, and run offline PerfView appCpu reports with package-bound native PDB hotspot attribution.',
      },
    ];
  }

  return [
    {
      icon: 'code',
      title: '构建与测试',
      tone: 'accent',
      href: guidePath('cli-guide'),
      summary: '使用 MSBuild 14 和 VS 测试执行器，完成构建、单元测试及命令预览。',
      detail: '发现 VS2015 与已安装 SDK，检查解决方案中的真实项目名、配置和平台，再用 MSBuild、devenv、VSTest 或 MSTest 执行本机工作流。',
    },
    {
      icon: 'monitor',
      title: 'IDE 与调试',
      tone: 'slate',
      href: guidePath('ide-guide'),
      summary: '连接运行中的 VS2015，读取项目状态、构建结果或调试上下文。',
      detail: '使用进程身份连接 IDE，维护文档缓冲、断点和调试会话。命令行工具还支持本地转储和进程快照分析。',
    },
    {
      icon: 'boxes',
      title: '设备与部署',
      tone: 'blue',
      href: guidePath('phone-guide'),
      summary: '管理 Windows Phone 8.1 与 Windows 10 Mobile 模拟器。',
      detail: '发现 XDE 和 CoreCon 目标，部署项目、读取设备状态，并使用客体截图校验输入动作。',
    },
    {
      icon: 'pulse',
      title: '诊断与性能',
      tone: 'graphite',
      href: guidePath('diagnostics-performance'),
      summary: '读取编译诊断、采样 CPU 和内存并对照历史数据。',
      detail: '保存结构化诊断、运行记录和性能产物。使用 PerfView 离线分析 ETL，按包与进程实例归因热点。',
    },
  ];
}

export const features = getFeatures('zh-CN');

export function getTopicCards(lang: Locale = 'zh-CN') {
  if (lang === 'en') {
    return [
      { slug: 'windows-phone', title: 'Windows Phone MCP', desc: 'XDE/CoreCon emulator automation, PhoneSession, guest input & Device Portal WPR' },
      { slug: 'uwp', title: 'UWP & Metro AI Coding', desc: 'Appx package identity, WinRT XAML tree automation, and windows81-metro-dev' },
      { slug: 'msbuild', title: 'MSBuild 14 MCP Server', desc: 'Solution inspection, dryRun build planning, multi-node ILogger diagnostics' },
      { slug: 'ide-automation', title: 'Visual Studio DTE MCP', desc: '33 persistent IDE tools, SHA-256 buffer edits, breakpoints & expression eval' },
      { slug: 'profiling', title: 'Debugging & PerfView MCP', desc: 'CDB dumps, SOS heaps, CPU/CLR sampling, and package-bound appCpu ETL reports' },
    ];
  }
  return [
    { slug: 'windows-phone', title: 'Windows Phone MCP', desc: 'WP8.1 / Win10M 模拟器控制、PhoneSession、客体截图与 Device Portal WPR' },
    { slug: 'uwp', title: 'UWP 与 Metro 应用开发', desc: 'Appx 清单身份核对、WinRT XAML 视觉树自动化与 windows81-metro-dev 规范' },
    { slug: 'msbuild', title: 'MSBuild 14 MCP 服务', desc: '解决方案只读检查、dryRun 计划、ILogger 结构化诊断与 VSTest/MSTest' },
    { slug: 'ide-automation', title: 'VS2015 DTE IDE 自动化', desc: '无需扩展的 33 项常驻 IDE 工具：ROT 连接、增量编辑、断点与单步调试' },
    { slug: 'profiling', title: '调试与 PerfView 分析', desc: 'CDB 离线转储与 SOS 堆统计、CPU/CLR 采样对照与 PerfView appCpu 归因' },
  ];
}
