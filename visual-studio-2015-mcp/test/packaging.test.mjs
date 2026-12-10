import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(packageRoot, '..');

test('npm package metadata, CLI flags, runtime assets, and server.json are consistent', async () => {
  const pkg = JSON.parse(await readFile(path.join(packageRoot, 'package.json'), 'utf8'));

  assert.notEqual(pkg.private, true);
  assert.equal(pkg.name, '@benli06/visual-studio-2015-mcp');
  assert.equal(pkg.license, 'MIT');
  assert.equal(pkg.mcpName, 'io.github.A-BenLi06/visual-studio-2015-mcp');
  assert.equal(pkg.bin?.['visual-studio-2015-mcp'], 'src/server.mjs');
  assert.equal(pkg.bin?.['vs2015-mcp'], 'src/server.mjs');
  assert.ok(Array.isArray(pkg.files) && pkg.files.includes('src/') && pkg.files.includes('scripts/'));

  const requiredFiles = [
    'src/server.mjs',
    'scripts/Invoke-Vs2015.ps1',
    'scripts/Phone.ps1',
    'scripts/Build-IdeBridge.ps1',
    'scripts/Build-DiagnosticLogger.ps1',
    'ide-bridge/Program.cs',
    'logger/DiagnosticLogger.cs',
    'docs/cli-guide.md',
    'docs/ide-guide.md',
    'docs/debug-guide.md',
    'docs/diagnostics-performance.md',
    'docs/phone-guide.md',
    'docs/mobile-performance.md',
    'LICENSE',
    'README.md',
    'README.zh-CN.md',
  ];
  for (const rel of requiredFiles) {
    assert.ok(existsSync(path.join(packageRoot, rel)), `Missing required package file: ${rel}`);
  }

  const serverPath = path.join(packageRoot, 'src/server.mjs');
  const versionRun = await execFileAsync(process.execPath, [serverPath, '--version'], { cwd: packageRoot });
  assert.equal(versionRun.stdout.trim(), pkg.version);

  const helpRun = await execFileAsync(process.execPath, [serverPath, '--help'], { cwd: packageRoot });
  assert.match(helpRun.stdout, /visual-studio-2015-mcp/);
  assert.match(helpRun.stdout, /--version/);

  const serverJsonPath = path.join(repoRoot, 'server.json');
  if (existsSync(serverJsonPath)) {
    const manifest = JSON.parse(await readFile(serverJsonPath, 'utf8'));
    assert.equal(manifest.$schema, 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json');
    assert.equal(manifest.name, pkg.mcpName);
    assert.equal(manifest.version, pkg.version);
    assert.ok(manifest.description && manifest.description.length <= 100);
    assert.equal(manifest.repository?.url, 'https://github.com/A-BenLi06/VS2015-MCP');
    assert.equal(manifest.repository?.source, 'github');
    assert.equal(manifest.repository?.subfolder, 'visual-studio-2015-mcp');
    assert.equal(manifest.packages?.[0]?.registryType, 'npm');
    assert.equal(manifest.packages?.[0]?.identifier, pkg.name);
    assert.equal(manifest.packages?.[0]?.version, pkg.version);
    assert.equal(manifest.packages?.[0]?.transport?.type, 'stdio');
  }
});
