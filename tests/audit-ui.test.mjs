import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  applySafeUiFixes,
  auditContent,
  auditDirectory,
  auditFileContent,
  auditPaths,
  buildUnifiedDiff,
  collectFiles,
  formatMarkdownReport,
  generateAgentHookConfig,
  migrateToSemanticTokens,
  parseArgs,
  parseIgnoreDirectives,
  RULE_SEVERITY,
  SAFE_FIX_RULES,
} from '../skills/precision-lab-ui/scripts/audit-ui.mjs';
import {
  collectCrossRouteDrift,
  collectUxHeuristics,
  computeSlopStack,
  parseDesignContract,
  UX_PATCH_EXAMPLES,
} from '../skills/precision-lab-ui/scripts/ux-heuristics.mjs';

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

test('auditDirectory reports 0 errors and 0 false positives on canonical CSS assets', () => {
  assert.equal(Object.keys(RULE_SEVERITY).length, 20);
  const report = auditDirectory(ASSETS_DIR, { ignore: ['recipes'] });
  assert.equal(report.errors, 0);
  const modernUiFindings = report.findings.filter((f) => f.file.endsWith('precision-modern-ui.css'));
  assert.deepEqual(modernUiFindings, []);
  const unexpectedWarnings = report.findings.filter(
    (f) => !['theme-inline-var', 'oklch-apca-palette-contrast'].includes(f.rule)
  );
  assert.deepEqual(unexpectedWarnings, []);
});

