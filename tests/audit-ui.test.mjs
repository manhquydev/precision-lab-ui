import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  auditContent,
  auditDirectory,
  auditFileContent,
  RULE_SEVERITY,
} from '../skills/precision-lab-ui/scripts/audit-ui.mjs';

const SCRIPT_PATH = path.resolve('skills/precision-lab-ui/scripts/audit-ui.mjs');
const CLEAN_DIR = path.resolve('tests/fixtures/clean');
const FLAWED_DIR = path.resolve('tests/fixtures/flawed');
const ASSETS_DIR = path.resolve('skills/precision-lab-ui/assets');

test('auditDirectory reports 0 findings on clean Precision Lab fixtures', () => {
  const report = auditDirectory(CLEAN_DIR);
  assert.equal(report.scannedFiles, 3);
  assert.equal(report.errors, 0);
  assert.equal(report.warnings, 0);
  assert.deepEqual(report.findings, []);
});

test('auditDirectory reports 0 findings on canonical CSS assets', () => {
  const report = auditDirectory(ASSETS_DIR, { ignore: ['recipes'] });
  assert.equal(report.errors, 0);
  assert.equal(report.warnings, 0);
});

test('auditDirectory catches every rule in flawed fixtures', () => {
  const report = auditDirectory(FLAWED_DIR);
  const triggeredRules = new Set(report.findings.map((f) => f.rule));

  for (const rule of Object.keys(RULE_SEVERITY)) {
    assert.ok(triggeredRules.has(rule), `Expected rule "${rule}" to trigger on flawed fixtures`);
  }
  assert.ok(report.errors >= 4);
  assert.ok(report.warnings >= 4);
});

test('CLI --format json and --strict exit codes behave as specified', () => {
  const cleanRes = spawnSync(process.execPath, [SCRIPT_PATH, CLEAN_DIR, '--format', 'json', '--strict'], {
    encoding: 'utf8',
  });
  assert.equal(cleanRes.status, 0);
  const cleanJson = JSON.parse(cleanRes.stdout);
  assert.equal(cleanJson.passed, true);
  assert.equal(cleanJson.errors, 0);

  const flawedRes = spawnSync(process.execPath, [SCRIPT_PATH, FLAWED_DIR, '--format', 'json'], {
    encoding: 'utf8',
  });
  assert.equal(flawedRes.status, 1);
  const flawedJson = JSON.parse(flawedRes.stdout);
  assert.equal(flawedJson.passed, false);
  assert.ok(flawedJson.errors > 0);
});

