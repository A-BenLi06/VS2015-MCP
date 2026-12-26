# Walkthrough

## 2026-11-16T23:29:40+08:00 — Visual Studio 2015 MCP 项目骨架

- 新增独立的 `visual-studio-2015-mcp` Node.js ESM 项目，使用官方 MCP SDK 的 stdio 服务和 PowerShell 7 执行层；保留现有 Metro 技能。
- 协议层使用 SDK，避免自行实现 JSON-RPC 生命周期；工具层面向 VS2015 / MSBuild 14，避免混入新版 VS 参数。
- 确认本机存在 VS2015、MSBuild 14、VSTest、MSTest 和 PowerShell 7.6.9；后续在临时目录进行真实构建验证。
- 验证：安装依赖并检查依赖树；结果见本次提交。

## 2026-11-16T23:32:28+08:00 — MCP 协议与构建工具层

- 新增官方 SDK stdio 服务、PowerShell JSON 桥、解决方案静态检查及 MSBuild/devenv/VSTest/MSTest/native 工具；取消请求会终止所属进程树。
- 参数以数组传递，MSBuild 属性另外按其语法转义；配置名、属性和输出语言不固定。
- 验证：5 项 Node 测试通过，覆盖属性转义、参数依赖、Unicode 解决方案、错误退出与超时映射；server 语法检查通过。
- PowerShell 后端与手机模拟器桥将在独立改动中接入。

## 2026-11-16T23:33:38+08:00 — 修正路径和 MSBuild 属性语义

- 独立审查发现相对路径未基于 workingDirectory 解析，MSBuild 属性逗号会被当作参数分隔符；统一路径基准并转义逗号。
- 暴露 VS2015 vcvarsall 的 sdkVersion/store 选择，支持直接工具调用时指定 Windows 8.1 SDK。
- 验证：6 项单元测试全部通过；审查同时验证 SDK2.4 握手与8项工具枚举。

## 2026-11-16T23:43:20+08:00 — 接入 VS2015 PowerShell 执行后端

- 通过注册表、VS140COMNTOOLS、显式目录和安装文件版本发现VS2015；发现并隔离14.x工具链与所选Windows SDK。
- 子进程加载vcvarsall，原生工具用ProcessStartInfo.ArgumentList，保持宿主环境和工具语言；并发读取有界输出，返回原始退出码与超时状态。
- 低内存并发验证发现30秒环境初始化超时，因此将setupTimeoutMs与目标工具timeoutMs分开（默认60秒，可配置）；目标1秒超时仍按预期终止。
- 验证：真实SDK MCP客户端集成7项全部通过，含实际MSBuild属性写文件、中文空格目录C编译链接运行、SDK8.1选择、输出截断、无效安装、错误退出和进程超时，耗时约125秒。

## 2026-11-16T23:52:49+08:00 — WP8.1 / Windows 10 Mobile 模拟器与部署

- 接入12项phone工具：发现设备、启动、状态/IP、截图、输入、关闭、应用及部署CLI；服务共20项工具。XDE SDK使用隔离的32位Windows PowerShell5.1桥，部署和VS工具共用PowerShell7原生进程执行器。
- 区分CoreCon设备GUID、XDE进程ID、应用ProductID、Win10包全名；保留本地语言/显示名。8.1与10使用各自的输入接口，坐标统一guest像素；输入调用返回issued并要求截图核验。
- 截图先写唯一临时文件，验证后替换目标，避免旧图误报；返回MCP image。PIN从部署返回参数和日志中脱敏。
- 验证：9项单元测试、全部PowerShell语法检查及3项手机MCP集成测试通过；实测WP8.1状态和480x800截图、部署dryRun与PIN脱敏。
- Win10M实测：已启动独立实例，AutomationClient可连接且Hyper-V状态正常，但shell与tools pipe未就绪；未宣称Win10输入、应用部署/启动成功。保留版本能力与环境就绪的区别。
- 独立真实验证MCP取消与stdin EOF均清理完整进程树，无遗留进程；取消后服务仍可响应。

## 2026-11-16T23:55:09+08:00 — 保留取消与断连回归验证

- 纳入已通过的真实MCP取消/旧协议stdin EOF验证脚本，动态定位仓库与依赖；只清理本测试已确认的进程树，并生成临时JSON证据。
- 集成测试的总超时现在会通过AbortSignal传到MCP，避免测试超时后后台继续构建。
- 验证：原型实际取消1.072秒、EOF4.382秒清理完整链；服务取消后仍可枚举工具，遗留PID为0。路径适配后的脚本与集成测试语法检查通过。

## 2026-11-16T23:56:25+08:00 — 保留 Unicode 项目属性名

- 属性字典校验使用Unicode字母/数字/组合字符，去除不必要的ASCII语言限制，同时拒绝参数分隔符。
- 验证：6项规划测试通过，包括中文属性名和值、逗号转义及工作目录。

## 2026-11-16T23:58:51+08:00 — 接入说明、官方来源与验证边界

- 新增README、微软官方来源支持的深入CLI指南和手机指南，说明版本差异、标识映射、部署/输入完整流程，以及XDE本机反射与公开文档的证据区别。
- 新增动态生成本机MCP配置的PowerShell脚本；服务提供两份可读MCP resource，便于客户端获取详细用法。
- 验证：配置中的可执行文件与入口路径存在；真实MCP客户端确认20项工具、2份指南资源均可读取。
- 补充Win10M实测：通过MCP读取运行状态（shell/tools pipe仍false），发送Close成功，随后确认本次验证XDE进程已退出。未将未就绪设备的输入/应用操作标为通过。

## 2026-11-17T16:31:29+08:00 — 性能历史与热点比较数据层

- 新增不可覆盖的run/artifact/event文件存储、原始报告快照与SHA256，以及显式列映射/编码/数值区域规则的CSV导入。
- 比较先校验操作、上下文、采集器、指标单位和归因方式，再按时间或工作量归一化；缺失的截断报告行标未知，基线为零不输出虚假的百分比。
- 验证：3项历史/并发事件/本地化CSV/归一化与不兼容拒绝测试通过；修复BOM在引号前的解析问题。

## 2026-11-17T16:35:46+08:00 — 进程 CPU、内存及 CLR GC 时间序列

- 新增只读进程采样器，校验PID与启动时间，写入带完整结束标记的JSONL；通过语言无关的CIM CLR原始计数器读取分配与各代GC计数。
- 分析使用实际采样间隔计算CPU、分配与GC增量，计数器回绕/丢失标未知；只把操作时间窗内完整区间用于关联，不把进程计数器伪称函数热点。
- 验证：2项时间序列测试及PowerShell语法通过；自建.NET Framework分配fixture实测6秒采集8样本，CPU/内存/CLR均取得，测试进程已清理。

## 2026-11-17T16:40:42+08:00 — 将操作与性能历史接入 MCP

- 新增历史创建/查询、实际工具操作记录、进程采样/按操作摘要、CSV列检查、热点导入和基线比较工具。操作记录仅持久化参数字段名与结果状态，避免把凭据值写入历史。
- 原始CSV快照与结构化热点一同保留；操作时间窗只选完全位于其中的采样区间，明确时间相关性不等于因果。
- 验证：5项数据层测试通过；真实MCP客户端完成创建两轮历史→记录实际解决方案检查→导入本地化报告→对比归一化差值，集成通过。

## 2026-11-17T16:44:22+08:00 — MSBuild 14 结构化构建诊断

- 加入针对MSBuild14编译的ILogger，记录错误/警告代码、原始语言消息、文件起止行列、节点上下文和可选target耗时；使用独立缓存和base64日志参数。
- 新增vs2015_build_diagnostics与分页筛选读取；缺失尾记录、坏序号或截断均显式标不完整，不会把缺日志当零错误。
- 验证：logger真实多节点/中文/精确位置/截断/防覆盖/空格DLL路径验证通过；2项汇总测试与真实MCP故意失败项目（1警告1错误、历史筛选）通过。

## 2026-11-17T16:49:18+08:00 — 修正性能比较完整性与采样口径

- 独立审查复现百分比二次归一化、首样本峰值丢失、CLR延迟跨越动作窗口、并发清单未发布和非法样本误报完整；逐项修复并加入回归。
- 热点必须声明total/rate/ratio/gauge语义；只对累计量做曝光归一化。历史JSON原子发布，CLR使用自身采样时间，缺字段/坏时间/坏JSON不再标完整。
- 完整和中断采样均可落为artifact，原始证据快照带SHA256并在重新读取时核验。
- 验证：7项数据/并发/口径/MCP历史回归全部通过。

## 2026-11-17T16:55:00+08:00 — CLI debugging integration
Added debugger inventory, CDB dump/non-suspending live snapshot/initial-loader snapshot tools and an explicit VS2015 IDE handoff. Raw transcripts and failures are recorded as history artifacts. Fixed command sets isolate startup scripts and distinguish target lifecycle; no persistent stepping is claimed. Validation: real Windows inventory, dry-run argv/lifecycle and missing-CDB integration test passed (1 test). Actual CDB execution remains unverified because it is not installed.


## 2026-11-17T16:58:17+08:00 — Cooperative profiler cancellation
Added an opt-in stop-file grace period to the PowerShell bridge so profilers can detach and publish recovery state before forced termination. Cancellation keeps backend cleanup evidence; SIGINT/SIGTERM await owned children. Existing build tools retain immediate process-tree cleanup. Validation: cooperative abort/disconnect fixture passed, and real MSBuild MCP cancellation plus stdin EOF both passed with no remaining owned PIDs.


