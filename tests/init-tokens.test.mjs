import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  normalizeHex,
  hexToHsl,
  liftForDarkMode,
  relativeLuminance,
  contrastRatio,
  apcaContrast,
  pickReadableForeground,
  pickGradientForeground,
  resolveTokens,
  generateTokensCss,
  renderDesignDoc,
  parseArgs,
  runInitTokens,
  runInitTokensAsync,
} from '../skills/precision-lab-ui/scripts/init-tokens.mjs';

const SCRIPT_PATH = path.resolve('skills/precision-lab-ui/scripts/init-tokens.mjs');
const TOKENS_CSS_PATH = path.resolve('skills/precision-lab-ui/assets/precision-tokens.css');

test('normalizeHex expands 3-digit hex and uppercases', () => {
  assert.equal(normalizeHex('#0af'), '#00AAFF');
  assert.equal(normalizeHex('  #10b981 '), '#10B981');
  assert.throws(() => normalizeHex('0069FF'), /Invalid hex/);
  assert.throws(() => normalizeHex('#12345'), /Invalid hex/);
});

test('hexToHsl and liftForDarkMode compute valid HSL and brighter dark-mode accents', () => {
  const hsl = hexToHsl('#0069FF');
  assert.equal(hsl.h, 215);
  assert.equal(hsl.s, 100);
  assert.equal(hsl.l, 50);

  const lifted = liftForDarkMode('#0069FF');
  const liftedHsl = hexToHsl(lifted);
  assert.ok(liftedHsl.l > hsl.l, `Expected lifted lightness > ${hsl.l}, got ${liftedHsl.l}`);
});

