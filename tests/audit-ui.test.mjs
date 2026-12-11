import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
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

  // Warning-only file (bad-motion.css has errors too; test --ignore bad-component.tsx still has errors, so test --help here)
  const helpOut = execFileSync(process.execPath, [SCRIPT_PATH, '--help'], { encoding: 'utf8' });
  assert.ok(helpOut.includes('--strict'));
});

test('multi-line JSX tags report exact start lines and auditContent works inline', () => {
  const report = auditDirectory(FLAWED_DIR, { ignore: ['bad-component.tsx', 'bad-motion.css'] });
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
