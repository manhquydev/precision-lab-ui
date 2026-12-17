import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  DTCG_SCHEMA_URL,
  DTCG_RESOLVER_VERSION,
  DTCG_INPUT_FORMATS,
  resolveDtcgAliases,
  resolveDtcgResolver,
  compileDtcgTokens,
  diffDtcgContrast,
  parseTailwindConfigTokens,
  isTailwindConfigSource,
  runDtcgCompilerCli,
} from '../skills/precision-lab-ui/scripts/dtcg-compiler.mjs';

const COMPILER_SCRIPT_PATH = path.resolve('skills/precision-lab-ui/scripts/dtcg-compiler.mjs');

test('compileDtcgTokens emits Tailwind v4 @theme inline + light-dark() CSS by default and DESIGN.md', () => {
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
  assert.ok(res.outputs.css.includes('@theme inline {'));
  assert.ok(res.outputs.css.includes('color-scheme: light dark;'));
  assert.ok(res.outputs.css.includes('--brand-primary: light-dark(#0069FF, #3387FF);'));
  assert.ok(!res.outputs.css.includes('.dark, [data-theme="dark"]'));
  assert.equal(res.outputs.dtcg.$schema, DTCG_SCHEMA_URL);
  assert.ok(res.outputs.designMd.includes('# Acme Cloud — DESIGN.md'));
});

test('compileDtcgTokens supports legacyThemeSyntax: true for classic :root / .dark CSS', () => {
  const res = compileDtcgTokens({
    inputFormat: 'dtcg',
    content: {
      color: {
        light: {
          brandPrimary: { $value: '#0069FF', $type: 'color' },
        },
        dark: {
          brandPrimary: { $value: '#3387FF', $type: 'color' },
        },
      },
    },
    brand: 'Legacy Lab',
    outputFormats: ['css'],
    legacyThemeSyntax: true,
  });

  assert.ok(res.outputs.css.includes('@theme {'));
  assert.ok(!res.outputs.css.includes('@theme inline {'));
  assert.ok(res.outputs.css.includes(':root, [data-theme="light"] {'));
  assert.ok(res.outputs.css.includes('.dark, [data-theme="dark"] {'));
  assert.ok(res.outputs.css.includes('--brand-primary: #0069FF;'));
  assert.ok(res.outputs.css.includes('--brand-primary: #3387FF;'));
});

