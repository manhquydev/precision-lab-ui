import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DTCG_SCHEMA_URL,
  compileDtcgTokens,
} from '../skills/precision-lab-ui/scripts/dtcg-compiler.mjs';

test('compileDtcgTokens compiles W3C DTCG JSON to Tailwind v4 @theme CSS and DESIGN.md', () => {
  const dtcgInput = JSON.stringify({
    $schema: DTCG_SCHEMA_URL,
    color: {
      light: {
        canvas: { $value: '#FFFFFF', $type: 'color' },
        text: { $value: '#09090B', $type: 'color' },
        brandPrimary: { $value: '#0069FF', $type: 'color' },
        brandForeground: { $value: '#FFFFFF', $type: 'color' },
      },
      dark: {
        canvas: { $value: '#09090B', $type: 'color' },
        text: { $value: '#FAFAFA', $type: 'color' },
        brandPrimary: { $value: '#3387FF', $type: 'color' },
        brandForeground: { $value: '#09090B', $type: 'color' },
      },
    },
  });

  const res = compileDtcgTokens({
    inputFormat: 'dtcg',
    content: dtcgInput,
    brand: 'Acme Cloud',
    outputFormats: ['css', 'dtcg', 'design-md'],
  });

  assert.equal(res.brand, 'Acme Cloud');
  assert.equal(res.contrastReport.passed, true);
  assert.ok(res.contrastReport.checks.length >= 8);
  assert.ok(res.outputs.css.includes('@theme {'));
  assert.ok(res.outputs.css.includes('--brand-primary: #0069FF;'));
  assert.ok(res.outputs.css.includes('--brand-primary: #3387FF;'));
  assert.equal(res.outputs.dtcg.$schema, DTCG_SCHEMA_URL);
  assert.ok(res.outputs.designMd.includes('# Acme Cloud — DESIGN.md'));
});

test('compileDtcgTokens parses CSS (including oklch()) and compiles back to DTCG JSON', () => {
  const cssInput = `
    :root {
      --surface-canvas: #ffffff;
      --text-primary: #09090b;
      --brand-primary: oklch(0.55 0.22 255);
      --brand-foreground: #ffffff;
    }
    .dark {
      --surface-canvas: #09090b;
      --text-primary: #fafafa;
      --brand-primary: #3387ff;
      --brand-foreground: #09090b;
    }
  `;

  const res = compileDtcgTokens({
    inputFormat: 'css',
    content: cssInput,
    brand: 'OKLCH Lab',
    outputFormats: ['dtcg', 'css'],
  });

  assert.equal(res.outputs.dtcg.$schema, DTCG_SCHEMA_URL);
  assert.match(res.outputs.dtcg.color.light.brandPrimary.$value, /^#[0-9A-F]{6}$/);
  assert.equal(res.outputs.dtcg.color.dark.brandPrimary.$value, '#3387FF');
  assert.equal(res.outputs.designMd, undefined);
});

test('compileDtcgTokens parses DESIGN.md table and flags low-contrast pairs in contrastReport', () => {
  const designMdInput = `
# Low Contrast Brand — DESIGN.md

| Token | Crisp Light | Obsidian Dark |
| :--- | :--- | :--- |
| \`--surface-canvas\` | \`#FFFFFF\` | \`#09090B\` |
| \`--text-primary\` | \`#A1A1AA\` | \`#FAFAFA\` |
| \`--brand-primary\` | \`#0069FF\` | \`#3387FF\` |
| \`--brand-foreground\` | \`#FFFFFF\` | \`#09090B\` |
`;

  const res = compileDtcgTokens({
    inputFormat: 'design-md',
    content: designMdInput,
    brand: 'Low Contrast Brand',
  });

  assert.equal(res.contrastReport.passed, false);
  const failed = res.contrastReport.checks.filter((c) => !c.wcagAA);
  assert.ok(failed.length >= 1);
  assert.equal(failed[0].polarity, 'light');
  assert.ok(res.outputs.designMd.includes('AA Fail'));
});

test('compileDtcgTokens rejects invalid inputFormat or outputFormats', () => {
  assert.throws(
    () => compileDtcgTokens({ inputFormat: 'yaml', content: '' }),
    /Unsupported inputFormat/
  );
  assert.throws(
    () => compileDtcgTokens({ inputFormat: 'css', content: ':root {}', outputFormats: ['scss'] }),
    /Unsupported outputFormat/
  );
});
