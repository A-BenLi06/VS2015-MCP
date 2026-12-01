<div align="center">

<img src="assets/logo.png" alt="Visual Studio 2015 MCP Logo" width="128" height="128" />

# Visual Studio 2015 MCP

</div>

[Project website and documentation (Chinese)](https://a-benli06.github.io/VS2015-MCP/) · [简体中文](README.md)

A local stdio MCP service for Windows. It drives Visual Studio 2015 Update 3 (MSBuild 14) in controlled sessions with explicit identity checks. It supports builds, structured diagnostics, debugging, process and performance sampling, historical comparisons, persistent IDE automation, Windows Phone 8.1 and Windows 10 Mobile emulator control, Device Portal, and offline guest ETL analysis.

Version **v0.5.0** provides **94 MCP tools** and **6 built-in documentation resources** (`vs2015://*`). The protocol layer uses the official `@modelcontextprotocol/server` SDK. PowerShell 7 runs native command-line tools, and a separate 32-bit Windows PowerShell 5.1 process loads the x86 .NET Framework assemblies for XDE and CoreCon. IDE automation connects to a running VS2015 instance through an x86 .NET Framework STA bridge compiled on demand. No VS extension is required. The service uses locally available SDKs and images and runs without model downloads or external AI API calls.

The repository also contains the [`windows81-metro-dev`](windows81-metro-dev/SKILL.md) skill, which provides development conventions and references for Windows 8.1 Store and Windows Phone 8.1 Metro apps.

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

### 1. Get the source

Download and extract **Source code (zip)** for the version you want, or clone the repository as shown below. [GitHub Releases](https://github.com/A-BenLi06/VS2015-MCP/releases)

```powershell
git clone https://github.com/A-BenLi06/VS2015-MCP.git
Set-Location .\VS2015-MCP\visual-studio-2015-mcp
```

If you downloaded a release archive, enter the service directory from the extracted repository root.

```powershell
Set-Location .\visual-studio-2015-mcp
```

### 2. Install production dependencies and generate the MCP client configuration

Run these commands in PowerShell 7.

```powershell
npm ci --omit=dev
pwsh -NoProfile -File .\scripts\Print-McpConfig.ps1
```

`Print-McpConfig.ps1` prints a `mcpServers` JSON configuration with absolute paths for your machine. Merge its `command`, `args`, and `env` fields into your MCP client's configuration. The script leaves client configuration files and system environment variables untouched.

### 3. Get PerfView and CDB as needed (optional)

For offline ETL reports (`vs2015_perfview_report`) or command-line dump and snapshot analysis (`vs2015_debug_*`), use the bundled scripts if the tools are missing. The scripts install the tools in separate user directories and leave `PATH` and the registry untouched.

```powershell
pwsh -NoProfile -File .\scripts\Get-PerfView.ps1 -Version 4.0.0
pwsh -NoProfile -File .\scripts\Get-WindowsDebugger.ps1
```

Pass the returned paths to the configuration script.

```powershell
pwsh -NoProfile -File .\scripts\Print-McpConfig.ps1 `
  -PerfViewPath <path-to-PerfView.exe> `
  -DebuggerRoot <CDB-directory> `
  -HistoryRoot <history-directory>
```

### 4. Verify the connection

Start the MCP client from a regular PowerShell session to avoid inheriting `INCLUDE`, `LIB`, or `PATH` from a Developer Prompt for another VS version. After connecting, call `vs2015_discover` to verify that the service found the VS2015 installation, toolchain, and SDK components.

## Repository layout

- [`visual-studio-2015-mcp/`](visual-studio-2015-mcp/README.en.md) contains the MCP service (`src/`), PowerShell and C# bridges and analysis scripts (`scripts/`, `ide-bridge/`), guides (`docs/`), and tests (`test/`).
- [`windows81-metro-dev/`](windows81-metro-dev/SKILL.md) contains Metro development conventions and platform references for Windows 8.1 and Windows Phone 8.1.
- [`.github/workflows/unit-tests.yml`](.github/workflows/unit-tests.yml) runs the cross-platform, environment-independent unit tests.
- [`CHANGELOG.md`](CHANGELOG.md) contains version history and release notes.
- [`walkthrough.md`](walkthrough.md) records development and testing on actual environments.
- [`LICENSE`](LICENSE) contains the MIT license.

## Guides and resources

These documents describe tool parameters, execution behavior, verification evidence, and version limitations. The six guides with `vs2015://` URIs are also available as MCP resources.

- [Full installation instructions, environment variables, and all 94 tools](visual-studio-2015-mcp/README.en.md)
- [Command-line build guide](visual-studio-2015-mcp/docs/cli-guide.md) (`vs2015://cli-guide`)
- [VS2015 IDE automation guide](visual-studio-2015-mcp/docs/ide-guide.md) (`vs2015://ide-guide`)
- [Command-line debugging guide](visual-studio-2015-mcp/docs/debug-guide.md) (`vs2015://debug-guide`)
- [Build diagnostics, performance capture, and historical comparisons](visual-studio-2015-mcp/docs/diagnostics-performance.md) (`vs2015://diagnostics-performance`)
- [Windows Phone 8.1 and Windows 10 Mobile emulator guide](visual-studio-2015-mcp/docs/phone-guide.md) (`vs2015://phone-guide`)
- [Phone guest performance integration and verification](visual-studio-2015-mcp/docs/mobile-performance.md) (`vs2015://mobile-performance`)
- [v0.5.0 release notes](CHANGELOG.md)

## Verification and tests

Run these commands from `visual-studio-2015-mcp`.

```powershell
npm test
npm run test:integration
npm run test:cancellation
```

`npm test` runs environment-independent unit tests. Set `VS2015_TEST_INSTALLED_SDK=1` to include tests that require an installed SDK. Integration tests and live phone, IDE, and Portal regression tests skip operations with external dependencies by default. Those operations run only when you explicitly configure test contexts you control.

## License

This project is open source under the [MIT License](LICENSE).