## 2026-11-17T16:59:58+08:00 — Historical diagnostic evidence
Build logs now use copied SHA-256 snapshots for re-reading and return explicit incomplete diagnostics on changed evidence. Interrupted builds retain artifact references; a generic history artifact reader makes saved debugger/profiler results accessible. Validation: real MSBuild MCP diagnostics integration passed, including deliberate snapshot tampering detected with unknown counts rather than false zero errors.


## 2026-11-17T17:08:36+08:00 — VS2015 profiler CLI and trace pipeline
Added Performance Tools discovery/help/status, bounded VSPerf CPU attach/detach with ownership checks and cooperative cancellation, VSPerfReport CSV/XML export and fixed offline PerfView CPU/GC reports. PerfView live collection is excluded because its internal failure cleanup can stop unrelated sessions. VSPX/ETL.zip extraction enumerates actual entries and streams only a selected ETL to a unique path with byte bounds. Distinct trace and artifact paths avoid overwriting return references. Validation: real profiler inventory/help, dry-run filters/capture, non-admin refusal and unsupported-command tests passed; archive multi-entry/size/traversal regressions passed. Real elevated ETW capture, detach and PerfView analysis remain unverified; CDB/PerfView were not installed and no live ETW sessions were started.


## 2026-11-17T17:10:21+08:00 — Compare CPU memory and GC by operation
Added profile_compare with source verification and operation/context/collector/settings/action matching. CPU and CLR use independent observed time windows; memory peaks stay absolute. CLR intervals crossing only the CPU window boundary are now included correctly, while missing/reset CLR coverage is explicit. Non-total hotspot duplicate keys are rejected instead of summing ratios/rates/gauges. Validation: 14 tests passed including real MCP process sampling/comparison, missing-CLR rejection, snapshot tampering, window boundaries and normalization regressions.


## 2026-11-17T17:12:16+08:00 — Managed heap type statistics from dumps
Added optional offline Framework SOS heapSummary to CDB dump analysis using !eeheap -gc and !dumpheap -stat, with explicit runtime validation. It reports heap/type statistics in the raw transcript and does not claim allocation history or retained-size analysis. Validation: debugger integration dry-run commands and invalid runtime rejection passed; real dump analysis still requires CDB and a suitable full-memory dump.


## 2026-11-17T17:12:49+08:00 — Discover profile targets through MCP
Added host process inventory with optional name filtering, PID/start-time identity and explicit inaccessible details. This completes target selection through MCP without relying on an external shell and distinguishes host PIDs from mobile guest apps. Validation: actual process discovery plus MCP sampling/history comparison integration passed.


## 2026-11-17T17:16:24+08:00 — v0.2 documentation and final validation
Published Chinese diagnostics/performance and debugging guides with Microsoft documentation, fixed-version PerfView sources, local VSPX implementation evidence, workflows, measurement semantics and explicit validation limits. Updated README and package/server version to 0.2.0, exposing four MCP guide resources. Final checks: 24 unit tests passed; 15 integration tests passed and 1 opt-in live-emulator screenshot test skipped; prior real cancellation/EOF checks both passed with no remaining owned processes. Release MCP handshake reported version 0.2.0, 45 tools and 4 readable resources. No CDB/PerfView installation or elevation was attempted; real debugger and elevated profiler execution remain environmental validation gaps.


## 2026-11-17T18:16:33+08:00 — 本机优先与可复现 PerfView 准备
用户确认本机进程和 WP8.1/Win10M 都需要，先推进本机实际验证。新增显式版本的官方 PerfView 获取脚本：校验 GitHub release SHA-256、文件大小与 Microsoft Authenticode，仅发布到独立用户目录，不修改 PATH/注册表/客户端。实测取得 4.0.0，hash=270e2ba419b0b2d93c4b15b0851f257edf655c92fe0ad95add3d0b5f6d6aad48，签名 Valid；供后续离线报告验证。


## 2026-11-17T18:29:54+08:00 — PerfView 真正离线报告闭环
使用微软 PerfView v4.0.0 仓库的 net.4.5.2.x64.etl.zip（Git blob SHA1 a81addc5158e6f2e643f2b393c1eb7ff5582de31）实测，发现ZIP输入的GCStats写入PerfView全局缓存，原封装找不到产物；修为先由既有安全提取器生成独立ETL，再NoGui/NoView分析。合并冗余目录并使用短文件名，为旧Framework分析器保留MAX_PATH报告后缀空间，超长路径明确拒绝。提取器新增内部JSON参数/管道返回，保持stdio单一JSON协议。验证：真实GC HTML/CSV、CPU CSV生成，实际函数数据经MCP导入历史并自对照为零差异；新增可选runtime集成与归档回归共2项通过。未启动ETW采集。


## 2026-11-17T18:30:56+08:00 — 独立用户目录中的官方 CDB
加入已验证版本的 Windows Debugger 获取脚本：从微软官方 MSIX bundle 用固定ETag/HTTP Range读取ZIP目录及x64最小依赖，限制下载量/展开大小、验证CRC与全部PE微软签名后发布；不运行installer、不修改PATH、不提权。固定包版本1.2611.4001.0用于可复现兼容性，不代表自动追随latest。实测仅下载14,352,637字节，20个PE签名Valid，CDB -version退出0（10.0.29680.1004）。实际自建Framework x64进程已生成完整dump并取得SOS类型堆数据；fixture全部清理。脚本PS/Node语法检查通过。


## 2026-11-17T18:34:20+08:00 — 真实 CDB 快照与堆诊断兼容性
实测当前CDB遇非侵入-pvr与-pd组合会在访问目标前退出且exit=0。按非侵入会话不建立debug port的语义，仅snapshot移除冗余-pd，保留-pvr/qd；不把此改动作为侵入式附加的降级路径。缺完成标记现在返回DEBUG_REPORT_INCOMPLETE，即使原生exit为0。增加VS2015_MCP_DEBUGGER_ROOT显式路径配置。验证：新建Framework x64 fixture通过真实MCP取得托管栈，目标保持存活并在测试finally清理；真实120MB自有dump通过MCP取得System.Byte[]与SOS堆表。补充zero-exit回归通过。系统符号不完整，未把!analyze根因判断计作已验证。


## 2026-11-17T18:34:53+08:00 — 固定调试器提取边界
审查便携CDB获取器时进一步限制动态扩展DLL名称为普通文件名字符，并在每次写入前验证解析后的绝对路径仍位于本次暂存目录；不依赖上游ZIP条目名称可信。Node语法检查通过；不重新下载或替换已经验签的工具。


## 2026-11-17T18:41:23+08:00 — v0.2.1 接入配置与双目标边界
更新文档为本轮真实验证结果，并提供手机客体性能接入现状（WP8.1 CoreCon/WpWpr、Win10M Device Portal/WPR，未实现实采，不误称宿主计数为客体热点）。Print-McpConfig新增显式PerfView/Debugger/History路径，并修复PATH中多个node/pwsh导致配置command/env成为数组的问题；始终选择首个实际命令来源。版本更新0.2.1。验证：25项单元测试通过；真实PerfView CPU/GC/历史对照、CDB自有进程快照和dump测试通过；配置与调试集成2项通过；由生成配置启动MCP确认45工具、5资源且发现实际CDB/PerfView。无遗留PerfView/CDB/测试fixture进程。当前仍未验证管理员VSPerf实时采集与手机客体采集。


## 2026-11-17T20:08:28+08:00 — 对接 VS2015-MCP 远端并启用提交后自动推送
保留原 origin 指向 MetroApp-developing-skill，新增 vs2015-mcp 远端。因远端 main 是独立初始提交，与本地历史无共同祖先，在 codex/vs2015-mcp 分支发布现有项目历史，避免覆盖远端 main。AGENTS.md 现在要求每次提交后推送当前分支上游，首次发布分支时设置 upstream，并禁止 force-push。验证：已读取远端 main 并确认两侧无共同祖先；本次提交推送后将确认上游及工作区状态。

## 2026-11-17T20:28:04+08:00 — 修复审查 A：嵌套比较丢字段
确认JSON.stringify属性白名单会遗漏嵌套context/settings，改为共享递归规范化，保留数组顺序，并让热点与进程比较使用同一逻辑。新增ARM/x86嵌套差异、数组顺序、空值及属性重排回归。验证11项历史/进程比较测试通过。


## 2026-11-17T20:28:46+08:00 — 修复审查 B：历史结果状态一致
在性能结果落盘前完成退出码/超时提升及不完整采集错误归类，确保即时响应和历史工件是同一最终状态。真实文件工件回归覆盖partial、native失败/超时和已有取消错误，测试通过。


## 2026-11-17T20:39:39+08:00 — 持久 VS2015 IDE 自动化
新增Framework x86 C# STA常驻桥接、WinForms消息循环、ROT按PID/启动时间连接、跨桥接实例租约、有界COM busy重试与事件订阅。新增20项IDE工具覆盖活动解决方案/配置平台、文档未保存编辑与冲突检查、事件驱动build/rebuild/clean/deploy、ErrorList/Output、断点/运行/暂停/单步/停止、线程/栈/locals/表达式和带游标等待。Node串行队列取消不重放、超时仅终止桥接并作废会话，不关闭IDE。编译器动态发现VS14安装及本机interop引用，不含二进制依赖。实测发现clean后异步Build调用可能被VS忽略，rebuild改为固定标准IDE命令，仍校验RebuildAll事件。强化订阅失败回滚、Dispose释放租约、COM回调异常不误报成功。验证：5项真实子进程生命周期回归通过；自有TEMP VS2015实例通过完整MCP编辑→重建→警告/输出→断点→变量21/42→单步→停止→detach，用户原有3个IDE未操作。


