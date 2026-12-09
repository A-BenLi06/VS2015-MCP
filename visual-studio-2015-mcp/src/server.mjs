#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { definitions, asToolResult } from './tools.mjs';
import { stopChildren } from './bridge.mjs';
import { phoneDefinitions } from './phone.mjs';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { observabilityDefinitions, recordingTool } from './observability.mjs';
import { diagnosticDefinitions } from './diagnostics.mjs';
import { debugDefinitions } from './debug.mjs';
import { profilerDefinitions } from './profiler.mjs';
import { ideDefinitions } from './ide.mjs';
import { stopIdeBridge } from './ide-client.mjs';
import { createPhoneSessionTools } from './phone-session.mjs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const cliArgs = process.argv.slice(2);
if (cliArgs.includes('--version') || cliArgs.includes('-v')) {
  process.stdout.write(`${pkg.version}\n`);
  process.exit(0);
}
if (cliArgs.includes('--help') || cliArgs.includes('-h')) {
  process.stdout.write(
    [
      `visual-studio-2015-mcp v${pkg.version}`,
      'Local stdio MCP server for Visual Studio 2015, MSBuild 14, UWP, and Windows Phone emulators.',
      '',
      'Usage:',
      '  visual-studio-2015-mcp            Start the MCP server over stdio',
      '  visual-studio-2015-mcp --version  Print package version',
      '  visual-studio-2015-mcp --help     Show this help message',
      '',
      'Environment variables:',
      '  VS2015_MCP_PWSH           Path to PowerShell 7 (pwsh.exe)',
      '  VS2015_MCP_ROOT           Visual Studio 2015 installation root',
      '  VS2015_MCP_HISTORY        History & artifact directory',
      '  VS2015_MCP_LOGGER_CACHE   MSBuild diagnostic logger cache directory',
      '  VS2015_MCP_PERFVIEW       Path to PerfView.exe for offline ETL analysis',
      '  VS2015_MCP_DEBUGGER_ROOT  Directory containing CDB / Windows Debuggers',
      '  VS2015_MCP_IDE_BRIDGE     Prebuilt IDE bridge executable path',
      '',
      'Docs: https://vs2015mcp.benli06.site/en/',
    ].join('\n') + '\n',
  );
  process.exit(0);
}

let phoneSessions;

serveStdio(() => {
  const server = new McpServer({ name: 'visual-studio-2015', version: pkg.version });
  phoneSessions = createPhoneSessionTools();
  for (const name of ['cli-guide', 'phone-guide', 'diagnostics-performance', 'debug-guide', 'mobile-performance', 'ide-guide']) {
    server.registerResource(name, `vs2015://${name}`, { mimeType: 'text/markdown' }, async uri => ({
      contents: [{ uri: uri.href, mimeType: 'text/markdown', text: await readFile(new URL(`../docs/${name}.md`, import.meta.url), 'utf8') }],
    }));
  }
  const catalog = [...definitions, ...phoneDefinitions, ...phoneSessions.definitions, ...observabilityDefinitions, ...diagnosticDefinitions, ...debugDefinitions, ...profilerDefinitions, ...ideDefinitions];
  for (const tool of [...catalog, recordingTool(catalog)]) {
    server.registerTool(tool.name, {
      description: tool.description, inputSchema: tool.schema,
      annotations: { readOnlyHint: Boolean(tool.readOnly), destructiveHint: !tool.readOnly, openWorldHint: !tool.readOnly },
    }, async (input, context) => {
      try {
        const result = await tool.run(input, { signal: context.mcpReq.signal });
        return tool.formatResult ? await tool.formatResult(result, input) : asToolResult(result);
      }
      catch (error) { return asToolResult({ error: { message: error.message } }); }
    });
  }
  return server;
});
const stop = () => Promise.allSettled([stopChildren(), stopIdeBridge(), phoneSessions?.stop()]);
process.stdin.on('end', stop);
for (const event of ['SIGINT', 'SIGTERM']) process.on(event, async () => { await stop(); process.exit(0); });
process.on('exit', stop);