test('CLI --ignore excludes matching directories and --strict fails on warnings', () => {
  const ignoredRes = spawnSync(
    process.execPath,
    [SCRIPT_PATH, path.resolve('tests/fixtures'), '--ignore', 'flawed', '--format', 'json'],
    { encoding: 'utf8' }
  );
  assert.equal(ignoredRes.status, 0);
  const parsed = JSON.parse(ignoredRes.stdout);
  assert.equal(parsed.scannedFiles, 3);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-audit-warn-'));
  try {
    fs.writeFileSync(
      path.join(tmpDir, 'warn-only.css'),
      '.hero-shell {\n  min-height: 100vh;\n}\n',
      'utf8'
    );

    const warnNonStrict = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmpDir, '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(warnNonStrict.status, 0);
    const nonStrictJson = JSON.parse(warnNonStrict.stdout);
    assert.equal(nonStrictJson.errors, 0);
    assert.ok(nonStrictJson.warnings >= 1);
    assert.equal(nonStrictJson.passed, true);

    const warnStrict = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmpDir, '--format', 'json', '--strict'],
      { encoding: 'utf8' }
    );
    assert.equal(warnStrict.status, 1);
    const strictJson = JSON.parse(warnStrict.stdout);
    assert.equal(strictJson.errors, 0);
    assert.ok(strictJson.warnings >= 1);
    assert.equal(strictJson.passed, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('multi-line JSX tags report exact start lines and auditContent works inline', () => {
  const report = auditDirectory(FLAWED_DIR, {
    ignore: [
      'bad-component.tsx',
      'bad-motion.css',
      'bad-v3-ux.tsx',
      'bad-v3-entry.css',
      'bad-accent-contrast.tsx',
    ],
  });
  assert.equal(report.scannedFiles, 1);
  assert.deepEqual(
    report.findings.map((f) => ({ rule: f.rule, line: f.line })),
    [
      { rule: 'touch-target-44', line: 8 },
      { rule: 'ios-input-zoom', line: 16 },
      { rule: 'forbidden-surface-gradient', line: 23 },
    ]
  );

  const inlineClean = auditContent(
    `<input\n  type="email"\n  onChange={(e) => setEmail(e.target.value)}\n  className="text-base md:text-sm"\n/>`,
    'InlineClean.tsx'
  );
  assert.equal(inlineClean.passed, true);
  assert.equal(inlineClean.errors, 0);
  assert.equal(inlineClean.warnings, 0);

  const inlineFlawed = auditContent(
    `<aside\n  className="bg-gradient-to-b from-black to-zinc-900"\n/>`,
    'InlineSidebar.tsx'
  );
  assert.equal(inlineFlawed.passed, false);
  assert.equal(inlineFlawed.errors, 1);
  assert.equal(inlineFlawed.findings[0].rule, 'forbidden-surface-gradient');
  assert.equal(inlineFlawed.findings[0].line, 1);
});

test('v3 static rules avoid false positives on guarded code', () => {
  const safeImeAndTheme = auditContent(
    `export function SafeInput() {
  const toggle = () => {
    document.documentElement.classList.toggle('dark');
    document.documentElement.style.colorScheme = 'dark';
    localStorage.setItem('theme', 'dark');
  };
  return (
    <div className="overflow-x-clip">
      <div className="absolute -right-6 top-0" />
      <input
        className="text-base"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
            toggle();
          }
        }}
      />
      <pre className="overflow-x-auto">safe</pre>
    </div>
  );
}`,
    'SafeComponent.tsx'
  );
  assert.equal(safeImeAndTheme.errors, 0);
  assert.equal(safeImeAndTheme.warnings, 0);

  const safeShortcut = auditContent(
    `export function Palette() {
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') return;
  });
  return <div />;
}`,
    'SafeShortcut.ts'
  );
  assert.equal(safeShortcut.errors, 0);

  const safeCss = auditContent(
    `:root { --bg: #09090b; }
button, a { touch-action: manipulation; }
.defer { content-visibility: auto; contain-intrinsic-size: auto 400px; }`,
    'safe.css'
  );
  assert.equal(safeCss.errors, 0);
  assert.equal(safeCss.warnings, 0);
});

test('hardcoded-accent-foreground catches text-white/text-[#000] on accent surfaces and allows tokens', () => {
  const bad = auditContent(
    `<button className="brand-gradient-surface text-white">Go</button>\n<a href="/" className="bg-[var(--brand-primary)] text-[#000]">Home</a>`,
    'BadAccent.tsx'
  );
  assert.equal(bad.errors, 2);
  assert.ok(bad.findings.every((f) => f.rule === 'hardcoded-accent-foreground'));

  const good = auditContent(
    `<button className="brand-gradient-surface text-[var(--on-brand-gradient)]">Go</button>\n<a href="/" className="bg-[var(--brand-primary)] text-[var(--brand-foreground)]">Home</a>`,
    'GoodAccent.tsx'
  );
  assert.equal(good.errors, 0);
});

test('oklch-apca-palette-contrast warns on low-contrast hex/oklch pairs and passes valid ones', () => {
  const lowHex = auditContent(
    `:root {\n  --brand-primary: #3387ff;\n  --brand-foreground: #ffffff;\n}`,
    'low-hex.css'
  );
  const hexWarn = lowHex.findings.filter((f) => f.rule === 'oklch-apca-palette-contrast');
  assert.equal(hexWarn.length, 1);
  assert.equal(hexWarn[0].severity, 'warn');

  const lowOklch = auditContent(
    `.dark {\n  --surface-canvas: oklch(0.85 0.01 240);\n  --text-primary: #fafafa;\n}`,
    'low-oklch.css'
  );
  const oklchWarn = lowOklch.findings.filter((f) => f.rule === 'oklch-apca-palette-contrast');
  assert.equal(oklchWarn.length, 1);
  assert.equal(oklchWarn[0].severity, 'warn');

  const valid = auditContent(
    `:root {\n  --surface-canvas: #ffffff;\n  --text-primary: #09090b;\n  --brand-primary: oklch(0.55 0.22 255);\n  --brand-foreground: #ffffff;\n}`,
    'valid-palette.css'
  );
  assert.equal(valid.findings.filter((f) => f.rule === 'oklch-apca-palette-contrast').length, 0);
});
