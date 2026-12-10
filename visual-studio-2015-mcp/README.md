# Visual Studio 2015 MCP

[Official Website](https://vs2015mcp.benli06.site/en/) · [简体中文](README.zh-CN.md)

A local stdio MCP service for Windows. It supports VS2015 builds, tests, SDK command-line tools, build diagnostics, debugging, performance sampling and historical comparisons, and control of Windows Phone 8.1 and Windows 10 Mobile emulators.

**v0.5.0** provides 94 tools. On Win10M 14393, tests verified Portal pairing, WPR start and stop, and HTTPS ETL downloads. On WP8.1, tests verified guest capture, download, and offline analysis. The `appCpu` mode of `vs2015_perfview_report` attributes samples by package and process instance. It uses matching native PDBs to resolve hotspots and reports stack coverage. Portal fixes the download candidates at Stop. If the bridge disconnects, the service distinguishes queued requests from requests that may have executed. [IDE guide](docs/ide-guide.md) · [Phone emulator guide](docs/phone-guide.md) · [Phone guest performance verification](docs/mobile-performance.md)

The protocol layer uses the official MCP SDK. PowerShell 7 runs native commands, and a separate 32-bit Windows PowerShell 5.1 process loads XDE's x86 .NET Framework assemblies. The service requires no VS extension, SDK or image downloads, model downloads, or AI API calls.

## Installation and setup

You need Windows, Node.js 20 or later, PowerShell 7, and the VS2015 or phone SDK components for the features you use. Phone emulators also require working Hyper-V, installed images, and the corresponding permissions. Discovery currently requires a full Visual Studio installation. Standalone Build Tools 2015 is outside that scope.

Run these commands from this directory.

```powershell
npm ci --omit=dev
pwsh -NoProfile -File .\scripts\Print-McpConfig.ps1
```

The script prints a `mcpServers` JSON configuration using local paths. Merge it into a client that supports that format. Other clients can use the same `command`, `args`, and `env` fields to configure a stdio service. The script leaves client settings untouched.

When installed from npm (`@benli06/visual-studio-2015-mcp`), the package also exposes `visual-studio-2015-mcp` and `vs2015-mcp` CLI binary entry points (`npx -y @benli06/visual-studio-2015-mcp`).

Configure the client to run `node` directly with the absolute path to `src/server.mjs` to keep package manager startup logs out of protocol stdout. When you run `npm start` manually, the service waits for stdin. Each client connection uses its own service process.

Optional environment variables are listed below.

| Variable | Purpose |
|---|---|
| `VS2015_MCP_PWSH` | Path to the PowerShell 7 executable |
| `VS2015_MCP_ROOT` | VS2015 installation root. A tool request's `vsRoot` takes precedence |
| `VS2015_MCP_HISTORY` | History directory. Defaults to `.vs2015-mcp/runs` under the service working directory |
| `VS2015_MCP_LOGGER_CACHE` | Parent directory of the MSBuild diagnostics logger cache |
| `VS2015_MCP_PERFVIEW` | Optional path to a local `PerfView.exe` for offline reports |
| `VS2015_MCP_DEBUGGER_ROOT` | Directory containing CDB or the Windows Debuggers root |
| `VS2015_MCP_IDE_BRIDGE` | Optional precompiled IDE bridge executable. If omitted, the service compiles it using the local Framework and VS interop assemblies |

You can obtain optional tools separately. `scripts/Get-PerfView.ps1 -Version 4.0.0` checks the official release hash and Microsoft signature. `scripts/Get-WindowsDebugger.ps1` extracts a verified version of Microsoft x64 CDB on demand. Both write to separate user directories and leave `PATH` untouched. Pass the returned paths to `Print-McpConfig.ps1 -PerfViewPath <exe> -DebuggerRoot <directory>`. You can also pass `-HistoryRoot <directory>`. The script prints the resulting configuration.

Start from a regular PowerShell session to avoid inheriting `INCLUDE`, `LIB`, or `PATH` from a Developer Prompt for another VS version. The development environment loads only into the current child process. Scripts use process-scoped `-ExecutionPolicy Bypass`. Machine and user execution policies stay in effect outside that process, and organization-enforced policy may still block execution.

## Tools

| Tool | Purpose |
|---|---|
| `vs2015_instances` / `vs2015_attach` / `vs2015_detach` | Discover running IDE instances, attach by explicit identity, and release automation sessions |
| `vs2015_solution_status` / `vs2015_open_solution` | Read the solution and active configuration and platform in the IDE, or open a solution in an empty IDE instance |
| `vs2015_solution_configurations` / `vs2015_solution_configure` | List configurations, platforms, and project mappings, and switch the active configuration and startup projects with token checks |
| `vs2015_project_build` / `vs2015_project_properties` / `vs2015_project_property_set` / `vs2015_project_app_identity` | Build or deploy individual projects, read and write guarded properties, and read package identity from Appx manifests |
| `vs2015_build_active` / `vs2015_build_status` / `vs2015_build_reconcile` / `vs2015_ide_events` | Run and track IDE builds, reconcile missing completion events after the IDE goes idle, and read debugger events by cursor |
| `vs2015_documents` / `vs2015_document_open` / `vs2015_document_read` / `vs2015_document_replace` / `vs2015_document_edit` / `vs2015_document_save` | Read text buffers, replace whole documents with conflict checks, edit ranges with SHA-256 checks, and explicitly save files |
| `vs2015_ide_errors_output` | Read the current Error List and Output window text selected by GUID |
| `vs2015_ide_debug_state` / `vs2015_ide_debug_breakpoints` / `vs2015_ide_debug_control` / `vs2015_ide_debug_wait` | Maintain IDE debug sessions, manage breakpoints, step through code, and wait for debugger state |
| `vs2015_ide_debug_inspect` / `vs2015_ide_debug_select_thread` / `vs2015_ide_debug_select_frame` / `vs2015_ide_debug_evaluate` | Inspect the current thread, stack, and locals, switch threads or frames by `pauseId`, and explicitly evaluate expressions |
| `vs2015_ide_guest_app_identity` | Read the actual SDK package identity from a paused guest |
| `vs2015_ide_xaml_tree` / `vs2015_ide_xaml_action` | Inspect bounded WinRT XAML trees and subtrees, and act on nodes using snapshots |
| `vs2015_discover` | Discover installation sources, versions, components, architectures, and SDK capabilities |
| `vs2015_inspect_solution` | Read actual project names and solution configurations |
| `vs2015_tool_help` | Query switches supported by local tools |
| `vs2015_msbuild` | Run MSBuild 14 builds, targets, and preprocessing |
| `vs2015_devenv` | Run Build, Rebuild, Clean, and Deploy through the IDE project system |
| `vs2015_vstest` / `vs2015_mstest` | Run the newer and older test runners |
| `vs2015_native` | Run discovered compilers, linkers, SDK tools, and other tools with literal argument arrays |
| `vs2015_build_diagnostics` / `vs2015_diagnostics_read` | Read structured MSBuild 14 errors, warnings, and target timings |
| `vs2015_debug_discover` / `vs2015_debug_dump` / `vs2015_debug_snapshot` | Discover debuggers and analyze offline CDB dumps, existing processes, and SOS heap statistics |
| `vs2015_debug_launch_snapshot` / `vs2015_debug_ide_launch` | Capture a new process at its initial breakpoint or launch interactive VS debugging |
| `vs2015_processes` / `vs2015_profile_sample` / `vs2015_profile_summary` | Discover host targets, sample CPU, memory, and .NET Framework CLR counters, and report statistics by operation window |
| `vs2015_profile_compare` | Compare two captures or similar operations by CPU, memory peaks, GC, and allocation rates |
| `vs2015_profiler_discover` / `vs2015_profiler_cli` | Discover Performance Tools, query help, and run restricted native commands |
| `vs2015_profiler_capture` / `vs2015_profiler_report` | Run bounded VSPerf CPU captures and export legacy VSP reports |
| `vs2015_trace_extract` / `vs2015_perfview_report` | Extract ETL from VSPX and produce offline PerfView reports including `cpuStacks`, `cpuCsv`, `gcStats`, `eventsXml`, and `appCpu` |
| `vs2015_report_inspect` / `vs2015_hotspots_import` / `vs2015_hotspots_compare` | Map fields explicitly, store hotspot snapshots, and compare historical results on the same basis |
| `vs2015_history_create` / `vs2015_history_list` / `vs2015_history_read` / `vs2015_history_artifact` | Manage run identities, operation timelines, and diagnostic artifacts |
| `vs2015_record_action` | Run an existing MCP tool and record the actual call duration |
| `phone_discover` / `phone_devices` | Discover XDE, deployment tools, running processes, and CoreCon device configurations |
| `phone_start` / `phone_stop` | Start a specified device and request shutdown of a specified XDE instance |
| `phone_status` / `phone_endpoint` | Read readiness, screen details, buttons, and IP addresses |
| `phone_screenshot` / `phone_input` | Capture PNG and MCP images and send touch, keyboard, text, and hardware-button input |
| `phone_apps` | List, launch, terminate, and uninstall CoreCon apps |
| `phone_cli_help` / `phone_cli` / `phone_deploy` | Read phone SDK deployment help, run native commands, and perform structured deployment |
| `phone_session_open` / `phone_session_status` / `phone_session_endpoint` / `phone_session_close` | Maintain phone sessions bound to the XDE PID, start time, Hyper-V VM GUID, CoreCon GUID and locale, and endpoint pair |
| `phone_session_input` / `phone_session_screenshot` | Reuse input handles and screenshot connections within a persistent session, and release its held keys on close |
| `phone_session_ide` | Route allowed IDE build, debug, manifest identity, and XAML operations to the bound project |
| `phone_session_wpr_status` / `phone_session_wpr_start` / `phone_session_wpr_stop` | Read native WPR status in a WP8.1 guest, start `CPU.Verbose.Memory`, download the verified ETL, and store a history artifact |
| `phone_session_portal_connect` / `phone_session_portal_read` | Connect to Win10M Device Portal at the guest IP using Basic authentication or one-time HTTPS pairing with leaf certificate pinning, and read metadata |
| `phone_session_portal_wpr_status` / `phone_session_portal_wpr_start` / `phone_session_portal_wpr_stop` / `phone_session_portal_wpr_download` | Read Device Portal WPR status and profile lists, start and stop once, and download an ETL candidate fixed at Stop over HTTPS |

The guides cover tool usage and include Microsoft references. Clients can also read them as MCP resources, such as `vs2015://ide-guide`. [IDE guide](docs/ide-guide.md) · [CLI guide](docs/cli-guide.md) · [Diagnostics and performance guide](docs/diagnostics-performance.md) · [Debugging guide](docs/debug-guide.md) · [Phone emulator guide](docs/phone-guide.md) · [Phone guest performance integration](docs/mobile-performance.md)

## Execution behavior

- Native arguments use `ProcessStartInfo.ArgumentList` and pass through without PowerShell evaluation. MSBuild properties are escaped according to MSBuild syntax. Projects, tests, response files, and tool arguments can still execute local code with the process's privileges.
- Build configurations, platforms, property dictionaries, device names, and output language come from the request or local environment. Relative project and package paths resolve against `workingDirectory`, which defaults to the service working directory.
- `dryRun` resolves tool paths and returns a plan without running the target CLI. A VS dry run still initializes the development environment.
- Native results include the exit code, stdout, stderr, duration, and truncation flags. The service keeps the beginning of the output and continues draining pipes. Use native logging switches to write a complete build log. Nonzero exits and timeouts surface as MCP `isError`.
- `setupTimeoutMs` controls VS environment initialization and defaults to 60 seconds. `timeoutMs` controls target execution and defaults to 120 seconds. Client request deadlines should allow time for initialization, execution, and startup overhead. You can increase the initialization deadline under memory pressure. A timeout leaves build success unconfirmed.
- Canceling or disconnecting an ordinary CLI request terminates its child process tree. VSPerf captures first send a stop signal and wait for cleanup. Forcibly ending the service can leave a capture session running. An emulator started by the SDK service may keep running after a startup timeout. Refresh device status before deciding whether to retry or shut it down.
- IDE cancellation depends on whether the request was sent. A timeout ends the bridge while the IDE stays open. The original operation may continue, so reconnect to check its state. Raw CLI logs, history artifacts, and debugger variables may contain project paths or sensitive data. Set `-HistoryRoot` as needed and inspect raw artifacts before sharing. This version makes no guarantee that all secrets will be detected automatically.
- A successful screenshot replaces the specified file. The original stays in place if screenshot generation fails. Screenshots default to the system temporary directory. PNGs larger than 4 MiB return a path in place of an inline image. Input status `issued` confirms that the API call returned. Use a screenshot to verify the effect.

## Verification

```powershell
npm test
npm run test:integration
npm run test:cancellation
```

Integration tests run serially and require the corresponding SDKs. Phone tests avoid starting or operating emulators by default. To verify read-only status and screenshots for an already-running instance, get its PID from `phone_discover`, then set `VS2015_TEST_XDE_PID` only for the test command.

The following checks were completed on Windows 10 22H2 and VS2015 Update 3 on 2026-11-16 (UTC+08:00).

- 9 unit tests, 7 build MCP integration checks, and 3 phone MCP integration checks.
- Real MSBuild builds and property passing, C compilation, linking, and execution, paths with Chinese characters and spaces, SDK 8.1 selection, output truncation, failure handling, and timeouts.
- Real MCP cancellation and legacy protocol stdin EOF checks. The entire process tree exited, with no test processes left behind. The service stayed responsive after cancellation.
- WP8.1 discovery, status, and 480×800 PNG and MCP images, plus deployment dry runs and PIN redaction.
- The Win10 Mobile emulator started and accepted MCP status and shutdown requests. Its shell and tools pipes were unavailable during that run, leaving **Win10 input, screenshots, and UWP app execution unverified at that point**. The test instance was shut down.

Follow-up tests on 2026-11-18 (UTC+08:00) verified deployment, guest input, breakpoints, and screenshots on WP8.1 and Win10M. Target projects still need testing with the corresponding SDK and a ready device. Local XDE support is based on the installed assemblies and observed results.

Extended verification on 2026-11-17 (UTC+08:00) covered real multi-node MSBuild 14 diagnostics, .NET Framework CPU, allocation, and GC counters, MCP sampling and historical comparisons, cancellation cleanup, snapshot integrity, and archive extraction. Later checks verified separate installation of Microsoft-signed PerfView and CDB, offline CPU and GC reports and hotspot comparisons, and CDB managed stacks and full-dump heap statistics for a test process. Live VSPerf capture and detach still need verification in an administrator environment. Phone verification continued in v0.4.0 as described below.

Tests that run real tools skip by default to avoid extra downloads or actions on existing processes. Set `VS2015_TEST_PERFVIEW`, `VS2015_TEST_ETL`, and `VS2015_TEST_TRACE_PROCESS` for the test command to verify reports from an existing Framework CPU or GC trace. Set `VS2015_TEST_CDB_ROOT` to verify a Framework x64 process created by the test, or `VS2015_TEST_MANAGED_DUMP` to analyze an existing dump. Service configuration uses the separate `VS2015_MCP_*` variables.

Live IDE regressions use `VS2015_TEST_IDE_PID/START/SOLUTION/SOURCE` and identity records for test fixtures you control under TEMP. They skip by default. Real MCP checks covered unsaved edits, rebuild events, breakpoints, variables, stepping, stopping, two-client leases, and canceled waits. GitHub Actions runs environment-independent tests on Windows and Linux with Node 22 and 24. Checks requiring VS2015 use explicit environment variables.

### PhoneSession and guest WPR

PhoneSession pins the XDE `processId`, `expectedStartTimeUtc`, and Hyper-V `expectedVmId`. IDE binding also requires the CoreCon `coreConDeviceId` and `localeId`. The service checks the SDK's host and guest address pair. [Phone emulator guide](docs/phone-guide.md)

WP8.1 WPR provides `phone_session_wpr_status`, `phone_session_wpr_start`, and `phone_session_wpr_stop`. If the native status is unknown, explicitly choose `allowUnknownStatus` based on the device's current use. Errors include `operationMayContinue`, and persistent receipts support follow-up checks. A successful Stop returns the ETL path, byte count, SHA-256 hash, and `headerPlausible`. Offline analysis verifies events, symbols, and application attribution.

On 2026-11-19 (UTC+08:00), verification covered the full suite of 104 unit tests, WP8.1 XAML text and a single Invoke on an emulator, and WP8.1 WPR capture through the public MCP interface with matching history. The XAML screenshot showed `Result: 44` and the complete text containing quotation marks, backslashes, and Chinese characters. Offline PerfView analysis found 10,941 events and 145 CPU sample events. Both EventsLost and BuffersLost were 0. The tests verified the system capture lifecycle. Application hotspot attribution, managed GC, and managed heaps remained unverified for that capture.

Run general unit tests with `npm test`. On a machine with VS2015 and the phone SDKs installed, set `$env:VS2015_TEST_INSTALLED_SDK='1'` to run all SDK checks. Tests against phone instances you control use `VS2015_TEST_WP81_XAML_CONTEXT` and `VS2015_TEST_WP81_WPR_CONTEXT`. The phone guide describes the context format. Generate the corresponding test project and breakpoint metadata with `test/fixtures/New-Wp81Fixture.ps1 -XamlAutomation`. [Phone emulator guide](docs/phone-guide.md)

### Device Portal and event data

Call `phone_session_portal_connect` on a CoreCon-bound PhoneSession with the HTTP(S) origin for the device's actual guest IP. Supply authentication through server-side environment variable names. HTTPS can use a PEM CA file for the connection. Use `phone_session_portal_read` to query device-supported resources and `phone_session_portal_wpr_status/start/stop/download` to select a profile explicitly and manage the capture lifecycle. Enable Portal and complete any required pairing on the device first. Those security settings are managed on the device.

`vs2015_perfview_report({analysis:"eventsXml",...})` copies the ETL into a separate directory and returns counts by event type, the number of CPU sample events, raw loss headers, and process lifetime evidence. On 2026-11-20 (UTC+08:00), a public MCP regression parsed a WP8.1 trace and returned 10,941 events, 145 CPU sample events, and 17 undecoded events. History matched the result. The report retains undecoded events and loss fields. Sample counts are counts of events, and full application attribution requires evidence beyond PID and name groupings.