test('resolveTokens supports all presets and custom overrides', () => {
  for (const preset of ['a4-duo', 'indigo-cyan', 'amber-rose', 'monochrome-ink']) {
    const resolved = resolveTokens({ brand: 'Acme', preset, primary: null, secondary: null });
    assert.match(resolved.primary, /^#[0-9A-F]{6}$/);
    assert.match(resolved.secondary, /^#[0-9A-F]{6}$/);
    assert.match(resolved.primaryDark, /^#[0-9A-F]{6}$/);
    assert.match(resolved.secondaryDark, /^#[0-9A-F]{6}$/);
  }

  const custom = resolveTokens({
    brand: 'Custom Lab',
    preset: 'a4-duo',
    primary: '#2563eb',
    secondary: '#0d9488',
  });
  assert.equal(custom.primary, '#2563EB');
  assert.equal(custom.secondary, '#0D9488');
  assert.notEqual(custom.primaryDark, '#3387FF');
});

test('generateTokensCss updates brand and theme token blocks without leaving template markers', () => {
  const baseCss = fs.readFileSync(TOKENS_CSS_PATH, 'utf8');
  const tokens = resolveTokens({
    brand: 'Northstar',
    preset: 'indigo-cyan',
    primary: null,
    secondary: null,
  });
  const out = generateTokensCss(baseCss, tokens);
  assert.match(out, /--color-brand-primary:\s*#4f46e5;/);
  assert.match(out, /--color-brand-secondary:\s*#0e7490;/);
  assert.match(out, /--brand-primary:\s*#818cf8;/);
  assert.match(out, /--spot-rgb:\s*129 140 248;/);
  assert.match(out, /--beam-c1:\s*rgba\(129, 140, 248, 0\.68\);/);
  assert.match(out, /--beam-c2:\s*rgba\(34, 211, 238, 0\.55\);/);
  assert.equal(/\{\{.*?\}\}/.test(out), false);
});

test('renderDesignDoc replaces all placeholders cleanly', () => {
  const tmpl = '# {{BRAND_NAME}} ({{PRESET_NAME}})\n{{PRIMARY_HEX}} -> {{SECONDARY_HEX}}\n{{PRIMARY_DARK_HEX}} -> {{SECONDARY_DARK_HEX}}';
  const rendered = renderDesignDoc(tmpl, {
    brand: 'Helios',
    preset: 'amber-rose',
    primary: '#D97706',
    secondary: '#E11D48',
    primaryDark: '#F59E0B',
    secondaryDark: '#FB7185',
  });
  assert.ok(rendered.includes('Helios (amber-rose)'));
  assert.ok(rendered.includes('#D97706 -> #E11D48'));
  assert.ok(rendered.includes('#F59E0B -> #FB7185'));
  assert.equal(/\{\{.*?\}\}/.test(rendered), false);
});

test('CLI generates precision-tokens.css, precision-modern-ui.css, and DESIGN.md', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-init-'));
  try {
    const outDir = path.join(tmpDir, 'styles');
    const designDoc = path.join(tmpDir, 'docs', 'DESIGN.md');

    execFileSync(
      process.execPath,
      [
        SCRIPT_PATH,
        '--brand',
        'Vector Lab',
        '--preset',
        'indigo-cyan',
        '--out',
        outDir,
        '--design-doc',
        designDoc,
      ],
      { encoding: 'utf8' }
    );

    assert.equal(fs.existsSync(path.join(outDir, 'precision-tokens.css')), true);
    assert.equal(fs.existsSync(path.join(outDir, 'precision-modern-ui.css')), true);
    assert.equal(fs.existsSync(designDoc), true);

    const css = fs.readFileSync(path.join(outDir, 'precision-tokens.css'), 'utf8');
    assert.ok(css.includes('#4f46e5'));
    const doc = fs.readFileSync(designDoc, 'utf8');
    assert.ok(doc.includes('Vector Lab'));
    assert.equal(/\{\{.*?\}\}/.test(doc), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI --dry-run writes nothing and exits 0', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-dry-'));
  try {
    const outDir = path.join(tmpDir, 'out');
    const stdout = execFileSync(
      process.execPath,
      [SCRIPT_PATH, '--brand', 'DryBrand', '--out', outDir, '--dry-run'],
      { encoding: 'utf8' }
    );
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.dryRun, true);
    assert.equal(parsed.files.length, 3);
    assert.equal(fs.existsSync(outDir), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI --help prints usage and invalid preset exits non-zero', () => {
  const helpOut = execFileSync(process.execPath, [SCRIPT_PATH, '--help'], { encoding: 'utf8' });
  assert.ok(helpOut.includes('--preset'));

  assert.throws(
    () => execFileSync(process.execPath, [SCRIPT_PATH, '--preset', 'invalid-preset'], { stdio: 'pipe' }),
    /Command failed/
  );
});

test('relativeLuminance, contrastRatio, apcaContrast, and auto-contrast foreground helpers work accurately', () => {
  assert.equal(relativeLuminance('#000000'), 0);
  assert.equal(Math.round(relativeLuminance('#FFFFFF') * 1000) / 1000, 1);
  assert.equal(Math.round(contrastRatio('#000000', '#FFFFFF') * 10) / 10, 21);
  assert.equal(Math.round(contrastRatio('#FFFFFF', '#FFFFFF') * 10) / 10, 1);

  const lcDarkOnLight = apcaContrast('#09090B', '#FFFFFF');
  const lcLightOnDark = apcaContrast('#FAFAFA', '#09090B');
  assert.ok(lcDarkOnLight > 90, `Expected positive Lc > 90, got ${lcDarkOnLight}`);
  assert.ok(lcLightOnDark < -90, `Expected negative Lc < -90, got ${lcLightOnDark}`);

  assert.equal(pickReadableForeground('#FAFAFA'), '#09090B');
  assert.equal(pickReadableForeground('#18181B'), '#FFFFFF');
  assert.equal(pickReadableForeground('#0069FF'), '#FFFFFF');
  assert.equal(pickGradientForeground('#3387FF', '#34D399'), '#09090B');
  assert.equal(pickGradientForeground('#18181B', '#52525B'), '#FFFFFF');
});

test('resolveTokens and generateTokensCss include auto-contrast foreground tokens', () => {
  const mono = resolveTokens({ brand: 'Mono', preset: 'monochrome-ink', primary: null, secondary: null });
  assert.equal(mono.primaryForeground, '#FFFFFF');
  assert.equal(mono.primaryDarkForeground, '#09090B');
  assert.equal(mono.onBrandGradient, '#FFFFFF');
  assert.equal(mono.onBrandGradientDark, '#09090B');

  const baseCss = fs.readFileSync(TOKENS_CSS_PATH, 'utf8');
  const css = generateTokensCss(baseCss, mono);
  assert.match(css, /--brand-foreground:\s*#09090b;/);
  assert.match(css, /--brand-foreground:\s*#ffffff;/);
  assert.match(css, /--brand-secondary-foreground:\s*#ffffff;/);
  assert.match(css, /--on-brand-gradient:\s*#09090b;/);
  assert.match(css, /--on-brand-gradient:\s*#ffffff;/);
  assert.match(baseCss, /\.brand-gradient-surface\s*\{[^}]*color:\s*var\(--on-brand-gradient\);/);
});

test('init-tokens supports --polarity dark-only and light-only and rejects invalid polarity', () => {
  const baseCss = fs.readFileSync(TOKENS_CSS_PATH, 'utf8');
  const template = fs.readFileSync(
    path.resolve(path.dirname(TOKENS_CSS_PATH), 'DESIGN.template.md'),
    'utf8'
  );

  const darkOnly = resolveTokens({
    brand: 'Dark Lab',
    preset: 'a4-duo',
    polarity: 'dark-only',
    primary: null,
    secondary: null,
  });
  const darkCss = generateTokensCss(baseCss, darkOnly);
  const darkDoc = renderDesignDoc(template, darkOnly);
  assert.match(darkCss, /@theme inline/);
  assert.match(darkCss, /:root\s*\{\s*color-scheme:\s*dark;/);
  assert.doesNotMatch(darkCss, /\.light\b|\[data-theme='light'\]/);
  assert.match(darkCss, /@layer base/);
  assert.doesNotMatch(darkDoc, /Crisp Light|Light Mode Gradient|\{\{.*?\}\}/);

  const lightOnly = resolveTokens({
    brand: 'Light Lab',
    preset: 'indigo-cyan',
    polarity: 'light-only',
    primary: null,
    secondary: null,
  });
  const lightCss = generateTokensCss(baseCss, lightOnly);
  const lightDoc = renderDesignDoc(template, lightOnly);
  assert.match(lightCss, /:root\s*\{\s*color-scheme:\s*light;/);
  assert.doesNotMatch(lightCss, /\.dark\b|\[data-theme='dark'\]/);
  assert.match(lightCss, /@layer base/);
  assert.doesNotMatch(lightDoc, /Obsidian Dark|Dark Mode Gradient|\{\{.*?\}\}/);

  assert.throws(
    () => resolveTokens({ brand: 'Bad', preset: 'a4-duo', polarity: 'sepia', primary: null, secondary: null }),
    /Unknown polarity/
  );
  assert.throws(
    () => execFileSync(process.execPath, [SCRIPT_PATH, '--polarity', 'invalid'], { stdio: 'pipe' }),
    /Command failed/
  );
});

test('init-tokens supports --from-file synchronously and --from-url / --allow-local asynchronously', async () => {
  const parsed = parseArgs(['--from-file', 'brand.html', '--allow-local', '--dry-run']);
  assert.equal(parsed.fromFile, 'brand.html');
  assert.equal(parsed.allowLocal, true);
  assert.equal(parsed.dryRun, true);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-web-init-'));
  try {
    const htmlPath = path.join(tmpDir, 'brand.html');
    const outDir = path.join(tmpDir, 'out');
    fs.writeFileSync(
      htmlPath,
      `<html><head><title>Orbit Studio</title><meta name="theme-color" content="#4F46E5" /></head><body></body></html>`,
      'utf8'
    );

    const syncRes = runInitTokens(['--from-file', htmlPath, '--out', outDir]);
    assert.equal(syncRes.exitCode, 0);
    assert.equal(syncRes.tokens.brand, 'Orbit Studio');
    assert.equal(syncRes.tokens.primary, '#4F46E5');
    assert.equal(fs.existsSync(path.join(outDir, 'precision-tokens.css')), true);

    const mockFetch = async () =>
      new Response(
        `<html><head><title>Localhost App</title><style>:root{--brand-primary:#0D9488;--surface-canvas:#FFFFFF;}</style></head><body></body></html>`,
        { status: 200, headers: { 'content-type': 'text/html' } }
      );

    await assert.rejects(
      () => runInitTokensAsync(['--from-url', 'http://localhost:3000', '--dry-run'], { fetchImpl: mockFetch }),
      /Blocked local/
    );

    const asyncRes = await runInitTokensAsync(
      ['--from-url', 'http://localhost:3000', '--allow-local', '--dry-run'],
      { fetchImpl: mockFetch }
    );
    assert.equal(asyncRes.exitCode, 0);
    assert.equal(asyncRes.dryRun, true);
    assert.equal(asyncRes.tokens.brand, 'Localhost App');
    assert.equal(asyncRes.tokens.primary, '#0D9488');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('precision-tokens.css uses full CSS color aliases (no bare v3 HSL triplets), exposes Tailwind v4 @theme inline colors, and wraps component classes in @layer components', () => {
  const css = fs.readFileSync(TOKENS_CSS_PATH, 'utf8');

  // No bare Tailwind v3 HSL triplets for semantic shadcn tokens
  assert.equal(/--background:\s*\d+\s+\d+(?:\.\d+)?%\s+\d+(?:\.\d+)?%;/.test(css), false);
  assert.equal(/--foreground:\s*\d+\s+\d+(?:\.\d+)?%\s+\d+(?:\.\d+)?%;/.test(css), false);
  assert.equal(/--card:\s*\d+\s+\d+(?:\.\d+)?%\s+\d+(?:\.\d+)?%;/.test(css), false);
  assert.equal(/--muted:\s*\d+\s+\d+(?:\.\d+)?%\s+\d+(?:\.\d+)?%;/.test(css), false);
  assert.equal(/--border:\s*\d+\s+\d+(?:\.\d+)?%\s+\d+(?:\.\d+)?%;/.test(css), false);

  // @theme inline exposes semantic color mappings
  for (const token of [
    '--color-surface-canvas: var(--surface-canvas);',
    '--color-surface-elevated: var(--surface-elevated);',
    '--color-surface-muted: var(--surface-muted);',
    '--color-text-primary: var(--text-primary);',
    '--color-text-muted: var(--text-muted);',
    '--color-border-hairline: var(--border-hairline);',
    '--color-background: var(--background);',
    '--color-foreground: var(--foreground);',
    '--color-card: var(--card);',
    '--color-popover: var(--popover);',
    '--color-muted: var(--muted);',
    '--color-border: var(--border);',
  ]) {
    assert.ok(css.includes(token), `Expected @theme inline to include ${token}`);
  }

  // Canonical + compatibility aliases present in both dark and light blocks
  for (const alias of [
    '--bg-canvas: var(--surface-canvas);',
    '--bg-surface: var(--surface-elevated);',
    '--bg-muted: var(--surface-muted);',
    '--background: var(--surface-canvas);',
    '--foreground: var(--text-primary);',
    '--card: var(--surface-elevated);',
    '--popover: var(--surface-elevated);',
    '--popover-foreground: var(--text-primary);',
    '--muted: var(--surface-muted);',
    '--muted-foreground: var(--text-muted);',
    '--border: var(--border-hairline);',
    '--input: var(--border-hairline);',
    '--ring: var(--brand-primary);',
    '--color-focus-ring: var(--focus-ring-color);',
    '--verdict-pass: var(--color-verdict-pass);',
    '--verdict-fail: var(--color-verdict-fail);',
    '--verdict-kill: var(--color-verdict-kill);',
  ]) {
    const matches = css.split(alias).length - 1;
    assert.equal(matches, 2, `Expected ${alias} in both dark and light token blocks, found ${matches}`);
  }

  // Component classes wrapped inside @layer components
  const layerComponentsIdx = css.indexOf('@layer components {');
  assert.ok(layerComponentsIdx > 0, 'Expected @layer components block in precision-tokens.css');
  assert.ok(css.indexOf('.font-site-display') > layerComponentsIdx);
  assert.ok(css.indexOf('.brand-gradient-surface') > layerComponentsIdx);
  assert.ok(css.indexOf('.prose li') > layerComponentsIdx);
});