## 2026-11-17T20:40:44+08:00 — IDE租约与取消的实机回归
扩展IDE端到端测试：两个独立MCP客户端连接同一自有IDE时第二个收到SESSION_BUSY，首个detach后第二个可接管；取消等待断点只结束等待，IDE仍保持design且后续工作流可用。同时检查活动平台。完整MCP编辑/重建/断点/单步回归通过。


## 2026-11-17T20:41:21+08:00 — 环境独立 CI
新增GitHub Actions单元测试矩阵（Windows/Linux、Node22/24），锁定官方checkout/setup-node提交，工作流仅read权限。实机VS2015/Hyper-V测试继续本机显式运行，不在托管runner冒充通过。验证：本机npm test共32项通过；工作流已按官方动作参数配置，推送后检查实际运行。


## 2026-11-17T20:44:44+08:00 — IDE关闭后的清理
将detach移到PID存活检查前，确保IDE退出或RPC断开后仍能释放事件源与租约。常见RPC断连HRESULT单独返回IDE_DISCONNECTED；stdin读取线程结束标志使用volatile。验证：修改前后的完整自有IDE MCP流程通过，随后仅对已核实PID/启动时间/路径且无未保存文档的测试IDE执行Quit并清理；实测关闭阶段先出现RPC服务器断开，未误判成操作成功。更新桥接重新编译通过。用户原有3个IDE保持运行。CI四个Windows/Linux、Node22/24组合已全部通过。


## 2026-11-17T20:47:34+08:00 — v0.3.0 IDE Automation 发布说明
增加IDE指南与逐项审查跟进，记录真实会话/事件/编辑/调试工作流、取消/模态/断连恢复、CLI与IDE诊断边界及手机端仍未验收事项；不把桌面调试实测等同手机客体闭环。版本更新0.3.0，65工具/6资源握手实测通过；旧45工具保留。CI四个矩阵已成功，构建诊断/历史/MCP取消3项相关回归通过。仓库默认分支、PhoneSession/客体部署断点、持久手机输入与通用秘密检测未在本轮完成，文档明确列出。


## 2026-11-18T11:43:16+08:00 — 连接发布分支历史
核实远端main仅有LICENSE且与开发分支无共同祖先，使用正常合并连接两条历史；保留两份原有版权署名，MIT正文不变，不重写提交。这样后续可以经常规PR将完整工程合入默认main，而不是强推覆盖初始化历史。验证：main树确实仅LICENSE，合并冲突仅该文件；git diff --check通过。


## 2026-11-18T11:45:20+08:00 — IDE可靠性：断点所有权与构建协调
断点改为observed/owned分离并以COM身份跟踪，列举不授予所有权，普通删除拒绝用户断点；优雅detach/EOF清理本会话owned断点并校验辅助Tag。Add前保留实际断点身份，防止将返回的旧断点认领。新增buildReconcile只在IDE实际idle时将丢完成证据的active记录标unconfirmed并释放自动化锁，不猜成功、不停止构建。构建历史限制64条并报告淘汰数量；documents返回activeDocument。验证：专用IDE PID65284中disabled手动断点不能删且detach后保留，新建owned断点被清理；真实idle状态harness验证70条记录保留64/淘汰6、协调不伪造成功；旧完整MCP编辑/重建/断点/变量/单步流程通过。


## 2026-11-18T11:47:35+08:00 — 用户断点保护的可重复实机测试
新增受owned-instance身份约束的真实桥接回归及独立STA手动断点helper：观察不授权、拒绝删除用户断点、相同位置Add先拒绝避免改变disabled设置、detach/EOF自动清自己断点。状态harness使用真实idle IDE和测试自身内存账本验证丢事件协调及64条上限，无产品testhook。全部实机通过；只改专用TEMP fixture，手动测试断点已删除。


## 2026-11-18T11:53:52+08:00 — 项目系统配置与递归发现
新增独立ProjectSystem partial，递归发现Solution Folder中的真实项目，返回活动配置/平台/启动项目和configurationToken。新增受token与expectedValue保护的配置/启动项目/项目属性设置；从实际属性发现调试目标，未硬编码通用手机属性。新增项目级BuildProject/DeployProject入口并记录配置/平台、项目scope和唯一名。验证：真实TEMP嵌套Library被发现，Release→Debug切换与过期token拒绝、folder不能作启动项目、StartArguments精确值冲突/恢复、nested project-scope构建事件完整成功。实机MCP回归通过；项目级部署待手机实际事件验证，未据编译结果宣称部署通过。


## 2026-11-18T11:57:45+08:00 — 冷启动期限与内容寻址缓存
将编译/进程启动/STA ready握手与具体请求计时分离，默认初始化120秒，排队/操作预算在ready后开始；初始化取消不分发、迟到子进程只清理桥接。编译器按全部partial源码、引用、Framework编译器/支持文件hash缓存，互斥并发写入、原子发布，复用前校验产物清单和hash，损坏明确拒绝。增加EnvDTE90a实际9.x引用，为源码帧导航提供能力；错误码保留。验证10项真实子进程回归通过，实际并发缓存/源码失效/篡改拒绝集成通过；真实MCP配置/嵌套构建流程在新ready协议下通过。


## 2026-11-18T11:59:42+08:00 — 暂停上下文与源码帧导航
新增独立DebugNavigation partial，使用EnvDTE90a StackFrame2取得源码文件、行和Depth；线程/帧ID与pauseId及debugprogram绑定，恢复执行、新断点或切program时作废。新增显式select_thread/select_frame，locals/evaluate可验证预期暂停/帧；Locals2(false)避免隐式属性展开。验证：真实MCP在Compute返回行16定位源码/depth1，切换另一线程并还原，选择caller Main8/depth2读input21，再选择Compute读result42；单步后旧pause/frame拒绝，测试通过并清理owned断点。


## 2026-11-18T12:02:49+08:00 — 受保护的小范围编辑
新增DocumentEditing partial与document_edit，按1起始UTF-16行列/排他结束位置批量应用不重叠区间；全缓冲SHA和可选expectedText在写前校验，使用本工具自己打开的UndoContext事务，异常回滚并核验，拒绝加入用户已有undo事务。read返回完整缓冲SHA，默认不落盘。验证：真实IDE带tab/中文/代理对emoji/CRLF的三处range正确修改，过期hash、重叠、越界均拒绝且缓冲不变，磁盘保持原样；测试通过并恢复保存专用文档。


## 2026-11-18T12:10:33+08:00 — IDE phone deployment event completion

- Accept the observed WP8.1 solution deployment preparation sequence (Build begin, Deploy done), while requiring the final matching Deploy event to confirm completion. A preparatory Build done alone keeps deployment pending and explicit reconciliation records an unconfirmed outcome.
- Validation: real WP8.1 solution deployment completed with LastBuildInfo=0; the owned IDE reliability integration passed, including missing-Deploy rejection, manual breakpoint preservation and bounded build history.


## 2026-11-18T12:13:35+08:00 — Preserve solution platform in project build/deploy

- Pass the complete configuration|platform identifier to IDE BuildProject and DeployProject. The VS2015 phone project previously resolved the unqualified Debug name to Any CPU despite active x86, causing DEP1700 against a nonexistent recipe path.
- Validation: owned nested desktop project build integration passed. On the dedicated WP8.1 VM, MCP solution deployment and project deployment both reached matching completion events with LastBuildInfo=0; raw events confirm Debug|x86.
- Reference: Microsoft SolutionBuild.BuildProject documents the solution-configuration context and mandatory OnBuildDone completion; the full platform qualifier was verified on installed VS2015 Update 3 rather than inferred from method return.


## 2026-11-18T12:14:31+08:00 — Expose the selected IDE locale for phone identity

- Return the actual DTE LocaleID alongside solution status and configuration inventory. Phone CoreCon profiles are locale-scoped: identical profile GUIDs under different locales can launch different XDE instances, so the IDE locale must be observed explicitly rather than guessed from host culture or translated names.
- Validation: owned IDE project-system integration passed and confirmed the two endpoints report the same positive locale identity.


## 2026-11-18T12:20:30+08:00 — Stable remote debugger program identity and coherent snapshots

- Real WP8.1 inspection showed changing Program/Process IUnknown pointers on consecutive reads with no execution event, which invalidated frame IDs during one response. Identify programs by actual process ID/name, debug transport ID/qualifier and program name; reject ambiguous matching programs rather than guessing.
- Validate paused thread/frame and execution epoch before returning inspections/evaluations. If a context changes during a read, return DEBUG_CONTEXT_CHANGED; debug_wait polls a fresh read without replaying go/step. Threads without a stack frame remain valid observations.
- Validation: owned desktop thread/caller-frame navigation and stale-after-step regression passed, including repeated pause consistency checks; actual WP8.1 program identity probe and generic XAML snapshots confirmed the transport key stays stable. All 37 environment-independent tests passed.


## 2026-11-18T12:21:29+08:00 — Reproducible Windows Phone 8.1 fixture

- Add an opt-in PowerShell 7 fixture generator using the installed official WinRT Blank Application template discovered by TemplateID. It preserves template resource mappings, uses fresh project/product GUIDs, refuses existing directories, and emits source/line/package metadata for real deployment and debugger tests.
- Validation: the committed generator built a new x86 AppX with MSBuild 14, zero warnings/errors. A separate owned fixture already completed MCP deployment, touch, guest breakpoint, locals21/42, step and Result42 screenshot; automated test integration follows with the same ownership guards.


## 2026-11-18T12:25:15+08:00 — Durable WP8.1 MCP end-to-end regression