test('auditDirectory catches every rule across flawed fixtures and v5 rules', () => {
  const report = auditDirectory(FLAWED_DIR);
  const triggeredRules = new Set(report.findings.map((f) => f.rule));

  const extraSnippets = [
    ['theme.css', '@theme {\n  --color-canvas: var(--surface-canvas);\n}'],
    ['img.tsx', 'export const Hero = () => <img src="/hero.png" />;'],
    ['ring.tsx', 'export const Btn = () => <button className="outline-none">Go</button>;'],
    ['v4-wrap.css', ':root { --primary: oklch(0.6 0.2 250); }\n@theme inline {\n  --color-primary: hsl(var(--primary));\n}'],
    ['v3-v4.css', '@import "tailwindcss";\n@tailwind utilities;'],
  ];
  for (const [file, code] of extraSnippets) {
    for (const f of auditContent(code, file).findings) {
      triggeredRules.add(f.rule);
    }
  }

  for (const rule of Object.keys(RULE_SEVERITY)) {
    assert.ok(triggeredRules.has(rule), `Expected rule "${rule}" to trigger across fixtures`);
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

  // Standalone APCA checks: WCAG >= 4.5:1 but |Lc| < 45 (UI) or < 60 (body)
  const lowApcaUi = auditContent(
    `.dark {\n  --brand-primary: #3387ff;\n  --brand-foreground: #09090b;\n}`,
    'low-apca-ui.css'
  );
  const uiFindings = lowApcaUi.findings.filter((f) => f.rule === 'oklch-apca-palette-contrast');
  assert.equal(uiFindings.length, 1);
  assert.match(uiFindings[0].message, /APCA UI\/large contrast/);

  const lowApcaBody = auditContent(
    `.dark {\n  --surface-canvas: #27272a;\n  --text-primary: #a1a1aa;\n}`,
    'low-apca-body.css'
  );
  const bodyFindings = lowApcaBody.findings.filter((f) => f.rule === 'oklch-apca-palette-contrast');
  assert.equal(bodyFindings.length, 1);
  assert.match(bodyFindings[0].message, /APCA body contrast/);

  const passApcaUi = auditContent(
    `.dark {\n  --brand-primary: #818cf8;\n  --brand-foreground: #09090b;\n}`,
    'pass-apca-ui.css'
  );
  assert.equal(passApcaUi.findings.filter((f) => f.rule === 'oklch-apca-palette-contrast').length, 0);
});

test('theme-inline-var warns on @theme with var(--...) unless inline is specified', () => {
  const bad = auditContent(
    `@theme {\n  --color-canvas: var(--surface-canvas);\n  --font-sans: var(--font-inter, 'Inter'), sans-serif;\n}`,
    'tokens.css'
  );
  assert.equal(bad.errors, 0);
  assert.equal(bad.warnings, 1);
  assert.equal(bad.findings[0].rule, 'theme-inline-var');
  assert.equal(bad.findings[0].line, 1);

  const goodInline = auditContent(
    `@theme inline {\n  --color-canvas: var(--surface-canvas);\n}`,
    'tokens-inline.css'
  );
  assert.equal(goodInline.warnings, 0);

  const goodStatic = auditContent(
    `@theme {\n  --color-obsidian: #09090b;\n}`,
    'tokens-static.css'
  );
  assert.equal(goodStatic.warnings, 0);

  const tsTemplate = auditContent(
    'export const snippet = `@theme {\n  --color-canvas: var(--surface-canvas);\n}`;',
    'generator.ts'
  );
  assert.equal(tsTemplate.warnings, 0);
});

test('img-alt-required flags <img> without alt= and allows valid alt attributes and prose mentions', () => {
  const bad = auditContent(
    `export function Gallery() {\n  return (\n    <img\n      src="/hero.png"\n      className="w-full"\n    />\n  );\n}`,
    'Gallery.tsx'
  );
  assert.equal(bad.errors, 1);
  assert.equal(bad.findings[0].rule, 'img-alt-required');
  assert.equal(bad.findings[0].line, 3);

  const good = auditContent(
    `<div>
  <img src="/hero.png" alt="Hero preview" />
  <img src="/bg.png" alt="" />
</div>`,
    'Gallery.tsx'
  );
  assert.equal(good.errors, 0);

  const vueGood = auditContent(
    `<template><img :src="url" :alt="title" /><img src="/a.png" v-bind:alt="label" /></template>`,
    'Gallery.vue'
  );
  assert.equal(vueGood.errors, 0);

  const tsProse = auditContent(
    `export const copy = { catches: 'Broken visible <img> elements.' };`,
    'copy.ts'
  );
  assert.equal(tsProse.errors, 0);
});

test('focus-visible-ring warns on outline-none / outline: none without focus-visible', () => {
  const badTsx = auditContent(
    `<button className="px-4 outline-none">Go</button>\n<input className="focus:outline-none" />\n<div style={{ outline: 'none' }} />`,
    'BadFocus.tsx'
  );
  assert.equal(badTsx.warnings, 3);
  assert.ok(badTsx.findings.every((f) => f.rule === 'focus-visible-ring'));

  const goodTsx = auditContent(
    `<button className="px-4 outline-none focus-visible:ring-2">Go</button>`,
    'GoodFocus.tsx'
  );
  assert.equal(goodTsx.warnings, 0);

  const badCss = auditContent(`.btn:focus { outline: none; }`, 'bad-focus.css');
  assert.equal(badCss.warnings, 1);
  assert.equal(badCss.findings[0].rule, 'focus-visible-ring');

  const goodCss = auditContent(
    `.btn:focus:not(:focus-visible) { outline: none; }\n.btn:focus-visible { outline: 2px solid #3387ff; }`,
    'good-focus.css'
  );
  assert.equal(goodCss.warnings, 0);
});

test('no-raw-template-leak excludes .vue template interpolation while catching .tsx/.html leaks', () => {
  const vueOk = auditContent(
    `<template>\n  <h1>{{ title }}</h1>\n  <span>{{ user.displayName }}</span>\n</template>`,
    'Card.vue'
  );
  assert.equal(vueOk.findings.filter((f) => f.rule === 'no-raw-template-leak').length, 0);

  const tsxLeak = auditContent(`<span>{{BRAND_NAME}}</span>`, 'Card.tsx');
  assert.equal(tsxLeak.findings.filter((f) => f.rule === 'no-raw-template-leak').length, 1);
});

test('auditDirectory reports 0 errors and 0 false positives on website/src', () => {
  const websiteSrc = path.resolve('website/src');
  const report = auditDirectory(websiteSrc);
  assert.equal(report.errors, 0);
  const unexpected = report.findings.filter(
    (f) => !['theme-inline-var', 'oklch-apca-palette-contrast', 'focus-visible-ring'].includes(f.rule)
  );
  assert.deepEqual(unexpected, []);
});

test('the CLI refuses empty or excluded inputs without breaking JSON output', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-audit-coverage-'));
  try {
    const dist = path.join(tmp, 'dist');
    fs.mkdirSync(dist);
    fs.writeFileSync(path.join(dist, 'index.html'), '<img src="/x" alt="">');
    for (const args of [[], ['--strict']]) {
      const run = spawnSync(process.execPath, [SCRIPT_PATH, tmp, '--format', 'json', ...args], { encoding: 'utf8' });
      assert.equal(run.status, 1);
      assert.match(run.stderr, /No supported UI files were scanned/);
      const result = JSON.parse(run.stdout);
      assert.equal(result.scannedFiles, 0);
      assert.equal(result.passed, false);
    }
    const direct = spawnSync(process.execPath, [SCRIPT_PATH, dist, '--strict', '--format', 'json'], { encoding: 'utf8' });
    assert.equal(direct.status, 0, direct.stderr);
    assert.equal(JSON.parse(direct.stdout).scannedFiles, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('the CLI scans native JS modules and applies static rules to both extensions', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-module-coverage-'));
  try {
    for (const ext of ['mjs', 'cjs']) fs.writeFileSync(path.join(tmp, `hero.${ext}`), 'requestAnimationFrame(step);');
    const audit = auditDirectory(tmp);
    assert.equal(audit.scannedFiles, 2);
    assert.deepEqual(audit.findings.map(({ rule }) => rule), ['reduced-motion-guard', 'reduced-motion-guard']);
    assert.ok(audit.findings.some(({ file }) => file.endsWith('.mjs')));
    assert.ok(audit.findings.some(({ file }) => file.endsWith('.cjs')));
    const one = spawnSync(process.execPath, [SCRIPT_PATH, path.join(tmp, 'hero.mjs'), '--strict', '--format', 'json'], { encoding: 'utf8' });
    assert.equal(one.status, 1);
    assert.equal(JSON.parse(one.stdout).scannedFiles, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('auditDirectory ignores .agents, .claude, and .codex by default while allowing direct targeting', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-ignore-agents-'));
  try {
    fs.writeFileSync(path.join(tmp, 'index.html'), '<img src="/hero.png" alt="Hero">', 'utf8');
    for (const hiddenDir of ['.agents', '.claude', '.codex']) {
      const skillDir = path.join(tmp, hiddenDir, 'skills', 'precision-lab-ui');
      fs.mkdirSync(skillDir, { recursive: true });
      fs.writeFileSync(path.join(skillDir, 'recipe.tsx'), '<img src="/bad.png" />', 'utf8');
    }

    const report = auditDirectory(tmp);
    assert.equal(report.scannedFiles, 1);
    assert.equal(report.errors, 0);
    assert.equal(report.warnings, 0);
    assert.deepEqual(report.findings, []);

    const direct = auditDirectory(path.join(tmp, '.agents', 'skills', 'precision-lab-ui'));
    assert.equal(direct.scannedFiles, 1);
    assert.equal(direct.errors, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('CLI --ux, --repair-prompt, and --agent flags produce uxScore, patches, and agent-tailored prompt', () => {
  assert.equal(Object.keys(RULE_SEVERITY).length, 20);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-cli-ux-'));
  try {
    const file = path.join(tmp, 'Panel.tsx');
    fs.writeFileSync(
      file,
      [
        'export function Panel() {',
        '  return (',
        '    <div onClick={() => {}} className="backdrop-blur-md">',
        '      <button><svg /></button>',
        '      <input type="text" className="text-base md:text-sm" />',
        '    </div>',
        '  );',
        '}',
      ].join('\n'),
      'utf8'
    );

    const jsonRun = spawnSync(
      process.execPath,
      [SCRIPT_PATH, file, '--ux', '--repair-prompt', '--agent', 'cursor', '--format', 'json', '--strict'],
      { encoding: 'utf8' }
    );
    assert.equal(jsonRun.status, 1, jsonRun.stderr);
    const payload = JSON.parse(jsonRun.stdout);
    assert.equal(payload.passed, false);
    assert.equal(payload.targetAgent, 'cursor');
    assert.ok(payload.uxScore < 100);
    assert.ok(Array.isArray(payload.remediation) && payload.remediation.length > 0);
    assert.ok(Array.isArray(payload.suggestedPatches) && payload.suggestedPatches.length === payload.findings.length);
    assert.match(payload.repairPrompt, /Cursor Agent/);
    for (const expectedRule of [
      'non-semantic-click-handler',
      'icon-button-aria-label',
      'unlabeled-form-control',
      'unguarded-mobile-backdrop-blur',
    ]) {
      assert.ok(payload.findings.some((f) => f.rule === expectedRule), `missing rule ${expectedRule}`);
    }

    const textRun = spawnSync(
      process.execPath,
      [SCRIPT_PATH, file, '--ux', '--repair-prompt', '--agent', 'cursor', '--format', 'text'],
      { encoding: 'utf8' }
    );
    assert.equal(textRun.status, 1, textRun.stderr);
    assert.match(textRun.stdout, /--- AI Repair Prompt \(Cursor Agent\) ---/);
    assert.match(textRun.stdout, /\[Cursor Agent — Surgical UX\/A11y Repair\]/);

    const badAgentRun = spawnSync(
      process.execPath,
      [SCRIPT_PATH, file, '--repair-prompt', '--agent', 'unknown-agent'],
      { encoding: 'utf8' }
    );
    assert.equal(badAgentRun.status, 1);
    assert.match(badAgentRun.stderr, /Invalid --agent "unknown-agent"/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('collectUxHeuristics reports 0 false positives across website/src and canonical recipes', () => {
  const webFiles = collectFiles(path.resolve('website/src'));
  assert.ok(webFiles.length > 0, 'expected files in website/src');
  const webFindings = [];
  for (const file of webFiles) {
    webFindings.push(...collectUxHeuristics(file, fs.readFileSync(file, 'utf8')));
  }
  assert.equal(webFindings.filter((f) => f.severity === 'error').length, 0);
  const unexpectedWeb = webFindings.filter(
    (f) => !(f.file.endsWith('CommandPalette.tsx') && f.rule === 'raf-lifecycle-guard')
  );
  assert.deepEqual(unexpectedWeb, [], 'unexpected UX findings in website/src');

  const recipeFiles = collectFiles(path.join(ASSETS_DIR, 'recipes'));
  assert.ok(recipeFiles.length > 0, 'expected files in recipes');
  const recipeFindings = [];
  for (const file of recipeFiles) {
    recipeFindings.push(...collectUxHeuristics(file, fs.readFileSync(file, 'utf8')));
  }
  assert.equal(recipeFindings.filter((f) => f.severity === 'error').length, 0);
  const unexpectedRecipe = recipeFindings.filter(
    (f) =>
      !(f.file.endsWith('command-palette.tsx') && f.rule === 'unlabeled-form-control') &&
      !(
        (f.file.endsWith('motion-primitives.tsx') || f.file.endsWith('parallax-depth-stage.tsx')) &&
        f.rule === 'raf-lifecycle-guard'
      )
  );
  assert.deepEqual(unexpectedRecipe, [], 'unexpected UX findings in canonical recipes');
});

test('CLI --format github emits escaped workflow annotations and --fail-under enforces UX score gate', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-github-ci-'));
  try {
    const warnOnlyFile = path.join(tmp, 'warn:file,1.css');
    fs.writeFileSync(warnOnlyFile, '.hero-shell {\n  min-height: 100vh;\n}\n', 'utf8');

    // Warning only (uxScore = 95): passes --fail-under 90, fails --fail-under 98
    const passGate = spawnSync(
      process.execPath,
      [SCRIPT_PATH, warnOnlyFile, '--ux', '--fail-under', '90', '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(passGate.status, 0, passGate.stderr);
    const passJson = JSON.parse(passGate.stdout);
    assert.equal(passJson.uxScore, 95);
    assert.equal(passJson.failUnder, 90);
    assert.equal(passJson.passed, true);

    const failGate = spawnSync(
      process.execPath,
      [SCRIPT_PATH, warnOnlyFile, '--fail-under', '98', '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(failGate.status, 1, failGate.stderr);
    const failJson = JSON.parse(failGate.stdout);
    assert.equal(failJson.uxScore, 95);
    assert.equal(failJson.failUnder, 98);
    assert.equal(failJson.passed, false);

    // GitHub format annotations + escaping + repair prompt notice
    const slopFile = path.join(tmp, 'Modal.tsx');
    fs.writeFileSync(
      slopFile,
      'export const Modal = () => <div onClick={() => {}}><button><svg /></button></div>;\n',
      'utf8'
    );
    const ghRun = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmp, '--ux', '--fail-under', '95', '--repair-prompt', '--format', 'github'],
      { encoding: 'utf8' }
    );
    assert.equal(ghRun.status, 1);
    assert.match(ghRun.stdout, /^::error file=/m);
    assert.match(ghRun.stdout, /^::warning file=.*warn%3Afile%2C1\.css/m);
    assert.match(ghRun.stdout, /title=Precision Lab UI \(dvh-viewport\)::/);
    assert.match(ghRun.stdout, /^::notice title=Precision Lab UI Audit::Scanned 2 file\(s\):/m);
    assert.match(ghRun.stdout, /^::notice title=Precision Lab UI Repair Prompt::.*%0A/m);

    // Invalid --fail-under values
    for (const badVal of ['-1', '101', 'abc', 'NaN']) {
      const badRun = spawnSync(
        process.execPath,
        [SCRIPT_PATH, warnOnlyFile, '--fail-under', badVal],
        { encoding: 'utf8' }
      );
      assert.equal(badRun.status, 1);
      assert.match(badRun.stderr, /Invalid --fail-under/);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('multi-path auditPaths and CLI positional targets deduplicate overlapping files', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-multipath-'));
  try {
    const dirA = path.join(tmp, 'a');
    const dirB = path.join(tmp, 'b');
    fs.mkdirSync(dirA, { recursive: true });
    fs.mkdirSync(dirB, { recursive: true });
    const fileA = path.join(dirA, 'Alpha.tsx');
    const fileB = path.join(dirB, 'Beta.css');
    fs.writeFileSync(fileA, 'export const Alpha = () => <div className="p-4">ok</div>;\n', 'utf8');
    fs.writeFileSync(fileB, '.beta { min-height: 100vh; }\n', 'utf8');

    const parsed = parseArgs([dirA, fileA, fileB, '--strict']);
    assert.deepEqual(parsed.targets, [dirA, fileA, fileB]);
    assert.equal(parsed.targetDir, dirA);

    const apiReport = auditPaths([dirA, fileA, dirB]);
    assert.equal(apiReport.scannedFiles, 2);
    assert.equal(apiReport.warnings, 1);

    const cliRun = spawnSync(
      process.execPath,
      [SCRIPT_PATH, dirA, fileB, '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(cliRun.status, 0, cliRun.stderr);
    const payload = JSON.parse(cliRun.stdout);
    assert.equal(payload.scannedFiles, 2);
    assert.equal(payload.warnings, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('CLI --changed and --since scan incremental git changes and exit 0 on 0 changed UI files', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-git-inc-'));
  const git = (args) =>
    execFileSync('git', args, { cwd: tmp, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    git(['init']);
    git(['config', 'user.email', 'test@example.com']);
    git(['config', 'user.name', 'Test User']);

    // Unborn HEAD with staged + untracked UI files
    const stagedFile = path.join(tmp, 'Staged.tsx');
    const untrackedFile = path.join(tmp, 'Untracked.css');
    fs.writeFileSync(stagedFile, 'export const Staged = () => <button onClick={() => {}}>Go</button>;\n', 'utf8');
    fs.writeFileSync(untrackedFile, '.hero { min-height: 100vh; }\n', 'utf8');
    git(['add', 'Staged.tsx']);

    const unbornRun = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmp, '--changed', '--ux', '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(unbornRun.status, 0, unbornRun.stderr);
    const unbornJson = JSON.parse(unbornRun.stdout);
    assert.equal(unbornJson.scannedFiles, 2);
    assert.ok(unbornJson.findings.some((f) => f.rule === 'implicit-button-type'));
    assert.ok(unbornJson.findings.some((f) => f.rule === 'dvh-viewport'));

    // Commit everything, then check clean --changed (0 files -> exit 0)
    git(['add', '.']);
    git(['commit', '-m', 'initial']);
    fs.writeFileSync(path.join(tmp, 'README.md'), '# docs only\n', 'utf8');

    const zeroChangedText = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmp, '--changed', '--strict'],
      { encoding: 'utf8' }
    );
    assert.equal(zeroChangedText.status, 0, zeroChangedText.stderr);
    assert.match(zeroChangedText.stdout, /Scanned 0 changed UI file\(s\): 0 error\(s\), 0 warning\(s\)\./);

    const zeroChangedJson = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmp, '--changed', '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(zeroChangedJson.status, 0, zeroChangedJson.stderr);
    const zeroPayload = JSON.parse(zeroChangedJson.stdout);
    assert.equal(zeroPayload.scannedFiles, 0);
    assert.equal(zeroPayload.passed, true);

    // Second commit + --since HEAD~1
    fs.writeFileSync(
      path.join(tmp, 'Second.tsx'),
      'export const Second = () => <a href="#">Dead</a>;\n',
      'utf8'
    );
    git(['add', 'Second.tsx']);
    git(['commit', '-m', 'second']);

    const sinceRun = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmp, '--since', 'HEAD~1', '--ux', '--strict', '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(sinceRun.status, 1);
    const sinceJson = JSON.parse(sinceRun.stdout);
    assert.equal(sinceJson.scannedFiles, 1);
    assert.ok(sinceJson.findings.some((f) => f.rule === 'dead-interactive-link'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('CLI --write-baseline and --baseline suppress known findings and surface net-new ones', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-baseline-'));
  try {
    const targetFile = path.join(tmp, 'Legacy.tsx');
    const baselineFile = path.join(tmp, 'baseline.json');
    fs.writeFileSync(
      targetFile,
      [
        'export function Legacy() {',
        '  return (',
        '    <div className="z-[999]">',
        '      <button onClick={() => {}}>Save</button>',
        '    </div>',
        '  );',
        '}',
      ].join('\n'),
      'utf8'
    );

    const writeRun = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmp, '--ux', '--write-baseline', baselineFile],
      { encoding: 'utf8' }
    );
    assert.equal(writeRun.status, 0, writeRun.stderr);
    const baselineData = JSON.parse(fs.readFileSync(baselineFile, 'utf8'));
    assert.equal(baselineData.version, 1);
    assert.equal(baselineData.entries.length, 2);
    assert.ok(baselineData.entries.every((e) => !e.file.includes('\\') && e.count === 1));

    const cleanWithBaseline = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmp, '--ux', '--strict', '--baseline', baselineFile, '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(cleanWithBaseline.status, 0, cleanWithBaseline.stderr);
    const cleanJson = JSON.parse(cleanWithBaseline.stdout);
    assert.equal(cleanJson.passed, true);
    assert.equal(cleanJson.errors, 0);
    assert.equal(cleanJson.warnings, 0);
    assert.equal(cleanJson.uxScore, 100);
    assert.equal(cleanJson.suppressedByBaseline, 2);

    // Add one net-new finding
    fs.writeFileSync(
      targetFile,
      [
        'export function Legacy() {',
        '  return (',
        '    <div className="z-[999]">',
        '      <button onClick={() => {}}>Save</button>',
        '      <img src="/logo.png" alt="Logo" />',
        '    </div>',
        '  );',
        '}',
      ].join('\n'),
      'utf8'
    );

    const netNewRun = spawnSync(
      process.execPath,
      [SCRIPT_PATH, tmp, '--ux', '--strict', '--baseline', baselineFile, '--repair-prompt', '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(netNewRun.status, 1);
    const netNewJson = JSON.parse(netNewRun.stdout);
    assert.equal(netNewJson.passed, false);
    assert.equal(netNewJson.suppressedByBaseline, 2);
    assert.equal(netNewJson.warnings, 1);
    assert.equal(netNewJson.uxScore, 95);
    assert.equal(netNewJson.findings.length, 1);
    assert.equal(netNewJson.findings[0].rule, 'unsized-img-cls');
    assert.match(netNewJson.repairPrompt, /unsized-img-cls/);
    assert.doesNotMatch(netNewJson.repairPrompt, /z-index-arms-race/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('4 new anti-slop UX heuristics catch violations and avoid false positives', () => {
  const flawed = [
    'export function Slop() {',
    '  return (',
    '    <div className="z-[999]" style={{ zIndex: 500 }}>',
    '      <button onClick={() => {}}>Click</button>',
    '      <a href="#">Dead hash</a>',
    '      <a href="javascript:void(0)">Dead js</a>',
    '      <img src="/a.png" alt="A" />',
    '    </div>',
    '  );',
    '}',
  ].join('\n');

  const findings = collectUxHeuristics('Slop.tsx', flawed);
  const rules = findings.map((f) => f.rule);
  assert.ok(rules.includes('implicit-button-type'));
  assert.ok(rules.includes('dead-interactive-link'));
  assert.ok(rules.includes('z-index-arms-race'));
  assert.ok(rules.includes('unsized-img-cls'));

  const clean = [
    '/** Example: <button> without type, <a href="#">, <img src="/x.png"> */',
    'export function Clean(props: Record<string, unknown>) {',
    '  const doc = `<button>inline</button>`;',
    '  return (',
    '    <div className="z-50">',
    '      <button type="button" onClick={() => {}}>Click</button>',
    '      <button {...props}>Spread</button>',
    '      <a href="#section-id">Valid anchor</a>',
    '      <img src="/a.png" alt="A" width={120} height={80} />',
    '      <img src="/b.png" alt="B" className="h-full w-full object-cover" />',
    '      <img {...props} alt="Spread" />',
    '    </div>',
    '  );',
    '}',
  ].join('\n');

  assert.deepEqual(collectUxHeuristics('Clean.tsx', clean), []);
  // Non-UI-markup .ts files are skipped for tag/z-index heuristics
  assert.deepEqual(collectUxHeuristics('notes.ts', flawed), []);
});

test('4 new UX heuristics (16 total) catch violations and avoid false positives', () => {
  const flawed = [
    'export function Panel() {',
    '  return (',
    '    <div className="bg-[#111111] text-[#222222] border-[#333333] ring-[#444444]">',
    '      <table><tbody><tr><td>Cell</td></tr></tbody></table>',
    '      <form onSubmit={(e) => e.preventDefault()}>',
    '        <input id="em" type="email" />',
    '        <input id="pw" type="password" />',
    '      </form>',
    '      <div className="fixed bottom-0 inset-x-0">Bar</div>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');

  const findings = collectUxHeuristics('Panel.tsx', flawed);
  const byRule = new Map(findings.map((f) => [f.rule, f]));
  assert.equal(byRule.get('arbitrary-color-drift')?.severity, 'info');
  assert.equal(byRule.get('unwrapped-wide-table')?.severity, 'warn');
  assert.equal(byRule.get('form-autocomplete-wiring')?.severity, 'warn');
  assert.equal(byRule.get('fixed-bottom-safe-area')?.severity, 'warn');
  assert.equal(findings.filter((f) => f.rule === 'form-autocomplete-wiring').length, 2);

  // Path-based skip for arbitrary-color-drift
  const tokenFindings = collectUxHeuristics('src/theme/PaletteDemo.tsx', flawed);
  assert.ok(!tokenFindings.some((f) => f.rule === 'arbitrary-color-drift'));

  const clean = [
    'export function CleanPanel(props: Record<string, unknown>) {',
    '  return (',
    '    <div className="bg-[#111] text-[#222]">',
    '      <div className="overflow-x-auto">',
    '        <table className="w-full"><tbody><tr><td>Cell</td></tr></tbody></table>',
    '      </div>',
    '      <table className="sr-only"><tbody><tr><td>SR</td></tr></tbody></table>',
    '      <form onSubmit={(e) => e.preventDefault()}>',
    '        <input id="em" type="email" autoComplete="email" />',
    '        <input id="ro" type="email" readOnly />',
    '        <input type="hidden" value="x" />',
    '        <input {...props} type="tel" />',
    '      </form>',
    '      <div className="fixed bottom-0 inset-x-0 pb-[env(safe-area-inset-bottom)]">Bar</div>',
    '      <div className="fixed inset-0">Backdrop</div>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');

  assert.deepEqual(collectUxHeuristics('CleanPanel.tsx', clean), []);
});

test('applySafeUiFixes is deterministic, idempotent, and CLI --fix / --fix-dry-run / --emit-hook work', () => {
  assert.deepEqual([...SAFE_FIX_RULES], [
    'implicit-button-type',
    'dvh-viewport',
    'ios-input-zoom',
    'sticky-ancestor-overflow',
    'positive-tabindex',
    'tailwind-v4-color-wrap',
  ]);

  const dirty = [
    'export function Dirty() {',
    '  return (',
    '    <div className="overflow-x-hidden min-h-[100vh]">',
    '      <aside className="sticky top-0">',
    '        <button onClick={() => {}}>Save</button>',
    '        <input id="q" className="text-sm" />',
    '      </aside>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');

  const first = applySafeUiFixes(dirty, 'Dirty.tsx');
  assert.equal(first.changed, true);
  assert.equal(first.appliedFixes.length, 4);
  assert.match(first.content, /<button type="button"/);
  assert.match(first.content, /min-h-\[100dvh\]/);
  assert.match(first.content, /text-base md:text-sm/);
  assert.match(first.content, /overflow-x-clip/);

  // Idempotent on second run
  const second = applySafeUiFixes(first.content, 'Dirty.tsx');
  assert.equal(second.changed, false);
  assert.equal(second.content, first.content);
  assert.deepEqual(second.appliedFixes, []);

  const diff = buildUnifiedDiff('Dirty.tsx', dirty, first.content);
  assert.match(diff, /^--- a\/Dirty\.tsx/m);
  assert.match(diff, /^\+\+\+ b\/Dirty\.tsx/m);

  // Hook generation
  const claudeHook = JSON.parse(generateAgentHookConfig('claude'));
  assert.equal(claudeHook.hooks.PostToolUse[0].hooks[0].command, 'precision-lab-audit --hook-stdin --ux --strict');
  const cursorHook = JSON.parse(generateAgentHookConfig('cursor'));
  assert.equal(cursorHook.hooks.afterFileEdit[0].command, 'precision-lab-audit --hook-stdin --ux --strict');
  const gitHook = generateAgentHookConfig('git-pre-commit');
  assert.match(gitHook, /^#!\/usr\/bin\/env sh/);

  // CLI --emit-hook, --fix-dry-run, and --fix
  const hookRes = spawnSync(process.execPath, [SCRIPT_PATH, '--emit-hook', 'claude'], { encoding: 'utf8' });
  assert.equal(hookRes.status, 0, hookRes.stderr);
  assert.equal(hookRes.stdout, generateAgentHookConfig('claude'));

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-fix-'));
  try {
    const target = path.join(tmp, 'Dirty.tsx');
    fs.writeFileSync(target, dirty, 'utf8');

    const dryRes = spawnSync(
      process.execPath,
      [SCRIPT_PATH, target, '--fix-dry-run', '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(dryRes.status, 0, dryRes.stderr);
    const dryJson = JSON.parse(dryRes.stdout);
    assert.equal(dryJson.dryRun, true);
    assert.equal(dryJson.fixedFiles, 1);
    assert.equal(fs.readFileSync(target, 'utf8'), dirty);

    const fixRes = spawnSync(
      process.execPath,
      [SCRIPT_PATH, target, '--fix', '--ux', '--strict', '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(fixRes.status, 0, fixRes.stderr);
    const fixJson = JSON.parse(fixRes.stdout);
    assert.equal(fixJson.fixedFiles, 1);
    assert.equal(fixJson.passed, true);
    assert.equal(fixJson.errors, 0);
    assert.equal(fixJson.warnings, 0);
    assert.equal(fs.readFileSync(target, 'utf8'), first.content);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('2026 Tailwind v4 & WCAG 2.2 audit guards catch violations and avoid false positives', () => {
  // 1. tailwind-v4-color-wrap: catches wrapped full-color vars & nested color fns, allows bare channels
  const badCss = [
    '@import "tailwindcss";',
    ':root { --primary: oklch(0.55 0.22 255); --surface: #ffffff; }',
    '.dark { --accent: rgb(15 23 42); }',
    '@theme inline {',
    '  --color-primary: hsl(var(--primary));',
    '  --color-surface: rgb(var(--surface));',
    '  --color-nested: hsl(oklch(0.6 0.2 140));',
    '}',
  ].join('\n');
  const badCssFindings = auditFileContent('tokens.css', badCss).filter(
    (f) => f.rule === 'tailwind-v4-color-wrap'
  );
  assert.equal(badCssFindings.length, 3);
  assert.equal(badCssFindings[0].severity, 'error');

  const goodCss = [
    '@import "tailwindcss";',
    ':root { --primary: 222.2 47.4% 11.2%; --brand: oklch(0.6 0.2 250); }',
    '@theme inline {',
    '  --color-primary: hsl(var(--primary));',
    '  --color-brand: var(--brand);',
    '}',
  ].join('\n');
  assert.deepEqual(
    auditFileContent('tokens.css', goodCss).filter((f) => f.rule === 'tailwind-v4-color-wrap'),
    []
  );

  // Also works inside <style> blocks in .vue / .svelte / .html
  const badVueStyle = [
    '<template><div /></template>',
    '<style>',
    '[data-theme="dark"] { --bg: #09090b; }',
    '.box { background: hsl(var(--bg)); }',
    '</style>',
  ].join('\n');
  const vueWrap = auditFileContent('Card.vue', badVueStyle).filter(
    (f) => f.rule === 'tailwind-v4-color-wrap'
  );
  assert.equal(vueWrap.length, 1);
  assert.equal(vueWrap[0].line, 4);

  // 2. tailwind-mixed-v3-v4: catches @tailwind base/components/utilities alongside v4
  const mixedCss = [
    '@import "tailwindcss";',
    '@tailwind base;',
    '@tailwind utilities;',
  ].join('\n');
  const mixedFindings = auditFileContent('app.css', mixedCss).filter(
    (f) => f.rule === 'tailwind-mixed-v3-v4'
  );
  assert.equal(mixedFindings.length, 2);
  assert.equal(mixedFindings[0].severity, 'warn');
  assert.equal(mixedFindings[0].line, 2);

  const pureV3Css = ['@tailwind base;', '@tailwind components;', '@tailwind utilities;'].join('\n');
  assert.deepEqual(
    auditFileContent('legacy.css', pureV3Css).filter((f) => f.rule === 'tailwind-mixed-v3-v4'),
    []
  );

  // 3. positive-tabindex: catches positive tabIndex & safe-fixes to 0
  const badTab = [
    'export function TabOrder() {',
    '  return (',
    '    <div>',
    '      <button type="button" tabIndex={2}>First</button>',
    '      <a href="/next" tabindex="1">Next</a>',
    '      <button type="button" tabIndex={0}>Zero</button>',
    '      <div tabIndex={-1}>Programmatic</div>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
  const tabFindings = collectUxHeuristics('TabOrder.tsx', badTab).filter(
    (f) => f.rule === 'positive-tabindex'
  );
  assert.equal(tabFindings.length, 2);
  assert.equal(tabFindings[0].line, 4);
  assert.equal(tabFindings[1].line, 5);

  const tabFixed = applySafeUiFixes(badTab, 'TabOrder.tsx');
  assert.equal(tabFixed.changed, true);
  assert.deepEqual(tabFixed.appliedFixes, [{ rule: 'positive-tabindex', count: 2 }]);
  assert.match(tabFixed.content, /tabIndex=\{0\}>First/);
  assert.match(tabFixed.content, /tabindex="0">Next/);
  assert.equal(applySafeUiFixes(tabFixed.content, 'TabOrder.tsx').changed, false);

  // 4. ambiguous-link-text: catches English & Vietnamese generic link text, allows aria-label/sr-only/descriptive
  const badLinks = [
    'export function Links() {',
    '  return (',
    '    <nav>',
    '      <a href="/a">Click here →</a>',
    '      <a href="/b">Xem thêm...</a>',
    '      <a href="/c" aria-label="Read more about pricing">Read more</a>',
    '      <a href="/d">Learn more <span className="sr-only">about tokens</span></a>',
    '      <a href="/e">Read the WCAG 2.2 audit guide</a>',
    '    </nav>',
    '  );',
    '}',
  ].join('\n');
  const linkFindings = collectUxHeuristics('Links.tsx', badLinks).filter(
    (f) => f.rule === 'ambiguous-link-text'
  );
  assert.equal(linkFindings.length, 2);
  assert.equal(linkFindings[0].line, 4);
  assert.equal(linkFindings[1].line, 5);
});

test('react-hook-in-callback catches hooks inside iteration callbacks and ignores top-level hooks after .map()', () => {
  const badComponent = [
    'export function BadList({ items }: { items: string[] }) {',
    '  return (',
    '    <ul>',
    '      {items.map((item) => {',
    '        const [active, setActive] = useState(false);',
    '        return <li key={item}>{active ? item : "off"}</li>;',
    '      })}',
    '    </ul>',
    '  );',
    '}',
  ].join('\n');
  const badFindings = collectUxHeuristics('BadList.tsx', badComponent).filter(
    (f) => f.rule === 'react-hook-in-callback'
  );
  assert.equal(badFindings.length, 1);
  assert.equal(badFindings[0].severity, 'error');
  assert.equal(badFindings[0].line, 5);

  const goodComponent = [
    'export function GoodList({ items }: { items: string[] }) {',
    '  const labels = items.map((item) => item.toUpperCase());',
    '  const [selected, setSelected] = useState<string | null>(null);',
    '  // items.map(() => useEffect(() => {}, []))',
    '  return <div>{labels.join(",")} {selected}</div>;',
    '}',
  ].join('\n');
  const goodFindings = collectUxHeuristics('GoodList.tsx', goodComponent).filter(
    (f) => f.rule === 'react-hook-in-callback'
  );
  assert.deepEqual(goodFindings, []);
});

test('parseArgs and formatMarkdownReport support --format markdown without UI emojis', () => {
  const parsed = parseArgs(['src', '--format', 'markdown', '--ux']);
  assert.equal(parsed.format, 'markdown');

  const mdWithFindings = formatMarkdownReport({
    scannedFiles: 2,
    errors: 1,
    warnings: 0,
    uxScore: 85,
    passed: false,
    findings: [
      {
        file: 'src/App.tsx',
        line: 12,
        severity: 'error',
        rule: 'react-hook-in-callback',
        message: 'Hook in .map() | invalid',
      },
    ],
  });
  assert.match(mdWithFindings, /^## Precision Lab UI Audit/m);
  assert.match(mdWithFindings, /\*\*Files scanned:\*\* 2/);
  assert.match(mdWithFindings, /\*\*UX Score:\*\* 85\/100/);
  assert.match(mdWithFindings, /\*\*Status:\*\* FAIL/);
  assert.match(mdWithFindings, /\| File:Line \| Severity \| Rule \| Message \|/);
  assert.match(mdWithFindings, /Hook in \.map\(\) \\\| invalid/);

  const res = spawnSync(
    process.execPath,
    [SCRIPT_PATH, path.join(ASSETS_DIR, 'recipes'), '--format', 'markdown', '--ux'],
    { encoding: 'utf8' }
  );
  assert.equal(res.status, 0);
  assert.match(res.stdout, /## Precision Lab UI Audit/);
  assert.match(res.stdout, /\*\*Status:\*\* PASS/);
  assert.doesNotMatch(res.stdout, /\| File:Line \|/);
});

test('parseIgnoreDirectives suppresses file-level and line/prev-line findings across static and UX rules', () => {
  const fileIgnored = [
    '// precision-lab-ignore-file: no-ui-emoji, implicit-button-type',
    'export function Demo() {',
    '  return <button onClick={() => {}}>Launch 🚀</button>;',
    '}',
  ].join('\n');
  const staticRes = auditContent(fileIgnored, 'Demo.tsx');
  assert.equal(staticRes.findings.some((f) => f.rule === 'no-ui-emoji'), false);
  const uxRes = collectUxHeuristics('Demo.tsx', fileIgnored);
  assert.equal(uxRes.some((f) => f.rule === 'implicit-button-type'), false);

  const lineIgnored = [
    'export function LineDemo() {',
    '  return (',
    '    <div>',
    '      {/* precision-lab-ignore: implicit-button-type */}',
    '      <button onClick={() => {}}>Save</button>',
    '      <button onClick={() => {}}>Delete</button>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
  const lineUx = collectUxHeuristics('LineDemo.tsx', lineIgnored);
  const implicitButtons = lineUx.filter((f) => f.rule === 'implicit-button-type');
  assert.equal(implicitButtons.length, 1);
  assert.equal(implicitButtons[0].line, 6);

  const allIgnored = [
    '/* precision-lab-ignore-file: all */',
    'export function AllDemo() { return <button onClick={() => {}}>🔥 Lorem ipsum</button>; }',
  ].join('\n');
  assert.equal(auditContent(allIgnored, 'AllDemo.tsx').findings.length, 0);
  assert.equal(collectUxHeuristics('AllDemo.tsx', allIgnored).length, 0);
  assert.equal(parseIgnoreDirectives(allIgnored).fileAll, true);
});

test('4 new anti-slop UX heuristics (23 total) and slopStack/templateSlopRisk work with precision', () => {
  const aiSlopFile = [
    'export function SlopLanding() {',
    '  return (',
    '    <div className="relative">',
    '      <div className="pointer-events-none absolute -top-10 blur-3xl rounded-full bg-indigo-500/20" />',
    '      <div className="fixed bottom-0 blur-[96px] rounded-full bg-purple-600/20" />',
    '      <h1 className="bg-clip-text text-transparent text-4xl">Elevate your workflow</h1>',
    '      <p>Lorem ipsum dolor sit amet — +20.1% from last month by Sarah K. at Acme Inc</p>',
    '      <a href="mailto:m@example.com">Oops! Something went wrong</a>',
    '      <table className="w-full shadow-2xl"><tbody><tr><td>Row</td></tr></tbody></table>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');

  const contract = parseDesignContract('Preset: a4-duo\nPolarity: light-only\n', ['data-table', 'dialog']);
  assert.equal(contract.hasContract, true);
  assert.equal(contract.polarity, 'light-only');
  assert.equal(contract.allowIndigoPalette, false);

  const uxFindings = collectUxHeuristics('src/pages/SlopLanding.tsx', aiSlopFile, { designContract: contract });
  const rules = new Set(uxFindings.map((f) => f.rule));
  assert.ok(rules.has('ai-placeholder-copy-leak'));
  assert.ok(rules.has('decorative-blur-orb-spam'));
  assert.ok(rules.has('gradient-heading-clip'));
  assert.ok(rules.has('design-contract-drift'));

  const staticFindings = auditContent(aiSlopFile, 'src/pages/SlopLanding.tsx').findings;
  const { slopStack, templateSlopRisk } = computeSlopStack([...staticFindings, ...uxFindings]);
  assert.ok(slopStack >= 4);
  assert.equal(templateSlopRisk, true);

  // Negative cases: Acme Lab, test files, allowGradientHeadings, indigo-cyan preset, components/ui/
  const cleanCode = [
    '// Lorem ipsum in comment should not trigger',
    'export function CleanTable() {',
    '  return (',
    '    <div>',
    '      <h1 className="bg-clip-text text-transparent">Allowed</h1>',
    '      <p className="text-indigo-500">Acme Lab telemetry</p>',
    '      <table><tbody><tr><td>Data</td></tr></tbody></table>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
  const permissiveContract = parseDesignContract(
    'Preset: indigo-cyan\nallowGradientHeadings: true\n',
    ['data-table']
  );
  assert.equal(
    collectUxHeuristics('src/components/ui/data-table.tsx', cleanCode, { designContract: permissiveContract }).some(
      (f) =>
        f.rule === 'ai-placeholder-copy-leak' ||
        f.rule === 'gradient-heading-clip' ||
        f.rule === 'design-contract-drift'
    ),
    false
  );
  assert.equal(
    collectUxHeuristics('src/SlopLanding.test.tsx', aiSlopFile).some(
      (f) => f.rule === 'ai-placeholder-copy-leak'
    ),
    false
  );
});

test('CLI --hook-stdin & --design-doc auto-discover DESIGN.md + components/ui and exit 2 on violations', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-hook-stdin-'));
  try {
    fs.writeFileSync(path.join(tmp, 'DESIGN.md'), 'Preset: a4-duo\nPolarity: light-only\n', 'utf8');
    fs.mkdirSync(path.join(tmp, 'src', 'components', 'ui'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'src', 'components', 'ui', 'data-table.tsx'), 'export function DataTable() { return <table />; }\n', 'utf8');
    fs.mkdirSync(path.join(tmp, 'src', 'pages'), { recursive: true });

    const badPage = path.join(tmp, 'src', 'pages', 'Dashboard.tsx');
    fs.writeFileSync(
      badPage,
      'export function Dashboard() {\n  return <div className="dark:bg-zinc-950 bg-indigo-500"><table><tbody><tr><td>X</td></tr></tbody></table></div>;\n}\n',
      'utf8'
    );

    const goodPage = path.join(tmp, 'src', 'pages', 'Clean.tsx');
    fs.writeFileSync(
      goodPage,
      'export function Clean() {\n  return <main className="bg-[var(--bg-surface)]"><h1>Clean</h1></main>;\n}\n',
      'utf8'
    );

    // Empty / non-JSON / ignored / non-existent -> exit 0 silently
    for (const input of ['', 'not-json', JSON.stringify({ tool_input: { file_path: path.join(tmp, 'node_modules', 'a.tsx') } }), JSON.stringify({ tool_input: { file_path: path.join(tmp, 'README.md') } })]) {
      const res = spawnSync(process.execPath, [SCRIPT_PATH, '--hook-stdin', '--ux', '--strict'], {
        input,
        encoding: 'utf8',
      });
      assert.equal(res.status, 0, res.stderr);
      assert.equal(res.stderr, '');
    }

    // Clean file -> exit 0 silently
    const cleanRes = spawnSync(process.execPath, [SCRIPT_PATH, '--hook-stdin', '--ux', '--strict'], {
      input: JSON.stringify({ tool_input: { file_path: goodPage } }),
      encoding: 'utf8',
    });
    assert.equal(cleanRes.status, 0, cleanRes.stderr);
    assert.equal(cleanRes.stderr, '');

    // Violating file -> exit 2 with concise stderr mentioning design-contract-drift
    const badRes = spawnSync(process.execPath, [SCRIPT_PATH, '--hook-stdin', '--ux', '--strict'], {
      input: JSON.stringify({ tool_input: { file_path: badPage } }),
      encoding: 'utf8',
    });
    assert.equal(badRes.status, 2);
    assert.match(badRes.stderr, /design-contract-drift/);
    assert.match(badRes.stderr, /slopStack=/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('3 new UX heuristics (26 total): rigid-desktop-grid, unhandled-async-triad, multi-route-layout-drift', () => {
  // 1. rigid-desktop-grid
  const badGrid = [
    'export function BadGrid() {',
    '  return (',
    '    <section>',
    '      <div className="grid grid-cols-4 gap-4">A</div>',
    '      <div className="grid grid-cols-[240px_1fr] gap-4">B</div>',
    '      <div className="w-[420px] p-4">C</div>',
    '    </section>',
    '  );',
    '}',
  ].join('\n');
  const gridFindings = collectUxHeuristics('BadGrid.tsx', badGrid).filter(
    (f) => f.rule === 'rigid-desktop-grid'
  );
  assert.equal(gridFindings.length, 3);
  assert.deepEqual(gridFindings.map((f) => f.line), [4, 5, 6]);

  const goodGrid = [
    'export function GoodGrid() {',
    '  return (',
    '    <section>',
    '      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">A</div>',
    '      <div className="grid grid-cols-1 gap-4 md:grid-cols-[240px_1fr]">B</div>',
    '      <div className="grid grid-cols-3 gap-1">Segmented</div>',
    '      <div className="w-[420px] max-w-full p-4">C</div>',
    '      <div className="overflow-x-auto"><div className="min-w-[420px]">D</div><table className="min-w-[600px]" /></div>',
    '    </section>',
    '  );',
    '}',
  ].join('\n');
  const goodGridFindings = collectUxHeuristics('GoodGrid.tsx', goodGrid).filter(
    (f) => f.rule === 'rigid-desktop-grid'
  );
  assert.deepEqual(goodGridFindings, []);

  // 2. unhandled-async-triad
  const badAsync = [
    'export function DeployList() {',
    '  const { data = [], isLoading } = useQuery({ queryKey: ["deploys"] });',
    '  if (isLoading) return <div aria-busy="true">Loading</div>;',
    '  return <ul>{data.map((d: any) => <li key={d.id}>{d.name}</li>)}</ul>;',
    '}',
  ].join('\n');
  const asyncFindings = collectUxHeuristics('DeployList.tsx', badAsync).filter(
    (f) => f.rule === 'unhandled-async-triad'
  );
  assert.equal(asyncFindings.length, 1);
  assert.match(asyncFindings[0].message, /error, empty/);

  const goodAsync = [
    'export function GoodDeployList() {',
    '  const { data = [], isLoading, isError } = useQuery({ queryKey: ["deploys"] });',
    '  if (isLoading) return <div aria-busy="true">Loading</div>;',
    '  if (isError) return <div role="alert">Error</div>;',
    '  if (data.length === 0) return <div>Empty</div>;',
    '  return <ul>{data.map((d: any) => <li key={d.id}>{d.name}</li>)}</ul>;',
    '}',
  ].join('\n');
  assert.deepEqual(
    collectUxHeuristics('GoodDeployList.tsx', goodAsync).filter(
      (f) => f.rule === 'unhandled-async-triad'
    ),
    []
  );
  assert.deepEqual(
    collectUxHeuristics('DeployList.test.tsx', badAsync).filter(
      (f) => f.rule === 'unhandled-async-triad'
    ),
    []
  );

  // 3. multi-route-layout-drift (single-file contract + cross-route consensus)
  const routeContract = parseDesignContract(
    'Preset: a4-duo\nPage Max-Width: `max-w-7xl`\nPage Shell: `<PageShell>`\n'
  );
  assert.equal(routeContract.pageMaxWidth, 'max-w-7xl');
  assert.equal(routeContract.pageShell, 'PageShell');

  const driftedRoute = [
    'export function BillingRoute() {',
    '  return <main className="mx-auto max-w-4xl px-6">Billing</main>;',
    '}',
  ].join('\n');
  const contractDrift = collectUxHeuristics('src/routes/billing.tsx', driftedRoute, {
    designContract: routeContract,
  }).filter((f) => f.rule === 'multi-route-layout-drift');
  assert.equal(contractDrift.length, 1);

  const crossDrift = collectCrossRouteDrift([
    { file: 'src/routes/overview.tsx', content: 'export function A() { return <main className="mx-auto max-w-7xl">A</main>; }' },
    { file: 'src/routes/deploys.tsx', content: 'export function B() { return <main className="mx-auto max-w-7xl">B</main>; }' },
    { file: 'src/routes/billing.tsx', content: driftedRoute },
    { file: 'src/routes/__root.tsx', content: 'export function Root() { return <div className="mx-auto max-w-2xl">Root</div>; }' },
  ]);
  assert.equal(crossDrift.length, 1);
  assert.equal(crossDrift[0].file, 'src/routes/billing.tsx');
  assert.equal(crossDrift[0].rule, 'multi-route-layout-drift');
});

test('3 new UX heuristics (29 total): unpaired-polarity-surface, ssr-hydration-hazard, form-submit-hazard', () => {
  // 1. unpaired-polarity-surface
  const badPolarity = [
    'export function SurfaceCard({ isDarkPreview }: { isDarkPreview: boolean }) {',
    '  return (',
    '    <section className="bg-white border-zinc-200 text-slate-900 p-4">',
    '      {/* <div className="bg-gray-50">commented</div> */}',
    '      <div className="bg-gray-50 dark:bg-gray-900">Paired</div>',
    '      <div className={isDarkPreview ? "bg-slate-900" : "bg-white text-slate-900"}>Preview</div>',
    '    </section>',
    '  );',
    '}',
  ].join('\n');
  const polarityFindings = collectUxHeuristics('SurfaceCard.tsx', badPolarity).filter(
    (f) => f.rule === 'unpaired-polarity-surface'
  );
  assert.equal(polarityFindings.length, 1);
  assert.equal(polarityFindings[0].line, 3);

  const lightOnlyContract = parseDesignContract('Preset: a4-duo\nPolarity: light-only\n');
  assert.deepEqual(
    collectUxHeuristics('SurfaceCard.tsx', badPolarity, { designContract: lightOnlyContract }).filter(
      (f) => f.rule === 'unpaired-polarity-surface'
    ),
    []
  );

  // 2. ssr-hydration-hazard
  const badSsr = [
    'export function HydrationWidget() {',
    '  const [token] = useState(() => localStorage.getItem("token"));',
    '  const [width] = useState<number>(window.innerWidth);',
    '  return (',
    '    <div>',
    '      <span>{Date.now()}</span>',
    '      <span>{Math.random()}</span>',
    '      <span>{token ?? width}</span>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
  const ssrFindings = collectUxHeuristics('HydrationWidget.tsx', badSsr).filter(
    (f) => f.rule === 'ssr-hydration-hazard'
  );
  assert.equal(ssrFindings.length, 4);
  assert.deepEqual(ssrFindings.map((f) => f.line), [2, 3, 6, 7]);
  assert.deepEqual(
    collectUxHeuristics('HydrationWidget.test.tsx', badSsr).filter(
      (f) => f.rule === 'ssr-hydration-hazard'
    ),
    []
  );

  const goodSsr = [
    'export function SafeWidget() {',
    '  const [token, setToken] = useState<string | null>(null);',
    '  useEffect(() => { setToken(localStorage.getItem("token")); }, []);',
    '  return <div><span>{token ?? "guest"}</span></div>;',
    '}',
  ].join('\n');
  assert.deepEqual(
    collectUxHeuristics('SafeWidget.tsx', goodSsr).filter((f) => f.rule === 'ssr-hydration-hazard'),
    []
  );

  // 3. form-submit-hazard
  const badForm = [
    'export function LoginForm() {',
    '  const handleSubmit = async () => {};',
    '  return (',
    '    <div>',
    '      <form className="space-y-4"><input id="a" /></form>',
    '      <form onSubmit={handleSubmit}>',
    '        <button type="submit">Save</button>',
    '      </form>',
    '      <form method="dialog"><button type="submit">Close</button></form>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
  const formFindings = collectUxHeuristics('LoginForm.tsx', badForm).filter(
    (f) => f.rule === 'form-submit-hazard'
  );
  assert.equal(formFindings.length, 2);
  assert.deepEqual(formFindings.map((f) => f.line), [5, 7]);

  const goodForm = [
    'export function SafeForm({ pending }: { pending: boolean }) {',
    '  const handleSubmit = async () => {};',
    '  return (',
    '    <form onSubmit={handleSubmit}>',
    '      <button type="submit" disabled={pending}>Save</button>',
    '    </form>',
    '  );',
    '}',
  ].join('\n');
  assert.deepEqual(
    collectUxHeuristics('SafeForm.tsx', goodForm).filter((f) => f.rule === 'form-submit-hazard'),
    []
  );

  // Ignore directive support
  const ignored = [
    '// precision-lab-ignore-file: unpaired-polarity-surface, ssr-hydration-hazard, form-submit-hazard',
    badPolarity,
    badSsr,
    badForm,
  ].join('\n');
  const ignoredRules = new Set(collectUxHeuristics('Ignored.tsx', ignored).map((f) => f.rule));
  assert.equal(ignoredRules.has('unpaired-polarity-surface'), false);
  assert.equal(ignoredRules.has('ssr-hydration-hazard'), false);
  assert.equal(ignoredRules.has('form-submit-hazard'), false);
});

test('applySafeUiFixes unwraps tailwind-v4-color-wrap and migrateToSemanticTokens + --migrate-tokens work', () => {
  assert.equal(SAFE_FIX_RULES.length, 6);
  assert.ok(SAFE_FIX_RULES.includes('tailwind-v4-color-wrap'));

  // 1a. Tailwind v4 CSS file
  const v4Css = [
    '@import "tailwindcss";',
    '@theme inline {',
    '  --color-primary: hsl(var(--primary));',
    '  --color-accent: rgba( var(--accent) );',
    '}',
  ].join('\n');
  const fixedCss = applySafeUiFixes(v4Css, 'globals.css');
  assert.equal(fixedCss.changed, true);
  assert.ok(fixedCss.content.includes('--color-primary: var(--primary);'));
  assert.ok(fixedCss.content.includes('--color-accent: var(--accent);'));
  assert.deepEqual(fixedCss.appliedFixes, [{ rule: 'tailwind-v4-color-wrap', count: 2 }]);
  assert.equal(applySafeUiFixes(fixedCss.content, 'globals.css').changed, false);

  // 1b. Arbitrary Tailwind color utility in TSX
  const wrappedTsx = 'export function Pill() { return <div className="bg-[hsl(var(--surface-canvas))] text-[rgb(var(--text-primary))]" />; }\n';
  const fixedTsx = applySafeUiFixes(wrappedTsx, 'Pill.tsx');
  assert.equal(fixedTsx.changed, true);
  assert.ok(fixedTsx.content.includes('bg-[var(--surface-canvas)] text-[var(--text-primary)]'));

  // 1c. Plain Tailwind v3 CSS without @import "tailwindcss" or @theme is untouched
  const v3Css = ':root { --primary: 220 90% 50%; } .btn { color: hsl(var(--primary)); }\n';
  assert.equal(applySafeUiFixes(v3Css, 'legacy.css').changed, false);

  // 2. migrateToSemanticTokens
  const rawUi = [
    'export function Panel({ isDark, isDarkPreview }: { isDark?: boolean; isDarkPreview?: boolean }) {',
    '  return (',
    '    <div className="bg-white border border-gray-200">',
    '      <div className="bg-slate-50 text-zinc-900">Title</div>',
    '      <p className="text-neutral-600 border-slate-300">Sub</p>',
    '      <div className="bg-white dark:bg-slate-900 text-gray-900 dark:text-white">Already paired</div>',
    '      <div className={isDark ? "bg-slate-950" : "bg-white"}>Ternary</div>',
    '      <div className={isDarkPreview ? "bg-slate-950" : "bg-gray-50"}>Preview</div>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
  const migrated = migrateToSemanticTokens(rawUi, 'Panel.tsx');
  assert.equal(migrated.changed, true);
  assert.ok(migrated.content.includes('className="bg-[var(--surface-canvas)] border border-[var(--border-hairline)]"'));
  assert.ok(migrated.content.includes('className="bg-[var(--surface-elevated)] text-[var(--text-primary)]"'));
  assert.ok(migrated.content.includes('className="text-[var(--text-muted)] border-[var(--border-hairline)]"'));
  assert.ok(migrated.content.includes('className="bg-white dark:bg-slate-900 text-gray-900 dark:text-white"'));
  assert.ok(migrated.content.includes('isDark ? "bg-slate-950" : "bg-white"'));
  assert.ok(migrated.content.includes('isDarkPreview ? "bg-slate-950" : "bg-gray-50"'));
  assert.equal(migrated.replacements.reduce((acc, r) => acc + r.count, 0), 6);

  // CLI --migrate-tokens + --fix-dry-run and in-place write
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plab-migrate-'));
  const targetFile = path.join(tmpDir, 'Card.tsx');
  fs.writeFileSync(targetFile, 'export function Card() { return <div className="bg-white text-slate-900">Hi</div>; }\n', 'utf8');
  try {
    const dryRes = spawnSync('node', [SCRIPT_PATH, targetFile, '--migrate-tokens', '--fix-dry-run'], {
      encoding: 'utf8',
    });
    assert.equal(dryRes.status, 0);
    assert.ok(dryRes.stdout.includes('bg-[var(--surface-canvas)]'));
    assert.ok(fs.readFileSync(targetFile, 'utf8').includes('bg-white'));

    const writeRes = spawnSync('node', [SCRIPT_PATH, targetFile, '--migrate-tokens', '--ux', '--strict'], {
      encoding: 'utf8',
    });
    assert.equal(writeRes.status, 0);
    const afterContent = fs.readFileSync(targetFile, 'utf8');
    assert.ok(afterContent.includes('bg-[var(--surface-canvas)]'));
    assert.ok(afterContent.includes('text-[var(--text-primary)]'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('3 new UX heuristics (32 total): touch-hover-only-disclosure, destructive-action-unguarded, accessible-chart-and-svg', () => {
  // 30. touch-hover-only-disclosure
  const badDisclosure = [
    'export function RowActions() {',
    '  return (',
    '    <div className="group">',
    '      <button type="button" className="opacity-0 group-hover:opacity-100">Edit</button>',
    '      <a href="/more" className="hidden group-hover:inline-flex">More</a>',
    '      <button type="button" className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100">Safe 1</button>',
    '      <button type="button" className="opacity-0 group-hover:opacity-100 max-md:opacity-100">Safe 2</button>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
  const disclosureFindings = collectUxHeuristics('RowActions.tsx', badDisclosure).filter(
    (f) => f.rule === 'touch-hover-only-disclosure'
  );
  assert.deepEqual(disclosureFindings.map((f) => f.line), [4, 5]);

  // 31. destructive-action-unguarded
  const badDestructive = [
    'export function DangerZone({ onNuke }: { onNuke: () => void }) {',
    '  return (',
    '    <div>',
    '      <button type="button" onClick={onNuke}>Delete account</button>',
    '      <button type="button" onClick={onNuke} aria-label="Revoke all">Revoke</button>',
    '      <button type="button" onClick={() => {}}>Rename project</button>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
  const destructiveFindings = collectUxHeuristics('DangerZone.tsx', badDestructive).filter(
    (f) => f.rule === 'destructive-action-unguarded'
  );
  assert.deepEqual(destructiveFindings.map((f) => f.line), [4, 5]);

  const guardedDestructive = [
    'export function SafeDangerZone({ onNuke }: { onNuke: () => void }) {',
    '  const [isConfirming, setIsConfirming] = useState(false);',
    '  return <button type="button" onClick={() => setIsConfirming(true)}>Delete account</button>;',
    '}',
  ].join('\n');
  assert.deepEqual(
    collectUxHeuristics('SafeDangerZone.tsx', guardedDestructive).filter(
      (f) => f.rule === 'destructive-action-unguarded'
    ),
    []
  );

  // 32. accessible-chart-and-svg
  const badChart = [
    'export function MetricsChart() {',
    '  return (',
    '    <div>',
    '      <svg viewBox="0 0 320 120"><path d="M0 0 L100 100" /></svg>',
    '      <svg width={200} height={80}><rect width="200" height="80" /></svg>',
    '      <svg data-chart className="w-full h-32" />',
    '      <svg viewBox="0 0 320 120" aria-label="Revenue"><path d="M0 0" /></svg>',
    '      <svg viewBox="0 0 320 120"><title>Users</title><path d="M0 0" /></svg>',
    '      <svg viewBox="0 0 320 120" aria-hidden="true"><path d="M0 0" /></svg>',
    '      <svg viewBox="0 0 24 24"><path d="M0 0" /></svg>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
  const chartFindings = collectUxHeuristics('MetricsChart.tsx', badChart).filter(
    (f) => f.rule === 'accessible-chart-and-svg'
  );
  assert.deepEqual(chartFindings.map((f) => f.line), [4, 5, 6]);

  // Ignore directive support
  const ignored = [
    '// precision-lab-ignore-file: touch-hover-only-disclosure, destructive-action-unguarded, accessible-chart-and-svg',
    badDisclosure,
    badDestructive,
    badChart,
  ].join('\n');
  const ignoredRules = new Set(collectUxHeuristics('Ignored32.tsx', ignored).map((f) => f.rule));
  assert.equal(ignoredRules.has('touch-hover-only-disclosure'), false);
  assert.equal(ignoredRules.has('destructive-action-unguarded'), false);
  assert.equal(ignoredRules.has('accessible-chart-and-svg'), false);
});

test('upgraded Tailwind v4 guards catch unlayered CSS resets and bare HSL vars without false positives', () => {
  // Invariant: static rule count remains 20
  assert.equal(Object.keys(RULE_SEVERITY).length, 20);

  // 1. Unlayered overlay/dialog reset clobbering Tailwind v4 utilities
  const unlayeredDialogCss = [
    'dialog {',
    '  background: transparent;',
    '  border: 0;',
    '  padding: 0;',
    '}',
    '.mobile-nav-drawer {',
    '  background-color: transparent;',
    '}',
    'dialog::backdrop {',
    '  background: transparent;',
    '}',
  ].join('\n');
  const dialogFindings = auditFileContent('overlay.css', unlayeredDialogCss).filter(
    (f) => f.rule === 'tailwind-mixed-v3-v4'
  );
  assert.equal(dialogFindings.length, 2);
  assert.deepEqual(
    dialogFindings.map((f) => f.line),
    [1, 6]
  );
  assert.match(dialogFindings[0].message, /Unlayered CSS reset/);

  // Layered and @keyframes rules must NOT trigger
  const layeredSafeCss = [
    '@import "tailwindcss";',
    '@layer components {',
    '  dialog { background: transparent; border: 0; padding: 0; }',
    '  .mobile-nav-drawer { background-color: transparent; }',
    '}',
    '@keyframes fadeOut {',
    '  from { background: transparent; }',
    '}',
    '@media (prefers-reduced-motion: reduce) { * { animation: none; } }',
  ].join('\n');
  assert.deepEqual(
    auditFileContent('safe-layered.css', layeredSafeCss).filter(
      (f) => f.rule === 'tailwind-mixed-v3-v4'
    ),
    []
  );

  // Generic class reset with box reset inside v4 file is caught, but not without hasV4
  const v4GenericReset = [
    '@import "tailwindcss";',
    '.panel-reset {',
    '  background: transparent;',
    '  border: none;',
    '}',
  ].join('\n');
  const v4GenericFindings = auditFileContent('v4-reset.css', v4GenericReset).filter(
    (f) => f.rule === 'tailwind-mixed-v3-v4'
  );
  assert.equal(v4GenericFindings.length, 1);
  assert.equal(v4GenericFindings[0].line, 2);

  const nonV4GenericReset = [
    '.panel-reset {',
    '  background: transparent;',
    '  border: none;',
    '}',
  ].join('\n');
  assert.deepEqual(
    auditFileContent('plain-reset.css', nonV4GenericReset).filter(
      (f) => f.rule === 'tailwind-mixed-v3-v4'
    ),
    []
  );

  // 2. Direct usage of bare Tailwind v3 HSL channels in Tailwind v4
  const bareHslDirectCss = [
    '@import "tailwindcss";',
    ':root {',
    '  --primary: 222.2 47.4% 11.2%;',
    '  --accent: 210 40% 96.1% / 0.8;',
    '}',
    '@theme inline {',
    '  --color-primary: var(--primary);',
    '  --color-good: hsl(var(--primary));',
    '}',
    '.btn {',
    '  background-color: var(--primary);',
    '  color: var(--accent);',
    '}',
  ].join('\n');
  const bareFindings = auditFileContent('bare-hsl.css', bareHslDirectCss).filter(
    (f) => f.rule === 'tailwind-v4-color-wrap'
  );
  assert.equal(bareFindings.length, 3);
  assert.deepEqual(
    bareFindings.map((f) => f.line),
    [7, 11, 12]
  );
  assert.match(bareFindings[0].message, /holds bare Tailwind v3 HSL channels/);

  // 3. UX_PATCH_EXAMPLES['design-contract-drift'] uses --surface-elevated
  assert.match(
    UX_PATCH_EXAMPLES['design-contract-drift'].patchExample,
    /bg-\[var\(--surface-elevated\)\]/
  );
  assert.doesNotMatch(
    UX_PATCH_EXAMPLES['design-contract-drift'].patchExample,
    /--bg-surface/
  );
});
