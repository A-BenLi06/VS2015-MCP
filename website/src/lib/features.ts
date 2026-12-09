import { guidePath } from './site';

export const features = [
  { icon: 'code', title: '构建与测试', tone: 'accent', href: guidePath('cli-guide'),
    summary: '使用 MSBuild 14 和 VS 测试执行器，完成构建、单元测试及命令预览。',
    detail: '发现 VS2015 与已安装 SDK，检查解决方案中的真实项目名、配置和平台，再用 MSBuild、devenv、VSTest 或 MSTest 执行本机工作流。' },
  { icon: 'monitor', title: 'IDE 与调试', tone: 'slate', href: guidePath('ide-guide'),
    summary: '连接运行中的 VS2015，读取项目状态、构建结果或调试上下文。',
    detail: '使用进程身份连接 IDE，维护文档缓冲、断点和调试会话。命令行工具还支持本地转储和进程快照分析。' },
  { icon: 'boxes', title: '设备与部署', tone: 'blue', href: guidePath('phone-guide'),
    summary: '管理 Windows Phone 8.1 与 Windows 10 Mobile 模拟器。',
    detail: '发现 XDE 和 CoreCon 目标，部署项目、读取设备状态，并使用客体截图校验输入动作。' },
  { icon: 'pulse', title: '诊断与性能', tone: 'graphite', href: guidePath('diagnostics-performance'),
    summary: '读取编译诊断、采样 CPU 和内存并对照历史数据。',
    detail: '保存结构化诊断、运行记录和性能产物。使用 PerfView 离线分析 ETL，按包与进程实例归因热点。' },
];