- Add an opt-in native Node test requiring explicit owned TEMP fixture/IDE and XDE PID/start/executable/command line/Hyper-V GUID identity, locale, product ID and observed guest coordinates. Retain structured results and screenshots in unique fixture directories; clean only test-owned breakpoints and the debugging operation started by the test.
- Validation: actual test passed in 47 seconds: IDE build, solution deploy, project deploy, phone tap, exact guest source breakpoint, locals and guarded expressions21/42, StepOver to the next source line, repeated coherent pause/frame snapshots, stale frame rejection, resume/capture and clean stop/detach. Results: TEMP/wp-mcp-0dbe0d12/runtime-aEEaNt. Default CI skips without the explicit context variable.


## 2026-11-18T12:26:51+08:00 — Avoid unsafe bulk project property getters

- A real UAP test caused an isolated VS2015 fixture IDE CLR access-violation crash while reading all project property values. COM catches cannot recover an in-process native crash. Property inventory now enumerates names/indices only; an explicit propertyName is required to invoke a Value getter. Add valueRead and truncation metadata and document the distinction.
- Validation: owned desktop metadata/property read-write regression passed. Fresh MCP UAP project and active-configuration inventories (limit500) returned metadata without values, IDE stayed alive in Debug|x86 design mode, and detach had no cleanup warnings. Other existing IDEs were preserved.


## 2026-11-18T12:29:16+08:00 — Verify the same IDE workflow on Windows 10 Mobile

- Extend the owned-phone regression to separate explicit WP8.1 and Win10M context variables, with the same build/deploy/debug/context/cleanup assertions and target-specific observed coordinates. No emulator is chosen by list order or shared display name.
- Validation: Windows 10 Mobile14393 dedicated WXGA guest passed in40seconds through real MCP: build, both deployment scopes, touch, exact guest breakpoint, locals21/42, repeated stable frame snapshots, StepOver, stale rejection, resume and PNG capture, clean stop/detach. Evidence: TEMP/vs2015-win10m-aa46b0dade2c4cc1960ec534f96cc0df/runtime-Cf2sst. WP8.1 counterpart already passed47seconds.


## 2026-11-18T12:40:01+08:00 — Persistent phone transport, input ownership and independent SDK target evidence

- Extract shared XDE/CoreCon functions and add an x86 PS5.1 STA JSON-lines controller plus bounded Node transport. Cache one input client per owned target; retain Press keys across requests and release only owned keys on close/EOF. SDK assembly identity+SHA allows identical GAC resolution while rejecting SDK mixing. Graceful cleanup never closes the VM; forced termination reports unknown cleanup.
- Bind expected XDE PID/start and actual Hyper-V GUID on every operation. Use a VM-GUID-scoped mutex across persistent and one-shot input/stop controllers. Optional exact CoreCon GUID+locale binding compares both parsed SDK host/guest addresses; reject zero/loopback addresses and disconnect only connections established by this bridge.
- Fix existing screenshot replacement using atomic File.Replace with a unique same-directory backup, avoiding PS5 null-string overload failure.
- Validation:17 focused transport/schema/lifecycle tests passed; added invalid endpoint regressions passed. Actual committed WP8.1 runtime passed55seconds with CoreCon binding, competing-controller rejection, existing PNG replacement, reopen and EOF, retaining the same VM. A previous20second cold-open deadline failed; instrumented rerun showed cold CoreCon open14–19.4seconds, so the opt-in test now explicitly budgets60seconds for open. Existing one-shot MCP discovery/deployment-plan integration also passed. Prior actual modifier/EOF test confirmed Control/Shift held-key cleanup.


## 2026-11-18T13:10:59+08:00 — Actual included Appx identity and guarded manifest editor views

- Add project_app_identity from recursively included project items, exact schema namespaces and saved byte snapshots. Bound XML size, prohibit DTD/resolution, preserve actual identifiers, reject ambiguous/unsaved manifests and configuration drift. Retain item RCWs during identity enumeration. Namespace declarations use prefix/namespaceUri records compatible with ordinary PowerShell JSON conversion; System.Xml reference bytes enter the bridge cache key.
- Real Appx designer testing exposed editor switching prompts and absent text buffers. Add explicit text/code view and replaceSavedView options, reject unsaved replacement, use prompt-preserving Close to protect edits racing the saved-state check, and navigate only when positions are requested. No dialogs are automatically answered by the product.
- Validation:16 parser assertions passed; actual owned UAP manifest identity and unsaved-edit/replacement rejection passed in46seconds, restoring original text and identity. A test-only already-open editor prompt was declined after its exact owned controller was stopped. Original user IDEs and files were preserved.


## 2026-11-18T13:17:44+08:00 — Check phone binding at IDE debug dispatch

- Add optional expectedPhoneBinding to debug control, retaining the complete nested object through the MCP schema. The same STA command checks actual configuration, sole startup project, included saved manifest SHA/AppId, exact device GUID/property scope and explicit target guards immediately before dispatch. Stop bypasses the guard for recovery; observed preconditions do not claim an IDE-wide lock or guest app identity verification.
- Give Go a default120-second command budget for cold CoreCon launch while preserving explicit caller limits and ordinary command budgets.
- Validation:29 production contract/comparator assertions passed; actual owned UAP fixture rejected wrong configuration, manifest fingerprint, app ID, device and property guards without leaving design mode. All5 schema/runtime tests passed; no valid Go was issued by this negative-path suite.


## 2026-11-18T13:29:57+08:00 — Unified MCP PhoneSession orchestration

- Expose seven phone_session tools with a dedicated persistent SDK controller per VM, exact100ns PID/start/GUID identity, CoreCon locale/address-pair proof and optional actual IDE/project/manifest binding. Serialize validation and dispatch, bound session/queue counts, refuse implicit reconnect/replay and keep cleanup independent of borrowed IDE availability.
- Route allowlisted IDE operations through the bound session and original schema. Server-construct the same-STA Go guard; reject target overrides or old schemas that strip it. Recheck discovered emulator/simulator routing fields, merge identical explicit/inferred guards, reject conflicts/excess before SDK connection. Application verification is explicitly project-only until actual guest identity is observed.
- Wire graceful EOF cleanup into MCP server shutdown, release held keys and leave IDE/VM running.
- Validation:38 manager tests passed plus existing schema/PS lifecycle suites (41 focused tests before two additional guard-composition regressions). Actual Win10M public MCP integration passed51seconds: open/status/endpoints/proxy/PNG/close, exact binding evidence and continued use of the original borrowed IDE session. Two-platform concurrent real validation is continuing separately; no Go or guest input was sent by this read-only test.


## 2026-11-18T13:32:43+08:00 — Resolve phone SDK roots from Windows known folders

- Reproduce legacy screenshot failure with optional OS-directory environment variables omitted: XDE discovery called Join-Path with null ProgramFiles(x86) before reaching CaptureImage. Use Environment.SpecialFolder for ProgramFilesX86/Windows across shared XDE/tool/CoreCon discovery; preserve explicit custom roots and existing one-shot envelopes.
- Validation: known-folder unit test passed with directory variables removed. Actual original MCP legacy discovery/status/inline screenshot and existing PNG replacement passed2 tests in20seconds under that minimal environment. Capture evidence is unique TEMP/vs-phone-minimal-env-IgRUQu/owned-guest.png; it is a compatibility artifact, not the prior UI-result screenshot.


## 2026-11-18T13:36:33+08:00 — Verify simultaneous WP8.1 and Win10M MCP sessions

- Add the opt-in real unified-session regression using only owned TEMP fixture contexts. Preserve exact VM/PID/start, CoreCon locale, included manifest identity and borrowed IDE-session checks, with unique capture/results directories.
- Validation:39 real MCP calls passed in227.7seconds on one transport: each SDK independently and both simultaneously, correct independent opaque session/controller identities, closing Win10M without disrupting WP8.1, empty cleanup warnings/unreleased keys, original IDE sessions still usable in design mode. No Go/input occurred. Evidence: Win10 fixture/session-mcp-YvYag7. Without explicit contexts the committed test skips safely.


## 2026-11-18T14:15:11+08:00 — Expose observed Hyper-V VM GUID in phone discovery and legacy status

- Query `Msvm_ComputerSystem` once per discovery pass in `PhoneCore.psm1` using ordinal `ElementName` match against the actual XDE command-line `vmName` and strict single-GUID validation (`PHONE_VM_QUERY_FAILED`, `PHONE_VM_NOT_FOUND`, `PHONE_VM_NAME_AMBIGUOUS`, `PHONE_VM_IDENTITY_INVALID`).
- Include `vmId`, `vmIdentityObservedAtUtc`, `identityUnavailable` and top-level `vmIdentitySnapshot` on `phone_discover` and `startTimeUtc` plus optional VM identity fields on `phone_status`, without failing legacy reads when Hyper-V metadata is unavailable or relaxing strong `Get-XdeVmIdentity` session guards.
- Document the returned identity fields on `phone_discover` and `phone_status` in `src/phone.mjs` and make `test/phone-vm-discovery.test.mjs` resilient to missing optional `SystemRoot` variables.
- Validation: `node --test test/*.test.mjs` passed 94/94 (including 11 PS5.1 assertions in `Test-PhoneVmDiscovery.ps1`); live `phone-vm-discovery-runtime.test.mjs` passed 1/1 against a dedicated owned WP8.1 emulator (`57B0267A-6444-41EB-9127-2ED594284A2D`, locale 1033), which was stopped cleanly afterward (`EnabledState=3`).

