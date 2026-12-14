import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// CI runs this check on Linux after source tests, with no network or lifecycle scripts.
const root = fileURLToPath(new URL('../', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'precision-consumer-'));
const consumer = join(temp, 'consumer');
const env = { ...process.env, npm_config_cache: join(temp, 'cache') };
function run(command, args, { cwd = consumer, status = 0, input } = {}) {
  const result = spawnSync(command, args, { cwd, env, input, encoding: 'utf8', timeout: 30000 });
  assert.ifError(result.error);
  assert.equal(result.status, status, `${command}: ${result.stderr}\n${result.stdout}`);
  return result.stdout;
}
const bin = (name, args, options) => run(join(consumer, 'node_modules', '.bin', name), args, options);
try {
  mkdirSync(consumer);
  writeFileSync(join(consumer, 'package.json'), '{"private":true}\n');
  const [packed] = JSON.parse(run('npm', ['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', temp], { cwd: root }));
  const archive = join(temp, packed.filename);
  const digest = createHash('sha256').update(readFileSync(archive)).digest('hex');
  console.log(`Packed ${packed.filename}: ${packed.files.length} files, SHA256 ${digest}, Node ${process.version}`);
  const paths = new Set(packed.files.map(({ path }) => path));
  for (const path of paths) {
    assert.doesNotMatch(path, /^(website|tests|\.github)\//, 'development files must stay out of the package');
  }
  for (const path of [
    'LICENSE', 'README.md', 'README.vi.md', 'CHANGELOG.md', 'docs/PHILOSOPHY.md', 'docs/ROADMAP.md',
    'assets/icon.png', 'mcp_config.json',
  ]) {
    assert.ok(paths.has(path), `Missing packaged file: ${path}`);
  }
  run('npm', ['install', archive, '--offline', '--ignore-scripts', '--no-audit', '--no-fund']);
  // Validate manifests, routing evals, recipes and references from the installed package, not the checkout.
  run(process.execPath, ['node_modules/precision-lab-ui/skills/precision-lab-ui/scripts/validate-skill.mjs']);
  bin('precision-lab-init', ['--brand', 'Packed Consumer', '--out', 'theme']);
  for (const name of ['precision-tokens.css', 'precision-modern-ui.css', 'DESIGN.md']) {
    assert.ok(readFileSync(join(consumer, 'theme', name), 'utf8').trim().length > 50, name);
  }
  assert.match(readFileSync(join(consumer, 'theme', 'DESIGN.md'), 'utf8'), /Packed Consumer/);
  writeFileSync(join(consumer, 'bad.mjs'), 'export const ui = \'<button class="brand-gradient-surface text-white">Go</button>\';\n');
  const audit = JSON.parse(bin('precision-lab-audit', ['bad.mjs', '--format', 'json', '--strict'], { status: 1 }));
  assert.equal(audit.scannedFiles, 1);
  assert.equal(audit.passed, false);
  assert.ok(audit.findings.some(({ rule }) => rule === 'hardcoded-accent-foreground'));
  assert.match(bin('precision-lab-audit-live', ['--help']), /Usage:/i);

  const uri = 'precision-lab://references/core-interactive-primitives';
  const requests = [
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'packed-consumer', version: '1' } } },
    { method: 'notifications/initialized' },
    { id: 2, method: 'tools/list' },
    { id: 3, method: 'resources/read', params: { uri } },
    { id: 4, method: 'resources/read', params: { uri: 'precision-lab://references/fixture-missing' } },
  ];
  const input = requests.map((request) => JSON.stringify({ jsonrpc: '2.0', ...request })).join('\n') + '\n';
  const responses = bin('precision-lab-mcp', [], { input }).trim().split('\n').map(JSON.parse);
  assert.deepEqual(responses.map(({ id }) => id), [1, 2, 3, 4]);
  assert.equal(responses[0].result.protocolVersion, '2025-11-25');
  assert.ok(responses[1].result.tools.some(({ name }) => name === 'audit_ui_code'));
  const [resource] = responses[2].result.contents;
  assert.equal(resource.uri, uri);
  assert.equal(resource.mimeType, 'text/markdown');
  assert.ok(resource.text.trim().length > 50);
  assert.match(resource.text, /\bcombobox\b/i);
  assert.equal(responses[3].error.code, -32602);
  console.log('PASS installed init, strict audit, live help and MCP resource access');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