test('compileDtcgTokens round-trips @theme inline + light-dark() CSS (including oklch()) back to DTCG JSON', () => {
  const cssInput = `
    :root {
      color-scheme: light dark;
      --surface-canvas: light-dark(#ffffff, #09090b);
      --text-primary: light-dark(#09090b, #fafafa);
      --brand-primary: light-dark(oklch(0.55 0.22 255), #3387ff);
      --brand-foreground: light-dark(#ffffff, #09090b);
    }
    @theme inline {
      --color-surface-canvas: var(--surface-canvas);
      --color-brand-primary: var(--brand-primary);
    }
  `;

  const res = compileDtcgTokens({
    inputFormat: 'css',
    content: cssInput,
    brand: 'RoundTrip Lab',
    outputFormats: ['dtcg', 'css'],
  });

  assert.equal(res.outputs.dtcg.$schema, DTCG_SCHEMA_URL);
  assert.equal(res.outputs.dtcg.color.light.canvas.$value, '#FFFFFF');
  assert.equal(res.outputs.dtcg.color.dark.canvas.$value, '#09090B');
  assert.match(res.outputs.dtcg.color.light.brandPrimary.$value, /^#[0-9A-F]{6}$/);
  assert.equal(res.outputs.dtcg.color.dark.brandPrimary.$value, '#3387FF');
  assert.ok(res.outputs.css.includes('@theme inline {'));
});

test('compileDtcgTokens parses legacy CSS (including oklch()) and compiles back to DTCG JSON', () => {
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

test('resolveDtcgAliases resolves transitive {token.path} aliases, DTCG 2025.10 color objects, and $root tokens', () => {
  const tree = {
    palette: {
      $type: 'color',
      blue: {
        $root: { $value: '#0069FF' },
        srgb: { $value: { colorSpace: 'srgb', components: [0.2, 0.529, 1], hex: '#3387FF' } },
      },
    },
    semantic: {
      accent: { $value: '{palette.blue}' },
      cta: { $value: '{semantic.accent}' },
      ctaDark: { $value: '{palette.blue.srgb}' },
    },
    border: {
      hairline: { $value: '1px solid {semantic.cta}', $type: 'border' },
    },
  };

  const resolved = resolveDtcgAliases(tree);
  assert.equal(resolved.semantic.accent.$value, '#0069FF');
  assert.equal(resolved.semantic.accent.$type, 'color');
  assert.equal(resolved.semantic.cta.$value, '#0069FF');
  assert.equal(resolved.semantic.cta.$type, 'color');
  assert.deepEqual(resolved.semantic.ctaDark.$value, {
    colorSpace: 'srgb',
    components: [0.2, 0.529, 1],
    hex: '#3387FF',
  });
  assert.equal(resolved.border.hairline.$value, '1px solid #0069FF');
});

test('resolveDtcgAliases detects cycles deterministically and names the cycle path', () => {
  const selfCycle = {
    color: {
      loop: { $value: '{color.loop}', $type: 'color' },
    },
  };
  assert.throws(
    () => resolveDtcgAliases(selfCycle),
    /Circular token alias detected: color\.loop -> color\.loop/
  );

  const cycleA = {
    tokens: {
      c: { $value: '{tokens.a}' },
      b: { $value: '{tokens.c}' },
      a: { $value: '{tokens.b}' },
    },
  };
  const cycleB = {
    tokens: {
      a: { $value: '{tokens.b}' },
      b: { $value: '{tokens.c}' },
      c: { $value: '{tokens.a}' },
    },
  };

  let errA;
  let errB;
  assert.throws(() => resolveDtcgAliases(cycleA), (err) => {
    errA = err.message;
    return /Circular token alias detected: tokens\.a -> tokens\.b -> tokens\.c -> tokens\.a/.test(err.message);
  });
  assert.throws(() => resolveDtcgAliases(cycleB), (err) => {
    errB = err.message;
    return true;
  });
  assert.equal(errA, errB);
});

test('resolveDtcgResolver applies W3C DTCG 2025.10 sets, modifiers, and resolutionOrder', () => {
  const resolver = {
    version: DTCG_RESOLVER_VERSION,
    sets: {
      primitives: {
        sources: [
          {
            palette: {
              ink: { $value: '#09090B', $type: 'color' },
              paper: { $value: '#FFFFFF', $type: 'color' },
              blueLight: { $value: '#0069FF', $type: 'color' },
              blueDark: { $value: '#3387FF', $type: 'color' },
            },
            radius: {
              md: { $value: '0.5rem', $type: 'dimension' },
            },
          },
        ],
      },
      semanticBase: {
        sources: [
          { $ref: '#/sets/primitives' },
          {
            color: {
              canvas: { $value: '{palette.paper}', $type: 'color' },
              text: { $value: '{palette.ink}', $type: 'color' },
              brandPrimary: { $value: '{palette.blueLight}', $type: 'color' },
            },
          },
        ],
      },
    },
    modifiers: {
      theme: {
        default: 'light',
        contexts: {
          light: [
            {
              color: {
                brandForeground: { $value: '#FFFFFF', $type: 'color' },
              },
            },
          ],
          dark: [
            {
              color: {
                canvas: { $value: '{palette.ink}', $type: 'color' },
                text: { $value: '{palette.paper}', $type: 'color' },
                brandPrimary: { $value: '{palette.blueDark}', $type: 'color' },
                brandForeground: { $value: '#09090B', $type: 'color' },
              },
            },
          ],
        },
      },
    },
    resolutionOrder: [
      { $ref: '#/sets/semanticBase' },
      { $ref: '#/modifiers/theme' },
    ],
  };

  const defaultResolved = resolveDtcgResolver(resolver);
  assert.equal(defaultResolved.color.canvas.$value, '#FFFFFF');
  assert.equal(defaultResolved.color.brandPrimary.$value, '#0069FF');
  assert.equal(defaultResolved.color.brandForeground.$value, '#FFFFFF');

  const darkResolved = resolveDtcgResolver(resolver, { theme: 'dark' });
  assert.equal(darkResolved.color.canvas.$value, '#09090B');
  assert.equal(darkResolved.color.text.$value, '#FFFFFF');
  assert.equal(darkResolved.color.brandPrimary.$value, '#3387FF');
  assert.equal(darkResolved.color.brandForeground.$value, '#09090B');
  assert.equal(darkResolved.radius.md.$value, '0.5rem');
});

test('resolveDtcgResolver rejects modifier-to-modifier $ref, #/resolutionOrder $ref, and invalid inputs', () => {
  const modToMod = {
    version: '2025.10',
    modifiers: {
      a: {
        default: 'x',
        contexts: { x: [{ $ref: '#/modifiers/b' }] },
      },
      b: {
        default: 'y',
        contexts: { y: [{ color: { canvas: { $value: '#FFFFFF' } } }] },
      },
    },
    resolutionOrder: [{ $ref: '#/modifiers/a' }],
  };
  assert.throws(
    () => resolveDtcgResolver(modToMod),
    /modifier-to-modifier references are forbidden/
  );

  const refResolutionOrder = {
    version: '2025.10',
    sets: {
      base: {
        sources: [{ $ref: '#/resolutionOrder/1' }],
      },
    },
    resolutionOrder: [
      { $ref: '#/sets/base' },
      { sources: [{ color: { canvas: { $value: '#FFFFFF' } } }] },
    ],
  };
  assert.throws(
    () => resolveDtcgResolver(refResolutionOrder),
    /referencing #\/resolutionOrder is forbidden/
  );

  const missingSelection = {
    version: '2025.10',
    modifiers: {
      theme: {
        contexts: {
          light: [{ color: { canvas: { $value: '#FFFFFF' } } }],
        },
      },
    },
    resolutionOrder: [{ $ref: '#/modifiers/theme' }],
  };
  assert.throws(
    () => resolveDtcgResolver(missingSelection),
    /Missing selection for modifier "theme"/
  );

  assert.throws(
    () => resolveDtcgResolver({ version: '1.0', resolutionOrder: [] }),
    /Expected "2025.10"/
  );
});

test('resolveDtcgResolver resolves external $ref files when baseDir is provided', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dtcg-resolver-ext-'));
  try {
    fs.writeFileSync(
      path.join(tmpDir, 'base.tokens.json'),
      JSON.stringify({
        color: {
          light: {
            canvas: { $value: '#FFFFFF', $type: 'color' },
            text: { $value: '#09090B', $type: 'color' },
          },
        },
      }),
      'utf8'
    );

    const resolver = {
      version: '2025.10',
      sets: {
        core: {
          sources: [{ $ref: './base.tokens.json' }],
        },
      },
      resolutionOrder: [{ $ref: '#/sets/core' }],
    };

    const resolved = resolveDtcgResolver(resolver, {}, { baseDir: tmpDir });
    assert.equal(resolved.color.light.canvas.$value, '#FFFFFF');
    assert.equal(resolved.color.light.text.$value, '#09090B');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('compileDtcgTokens accepts inputFormat: "resolver" and resolverDoc directly', () => {
  const resolverDoc = {
    version: '2025.10',
    sets: {
      palette: {
        sources: [
          {
            brand: {
              lightPrimary: { $value: '#0069FF', $type: 'color' },
              darkPrimary: { $value: '#3387FF', $type: 'color' },
            },
          },
        ],
      },
    },
    modifiers: {
      theme: {
        default: 'light',
        contexts: {
          light: [
            {
              color: {
                canvas: { $value: '#FFFFFF', $type: 'color' },
                text: { $value: '#09090B', $type: 'color' },
                brandPrimary: { $value: '{brand.lightPrimary}', $type: 'color' },
                brandForeground: { $value: '#FFFFFF', $type: 'color' },
              },
            },
          ],
          dark: [
            {
              color: {
                canvas: { $value: '#09090B', $type: 'color' },
                text: { $value: '#FAFAFA', $type: 'color' },
                brandPrimary: { $value: '{brand.darkPrimary}', $type: 'color' },
                brandForeground: { $value: '#09090B', $type: 'color' },
              },
            },
          ],
        },
      },
    },
    resolutionOrder: [{ $ref: '#/sets/palette' }, { $ref: '#/modifiers/theme' }],
  };

  const res = compileDtcgTokens({
    resolverDoc,
    brand: 'Resolver Studio',
  });

  assert.equal(res.inputFormat, 'resolver');
  assert.equal(res.contrastReport.passed, true);
  assert.ok(res.outputs.css.includes('@theme inline {'));
  assert.ok(res.outputs.css.includes('--brand-primary: light-dark(#0069FF, #3387FF);'));
  assert.equal(res.outputs.dtcg.color.light.brandPrimary.$value, '#0069FF');
  assert.equal(res.outputs.dtcg.color.dark.brandPrimary.$value, '#3387FF');

  const explicitRes = compileDtcgTokens({
    inputFormat: 'resolver',
    content: JSON.stringify(resolverDoc),
    selection: { theme: 'dark' },
    brand: 'Resolver Dark',
  });
  assert.equal(explicitRes.outputs.dtcg.color.dark.brandPrimary.$value, '#3387FF');
  assert.equal(explicitRes.resolvedTokens.color.canvas.$value, '#09090B');
});

test('diffDtcgContrast reports contrast delta regressions and improvements accurately', () => {
  const beforeTokens = {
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
  };

  const regressedTokens = {
    color: {
      light: {
        canvas: { $value: '#FFFFFF', $type: 'color' },
        text: { $value: '#A1A1AA', $type: 'color' },
        brandPrimary: { $value: '#0052CC', $type: 'color' },
        brandForeground: { $value: '#FFFFFF', $type: 'color' },
      },
      dark: {
        canvas: { $value: '#09090B', $type: 'color' },
        text: { $value: '#FAFAFA', $type: 'color' },
        brandPrimary: { $value: '#3387FF', $type: 'color' },
        brandForeground: { $value: '#09090B', $type: 'color' },
      },
    },
  };

  const diff = diffDtcgContrast(beforeTokens, regressedTokens);
  assert.equal(diff.hasRegressions, true);
  assert.equal(diff.passed, false);
  assert.ok(diff.regressions.some((r) => r.polarity === 'light' && r.pair === 'text on canvas' && r.wcagDelta < 0));
  assert.ok(diff.improvements.some((i) => i.polarity === 'light' && i.pair === 'brandForeground on brandPrimary' && i.wcagDelta > 0));
  assert.match(diff.summary, /contrast regression/i);

  const cleanDiff = diffDtcgContrast(beforeTokens, beforeTokens);
  assert.equal(cleanDiff.hasRegressions, false);
  assert.equal(cleanDiff.passed, true);
  assert.equal(cleanDiff.regressions.length, 0);
});

test('CLI --diff compares token files and exits 1 on regressions, 0 when clean', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dtcg-diff-cli-'));
  try {
    const beforePath = path.join(tmpDir, 'before.tokens.json');
    const afterBadPath = path.join(tmpDir, 'after-bad.tokens.json');

    fs.writeFileSync(
      beforePath,
      JSON.stringify({
        color: {
          light: {
            canvas: { $value: '#FFFFFF', $type: 'color' },
            text: { $value: '#09090B', $type: 'color' },
          },
        },
      }),
      'utf8'
    );
    fs.writeFileSync(
      afterBadPath,
      JSON.stringify({
        color: {
          light: {
            canvas: { $value: '#FFFFFF', $type: 'color' },
            text: { $value: '#A1A1AA', $type: 'color' },
          },
        },
      }),
      'utf8'
    );

    const failRes = spawnSync(
      process.execPath,
      [COMPILER_SCRIPT_PATH, '--diff', beforePath, afterBadPath, '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(failRes.status, 1);
    const parsedFail = JSON.parse(failRes.stdout);
    assert.equal(parsedFail.hasRegressions, true);
    assert.ok(parsedFail.regressions.length >= 1);

    const passRes = spawnSync(
      process.execPath,
      [COMPILER_SCRIPT_PATH, '--diff', beforePath, beforePath],
      { encoding: 'utf8' }
    );
    assert.equal(passRes.status, 0);
    assert.match(passRes.stdout, /Status: PASS/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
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

test('compileDtcgTokens round-trips light-only and dark-only tokens with zero second-theme leak', () => {
  const lightOnlyInput = {
    $schema: DTCG_SCHEMA_URL,
    color: {
      light: {
        canvas: { $value: '#FFFFFF', $type: 'color' },
        text: { $value: '#09090B', $type: 'color' },
        brandPrimary: { $value: '#0069FF', $type: 'color' },
        brandForeground: { $value: '#FFFFFF', $type: 'color' },
      },
    },
  };

  const lightStep1 = compileDtcgTokens({
    inputFormat: 'dtcg',
    content: lightOnlyInput,
    brand: 'Daylight Only',
    outputFormats: ['css', 'dtcg', 'design-md'],
  });
  assert.equal(lightStep1.outputs.dtcg.color.dark, undefined);
  assert.ok(lightStep1.outputs.dtcg.color.light);
  assert.ok(lightStep1.outputs.css.includes('color-scheme: light;'));
  assert.ok(!lightStep1.outputs.css.includes('light-dark('));
  assert.ok(!lightStep1.outputs.css.includes('.dark'));
  assert.ok(lightStep1.outputs.designMd.includes('## Single-Polarity Token Matrix (Crisp Light)'));
  assert.ok(lightStep1.contrastReport.checks.every((c) => c.polarity === 'light'));
  assert.equal(lightStep1.contrastReport.checks.length, 4);

  const lightStep2 = compileDtcgTokens({
    inputFormat: 'css',
    content: lightStep1.outputs.css,
    brand: 'Daylight Only',
    outputFormats: ['design-md', 'dtcg'],
  });
  assert.equal(lightStep2.outputs.dtcg.color.dark, undefined);
  assert.ok(lightStep2.outputs.designMd.includes('## Single-Polarity Token Matrix (Crisp Light)'));

  const lightStep3 = compileDtcgTokens({
    inputFormat: 'design-md',
    content: lightStep2.outputs.designMd,
    brand: 'Daylight Only',
    outputFormats: ['dtcg'],
  });
  assert.equal(lightStep3.outputs.dtcg.color.dark, undefined);
  assert.equal(lightStep3.outputs.dtcg.color.light.brandPrimary.$value, '#0069FF');

  const darkOnlyInput = {
    $schema: DTCG_SCHEMA_URL,
    color: {
      dark: {
        canvas: { $value: '#09090B', $type: 'color' },
        text: { $value: '#FAFAFA', $type: 'color' },
        brandPrimary: { $value: '#F59E0B', $type: 'color' },
        brandForeground: { $value: '#09090B', $type: 'color' },
      },
    },
  };

  const darkStep1 = compileDtcgTokens({
    inputFormat: 'dtcg',
    content: darkOnlyInput,
    brand: 'Obsidian Only',
    outputFormats: ['css', 'dtcg', 'design-md'],
  });
  assert.equal(darkStep1.outputs.dtcg.color.light, undefined);
  assert.ok(darkStep1.outputs.dtcg.color.dark);
  assert.ok(darkStep1.outputs.css.includes('color-scheme: dark;'));
  assert.ok(!darkStep1.outputs.css.includes('light-dark('));
  assert.ok(!darkStep1.outputs.css.includes('.dark'));
  assert.ok(!darkStep1.outputs.css.includes('.light'));
  assert.ok(darkStep1.outputs.designMd.includes('## Single-Polarity Token Matrix (Obsidian Dark)'));
  assert.ok(darkStep1.contrastReport.checks.every((c) => c.polarity === 'dark'));
  assert.equal(darkStep1.contrastReport.checks.length, 4);

  const darkStep2 = compileDtcgTokens({
    inputFormat: 'css',
    content: darkStep1.outputs.css,
    brand: 'Obsidian Only',
    outputFormats: ['design-md', 'dtcg'],
  });
  assert.equal(darkStep2.outputs.dtcg.color.light, undefined);
  assert.ok(darkStep2.outputs.designMd.includes('## Single-Polarity Token Matrix (Obsidian Dark)'));

  const darkStep3 = compileDtcgTokens({
    inputFormat: 'design-md',
    content: darkStep2.outputs.designMd,
    brand: 'Obsidian Only',
    outputFormats: ['dtcg'],
  });
  assert.equal(darkStep3.outputs.dtcg.color.light, undefined);
  assert.equal(darkStep3.outputs.dtcg.color.dark.brandPrimary.$value, '#F59E0B');
});

test('compileDtcgTokens parses multi-pair bullet lines in DESIGN.md and diffDtcgContrast handles single-polarity', () => {
  const bulletMd = [
    '# Amber Night — DESIGN.md',
    '',
    '## Tokens',
    '- Dark canvas: #09090B, text: #FAFAFA, primary: #F59E0B, secondary: #FB7185',
  ].join('\n');

  const compiled = compileDtcgTokens({
    inputFormat: 'design-md',
    content: bulletMd,
    brand: 'Amber Night',
    outputFormats: ['dtcg', 'css'],
  });
  assert.equal(compiled.outputs.dtcg.color.light, undefined);
  assert.equal(compiled.outputs.dtcg.color.dark.canvas.$value, '#09090B');
  assert.equal(compiled.outputs.dtcg.color.dark.text.$value, '#FAFAFA');
  assert.equal(compiled.outputs.dtcg.color.dark.brandPrimary.$value, '#F59E0B');
  assert.equal(compiled.outputs.dtcg.color.dark.brandSecondary.$value, '#FB7185');
  assert.ok(compiled.outputs.css.includes('color-scheme: dark;'));

  const regressedMd = [
    '# Amber Night — DESIGN.md',
    '- Dark canvas: #09090B, text: #27272A, primary: #F59E0B',
  ].join('\n');
  const diff = diffDtcgContrast(bulletMd, regressedMd);
  assert.equal(diff.hasRegressions, true);
  assert.equal(diff.deltas.length, 4);
  assert.ok(diff.regressions.some((r) => r.polarity === 'dark' && r.pair === 'text on canvas'));
});

test('compileDtcgTokens ingests dual-polarity and single-polarity shadcn bare-HSL & hsl() globals.css and emits shadcnCompat bridge', () => {
  const shadcnDualCss = `
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: hsl(0, 0%, 100%);
  --popover: hsl(0deg 0% 100% / 1);
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96.1%;
  --muted: 210 40% 96.1%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --radius: 0.5rem;
}
.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: hsla(222.2, 84%, 4.9%, 1);
  --primary: 217.2 91.2% 59.8%;
  --primary-foreground: 222.2 47.4% 11.2%;
  --secondary: 217.2 32.6% 17.5%;
  --muted: 217.2 32.6% 17.5%;
  --border: 217.2 32.6% 17.5%;
}`;

  const dualResult = compileDtcgTokens({
    inputFormat: 'css',
    content: shadcnDualCss,
    brand: 'Shadcn Dual',
    outputFormats: ['css', 'dtcg'],
    shadcnCompat: true,
  });

  assert.equal(dualResult.outputs.dtcg.color.light.canvas.$value, '#FFFFFF');
  assert.equal(dualResult.outputs.dtcg.color.light.text.$value, '#020817');
  assert.equal(dualResult.outputs.dtcg.color.light.brandPrimary.$value, '#2563EB');
  assert.equal(dualResult.outputs.dtcg.color.light.brandSecondary.$value, '#2563EB');
  assert.equal(dualResult.outputs.dtcg.color.dark.canvas.$value, '#020817');
  assert.equal(dualResult.outputs.dtcg.color.dark.text.$value, '#F8FAFC');
  assert.equal(dualResult.outputs.dtcg.radius.md.$value, '0.5rem');
  assert.equal(dualResult.contrastReport.passed, true);

  assert.ok(dualResult.outputs.css.includes('/* shadcn/ui & Radix Compatibility Bridge */'));
  assert.ok(dualResult.outputs.css.includes('--background: var(--surface-canvas);'));
  assert.ok(dualResult.outputs.css.includes('--radius: 0.5rem;'));
  assert.ok(dualResult.outputs.css.includes('--color-background: var(--background);'));
  assert.ok(dualResult.outputs.css.includes('--color-primary-foreground: var(--primary-foreground);'));

  const shadcnSingleCss = `
:root {
  --surface-canvas: #FAFAFA;
  --background: 222.2 84% 4.9%;
  --foreground: hsl(222.2 84% 4.9% / 0.95);
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
}`;

  const singleResult = compileDtcgTokens({
    inputFormat: 'css',
    content: shadcnSingleCss,
    brand: 'Shadcn Single',
    outputFormats: ['dtcg'],
  });
  assert.equal(singleResult.outputs.dtcg.color.dark, undefined);
  assert.equal(singleResult.outputs.dtcg.color.light.canvas.$value, '#FAFAFA');
  assert.equal(singleResult.outputs.dtcg.color.light.text.$value, '#020817');
  assert.equal(singleResult.outputs.dtcg.color.light.brandSecondary.$value, '#2563EB');
});

test('parseTailwindConfigTokens statically parses theme.colors, extend.colors, shade maps, and multi-format colors with zero eval', () => {
  assert.ok(DTCG_INPUT_FORMATS.includes('tailwind-config'));

  const adversarialConfig = `
    // Top-level adversarial helper that MUST NEVER execute
    function dangerousHelper() {
      process.exit(1);
      throw new Error('Must never execute!');
    }
    const nope = (() => { throw new Error('IIFE must never execute'); });

    /** @type {import('tailwindcss').Config} */
    module.exports = {
      darkMode: 'class',
      content: ['./src/**/*.{ts,tsx}'],
      theme: {
        colors: {
          __proto__: { polluted: '#FF0000' },
          constructor: '#FF0000',
          prototype: '#FF0000',
          brand: {
            DEFAULT: '#111111', // overridden by extend.colors.brand.DEFAULT
            400: '#4D9AFF',
          },
          background: 'rgb(255, 255, 255)',
          foreground: 'hsl(240, 10%, 3.9%)',
          muted: 'oklch(0.92 0.01 240)',
        },
        extend: {
          colors: {
            brand: {
              DEFAULT: '#0069FF',
              500: '#0069FF',
            },
            secondary: '221.2 83.2% 53.3%',
            card: '#F4F4F5',
            border: '#E4E4E7',
          },
        },
      },
    };
  `;

  assert.equal(isTailwindConfigSource(adversarialConfig), true);
  assert.equal(isTailwindConfigSource(':root { --primary: #0069FF; }'), false);
  assert.equal(isTailwindConfigSource('{"color": {"brand": "#0069FF"}}'), false);

  const parsed = parseTailwindConfigTokens(adversarialConfig);
  assert.equal(parsed.polarity, 'light-only');
  assert.equal(parsed.light.brandPrimary, '#0069FF');
  assert.equal(parsed.light.brandSecondary, '#2563EB');
  assert.equal(parsed.light.canvas, '#FFFFFF');
  assert.equal(parsed.light.text, '#09090B');
  assert.equal(parsed.light.elevated, '#F4F4F5');
  assert.equal(parsed.light.border, '#E4E4E7');
  assert.ok(parsed.light.muted && /^#[0-9A-F]{6}$/.test(parsed.light.muted));
  assert.equal(parsed.extractedColors['brand.400'], '#4D9AFF');
  assert.equal(Object.prototype.polluted, undefined);

  const compiled = compileDtcgTokens({
    inputFormat: 'tailwind-config',
    content: adversarialConfig,
    brand: 'Adversarial Brand',
    outputFormats: ['css', 'dtcg', 'design-md'],
  });
  assert.equal(compiled.inputFormat, 'tailwind-config');
  assert.equal(compiled.outputs.dtcg.color.light.brandPrimary.$value, '#0069FF');
  assert.equal(compiled.outputs.dtcg.color.dark, undefined);
  assert.ok(compiled.outputs.css.includes('--brand-primary: #0069FF;'));
});

test('parseTailwindConfigTokens infers dark-only and dual polarity and CLI auto-detects tailwind.config.ts', () => {
  const darkOnlyConfig = `
    export default {
      theme: {
        colors: {
          background: '#09090B',
          foreground: '#FAFAFA',
          primary: '#38BDF8',
        },
      },
    } satisfies Config;
  `;
  const darkParsed = parseTailwindConfigTokens(darkOnlyConfig);
  assert.equal(darkParsed.polarity, 'dark-only');
  assert.equal(darkParsed.dark.canvas, '#09090B');
  assert.equal(darkParsed.dark.brandPrimary, '#38BDF8');

  const dualConfig = `
    export default {
      theme: {
        colors: {
          background: '#FFFFFF',
          foreground: '#09090B',
          primary: '#0069FF',
          dark: {
            background: '#09090B',
            foreground: '#FAFAFA',
            primary: '#60A5FA',
          },
        },
      },
    };
  `;
  const dualParsed = parseTailwindConfigTokens(dualConfig);
  assert.equal(dualParsed.polarity, 'dual');
  assert.equal(dualParsed.light.brandPrimary, '#0069FF');
  assert.equal(dualParsed.dark.brandPrimary, '#60A5FA');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plui-tw-cli-'));
  try {
    const cfgPath = path.join(tmpDir, 'tailwind.config.ts');
    const outPath = path.join(tmpDir, 'tokens.css');
    fs.writeFileSync(cfgPath, dualConfig, 'utf8');
    const cliRes = runDtcgCompilerCli(['--input', cfgPath, '--out', outPath]);
    assert.equal(cliRes.exitCode, 0);
    assert.equal(cliRes.result.inputFormat, 'tailwind-config');
    const emitted = fs.readFileSync(outPath, 'utf8');
    assert.ok(emitted.includes('light-dark(#0069FF, #60A5FA)'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('compileDtcgTokens compiles web-source into css, dtcg, and design-md', () => {
  assert.ok(DTCG_INPUT_FORMATS.includes('web-source'));
  const html = `<!doctype html>
  <html>
    <head>
      <title>Signal Forge</title>
      <meta name="theme-color" content="#2563EB" />
      <style>
        :root {
          --surface-canvas: #FFFFFF;
          --text-primary: #09090B;
          --brand-secondary: #047857;
        }
        .dark {
          --surface-canvas: #09090B;
          --text-primary: #FAFAFA;
          --brand-primary: #60A5FA;
          --brand-secondary: #34D399;
        }
      </style>
    </head>
    <body></body>
  </html>`;

  const res = compileDtcgTokens({
    inputFormat: 'web-source',
    content: html,
    outputFormats: ['css', 'dtcg', 'design-md'],
  });

  assert.equal(res.brand, 'Signal Forge');
  assert.equal(res.inputFormat, 'web-source');
  assert.equal(res.contrastReport.passed, true);
  assert.ok(res.outputs.css.includes('light-dark(#2563EB, #60A5FA)'));
  assert.equal(res.outputs.dtcg.color.light.brandPrimary.$value, '#2563EB');
  assert.ok(res.outputs.designMd.includes('# Signal Forge — DESIGN.md'));
});

test('runDtcgCompilerCli supports --input-format auto for .html web-source and rejects invalid --format with guidance', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plui-b6-cli-'));
  try {
    const htmlPath = path.join(tmpDir, 'landing.html');
    const cssPath = path.join(tmpDir, 'tokens.css');
    fs.writeFileSync(
      htmlPath,
      '<!doctype html><html><head><title>Auto Html</title><style>:root{--brand-primary:#2563EB;--surface-canvas:#FFFFFF;--text-primary:#09090B;}</style></head><body></body></html>',
      'utf8'
    );
    fs.writeFileSync(cssPath, ':root { --brand-primary: #2563EB; }', 'utf8');

    const autoRes = runDtcgCompilerCli(['--input', htmlPath, '--input-format', 'auto']);
    assert.equal(autoRes.exitCode, 0);
    assert.equal(autoRes.result.inputFormat, 'web-source');
    assert.equal(autoRes.result.brand, 'Auto Html');

    assert.throws(
      () => runDtcgCompilerCli(['--input', cssPath, '--format', 'tailwind-config']),
      /Invalid --format "tailwind-config".*--input-format.*--output-format/
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('dtcg-compiler.mjs and creative-engine.mjs execute when invoked via symlinks and creative-engine supports --out and rejects unknown flags', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plui-symlink-cli-'));
  try {
    const dtcgLink = path.join(tmpDir, 'dtcg-bin.mjs');
    const creativeLink = path.join(tmpDir, 'creative-bin.mjs');
    fs.symlinkSync(COMPILER_SCRIPT_PATH, dtcgLink);
    fs.symlinkSync(path.resolve('skills/precision-lab-ui/scripts/creative-engine.mjs'), creativeLink);

    const dtcgHelp = spawnSync('node', [dtcgLink, '--help'], { encoding: 'utf8' });
    assert.equal(dtcgHelp.status, 0);
    assert.ok(dtcgHelp.stdout.includes('Usage: dtcg-compiler.mjs'));
    assert.ok(dtcgHelp.stdout.includes('auto |'));
    assert.ok(dtcgHelp.stdout.includes('web-source'));

    const creativeOut = path.join(tmpDir, 'direction.json');
    const creativeRun = spawnSync('node', [creativeLink, '--brand', 'Symlink Brand', '--out', creativeOut], {
      encoding: 'utf8',
    });
    assert.equal(creativeRun.status, 0);
    const written = JSON.parse(fs.readFileSync(creativeOut, 'utf8'));
    assert.equal(written.direction.brand, 'Symlink Brand');

    const creativeBadFlag = spawnSync('node', [creativeLink, '--bogus-flag'], { encoding: 'utf8' });
    assert.equal(creativeBadFlag.status, 1);
    assert.ok(creativeBadFlag.stderr.includes('Unknown option: --bogus-flag'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
