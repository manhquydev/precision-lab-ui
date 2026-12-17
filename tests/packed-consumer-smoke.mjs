import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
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

const retain = process.env.PRECISION_RETAIN_VERIFIED_PACK === '1';

function checkRetentionContext() {
  const { GITHUB_ACTIONS, GITHUB_EVENT_NAME, GITHUB_REF, GITHUB_SHA, RUNNER_TEMP } = process.env;
  assert.equal(GITHUB_ACTIONS, 'true', 'Retention requires GitHub Actions');
  assert.equal(GITHUB_EVENT_NAME, 'push', 'Retention requires a push');
  assert.equal(GITHUB_REF, 'refs/heads/main', 'Retention requires main');
  assert.equal(process.versions.node.split('.')[0], '22', 'Retention requires the Node 22 job');
  assert.match(GITHUB_SHA ?? '', /^[0-9a-f]{40}$/, 'Expected an exact GitHub commit SHA');
  assert.equal(run('git', ['rev-parse', 'HEAD'], { cwd: root }).trim(), GITHUB_SHA);
  run('git', ['diff', '--quiet', 'HEAD', '--'], { cwd: root });
  assert.ok(RUNNER_TEMP && isAbsolute(RUNNER_TEMP), 'Expected absolute runner scratch directory');
}

// npm also includes untracked and ignored README.* files. A clean diff alone
// does not prove package provenance; export the pinned commit, not the checkout.
function packageSource() {
  if (!retain) return root;
  checkRetentionContext();
  const source = join(temp, 'source');
  const snapshot = join(temp, 'source.tar');
  mkdirSync(source);
  run('git', ['-c', 'tar.umask=0022', 'archive', '--format=tar', '--output', snapshot, process.env.GITHUB_SHA], { cwd: root });
  run('tar', ['-xf', snapshot, '-C', source]);
  return source;
}

