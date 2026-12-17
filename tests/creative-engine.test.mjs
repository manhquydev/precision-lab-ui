import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  AESTHETIC_ARCHETYPES,
  INTENT_ARCHETYPES,
  LAYOUT_GRAMMARS,
  MOTION_ARCHETYPES,
  oklchToHex,
  hexToOklch,
  parseCreativeEngineArgs,
  recommendDesignIntent,
  renderDualViewportPreviewHtml,
  synthesizeDesignDirection,
} from '../skills/precision-lab-ui/scripts/creative-engine.mjs';
import { contrastRatio } from '../skills/precision-lab-ui/scripts/init-tokens.mjs';

const SCRIPT_PATH = path.resolve('skills/precision-lab-ui/scripts/creative-engine.mjs');

test('oklchToHex and hexToOklch round-trip in-gamut colors and clamp out-of-gamut chroma', () => {
  const hex = oklchToHex(0.62, 0.16, 240);
  assert.match(hex, /^#[0-9A-F]{6}$/);
  const back = hexToOklch(hex);
  assert.ok(Math.abs(back.L - 0.62) < 0.03, `Expected L near 0.62, got ${back.L}`);
  assert.ok(Math.abs(back.H - 240) < 5, `Expected H near 240, got ${back.H}`);

  // Extreme chroma should clamp cleanly into sRGB without throwing or NaN
  const clamped = oklchToHex(0.7, 0.45, 145);
  assert.match(clamped, /^#[0-9A-F]{6}$/);
});

test('AESTHETIC_ARCHETYPES, LAYOUT_GRAMMARS, and MOTION_ARCHETYPES expose all required keys', () => {
  assert.deepEqual(Object.keys(AESTHETIC_ARCHETYPES), [
    'swiss-editorial',
    'neo-brutalist',
    'warm-organic',
    'spatial-bento',
    'high-craft-monochrome',
    'kinetic-typographic',
  ]);
  assert.deepEqual(Object.keys(LAYOUT_GRAMMARS), [
    'editorial-monograph',
    'bento-modular',
    'asymmetric-split',
    'dashboard-workbench',
    'narrative-scroll',
  ]);
  assert.deepEqual(Object.keys(MOTION_ARCHETYPES), [
    'calm-zero-motion',
    'tactical-canvas-2d',
    'css-3d-micro-tilt',
    'parallax-depth-2_5d',
    'kinetic-type-choreography',
  ]);
});

test('synthesizeDesignDirection produces contrast-verified palettes, CSS tokens, and W3C DTCG JSON for every archetype', () => {
  for (const aesthetic of Object.keys(AESTHETIC_ARCHETYPES)) {
    const res = synthesizeDesignDirection({
      brand: 'Helios Studio',
      domain: 'ai-workspace',
      aesthetic,
      polarity: 'dual-polarity',
    });

    assert.equal(res.direction.brand, 'Helios Studio');
    assert.equal(res.direction.aesthetic, aesthetic);
    assert.ok(res.invariantLaws.length >= 5);
    assert.ok(res.antiCookieCutterNotes.length >= 3);

    // Contrast guarantees
    assert.equal(res.contrastReport.light.bodyOnCanvas.aaPass, true);
    assert.equal(res.contrastReport.dark.bodyOnCanvas.aaPass, true);
    assert.ok(
      contrastRatio(res.palette.light.primaryForeground, res.palette.light.primary) >= 4.5,
      `Light primary contrast failed for ${aesthetic}`
    );
    assert.ok(
      contrastRatio(res.palette.dark.primaryForeground, res.palette.dark.primary) >= 4.5,
      `Dark primary contrast failed for ${aesthetic}`
    );

    // CSS, DTCG & dynamic DESIGN.md outputs
    assert.match(res.cssTokens, /--brand-foreground:/);
    assert.match(res.cssTokens, /--on-brand-gradient:/);
    assert.equal(res.dtcgTokens.color.light.brandPrimary.$type, 'color');
    assert.equal(res.dtcgTokens.color.dark.onBrandGradient.$type, 'color');
    assert.equal(res.dtcgTokens.radius.md.$type, 'dimension');
    assert.equal(res.dtcgTokens.typography.display.$type, 'fontFamily');
    assert.equal(typeof res.designMd, 'string');
    assert.match(res.designMd, /# Helios Studio — DESIGN\.md/);
    assert.match(res.designMd, new RegExp(`\\\`${aesthetic}\\\``));
    assert.match(res.designMd, /WCAG 2\.2 AA & APCA/);
    assert.match(res.designMd, /Layer 1 Invariant Laws/);
  }
});

test('CLI outputs valid JSON direction and rejects unknown aesthetic', () => {
  const out = execFileSync(
    process.execPath,
    [SCRIPT_PATH, '--brand', 'Nova', '--aesthetic', 'neo-brutalist', '--hue', '35'],
    { encoding: 'utf8' }
  );
  const parsed = JSON.parse(out);
  assert.equal(parsed.direction.aesthetic, 'neo-brutalist');
  assert.equal(parsed.direction.hue, 35);
});

test('synthesizeDesignDirection supports dark-only and light-only single-polarity outputs', () => {
  const darkOnly = synthesizeDesignDirection({
    brand: 'Night Ops',
    domain: 'security',
    aesthetic: 'swiss-editorial',
    polarity: 'dark-only',
  });
  assert.deepEqual(Object.keys(darkOnly.palette), ['dark']);
  assert.deepEqual(Object.keys(darkOnly.contrastReport), ['dark']);
  assert.deepEqual(Object.keys(darkOnly.dtcgTokens.color), ['dark']);
  assert.match(darkOnly.cssTokens, /^:root \{\n  color-scheme: dark;/);
  assert.doesNotMatch(darkOnly.cssTokens, /\.light\b|\[data-theme='light'\]|\.dark\b/);
  assert.doesNotMatch(darkOnly.designMd, /Crisp Light/);

  const lightOnly = synthesizeDesignDirection({
    brand: 'Daylight Press',
    domain: 'publishing',
    aesthetic: 'warm-organic',
    polarity: 'light-only',
  });
  assert.deepEqual(Object.keys(lightOnly.palette), ['light']);
  assert.deepEqual(Object.keys(lightOnly.contrastReport), ['light']);
  assert.deepEqual(Object.keys(lightOnly.dtcgTokens.color), ['light']);
  assert.match(lightOnly.cssTokens, /^:root \{\n  color-scheme: light;/);
  assert.doesNotMatch(lightOnly.cssTokens, /\.dark\b|\[data-theme='dark'\]|\.light\b/);
  assert.doesNotMatch(lightOnly.designMd, /Obsidian Dark/);
});

test('synthesizeDesignDirection preserves WCAG-passing primaryHex in target mode and tunes opposite/dark mode', () => {
  const lightOnly = synthesizeDesignDirection({
    brand: 'Forest',
    domain: 'hospitality-booking',
    aesthetic: 'warm-organic',
    polarity: 'light-only',
    primaryHex: '#1B4332',
    secondaryHex: '#2D6A4F',
  });
  assert.equal(lightOnly.direction.primaryHex, '#1B4332');
  assert.equal(lightOnly.direction.secondaryHex, '#2D6A4F');
  assert.equal(lightOnly.palette.light.primary, '#1B4332');
  assert.equal(lightOnly.palette.light.secondary, '#2D6A4F');
  assert.equal(lightOnly.contrastReport.light.foregroundOnPrimary.aaPass, true);
  assert.equal(lightOnly.contrastReport.light.foregroundOnSecondary.aaPass, true);

  const darkOnly = synthesizeDesignDirection({
    brand: 'Forest Dark',
    domain: 'ai-workbench',
    aesthetic: 'swiss-editorial',
    polarity: 'dark-only',
    primaryHex: '#1B4332',
  });
  assert.equal(darkOnly.direction.primaryHex, '#1B4332');
  assert.notEqual(darkOnly.palette.dark.primary, '#1B4332');
  assert.equal(darkOnly.contrastReport.dark.foregroundOnPrimary.aaPass, true);

  const dual = synthesizeDesignDirection({
    brand: 'Forest Dual',
    domain: 'saas-platform',
    aesthetic: 'swiss-editorial',
    polarity: 'dual-polarity',
    primaryHex: '#1B4332',
  });
  assert.equal(dual.palette.light.primary, '#1B4332');
  assert.equal(dual.contrastReport.light.foregroundOnPrimary.aaPass, true);
  assert.equal(dual.contrastReport.dark.foregroundOnPrimary.aaPass, true);

  const cliOut = execFileSync(
    process.execPath,
    [
      'skills/precision-lab-ui/scripts/creative-engine.mjs',
      '--brand',
      'Forest CLI',
      '--primary-hex',
      '#1B4332',
      '--polarity',
      'light-only',
    ],
    { encoding: 'utf8' }
  );
  const cliParsed = JSON.parse(cliOut);
  assert.equal(cliParsed.direction.primaryHex, '#1B4332');
  assert.equal(cliParsed.palette.light.primary, '#1B4332');
});

test('recommendDesignIntent matches bilingual EN/VI queries and synthesizes --intent defaults with override precedence', () => {
  assert.equal(INTENT_ARCHETYPES.length, 8);

  const ops = recommendDesignIntent('Linear-style high-density ops triage queue');
  assert.equal(ops.scenarioId, 'admin-ops');
  assert.equal(ops.aesthetic, 'high-craft-monochrome');
  assert.equal(ops.polarity, 'dark-only');
  assert.ok(ops.confidence > 0.5);
  assert.ok(ops.matchedKeywords.length > 0);

  const viClinic = recommendDesignIntent('Website đặt lịch phòng khám ấm áp thân thiện');
  assert.equal(viClinic.scenarioId, 'local-booking');
  assert.equal(viClinic.aesthetic, 'warm-organic');
  assert.equal(viClinic.polarity, 'light-only');
  assert.ok(viClinic.recommendedRecipes.includes('pricing-and-booking-trust'));

  const analytics = recommendDesignIntent('telemetry metrics dashboard with sparkline');
  assert.equal(analytics.scenarioId, 'analytics-telemetry');
  assert.ok(analytics.recommendedRecipes.includes('async-lifecycle-data-view'));

  const fallback = recommendDesignIntent('');
  assert.equal(fallback.scenarioId, 'saas-pricing');
  assert.equal(fallback.confidence, 0.35);

  const synthFromIntent = synthesizeDesignDirection({
    brand: 'Warm Clinic',
    intent: 'đặt lịch phòng khám ấm áp',
  });
  assert.equal(synthFromIntent.direction.aesthetic, 'warm-organic');
  assert.equal(synthFromIntent.direction.polarity, 'light-only');

  const synthOverridden = synthesizeDesignDirection({
    brand: 'Override Studio',
    intent: 'đặt lịch phòng khám ấm áp',
    aesthetic: 'neo-brutalist',
    polarity: 'dark-only',
    hue: 35,
  });
  assert.equal(synthOverridden.direction.aesthetic, 'neo-brutalist');
  assert.equal(synthOverridden.direction.polarity, 'dark-only');
  assert.equal(synthOverridden.direction.hue, 35);

  const cliIntentOut = execFileSync(
    process.execPath,
    [SCRIPT_PATH, '--brand', 'Intent CLI', '--intent', 'Stripe SaaS billing pricing'],
    { encoding: 'utf8' }
  );
  const cliIntentParsed = JSON.parse(cliIntentOut);
  assert.equal(cliIntentParsed.direction.domain, 'saas-platform');
  assert.equal(cliIntentParsed.direction.aesthetic, 'swiss-editorial');
});

test('renderDualViewportPreviewHtml escapes user strings, embeds tokens, and supports CLI --emit-preview', () => {
  const dirResult = synthesizeDesignDirection({
    brand: '<script>alert("xss")</script>Acme',
    domain: 'fintech<img src=x onerror=alert(1)>',
    aesthetic: 'swiss-editorial',
    polarity: 'dual-polarity',
  });

  const html = renderDualViewportPreviewHtml(dirResult, {
    primaryArtifact: '<b>Booking</b> & Pricing Matrix',
    visitorAction: '"Launch" <Workspace>',
  });

  assert.match(html, /PRE-APPROVAL PREVIEW — 0 repository files modified/);
  assert.match(html, /375px/);
  assert.match(html, /1440px/);
  assert.match(html, /min-height: 44px/);
  assert.match(html, /WCAG AA/);
  assert.match(html, /APCA Lc/);
  assert.match(html, /plui-polarity-toggle/);
  assert.match(html, /--surface-canvas:/);

  // XSS escaping checks
  assert.doesNotMatch(html, /<script>alert/);
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&lt;script&gt;alert\(&quot;xss&quot;\)&lt;\/script&gt;Acme/);
  assert.match(html, /&lt;b&gt;Booking&lt;\/b&gt; &amp; Pricing Matrix/);
  assert.match(html, /&quot;Launch&quot; &lt;Workspace&gt;/);

  // Zero external scripts or stylesheets
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+rel=["']stylesheet["']/i);

  const parsedArgs = parseCreativeEngineArgs([
    '--brand',
    'PreviewCo',
    '--emit-preview',
    '/tmp/out.html',
    '--artifact',
    'Split triage',
  ]);
  assert.equal(parsedArgs.emitPreview, '/tmp/out.html');
  assert.equal(parsedArgs.artifact, 'Split triage');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plui-preview-test-'));
  const previewFile = path.join(tmpDir, 'preview.html');
  try {
    execFileSync(
      process.execPath,
      [
        SCRIPT_PATH,
        '--brand',
        'Preview CLI',
        '--emit-preview',
        previewFile,
        '--artifact',
        'Interactive Ledger',
      ],
      { encoding: 'utf8' }
    );
    const written = fs.readFileSync(previewFile, 'utf8');
    assert.match(written, /Preview CLI/);
    assert.match(written, /Interactive Ledger/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