## 2026-11-18T14:21:11+08:00 — Resolve VS2015, debugger, profiler, and phone CLI directories from Windows known folders

- Add `scripts/WindowsPaths.psm1` (`Get-WindowsKnownFolderPath`, `Get-WindowsProgramDirectoryPaths`, `Add-WindowsSetupEnvironmentDefaults`) using `.NET Environment.SpecialFolder` and 64-bit registry views so PowerShell 7 scripts do not fail when optional OS-directory variables (`ProgramFiles`, `ProgramFiles(x86)`, `ProgramW6432`, `windir`, `SystemRoot`) are omitted from client environments.
- Update `Build-DiagnosticLogger.ps1`, `Build-IdeBridge.ps1`, `Invoke-Debug.ps1`, `Invoke-PhoneCli.ps1`, `Invoke-Profiler.ps1`, and `Invoke-Vs2015.ps1` to resolve compiler, Kit, VS2015, phone CLI, and `cmd.exe` paths via `WindowsPaths.psm1`, populating missing child `vcvarsall` defaults without mutating parent process state.
- Add `test/fixtures/Test-WindowsPaths.ps1` and `test/windows-paths.test.mjs` verifying known-folder resolution and live MCP discovery (`vs2015_discover`, `vs2015_debug_discover`, `vs2015_profiler_discover`, `phone_deploy` dryRun) with optional directory variables cleared.
- Validation: `node --test test/windows-paths.test.mjs test/phone-system-paths.test.mjs` passed 3/3; full unit suite `node --test test/*.test.mjs` passed 96/96.

## 2026-11-18T14:39:02+08:00 — Verify paused guest application identity against bound project manifest

- Add shared strict C# debugger string literal codecs (`ide-bridge/DebuggerLiterals.cs`), `ide-bridge/GuestDebugTransport.cs`, and `ide-bridge/GuestDebugAppIdentity.cs` using cached `Session.ObservedProgramIdentity` and pause/frame guards (`vs2015_ide_guest_app_identity`), plus bridge error serialization for `operationMayContinue` and `details` (`Program.cs`, `ide-client.mjs`).
- Expose `ObservedProgramIdentity` and `OnInvalidatePause()` hook on `DebugNavigation.Session` so pause invalidation notifies dependent state cleanly.
- Add `vs2015_ide_guest_app_identity` to `PHONE_IDE_TOOL_ALLOWLIST` in `src/phone-session-manager.mjs` and compare observed package name, publisher, 4-part version, `applicationId`, and available raw `ProductId` against the bound manifest (`guest-matched`, `unconfirmed`, or `PHONE_GUEST_APP_MISMATCH`), leaving subsequent non-identity calls `project-only`.
- Validation: `node --test test/*.test.mjs` passed 98/98 (including 22 `GuestIdentityTests.cs` assertions and `PhoneSession` mismatch/unconfirmed unit regressions); live isolated WP8.1 fixture IDE + emulator verified `applicationVerification: "guest-matched"` (and truthful `rawProductId.available: false` on WP8.1 `InvalidCastException`) and `test/integration/guest-app-identity.test.mjs` passed 2/2; all owned test IDE/XDE/TEMP artifacts were cleaned up.

## 2026-11-19T20:51:08+08:00 — 接手 Antigravity 的 WinRT XAML 自动化实现

- 接入暂停 UI 线程上的有界 XAML 树查询、快照节点 ID、受保护的 Invoke/ValuePattern/TextBox.Text 操作，并通过 PhoneSession 转发。
- 共用严格的调试器字符串编解码，传递不确定执行的 operationMayContinue 和 details，操作分发后废弃旧节点，避免误重放。
- 验证 npm test 全部 101 项通过，包括编译后的 C# 字符串、Base64、整数检查及公开 schema/错误传播。接手的实机回归与其准备脚本尚需修正和执行，当前提交记录该验证边界。

## 2026-11-19T21:11:07+08:00 — XAML 实机回归等待真实恢复执行并保留证据

- 首次实机测试虽然 SDK 属性回读成功，截图仍显示 Ready 21。修正测试，在暂停后移除自有断点，恢复后等待新的 run 事件，核对 counter 23 和仅两条 setText/invoke 分发事件。
- 保存每次 MCP 调用和返回，检查 fixture 路径、解决方案和断点位置。清理使用独立于已取消测试的请求，验证 stop/detach/PhoneSession 清理结果。
- 验证相关 3 项单元测试通过，专用 WP8.1 实机测试通过（133.5 秒）。目视确认 xaml-mcp-5sm0IP/xaml-result44.png 显示 Result 44 及包含引号、反斜杠、中文、竖线和冒号的文本。完整证据位于 TEMP/vs2015-wp81-fa9a30ef98e74fabaf349f5ed7bee4b2。测试自有 IDE/XDE 已清理。

## 2026-11-19T21:15:46+08:00 — 接入 WP8.1 Guest WPR 生命周期后端

- 导入经本机 SDK 原型验证的 CPU.Verbose.Memory 采集适配器，保留原生输出、HRESULT、命令时间区间、持久 receipt、ETL SHA256 及格式/事件分析边界。
- 用调用方显式 exclusiveGuest、observedStatusFingerprint 和 allowUnknownStatus 表达独占使用及状态未知时的决定，移除原型中产品无法建立的 fresh-VM 证明门槛。已有采集和状态变化仍拒绝启动，仅本控制器的 captureId 可停止。
- 不确定的包交换使 transport 失效，停止分发后禁止再次 Stop，关闭仅释放 transport 并记录可能继续的采集。ETL 头部只标 headerPlausible，事件语义等待离线分析。
- 验证 Windows PowerShell 5.1 x86 生命周期测试 10 项通过，覆盖原生失败、已有采集、未知状态、错误 ETL 和 EOF 保留采集。公开 MCP 接入及本版实机采集继续完成。

## 2026-11-19T21:16:19+08:00 — 拒绝重放已分发的 Guest WPR Stop

补齐上一步导入时未实际落入文件的 Stop 状态保护。新增同 profile 再次出现时仍拒绝重复 Stop 的回归，生命周期 10 项全部通过，原生 stop 调用数量保持一次。移除测试中已不用的 fresh provenance 字段。

## 2026-11-19T21:17:37+08:00 — 将 Guest WPR 绑定到持久手机控制器

PhoneSessions 使用现有 PID/启动时间/VM GUID/CoreCon 双端点校验，在同一个已连接设备上执行 WPR status/start/stop。关闭先释放 WPR stream，返回可能继续的采集 receipt，再释放 CoreCon。桥接完整传递 operationMayContinue 和 details，Node 保留该不确定标志。相关传输及 PowerShell 生命周期 14 项测试通过。

## 2026-11-19T21:20:40+08:00 — 公开 Guest WPR MCP 工具与历史 artifact

新增 phone_session_wpr_status/start/stop，复用 PhoneSession 的串行队列和设备绑定。首次 status 创建或加入历史 run，命令返回和失败均写入 guest-wpr artifact，采集 receipt/原生日志/ETL 放在 run 内。Stop 可在 IDE 已退出时清理原设备。测试发现 Node 继承环境中的 PSModulePath 不能自动解析 Get-FileHash，改用 .NET 流式 SHA256。相关 schema、历史错误传播、生命周期及会话管理 42 项测试通过。

## 2026-11-19T21:27:15+08:00 — 由客体协议确认 WP8.1 WPR 版本

真实 MCP status 揭示 WP8.1 所带 XDE 文件版本是 8.0.15116，不能以 minor=1 判定 WP8.1。后端先接受 XDE major 8，再由 developer-agent 8.1 握手确认协议，命令分发前继续拒绝其他协议。3 项 WPR 测试通过；完整套件在此修正前已通过 104 项，实际采集继续验证。

## 2026-11-19T21:32:27+08:00 — 约束旧 CoreCon 文件接收路径并保留嵌套失败

真实 status 成功，start 后原生日志下载未确认，原路径超过旧 SDK 的 MAX_PATH 范围。命令文件改为控制器内单调编号，原子写入临时文件使用短 GUID 名，初始化提前检查最终路径长度。保留内部异常 details 以便诊断已分发操作。3 项 WPR 测试通过，尚待重新实机确认。

## 2026-11-19T21:42:05+08:00 — 修复 Windows CI 环境边界并验证真实 Guest WPR

- GitHub 日志确认 guest identity、XAML 编译与完整 SDK 发现依赖本机 VS2015，改为 VS2015_TEST_INSTALLED_SDK=1 显式启用。普通 Windows 单元测试继续执行 PowerShell 逻辑。WPR 测试由 Node 创建并传递临时根目录，消除 .NET 与 Node 长短路径差异。
- 启用 SDK 的本机完整套件 104/104 通过。真实公开 MCP status/start/stop 完成，返回 4,194,304 字节 ETL，run 9f306e10-271e-4f78-95ec-150cfbc94728，SHA256 49c3d0bba852ac23f43da75ddae233acb23723a3c6b529f607bbdb72bf57934f，关闭清理无警告。
- 首次长路径失败留下的自有采集经相同 PID/启动时间/VM GUID/profile 和 receipt 核对后停止，恢复 ETL 保留在 TEMP/wpr-recover-0fdf2d02027a49df9db5da60ad29db94。新 ETL 离线解析成功，10,941 事件、145 CPU sample 事件，EventsLost/BuffersLost 均 0。该 smoke 覆盖系统采集生命周期，托管 GC、分配和应用热点归因尚未验证。

## 2026-11-19T21:44:57+08:00 — 可重复的公开 WPR 实机回归

