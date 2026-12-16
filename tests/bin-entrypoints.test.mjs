import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const scripts = 'skills/precision-lab-ui/scripts';
const resolve = (file) => path.resolve(file);

test('npm-style bin links invoke the CLI (and MCP speaks JSON-RPC)', { skip: process.platform === 'win32' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-bin-'));
  try {
    const cli = [
      ['precision-lab-init', `${scripts}/init-tokens.mjs`, ['--help'], 0],
      ['precision-lab-audit', `${scripts}/audit-ui.mjs`, ['tests/fixtures/flawed', '--strict'], 1],
      ['precision-lab-audit-live', `${scripts}/audit-live.mjs`, ['--help'], 0],
      ['precision-lab-scan', `${scripts}/scan-project.mjs`, ['--help'], 0],
    ];
    for (const [bin, file, args, exitCode] of cli) {
      const link = path.join(dir, bin);
      fs.symlinkSync(resolve(file), link);
      const result = spawnSync(process.execPath, [link, ...args], { encoding: 'utf8', timeout: 10000 });
      assert.equal(result.status, exitCode, `${bin}: ${result.stderr}`);
      assert.ok(result.stdout.trim(), bin);
    }

    const link = path.join(dir, 'precision-lab-mcp');
    fs.symlinkSync(resolve('mcp/server.mjs'), link);
    const request = { jsonrpc: '2.0', id: 1, method: 'initialize',
      params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'bin-test', version: '1' } } };
    const mcp = spawnSync(process.execPath, [link], { input: JSON.stringify(request) + '\n', encoding: 'utf8', timeout: 10000 });
    assert.equal(mcp.status, 0, mcp.stderr);
    assert.equal(JSON.parse(mcp.stdout.trim()).result.serverInfo.name, 'precision-lab-ui');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