function retainVerifiedPackage(archive, digest, packed) {
  if (!retain) return;
  checkRetentionContext();
  const { GITHUB_SHA, RUNNER_TEMP } = process.env;
  assert.equal(packed.filename, 'precision-lab-ui-' + packed.version + '.tgz');
  const data = readFileSync(archive);
  assert.equal(createHash('sha256').update(data).digest('hex'), digest, 'Verified archive changed during smoke');
  const output = join(RUNNER_TEMP, 'precision-lab-verified-pack');
  mkdirSync(output, { mode: 0o700 });
  try {
    writeFileSync(join(output, 'package.tgz'), data, { flag: 'wx' });
    writeFileSync(join(output, 'manifest.json'), JSON.stringify({
      commit: GITHUB_SHA, node: process.version, originalName: packed.filename,
      bytes: data.length, files: packed.files.length, sha256: digest,
    }, null, 2) + '\n', { flag: 'wx' });
  } catch (error) {
    rmSync(output, { recursive: true, force: true });
    throw error;
  }
}
try {
  mkdirSync(consumer);
  writeFileSync(join(consumer, 'package.json'), '{"private":true}\n');
  const [packed] = JSON.parse(run('npm', ['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', temp], { cwd: packageSource() }));
  const archive = join(temp, packed.filename);
  const digest = createHash('sha256').update(readFileSync(archive)).digest('hex');
  console.log(`Packed ${packed.filename}: ${packed.files.length} files, SHA256 ${digest}, Node ${process.version}`);
  const paths = new Set(packed.files.map(({ path }) => path));
  for (const path of paths) {
    assert.doesNotMatch(path, /^(website|tests|\.github)\//, 'development files must stay out of the package');
  }
  for (const path of [
    'LICENSE', 'README.md', 'README.vi.md', 'CHANGELOG.md', 'docs/PHILOSOPHY.md', 'docs/ROADMAP.md',
    'docs/PILOT.md', 'assets/icon.png', 'mcp_config.json',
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
  bin('precision-lab-init', ['--brand', 'Light Consumer', '--polarity', 'light-only', '--out', 'theme-light']);
  const lightCss = readFileSync(join(consumer, 'theme-light', 'precision-tokens.css'), 'utf8');
  assert.doesNotMatch(lightCss, /\.dark\b|\[data-theme='dark'\]/);
  assert.match(lightCss, /color-scheme:\s*light;/);
  writeFileSync(join(consumer, 'bad.mjs'), 'export const ui = \'<button class="brand-gradient-surface text-white">Go</button>\';\n');
  const audit = JSON.parse(bin('precision-lab-audit', ['bad.mjs', '--format', 'json', '--strict'], { status: 1 }));
  assert.equal(audit.scannedFiles, 1);
  assert.equal(audit.passed, false);
  assert.ok(audit.findings.some(({ rule }) => rule === 'hardcoded-accent-foreground'));
  writeFileSync(
    join(consumer, 'slop.tsx'),
    'export function Slop() {\n  return (<div onClick={() => {}}><button><svg /></button></div>);\n}\n'
  );
  const uxAudit = JSON.parse(
    bin('precision-lab-audit', ['slop.tsx', '--ux', '--repair-prompt', '--agent', 'cursor', '--format', 'json', '--strict'], { status: 1 })
  );
  assert.ok(uxAudit.uxScore < 100, `expected uxScore < 100, got ${uxAudit.uxScore}`);
  assert.match(uxAudit.repairPrompt, /Cursor Agent/);
  assert.ok(uxAudit.findings.some(({ rule }) => rule === 'non-semantic-click-handler'));
  assert.ok(uxAudit.findings.some(({ rule }) => rule === 'icon-button-aria-label'));
  const ghOut = bin('precision-lab-audit', ['slop.tsx', '--ux', '--format', 'github', '--fail-under', '95'], { status: 1 });
  assert.match(ghOut, /^::error file=slop\.tsx,line=\d+,title=Precision Lab UI \(icon-button-aria-label\)::/m);
  assert.match(ghOut, /^::notice title=Precision Lab UI Audit::Scanned 1 file\(s\):/m);
  writeFileSync(
    join(consumer, 'legacy-tokens.tsx'),
    'export function LegacyCard() { return <div className="bg-white text-slate-900 border border-gray-200">Hi</div>; }\n'
  );
  const migrateDry = JSON.parse(
    bin('precision-lab-audit', ['legacy-tokens.tsx', '--migrate-tokens', '--fix-dry-run', '--format', 'json'])
  );
  assert.equal(migrateDry.dryRun, true);
  assert.equal(migrateDry.fixedFiles, 1);
  assert.match(migrateDry.diffs?.[0]?.diff || '', /bg-\[var\(--surface-canvas\)\]/);
  assert.match(bin('precision-lab-audit-live', ['--help']), /Usage:/i);
  assert.match(bin('precision-lab-scan', ['--help']), /Usage:\s*scan-project\.mjs/i);
  const scanOut = JSON.parse(bin('precision-lab-scan', ['.', '--format', 'json']));
  assert.equal(typeof scanOut.framework, 'string');
  const pilotOut = JSON.parse(bin('precision-lab-scan', ['.', '--pilot-report', '--format', 'json']));
  assert.equal(pilotOut.installedSkill.found, true);
  assert.equal(pilotOut.preApprovalWrites.status, 'UNKNOWN');
  assert.equal(pilotOut.preApprovalWrites.count, null);

  // Smoke dtcg-compiler.mjs & creative-engine.mjs from installed package
  const dtcgHelp = run(process.execPath, ['node_modules/precision-lab-ui/skills/precision-lab-ui/scripts/dtcg-compiler.mjs', '--help']);
  assert.match(dtcgHelp, /--input-format/);
  writeFileSync(join(consumer, 'sample.html'), '<style>:root{--primary:#1D4ED8;}</style><main><h1>Smoke</h1></main>');
  const dtcgCss = run(process.execPath, [
    'node_modules/precision-lab-ui/skills/precision-lab-ui/scripts/dtcg-compiler.mjs',
    '--input', 'sample.html', '--input-format', 'auto', '--output-format', 'css',
  ]);
  assert.match(dtcgCss, /--brand-primary/);
  const creativeHelp = run(process.execPath, ['node_modules/precision-lab-ui/skills/precision-lab-ui/scripts/creative-engine.mjs', '--help']);
  assert.match(creativeHelp, /Usage:\s*creative-engine\.mjs/i);
  const creativeOutPath = join(consumer, 'creative-dir.json');
  run(process.execPath, [
    'node_modules/precision-lab-ui/skills/precision-lab-ui/scripts/creative-engine.mjs',
    '--brand', 'Smoke Co', '--polarity', 'light-only', '--out', creativeOutPath,
  ]);
  const creativeParsed = JSON.parse(readFileSync(creativeOutPath, 'utf8'));
  assert.equal(creativeParsed.direction.brand, 'Smoke Co');
  assert.equal(creativeParsed.direction.polarity, 'light-only');

  const previewOutPath = join(consumer, 'preview.html');
  run(process.execPath, [
    'node_modules/precision-lab-ui/skills/precision-lab-ui/scripts/creative-engine.mjs',
    '--intent', 'neighborhood bookshop', '--emit-preview', previewOutPath,
  ]);
  const previewHtmlOut = readFileSync(previewOutPath, 'utf8');
  assert.match(previewHtmlOut, /<!doctype html>/i);
  assert.match(previewHtmlOut, /375px/);
  assert.match(previewHtmlOut, /1440px/);

  // Smoke --pilot-session snapshot binding in an initialized git consumer repo
  run('git', ['init']);
  run('git', ['config', 'user.email', 'smoke@example.com']);
  run('git', ['config', 'user.name', 'Smoke']);
  run('git', ['add', '.']);
  run('git', ['commit', '-m', 'init']);
  const preSnap = join(temp, 'pre-smoke.json');
  bin('precision-lab-scan', ['.', '--pilot-report', '--pilot-stage', 'pre-approval', '--pilot-session', 'smoke-1', '--format', 'json', '--out', preSnap]);
  const postMatch = JSON.parse(bin('precision-lab-scan', ['.', '--pilot-report', '--pilot-stage', 'post-session', '--pilot-session', 'smoke-1', '--pre-approval-snapshot', preSnap, '--format', 'json']));
  assert.equal(postMatch.preApprovalWrites.status, 'POINT_IN_TIME_GIT_CLEAN');
  assert.equal(postMatch.preApprovalWrites.count, null);
  assert.equal(postMatch.preApprovalWrites.dirtyFilesAtCheckpoint, 0);
  const postMismatch = JSON.parse(bin('precision-lab-scan', ['.', '--pilot-report', '--pilot-stage', 'post-session', '--pilot-session', 'smoke-other', '--pre-approval-snapshot', preSnap, '--format', 'json']));
  assert.equal(postMismatch.preApprovalWrites.status, 'UNKNOWN');
  assert.equal(postMismatch.preApprovalWrites.count, null);

  // Smoke --bootstrap --dry-run from installed bin
  const bootstrapDry = JSON.parse(bin('precision-lab-scan', ['.', '--bootstrap', '--dry-run', '--format', 'json']));
  assert.equal(bootstrapDry.dryRun, true);
  assert.ok(Array.isArray(bootstrapDry.files) && bootstrapDry.files.length > 0);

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
  retainVerifiedPackage(archive, digest, packed);
  console.log('PASS installed init, strict audit, live help and MCP resource access');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