新增 VS2015_TEST_WP81_WPR_CONTEXT opt-in 回归，要求 TEMP 自有 XDE 上下文和精确启动时间/VM 身份。测试通过公开 MCP 检查 status/start/stop、下载字节数和 SHA256、history artifact 一致性及无警告清理。失败 Stop 不重放。实际 WP8.1 运行 34.3 秒通过，证据 run 19b663a3-151a-4c88-8b88-2b68f2298b29，调用记录 TEMP/wpr-runtime-xUgoBP。

## 2026-11-19T21:47:15+08:00 — 生成可复用的 XAML 自动化 fixture

New-Wp81Fixture 增加显式 XamlAutomation 开关，生成 EditableValue TextBox 与 invokePauseLine 元数据，替代实机准备阶段的临时文件补丁。保留默认 fixture 行为。新建 TEMP fixture 经 MSBuild 14 x86 成功生成 AppX，编译无错误。

## 2026-11-19T21:50:23+08:00 — v0.4.0 文档与版本说明

更新 README、手机指南和手机客体性能指南，记录 88 个工具、持久 PhoneSession、XAML 操作、Guest WPR 的 status/start/stop 约束和真实 ETL 证据边界。package.json、package-lock.json 与 MCP server 版本同步到 0.4.0。

验证补充（2026-11-19T21:57:19+08:00）— 修正旧版指南中的待验证状态，说明 Win10M WPR/Portal、托管堆和应用归因边界。默认单元测试 101 通过、3 项 SDK 检查跳过，已启用 SDK 的完整运行 104/104 通过。标准集成套件 17 通过、23 项显式条件测试跳过，另行实测的 XAML/WPR 均通过。MCP v0.4.0 握手、88 工具、6 个文档资源读取成功。

## 2026-11-20T01:09:46+08:00 — 增加 Device Portal 独立 HTTP 传输

- 新增有界 JSON/流式 ETL 客户端：明确 HTTP 同意、每连接 CA 与环境变量 Basic 凭据、CSRF Cookie/请求头、禁用重定向和自动重试，保持系统 TLS 校验。
- 超时和取消区分分发前/后；已分发 mutation 返回 operationMayContinue。临时下载失败清理，完成后记录字节数/SHA256，ETL 头部检查不冒充事件解析。
- 验证 5 项真实本地 HTTP 服务测试通过，覆盖认证、跨源重定向、CSRF、查询编码、超时、不重放、文件清理和非法产物。Win10M 专用模拟器 Portal 端口不响应，桌面窗口捕获两次超时；本阶段未宣称客体 Portal 验证通过。

## 2026-11-20T01:13:49+08:00 — Device Portal 采集状态机与持久记录

- 增加精确 guest IP/VM/OS 身份绑定，按设备实际 JSON profile 目录及 JSON Pointer 选择 profile，校验状态和目录指纹。拒绝已有/未知采集，记录独占前提与外部客户端限制。
- WPR Start/Stop 先落盘 receipt；失联后不自动重放。兼容 Stop 直接返回 ETL 或写入设备文件，单独下载可重试，按前后文件元数据选取，保留歧义及头部/事件验证边界。
- 原始读取和采集结果进入 history；关闭报告可能继续的采集。10 项 HTTP/生命周期测试全部通过，包含不确定开始/停止、外部状态变化、歧义文件和下载恢复。

## 2026-11-20T01:17:43+08:00 — 公开持久 PhoneSession Portal 工具

- 新增 connect/read/WPR status/start/stop/download 六项公开工具，复用现有 PhoneSession 串行队列和 CoreCon 双端点校验。连接只接受精确 guest IP；不自动启用或配对 Portal。
- Stop/download 在 IDE 关闭后仍可恢复，但继续校验 VM、CoreCon、客体 IP 和 OS。关闭及 EOF 释放本连接认证状态并报告活动采集。取消不会等待可能被应用阻塞的 IDE 调用，避免退出死锁。
- 54 项相关测试通过，包括 schema、目标漂移、IDE 失效后的清理、关闭采集警告及原 WP8.1 WPR 回归。

## 2026-11-20T01:24:35+08:00 — Portal 公开 MCP 实机测试入口及 ETL 截断拒绝

- 增加 VS2015_TEST_WIN10M_PORTAL_CONTEXT 显式启用的公共工具链回归：绑定 guest、查询进程/性能/包、状态/profile 选择、采集/停止/下载、SHA256/history 一致性及独立清理。
- ETL 必须至少包含首个完整 buffer，拒绝声称大 buffer 的截断文件；兼容已验证 WP8.1 真实 ETL 头部。
- 10 项相关测试通过；Portal 实机测试缺少已启用的端点故明确跳过。此前启用本机 SDK 的完整测试 116/116 通过，专用 Win10M 测试 VM 已确认关闭（EnabledState=3），原有 WP8.1 模拟器与 IDE 保留。

## 2026-11-20T01:39:25+08:00 — 客体 ETL 事件内容与身份线索报告

- PerfView offline report 增加 eventsXml，使用官方 DumpEventsAsXml，在隔离副本上导出；流式 XMLReader 禁止 DTD/外部实体，限制文档和分组大小，返回事件计数、CPU sample 事件数、原样 loss header 和进程生命周期属性。
- 真实 WP8.1 trace 含未解码的 classic task/opcode 事件；保留 unresolvedEventCount，不将它们丢弃或捏造名称。PID/name 分组不视为唯一进程实例，事件计数不伪装成 CPU 毫秒，保留符号/堆/应用归因边界。
- 对原始 ETL 补齐 maxTraceBytes 复制前后检查。2 项解析/schema 测试通过（PID 重用、截断、DTD、未知事件）；真实公共 MCP 导出回归通过：10,941 事件、145 CPU samples、17 unresolved、39 进程生命周期观察，history 与立即返回一致。证据 TEMP/v15-guest-events-gNAM2B。

## 2026-11-20T01:44:15+08:00 — v0.5.0 文档、协议清单与最终验证

- 版本统一为 0.5.0，94 项工具/6 份资源；文档覆盖 Portal 环境变量凭据/CA、显式 profile JSON Pointer、单次 Stop、独立下载、目标和所有权边界，以及 eventsXml 的事件/未知事件/loss/进程生命周期含义。
- 完整 SDK 单元套件 118/118 通过；标准集成套件 17 通过、24 个显式条件测试跳过，另有真实客体 ETL/PerfView 公共 MCP 回归通过。MCP 取消和 EOF 两项进程树清理通过，remainingPids 为空。0.5.0 握手、94 工具、6 资源与 Portal 错误码传播已验证。
- Win10M shell 鼠标滑动仅改变焦点，独立 SDK TouchInfo 原型 60 秒超时，未合入未验证实现。两次自有 Win10M XDE 测试均已关闭，VM 最终 EnabledState=3；原用户 WP8.1 与三个 IDE 保留。
- 当前剩余范围如实记录：Win10M Portal 真实端点采集（本机端口无响应）、通用 shell 触摸、手机托管堆、完整符号和应用热点归因。已通过模拟 HTTP 和真实 WP8.1 ETL 的证据不能替代这些验证。

## 2026-11-20T02:17:35+08:00 — 恢复 Win10M 可见运行并核对 Portal 前置条件

- 根据用户反馈重新启动专用 Win10M 14393 模拟器并置前，确认 shellReady/toolsReady、768×1280 客体截图和 CoreCon 双端点绑定。保留模拟器运行供用户设置；不再在本轮收尾调用 phone_stop。
- 真实公开 MCP open/status/endpoint/close 通过；close 返回 vmClosed:false、cleanupWarnings 为空。HTTPS Portal connect 返回 PORTAL_TIMEOUT、operationMayContinue:false。HTTP 80/10080 和 TCP 443/10443 均无响应，不能据此区分未启用服务与网络不可达，未宣称 Portal 采集成功。证据保留 TEMP/win10m-reopen-fbwzMR/results.json。
- 手机指南补充启动与 Portal 启用的区分、保留模拟器的会话关闭方式、重启后身份刷新、USB localhost:10080 与 guest IP 的区别，以及 Basic 认证和浏览器配对状态边界。依据微软 Mobile Device Portal 文档及实际工具返回复核；git diff --check 通过。

## 2026-11-20T10:55:33+08:00 — 兼容旧 Win10M Portal 的显式叶证书固定

- 用户启用 Portal/discovery 后，确认真实模拟器 80/443 已监听，HTTP 307 指向 HTTPS。默认 TLS 拒绝未知签发者；设备根证书缺少 CA 扩展，提供 CA 后仍报 INVALID_PURPOSE。服务叶证书只有 CN/IP，无 SAN，签名经设备根公钥核对一致。
- 新增显式 certificateSha256 信任模式，与 caPath 互斥，仅支持 HTTPS；TLS 握手后核对完整叶证书指纹及有效期，核对成功前不创建 HTTP 请求，不发送凭据。保留默认 CA/hostname 模式；不自动下载、接受或轮换指纹，不修改系统信任。返回及 receipt 记录 transportTrust。
- 55 项相关回归通过，其中真实本地 TLS 服务验证默认拒绝、正确指纹成功、错误指纹/过期/未生效证书零 HTTP 分发，以及握手取消/超时 operationMayContinue:false。测试密钥明确限于本地 fixture；真实设备证书保留 TEMP。

## 2026-11-20T11:04:19+08:00 — 支持 Mobile 非持久配对并准备本机交互验证

