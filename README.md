<div align="center">

<img src="assets/logo.png" alt="Visual Studio 2015 MCP Server Logo" width="128" height="128" />

# Visual Studio 2015 MCP Server

</div>

[Official Website & Docs (English)](https://vs2015mcp.benli06.site/en/) · [中文官网](https://vs2015mcp.benli06.site/) · [简体中文](README.zh-CN.md)

**Visual Studio 2015 MCP Server** (`@benli06/visual-studio-2015-mcp`) is a local stdio [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for **legacy Windows development and AI agent automation**. It drives **Visual Studio 2015 Update 3 (MSBuild 14)**, **UWP / Windows 8.1 Metro** builds, **EnvDTE IDE automation**, **CDB / PerfView diagnostics**, and **Windows Phone 8.1 / Windows 10 Mobile emulators** in controlled sessions with explicit identity checks.

Version **v0.5.0** provides **94 MCP tools** and **6 built-in documentation resources** (`vs2015://*`). The protocol layer uses the official `@modelcontextprotocol/server` SDK. PowerShell 7 runs native command-line tools, a separate 32-bit Windows PowerShell 5.1 process loads the x86 .NET Framework assemblies for XDE and CoreCon, and IDE automation connects to a running VS2015 instance through an x86 .NET Framework STA bridge compiled on demand — no VS extension required. It uses locally installed SDKs and emulator images with no model downloads or external AI API calls.

The repository also includes the [`windows81-metro-dev`](windows81-metro-dev/SKILL.md) skill, providing development conventions and platform references for Windows 8.1 Store and Windows Phone 8.1 Metro apps.

## Solutions & Topic Guides

- [Windows Phone MCP & Emulator Automation](https://vs2015mcp.benli06.site/en/windows-phone/) — XDE/CoreCon control, `PhoneSession`, guest screenshots, input injection, and Device Portal WPR
- [UWP & Windows 8.1 Metro AI Coding](https://vs2015mcp.benli06.site/en/uwp/) — Appx manifest identity, WinRT XAML tree automation, and `windows81-metro-dev`
- [MSBuild 14 MCP Server](https://vs2015mcp.benli06.site/en/msbuild/) — Solution inspection, `dryRun` build planning, multi-node `ILogger` diagnostics, VSTest/MSTest
- [Visual Studio DTE IDE Automation](https://vs2015mcp.benli06.site/en/ide-automation/) — 33 persistent IDE tools, SHA-256 buffer edits, breakpoints, stack frames, and expression evaluation
- [Debugging & PerfView Profiling](https://vs2015mcp.benli06.site/en/profiling/) — CDB offline dumps, SOS heaps, CPU/CLR sampling, and package-bound `appCpu` ETL analysis
- [Practical English Tutorials](https://vs2015mcp.benli06.site/en/tutorials/) — Step-by-step workflows for Claude Code, VS2015, UWP, emulators, and profiling
- [Full 94-Tool Reference](https://vs2015mcp.benli06.site/en/docs/tools.html) — Auto-generated schemas, parameters, and defaults

## Core capabilities

| Area | Tools | Capabilities |
| --- | --- | --- |
| VS2015 CLI and builds | 8 | Discover VS2015 and SDKs, inspect solutions read-only, query tool help, and run MSBuild 14, devenv, VSTest, MSTest, and native CLI tools with literal arguments |
| Build diagnostics | 2 | Capture structured errors, warnings, line and column numbers, and target timings from multi-node MSBuild 14 builds using `ILogger`. Store results and query them by page |
| Persistent IDE automation | 33 | Discover running instances through the Running Object Table (ROT) by PID and start time and attach with an exclusive lease. Switch configurations, platforms, and startup projects, access guarded project properties and Appx manifest identities, read text buffers, replace text with conflict checks, and apply atomic edits. Track and reconcile builds through events, isolate breakpoint ownership, navigate threads and stack frames, evaluate expressions, verify package identity in a paused guest, and inspect and interact with WinRT XAML trees |
| Command-line debugging | 5 | Discover CDB, WinDbg, and VS debuggers, analyze exceptions and SOS heap statistics in offline dumps, capture non-invasive host snapshots and initial loader breakpoint snapshots, and launch interactive `devenv /DebugExe` sessions |
| Process sampling and historical comparisons | 12 | Enumerate host processes, store immutable run histories and artifacts, align CPU, memory, and .NET Framework CLR samples with operation windows, import CSV hotspots with explicit column mappings, and compare runs using consistent baselines |
| Performance Tools and ETL | 6 | Discover performance tools, run VSPerf CPU captures with permission and ownership checks, export VSP and VSPS reports, extract VSPX and ETL.zip traces safely, and produce offline PerfView reports with `cpuStacks`, `cpuCsv`, `gcStats`, `eventsXml`, and package-bound native hotspot attribution with `appCpu` |
| Phone emulators and deployment | 12 | Discover XDE and CoreCon devices, including Hyper-V VM GUIDs, start and stop emulators, read status and endpoints, send input in guest pixels, capture PNG screenshots, manage CoreCon apps, and run WP8.1 and Win10M deployment tools |
| Persistent phone sessions, WPR, and Portal | 16 | Bind a persistent `PhoneSession` to the XDE PID, start time, Hyper-V GUID, CoreCon, and IDE. Send input, capture screenshots, and route allowlisted IDE calls within the session. Start and stop WP8.1 guest WPR and download ETL files, or connect and pair over HTTPS with Win10M Device Portal, read metadata, and capture and download WPR traces |

## Requirements and supported scenarios

| Feature | Runtime and dependencies | Verified scenarios and limitations |
| --- | --- | --- |
| Service runtime and CI unit tests | Windows for the service, Node.js `>=20`, and PowerShell 7 (`pwsh`) | GitHub Actions runs environment-independent unit tests on Windows and Linux with Node 22 and 24 |
| Desktop builds, diagnostics, and IDE automation | Windows 10 22H2, VS2015 Update 3, and the target project's SDKs | Discovery currently requires a full VS installation. Standalone Build Tools 2015 is outside that scope |
| CDB debugging and offline PerfView analysis | Microsoft CDB / Windows Debuggers and PerfView. `appCpu` requires the `TraceEvent` library bundled with PerfView and x64 .NET Framework 4.8. Native hotspot resolution requires a local PDB that matches the module GUID and age | Includes verification scripts `Get-PerfView.ps1 -Version 4.0.0` and `Get-WindowsDebugger.ps1`. `!analyze` needs OS symbols for reliable root-cause analysis. Elevated live VSPerf capture remains unverified on the test workstation |
| WP8.1 and Win10M emulator control | Platform SDK and images, Hyper-V, and 32-bit Windows PowerShell 5.1 | Builds, deployment, guest input, screenshots, breakpoints, and simultaneous sessions were verified on WP8.1 and Win10M 14393. General touch swipes in the Win10M shell did not pass verification |
| Guest WPR and Device Portal | WP8.1 requires the CoreCon developer agent. Win10M requires Developer Mode and Device Portal to be enabled and pairing to be completed on the device | WP8.1 guest WPR start and stop, ETL downloads, and event parsing were verified. Win10M 14393 was verified with non-persistent pairing, `GeneralProfile.wprp` capture, HTTPS downloads, and native hotspot attribution with `appCpu`. Phone managed heap, CLR/JIT, and system symbol coverage remain unverified |

## Installation and configuration

### Option A: npm / npx (Recommended)

The server is published on [npm (`@benli06/visual-studio-2015-mcp`)](https://www.npmjs.com/package/@benli06/visual-studio-2015-mcp) and listed in the [Official MCP Registry (`io.github.A-BenLi06/visual-studio-2015-mcp`)](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.A-BenLi06%2Fvisual-studio-2015-mcp/versions/latest). Clients can invoke the stdio server directly:

```json
{
  "mcpServers": {
    "visual-studio-2015": {
      "command": "npx",
      "args": ["-y", "@benli06/visual-studio-2015-mcp"]
    }
  }
}
```

### Option B: From source or GitHub Releases

Download and extract **Source code (zip)** from [GitHub Releases](https://github.com/A-BenLi06/VS2015-MCP/releases), or clone the repository:

```powershell
git clone https://github.com/A-BenLi06/VS2015-MCP.git
Set-Location .\VS2015-MCP\visual-studio-2015-mcp
npm ci --omit=dev
pwsh -NoProfile -File .\scripts\Print-McpConfig.ps1
```

`Print-McpConfig.ps1` prints a `mcpServers` JSON configuration with absolute paths for your machine. Merge its `command`, `args`, and `env` fields into your MCP client's configuration. The script leaves client configuration files and system environment variables untouched.

### Optional: Install PerfView and CDB

For offline ETL reports (`vs2015_perfview_report`) or command-line dump and snapshot analysis (`vs2015_debug_*`), use the bundled scripts if the tools are missing. The scripts install into isolated user directories and leave `PATH` and the registry untouched:

```powershell
pwsh -NoProfile -File .\scripts\Get-PerfView.ps1 -Version 4.0.0
pwsh -NoProfile -File .\scripts\Get-WindowsDebugger.ps1
```

Pass the returned paths to the configuration script:

```powershell
pwsh -NoProfile -File .\scripts\Print-McpConfig.ps1 `
  -PerfViewPath <path-to-PerfView.exe> `
  -DebuggerRoot <CDB-directory> `
  -HistoryRoot <history-directory>
```

### Verify the connection

Start the MCP client from a regular PowerShell session to avoid inheriting `INCLUDE`, `LIB`, or `PATH` from a Developer Prompt for another VS version. After connecting, call `vs2015_discover` to verify that the service found the VS2015 installation, toolchain, and SDK components.

## Repository layout

- [`visual-studio-2015-mcp/`](visual-studio-2015-mcp/README.md): MCP service source (`src/`), PowerShell and C# bridges and analysis scripts (`scripts/`, `ide-bridge/`, `logger/`), guides (`docs/`), and tests (`test/`)
- [`website/`](website/README.md): Bilingual Astro documentation website (`vs2015mcp.benli06.site`)
- [`server.json`](server.json): Official MCP Registry manifest (`io.github.A-BenLi06/visual-studio-2015-mcp`)
- [`windows81-metro-dev/`](windows81-metro-dev/SKILL.md): Metro development conventions and platform references for Windows 8.1 and Windows Phone 8.1
- [`.github/workflows/unit-tests.yml`](.github/workflows/unit-tests.yml) and [`.github/workflows/deploy-website.yml`](.github/workflows/deploy-website.yml): Cross-platform CI unit tests and automated website build/SEO verification workflows
- [`CHANGELOG.md`](CHANGELOG.md): Version history and release notes
- [`walkthrough.md`](walkthrough.md): Development and real-environment verification log
- [`LICENSE`](LICENSE): MIT license

## Guides and resources

These documents describe tool parameters, execution behavior, verification evidence, and version limitations. The six guides with `vs2015://` URIs are also exposed as MCP resources:

- [Full installation instructions, environment variables, and all 94 tools](visual-studio-2015-mcp/README.md)
- [Command-line build guide](visual-studio-2015-mcp/docs/cli-guide.md) (`vs2015://cli-guide`)
- [VS2015 IDE automation guide](visual-studio-2015-mcp/docs/ide-guide.md) (`vs2015://ide-guide`)
- [Command-line debugging guide](visual-studio-2015-mcp/docs/debug-guide.md) (`vs2015://debug-guide`)
- [Build diagnostics, performance capture, and historical comparisons](visual-studio-2015-mcp/docs/diagnostics-performance.md) (`vs2015://diagnostics-performance`)
- [Windows Phone 8.1 and Windows 10 Mobile emulator guide](visual-studio-2015-mcp/docs/phone-guide.md) (`vs2015://phone-guide`)
- [Phone guest performance integration and verification](visual-studio-2015-mcp/docs/mobile-performance.md) (`vs2015://mobile-performance`)
- [v0.5.0 release notes](CHANGELOG.md)

## Verification and tests

Run these commands from `visual-studio-2015-mcp`:

```powershell
npm test
npm run test:integration
npm run test:cancellation
```

`npm test` runs environment-independent unit tests. Set `VS2015_TEST_INSTALLED_SDK=1` to include tests that require an installed SDK. Integration tests and live phone, IDE, and Portal regression tests skip operations with external dependencies by default and run only when you explicitly configure test contexts you control.

## License

This project is open source under the [MIT License](LICENSE).
