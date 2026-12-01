import type { ToolCategoryId } from './catalog';
import { guidePath } from './site';

export interface FeatureTile {
  id: string;
  icon: string;
  title: string;
  tone: 'accent' | 'blue' | 'teal' | 'indigo';
  wide?: boolean;
  tag: string;
  href: string;
  categories: ToolCategoryId[];
  summary: string;
  detail: string;
}

export const features: FeatureTile[] = [
  {
    id: 'build',
    icon: 'code',
    title: '构建与测试',
    tone: 'accent',
    wide: true,
    tag: 'MSBuild 14 · VSTest · MSTest',
    href: guidePath('cli-guide'),
    categories: ['build'],
    summary: '使用 MSBuild 14 和 VS 测试执行器，完成构建、单元测试及 dryRun 计划预览。',
    detail:
      '自动发现 VS2015 与已安装 Windows SDK，检查解决方案中的真实项目名、配置和平台，再用 MSBuild、devenv、VSTest 或 MSTest 执行隔离的本机工作流。',
  },
  {
    id: 'ide',
    icon: 'monitor',
    title: 'IDE 与调试',
    tone: 'indigo',
    tag: 'DTE · CDB · Breakpoints',
    href: guidePath('ide-guide'),
    categories: ['ide', 'debug'],
    summary: '连接运行中的 VS2015，维护文档缓冲、断点调试与 CDB 转储快照。',
    detail:
      '通过进程身份连接 VS2015 IDE，读取错误列表与输出窗格、执行增量编辑、设置断点与求值；命令行调试工具同时支持本地转储与进程快照分析。',
  },
  {
    id: 'phone',
    icon: 'boxes',
    title: '设备与部署',
    tone: 'blue',
    tag: 'WP8.1 · Win10 Mobile · XDE',
    href: guidePath('phone-guide'),
    categories: ['phone'],
    summary: '管理 Windows Phone 8.1 与 Windows 10 Mobile 模拟器及应用生命周期。',
    detail:
      '发现 XDE 与 CoreCon 目标，建立持久会话，部署应用包、查询设备状态、发送输入并通过客体截图核验界面状态。',
  },
  {
    id: 'diagnostics',
    icon: 'pulse',
    title: '诊断与性能',
    tone: 'teal',
    wide: true,
    tag: 'PerfView · ETL · CLR GC',
    href: guidePath('diagnostics-performance'),
    categories: ['diagnostics'],
    summary: '采集结构化编译诊断、CPU/内存/GC 时间序列并离线分析 ETL 热点。',
    detail:
      '保存不可覆盖的运行记录、SHA-256 证据快照与结构化错误位置；使用 PerfView 离线分析客体或宿主 ETL，按包实例与符号归因热点。',
  },
];