- 真实 HTTPS API 返回 307 到同源 authenticate.htm；读取设备提供的 authenticate.js 确认 POST /api/authorize/pair 的 pin/persistent 协议。将该认证重定向明确分类为 PORTAL_AUTH_REQUIRED，仍不自动跟随。
- connect 增加 pairingPinEnv，与 Basic 凭据互斥、仅允许 HTTPS；一次非持久配对，CSRF 和同源根路径认证 Cookie 仅存客户端内存，关闭时清除。PIN、Cookie 不进入返回/history，认证操作不自动重试。
- 新增 PowerShell 7 交互验证入口，掩码读取 PIN 并只通过进程环境传给 MCP，结束恢复原值；从真实 profile 目录手动选取 JSON Pointer，复用公开 MCP 回归链。修复 SDK stdio 默认环境不继承自定义凭据变量的问题，仅显式转发上下文指定的变量。
- 完整 SDK 单元套件 125/125 通过；本地真实 TLS 配对/私有 Cookie、认证重定向、凭据环境范围及原生命周期回归通过。PowerShell/Node 入口语法检查通过。真实 Mobile 配对与 WPR 仍等待用户在本机输入临时码，未将模拟服务结果当作实机通过。

## 2026-11-23T18:45:05+08:00 — 真实 Win10M 配对成功并修正响应解析

- 当前 Win10M 14393 通过公开 MCP 完成非持久配对和 OS 身份绑定，实际读取 Processes、InstalledPackages、systemperf、WPR status/profile 成功。证据 TEMP/portal-live-RcsEzI/results.json，run 2917cc44-066e-43cc-85e0-6587c02bc82c。配对码与认证 Cookie 未写入调用记录。
- 真实 status 为 State:Idle、SessionType:normal，与微软参考示例的字段安排相反；新增严格双格式识别，保留原始响应、指纹与 responseFormat，缺失/冲突/未知组合继续拒绝采集。
- 真实 systemperf 将指标 JSON 放在 Reason 字符串中。仅该资源做格式识别，要求实际 CpuLoad/PageSize 数值，返回解码 data 与原始 rawData；不把任意 Reason 错误文本当作性能指标。
- 19 项相关测试通过，覆盖两种 WPR 字段安排、boot/未知状态、原生命周期和 JSON-in-Reason/无效数据。真实记录重放解析得到 idle/normal 和有效 CPU/PageSize 指标。尚未开始真实 WPR 采集。

## 2026-11-23T18:47:31+08:00 — 明确 Mobile 缺少 ETL 文件枚举时的证据边界

- 真实 Win10M 的 /api/wpr/tracefiles 返回 {SessionType:normal,State:Idle}，没有 Items。新增能力判断，捕获前记录 available:false、原始响应和 beforeFiles:null；不伪造空文件列表。
- 允许这种设备走 Stop 直接返回 ETL 的采集路径；若未返回 ETL，停止状态仍保留，但报告 PORTAL_TRACE_LIST_UNAVAILABLE，拒绝以后凭枚举的旧文件假定为本次产物。未知/畸形列表仍报错，不忽略网络或认证故障。
- 9 项 WPR/响应测试通过，新增直接 ETL 成功及缺少基线拒绝关联文件两种回归。此前完整 SDK 套件 127/127 通过。真实读取已确认 44 个进程、98 个包；旧验证连接关闭无警告，vmClosed:false，未启动 WPR。

## 2026-11-23T18:49:35+08:00 — 配对前预检与实机证据文档

- 本机交互入口先检查当前进程/启动时间/VM、shell/tools、guest IP、证书和配对页面，再提示输入临时码，避免离线或旧证书时消耗人工输入。连接验证预算提高为 60 秒；不重试配对变更。
- 手机指南记录真实 14393 响应差异、原始指标保留、缺失文件基线含义，以及已经通过的配对和只读数据范围。真实采集/ETL 尚未完成，未扩大结论。
- PowerShell 与 Node 语法检查通过；对当前专用模拟器执行 preflight 成功。现有完整 SDK 127/127 与新增文件枚举回归 9/9 已通过。

## 2026-11-23T19:51:38+08:00 — 按微软镜像前端修正 WPR profile 选择并保留失败诊断

- 用户完成配对后，真实公开链路读数成功，但 GeneralProfile 启动被设备 HTTP 错误拒绝，未生成 ETL。记录 TEMP/portal-runtime-zY9YZN，run 78a64c00-5ef4-48d3-804f-31b1d9b59b7f；清理状态读取不满足 Running，未发送 Stop。未将此次失败当作成功采集。
- 只读提取已安装原始 Flash.vhd 的 MainOS 分区（未修改 VM 镜像），核对微软 Windows/WebManagement/www/default/js/xperf.js，确认 dropdown value 是 Profiles[].FileName，Name 只用于显示。把本机验证上下文改为 /Profiles/0/FileName，对应设备实际 GeneralProfile.wprp；产品仍按显式 JSON Pointer 传值，无硬编码 profile 名。
- WPR HTTP 失败增加最多 8 KiB 的响应诊断，保存状态/截断标记至 receipt 和即时返回；不记录配对错误体，不自动重试变更。15 项 HTTP/WPR 回归通过，覆盖错误体界限、认证隔离、FileName 原样传值和持久错误一致性。

## 2026-11-25T00:43:19+08:00 — 核实 Win10M Portal WPR 实机产物并补齐停止回执

- 复核 2026-11-24 真实公开 MCP 记录 `TEMP/portal-runtime-nCiJVe/results.json`（run `7fbd8507-4845-401d-ad4e-f81cdf749665`）。`GeneralProfile.wprp` 确实从 Running 回到 Idle，Stop 响应 0 字节。采集前 `/api/wpr/tracefiles` 返回状态对象，导致下载缺少文件基线。只读核对 14393 镜像中的 `xperf.js`、`rest.js` 和微软 REST 参考，三者一致使用文件枚举及按文件名下载。
- 从已关机的原测试模拟器只读磁盘链取出 Data 分区 `SystemData/Temp/WPRTraces/EtwTrace-2026-11-24-08-01-40.etl`。文件时间及 ETL 头部与 MCP 操作区间吻合。文件保留在 `TEMP/vs2015-mobile-etl-ec2ac7ef492e47faa883c022ecbee49c`，11 MiB，SHA256 `ea16498f799b84242640bd2e1c9221b95f407cb3149c8880333b537528cbed15`。公开 MCP PerfView 回归通过，45,323 个事件、1,023 个 CPU sample、106 个未解码事件、88 条进程生命周期观察，EventsLost=0、BuffersLost=0。离线报告在 `TEMP/v15-guest-events-3BkSor`，未改动客体磁盘或重新启动 VM。Portal 下载仍需设备提供可信文件基线。
- Stop 回执新增 `stopResponseEvidence`，即使响应为空也保留路径、大小、SHA256 和 Content-Type。无效的直接 ETL 保留 `artifactError` 并继续检查 Idle。确认停止后，在可用文件基线上允许独立下载，避免把文件错误误报为采集仍可能进行。更新工具说明、交互提示及实机文档。
- 启用已安装 SDK 的完整单元测试 132/132 通过。最终 Portal/PhoneSession 定向测试 51/51 通过，交互脚本语法检查通过。 标准集成测试 17 项通过、25 项按配置跳过，其中 Mobile Portal 实机下载仍未通过。

## 2026-11-25T00:57:58+08:00 — 解释 Win10M 14393 WPR 文件枚举并打通在线下载

- 只读提取 Win10M 14393 镜像中的 `WebManagement.exe` 并核对请求分发。`/api/wpr/tracefiles` 注册了专用处理函数，先定位临时目录下的 `WPRTraces`，再检查目录属性。目录检查失败时调用 `/api/wpr/status` 使用的状态处理函数。有目录时枚举并返回 `Items`。前端和 REST 参考仍使用原有枚举及下载路由。
- 采集前 status-only 仍保留 `beforeFiles:null`。仅当其报告 Idle/normal、Stop 后确认 Idle 且枚举可用时，用本机请求区间校验两次 HTTP Date 的时钟偏移，并筛选时间窗内具有 FILETIME 创建时间的非空 ETL。截止依据来自 Stop 后首次 Idle，后续下载重试不扩大时间窗。有采集前文件枚举时继续按差集选择。添加旧文件、超窗文件和时钟偏移回归。
- 用户在已核对身份的专用模拟器完成非持久配对。公开 MCP 实测 `GeneralProfile.wprp` 采集前为状态对象，Stop 后枚举返回 `C:\Data\SystemData\Temp\WPRTraces\` 下的唯一新文件 `EtwTrace-2026-11-25-00-54-45.etl`，HTTPS 在线下载 11,534,336 字节。SHA256 `a1075ecc33227b6d484cf0947cc68d61bac45a2c77da313cc6286db221f57e1e` 与实际文件、history 一致。run `956e4ec9-8a21-4f7c-9351-609cf7684021`，调用记录 `TEMP/portal-runtime-qhoVLr/results.json`。会话清理无警告，模拟器保持运行。
- 完整 SDK 单元测试 133/133 通过。对在线下载文件执行公开 MCP PerfView 回归，解析 44,700 个事件、848 个 CPU sample、125 个未解码事件，EventsLost=0、BuffersLost=0。离线分析记录在 `TEMP/v15-guest-events-JDPnid`。

## 2026-11-25T12:54:22+08:00 — 准备 Win10M 应用 CPU 归因实测

- 在 TEMP 独立构建 VS2015 UWP x86 测试应用 `McpCpu14393`。后台负载运行约 24 秒，原生 DLL 保留 `RunFixtureBatch → FixtureBatchLoop → FixtureHotMix` 三层调用。核对包内 DLL 和编译产物 SHA256 一致，PE 与本地 PDB 的 GUID/age 相符。
- 在专用 Mobile 14393 模拟器通过 VS2015 IDE MCP 部署成功，确认包 `f741b159-f53e-4c1e-b0d2-72943a28af6d_1.0.0.0_x86__xk8sdgvb08t6r`，未启动应用。部署记录及匿名本地 WPR 执行入口保留在 `TEMP/mcp-cpu14393-c8a2f5ad`。分析入口已用先前 ETL 核对进程实例和原始栈读取，并用此次 DLL 的本地 PDB 验证符号读取。前次 ETL 仅为分析器校准。
- 当前模拟器重启后 80/443 未响应，等待用户重新开启 Portal 并通过掩码输入配对码。新一轮采集、在线下载、应用归因和热点验证均尚未执行。

## 2026-11-25T17:12:09+08:00 — 真实在线 ETL 核对 Win10M 应用 CPU 归因和原生热点

- 用户完成非持久 Portal 配对后，`GeneralProfile.wprp` 完成一次 WPR。采集先于应用激活，精确包在采集前无进程、激活后两次 Portal 快照均匹配 PID 3120。应用现场显示负载完成，校验值 `3257548575`。Stop 确认 Idle，在线下载 25,165,824 字节，SHA256 `dd53a563612905d0d897cca199fb061f63391e959e3889b5a73be1aac14f5d89`，文件与 history 一致。run `7f61ce46-15d9-477e-8ae6-669f0e7761b0`，会话清理无警告，保留模拟器运行。
- 完整事件导出 173,418 个事件、25,982 个 CPU sample。ETL 唯一 `Process/Start` 对应 PID 3120、完整包名、`ApplicationID=App`、`UniqueProcessKey=0x9BEF3040`。按进程实例归入 23,996 个样本，事件 XML 和 TraceEvent 数量一致。该进程 `Image/Load` 的原生 DLL 基址为 `0x6CAA0000`，模块大小 `0x5000`。PDB GUID `a144d33a-b7cd-4b28-8463-23160d7538f7`、age 1 与 ETL 一致。指令地址独立符号化得到 `FixtureHotMix` 23,536（98.08%）和 `FixtureBatchLoop` 1。
- TraceEvent 按同一进程实例提取 14,167 个有栈样本，其中 13,825 个包含三个预置原生帧。有 9,829 个样本缺栈，9,828 个出现在最后一个带栈样本（相对 ETL 起点 15.755 秒）之后。头部 `EventsLost=0`、`BuffersLost=0`。未验证 CLR/JIT 或系统符号覆盖。PerfView 4.0.0 自带 `cpuStacks` ZIP 可读且包含 23,996 个样本及三个符号，但 CLI 写出后抛 `NullReferenceException`、退出 1。用独立 TraceEvent 和 PDB 原始指令地址解析确认结论。
- 证据位于 `TEMP/mcp-cpu14393-c8a2f5ad`，包括 `capture-result.json`、`cpu-analysis.json`、`process-attribution.json`、`workload-stacks.tsv`、`workload-hotspots.tsv` 和 `guest-after.png`。验证了下载哈希、原始事件、进程实例、栈 ZIP CRC 和符号计数。本次仅补充实测文档。

## 2026-11-25T21:08:53+08:00 — 冻结 Portal Stop 的 ETL 候选，下载前后核对文件元数据。延迟下载不接收后续采集文件，下载期间同名替换会被拒绝。11 项 Portal 生命周期测试通过。

## 2026-11-25T21:10:08+08:00 — IDE 与手机桥接按请求记录写入状态，断连时分别标记已写入和排队中的命令，已返回的结果保持有效。手机 WPR 历史沿用该状态。27 项桥接与 WPR 回归通过。

## 2026-11-25T21:10:47+08:00 — 在截止点采集最后一次计数；缺少有效区间时 CPU 总量为 null，保留单点内存并标记 CPU 数据不足。11 项用例通过，包括公开 MCP 的 1000/1000 ms 回归。

## 2026-11-25T21:11:17+08:00 — 热点比较同时返回 sourceUnit 和计算结果 unit。公开 MCP 回归验证每秒与每操作的数值及单位，相关 5 项测试通过。

## 2026-11-25T21:12:15+08:00 — 缓存夹具复制 WindowsPaths，专用 Windows VS2015 运行器可从默认分支手动触发回归。本机 VS2015 缓存测试通过，包含并发、源变化及二进制损坏断言。

## 2026-11-25T21:19:25+08:00 — 新增 PerfView appCpu，用 ETL 包身份和进程索引归因，按 PDB GUID/age 符号化采样地址并报告栈覆盖和未解析样本。真实 14393 ETL 的公开 stdio 回归复现 23,996 个应用采样、14,167 个有栈样本、23,536 个 FixtureHotMix 样本；验证无 PDB 和错误索引。完整 SDK 单测 136 通过，标准集成 17 通过、26 条选配跳过，实 ETL 事件、专用缓存及取消/EOF 回归另行通过。

## 2026-11-25T23:54:59+08:00 — Windows / Node 22 发布回归。原 CI 两项卡在 30 秒。本机同版 Node 22.23.5 单跑 2.04 / 1.36 秒，默认并跑 4.65 / 3.34 秒，未复现持续卡住。Windows CI 限制文件并发为 2，夹具子进程独立限时并增加分阶段诊断，不改产品语义。本机新配置 133 通过、3 条 SDK 条件测试跳过。旧任务重跑 API 返回 HTTP 500，未把启动争用认定为根因。

## 2026-11-25T23:57:10+08:00 — 补齐仓库首页安装入口、源码 ZIP 命令、功能依赖与 v0.5.0 产品摘要。CI 修复提交 32b640a 的四组矩阵已绿，Windows / Node 22 原失败夹具分别为 1.61 秒和 0.42 秒。本机使用 Node 20.0.0 和全新 npm 缓存从源码归档安装生产依赖，从独立工作目录握手 0.5.0，枚举 94 工具、读取 6 资源，并调用 vs2015_discover 找到 Update 3。

## 2026-12-01T09:24:46+08:00 — 完善英文 README。以两份中文版为准，新增仓库首页和产品手册的英文直译并保留双向语言链接。核对章节、表格、相对路径、Logo、资源 URI 和全部 94 项工具标识。远端 main 已包含 PR #1 合并的稳定版本，本次文档提交从该合并提交继续。

## 2026-12-01T19:47:58+08:00 — 新增 VS2015 MCP Astro 官网。首页沿用项目 Logo，使用文档包含安装、连接验证、首次构建、常见问题与六份专题指南。构建从现有 Markdown 读取指南和工具说明，并从服务端包元数据读取版本和 Node.js 要求。工具参考支持按名称和用途筛选，代码块支持复制。GitHub Pages 用项目子路径部署，发布产物独立归档。已验证 10 个静态页面的站内链接和锚点、3 个 JSON 示例，以及官网 94 项工具与本机 MCP stdio 清单完全一致。浏览器验证首页跳转、复制反馈、筛选与手机导航。

## 2026-12-01T19:51:31+08:00 — 上线 VS2015 MCP 官网。将 d777441 构建的静态站发布到独立 gh-pages 分支 f04a006，GitHub Pages 构建成功并启用 HTTPS。仓库主页链接指向公开站点。已在线验证首页、快速开始、工具参考、手机模拟器指南、Logo、代码复制和手机端导航，也已部署仅站点所有者可访问的 Sites 预览。

## 2026-12-01T20:30:31+08:00 — 按规划重做 VS2015 MCP 官网。Astro 静态输出搭配 React 岛屿、TypeScript、MDX、pnpm 和 Shiki；以 Metroweb 原版 Pivot、AppBar、Tilt、Turnstile、Continuum 和 Feather 实现手机交互，桌面采用独立的 Hub、磁贴及命令栏扩展。使用 #68217A，加入深浅主题、编辑器行号和许可说明。安装、架构、兼容性、更新日志均可静态访问；构建期通过本地 MCP tools/list 生成 94 个带参数及原始 Schema 的详情页。冻结锁文件安装、Astro 类型检查、110 页构建、5935 项站内链接和资源检查、三个 JSON 示例与 actionlint 均通过。浏览器验证桌面主题和复制、390px Pivot 与 AppBar、筛选与分支参数、禁用脚本的手机导航和安装下载入口。加入分支受限的 GitHub Pages Actions 工作流。

## 2026-12-01T20:32:52+08:00 — 官网初次 GitHub Actions 构建 46646941395 已通过 Linux 冻结依赖安装、类型检查、Astro 生成及 Pages 归档。将公开站点的发布源切换到 GitHub Actions。生产环境只增加当前官网分支和主分支的精确规则，PR 保持只构建，保留原发布分支作为回退来源。

## 2026-12-01T20:34:32+08:00 — GitHub Actions 首次生产部署 46647245206 构建与发布均成功，公开首页、安装指南、94 项工具目录和 phone_deploy 详情页已在线验证。移除启用期间为工程日志设置的临时触发项，之后按网站及其服务端输入变更构建，避免单独更新日志触发发布。工作流通过 actionlint。

## 2026-12-26T16:29:38+08:00 — 日常修改默认只做差异审阅或轻量静态检查。完整测试矩阵改为在 GitHub Actions 手动运行，保留四组平台组合与可选 IDE 缓存回归。明确 Win11 虚拟机仅在用户指定时启动，不因例行验证开启虚拟机、模拟器、IDE 或浏览器。

## 2026-12-26T16:33:48+08:00 — 准备 GitHub Release v0.5.1。同步包、锁文件、MCP 清单、双语 README 和官网更新说明。本次以源码归档交付，保留按需测试策略，npm 与 Registry 单独发布。
