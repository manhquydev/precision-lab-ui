#!/usr/bin/env node
import {
  normalizeHex,
  contrastRatio,
  apcaContrast,
  resolveTokens,
  pickReadableForeground,
  pickGradientForeground,
} from './init-tokens.mjs';
import { oklchToHex } from './creative-engine.mjs';

export const DTCG_SCHEMA_URL = 'https://tr.designtokens.org/format/';
export const DTCG_INPUT_FORMATS = ['dtcg', 'css', 'design-md'];
export const DTCG_OUTPUT_FORMATS = ['css', 'dtcg', 'design-md'];

const DEFAULT_SURFACE_LIGHT = {
  canvas: '#FFFFFF',
  elevated: '#F4F4F5',
  muted: '#E4E4E7',
  text: '#09090B',
  border: '#E4E4E7',
};

const DEFAULT_SURFACE_DARK = {
  canvas: '#09090B',
  elevated: '#111114',
  muted: '#18181B',
  text: '#FAFAFA',
  border: '#27272A',
};

function parseColorValue(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/!important/gi, '').replace(/[`'"]/g, '').trim();
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(cleaned)) {
    return normalizeHex(cleaned);
  }
  const oklchMatch = cleaned.match(
    /^oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)$/i
  );
  if (oklchMatch) {
    const rawL = oklchMatch[1];
    const L = rawL.endsWith('%') ? parseFloat(rawL) / 100 : parseFloat(rawL);
    const C = parseFloat(oklchMatch[2]);
    const H = parseFloat(oklchMatch[3]);
    if (Number.isFinite(L) && Number.isFinite(C) && Number.isFinite(H)) {
      return oklchToHex(L, C, H);
    }
  }
  return null;
}

function createBaseModel(brand = 'Precision Lab') {
  const base = resolveTokens({ preset: 'a4-duo', brand });
  return {
    brand,
    light: {
      ...DEFAULT_SURFACE_LIGHT,
      brandPrimary: base.primary,
      brandSecondary: base.secondary,
      brandForeground: base.primaryForeground,
      onBrandGradient: base.onBrandGradient,
    },
    dark: {
      ...DEFAULT_SURFACE_DARK,
      brandPrimary: base.primaryDark,
      brandSecondary: base.secondaryDark,
      brandForeground: base.primaryDarkForeground,
      onBrandGradient: base.onBrandGradientDark,
    },
    radius: { sm: '0.375rem', md: '0.5rem', lg: '0.75rem' },
    typography: {
      display: "'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
    },
  };
}

function parseDtcgInput(content, model) {
  const doc = typeof content === 'string' ? JSON.parse(content) : content;
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    throw new Error('DTCG input must be a JSON object.');
  }

  const mapColorGroup = (group, target) => {
    if (!group || typeof group !== 'object') return;
    const keys = [
      'canvas',
      'elevated',
      'muted',
      'text',
      'border',
      'brandPrimary',
      'brandSecondary',
      'brandForeground',
      'onBrandGradient',
    ];
    for (const k of keys) {
      const entry = group[k];
      const rawVal = entry && typeof entry === 'object' ? entry.$value : entry;
      const hex = parseColorValue(rawVal);
      if (hex) target[k] = hex;
    }
  };

  if (doc.color && typeof doc.color === 'object') {
    mapColorGroup(doc.color.light, model.light);
    mapColorGroup(doc.color.dark, model.dark);
  }

  if (doc.radius && typeof doc.radius === 'object') {
    for (const k of ['sm', 'md', 'lg']) {
      const entry = doc.radius[k];
      const val = entry && typeof entry === 'object' ? entry.$value : entry;
      if (typeof val === 'string' && val.trim()) model.radius[k] = val.trim();
    }
  }

  if (doc.typography && typeof doc.typography === 'object') {
    for (const k of ['display', 'body', 'mono']) {
      const entry = doc.typography[k];
      const val = entry && typeof entry === 'object' ? entry.$value : entry;
      if (typeof val === 'string' && val.trim()) model.typography[k] = val.trim();
    }
  }
}

const CSS_VAR_TO_KEY = {
  '--surface-canvas': 'canvas',
  '--color-surface-canvas': 'canvas',
  '--surface-elevated': 'elevated',
  '--color-surface-elevated': 'elevated',
  '--surface-muted': 'muted',
  '--color-surface-muted': 'muted',
  '--text-primary': 'text',
  '--color-text-primary': 'text',
  '--border-hairline': 'border',
  '--color-border-hairline': 'border',
  '--brand-primary': 'brandPrimary',
  '--color-brand-primary': 'brandPrimary',
  '--brand-secondary': 'brandSecondary',
  '--color-brand-secondary': 'brandSecondary',
  '--brand-foreground': 'brandForeground',
  '--color-brand-foreground': 'brandForeground',
  '--on-brand-gradient': 'onBrandGradient',
  '--color-on-brand-gradient': 'onBrandGradient',
};

function parseCssInput(content, model) {
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('CSS input must be a non-empty string.');
  }
  const stripped = content.replace(/\/\*[\s\S]*?\*\//g, '');
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  while ((match = blockRe.exec(stripped)) !== null) {
    const selector = match[1].trim().toLowerCase();
    const body = match[2];
    const isDark =
      selector.includes('.dark') ||
      selector.includes('data-theme="dark"') ||
      selector.includes("data-theme='dark'");
    const isLight =
      selector.includes('.light') ||
      selector.includes('data-theme="light"') ||
      selector.includes("data-theme='light'") ||
      selector.includes(':root');
    const isTheme = selector.startsWith('@theme');

    for (const decl of body.split(';')) {
      const colonIdx = decl.indexOf(':');
      if (colonIdx === -1) continue;
      const prop = decl.slice(0, colonIdx).trim();
      const val = decl.slice(colonIdx + 1).trim();
      if (!prop.startsWith('--') || !val) continue;

      if (prop === '--radius-sm' || prop === '--radius-md' || prop === '--radius-lg') {
        model.radius[prop.slice('--radius-'.length)] = val;
        continue;
      }
      if (prop === '--font-display' || prop === '--font-body' || prop === '--font-mono') {
        model.typography[prop.slice('--font-'.length)] = val;
        continue;
      }

      const key = CSS_VAR_TO_KEY[prop];
      if (!key) continue;
      const hex = parseColorValue(val);
      if (!hex) continue;

      if (isDark && !isLight) {
        model.dark[key] = hex;
      } else if (isLight || isTheme) {
        model.light[key] = hex;
      }
    }
  }
}

function parseDesignMdInput(content, model) {
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('DESIGN.md input must be a non-empty string.');
  }
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    if (!line.trim().startsWith('|')) continue;
    const cells = line
      .split('|')
      .map((c) => c.trim())
      .filter(Boolean);
    if (cells.length < 3) continue;
    const tokenName = cells[0].replace(/[`*]/g, '').trim();
    const key = CSS_VAR_TO_KEY[tokenName];
    if (!key) continue;
    const lightHex = parseColorValue(cells[1]);
    const darkHex = parseColorValue(cells[2]);
    if (lightHex) model.light[key] = lightHex;
    if (darkHex) model.dark[key] = darkHex;
  }
}

function evaluateContrast(model) {
  const checks = [];
  for (const [polarity, palette] of [
    ['light', model.light],
    ['dark', model.dark],
  ]) {
    const pairs = [
      ['text on canvas', palette.text, palette.canvas],
      ['text on elevated', palette.text, palette.elevated],
      ['brandForeground on brandPrimary', palette.brandForeground, palette.brandPrimary],
      ['onBrandGradient on brandPrimary', palette.onBrandGradient, palette.brandPrimary],
    ];
    for (const [pair, fg, bg] of pairs) {
      const wcagRatio = Number(contrastRatio(fg, bg).toFixed(2));
      const apcaLc = Math.round(Math.abs(apcaContrast(fg, bg)));
      checks.push({
        polarity,
        pair,
        fg,
        bg,
        wcagRatio,
        wcagAA: wcagRatio >= 4.5,
        apcaLc,
      });
    }
  }
  return {
    passed: checks.every((c) => c.wcagAA),
    checks,
  };
}

function emitTailwindCss(model) {
  return [
    `/* Precision Lab UI — Tailwind v4 @theme & Dual-Polarity Tokens (${model.brand}) */`,
    `@theme {`,
    `  --color-surface-canvas: var(--surface-canvas);`,
    `  --color-surface-elevated: var(--surface-elevated);`,
    `  --color-surface-muted: var(--surface-muted);`,
    `  --color-text-primary: var(--text-primary);`,
    `  --color-border-hairline: var(--border-hairline);`,
    `  --color-brand-primary: var(--brand-primary);`,
    `  --color-brand-secondary: var(--brand-secondary);`,
    `  --color-brand-foreground: var(--brand-foreground);`,
    `  --color-on-brand-gradient: var(--on-brand-gradient);`,
    `  --radius-sm: ${model.radius.sm};`,
    `  --radius-md: ${model.radius.md};`,
    `  --radius-lg: ${model.radius.lg};`,
    `  --font-display: ${model.typography.display};`,
    `  --font-body: ${model.typography.body};`,
    `  --font-mono: ${model.typography.mono};`,
    `}`,
    ``,
    `:root, [data-theme="light"] {`,
    `  --surface-canvas: ${model.light.canvas};`,
    `  --surface-elevated: ${model.light.elevated};`,
    `  --surface-muted: ${model.light.muted};`,
    `  --text-primary: ${model.light.text};`,
    `  --border-hairline: ${model.light.border};`,
    `  --brand-primary: ${model.light.brandPrimary};`,
    `  --brand-secondary: ${model.light.brandSecondary};`,
    `  --brand-foreground: ${model.light.brandForeground};`,
    `  --on-brand-gradient: ${model.light.onBrandGradient};`,
    `}`,
    ``,
    `.dark, [data-theme="dark"] {`,
    `  --surface-canvas: ${model.dark.canvas};`,
    `  --surface-elevated: ${model.dark.elevated};`,
    `  --surface-muted: ${model.dark.muted};`,
    `  --text-primary: ${model.dark.text};`,
    `  --border-hairline: ${model.dark.border};`,
    `  --brand-primary: ${model.dark.brandPrimary};`,
    `  --brand-secondary: ${model.dark.brandSecondary};`,
    `  --brand-foreground: ${model.dark.brandForeground};`,
    `  --on-brand-gradient: ${model.dark.onBrandGradient};`,
    `}`,
  ].join('\n');
}

function emitDtcgJson(model) {
  return {
    $schema: DTCG_SCHEMA_URL,
    $description: `${model.brand} — W3C DTCG 2025.10 Dual-Polarity Design Tokens`,
    color: {
      light: {
        canvas: { $value: model.light.canvas, $type: 'color', $description: 'Light mode page canvas' },
        elevated: { $value: model.light.elevated, $type: 'color', $description: 'Light mode elevated surface' },
        muted: { $value: model.light.muted, $type: 'color', $description: 'Light mode muted surface' },
        text: { $value: model.light.text, $type: 'color', $description: 'Light mode primary text' },
        border: { $value: model.light.border, $type: 'color', $description: 'Light mode hairline border' },
        brandPrimary: { $value: model.light.brandPrimary, $type: 'color', $description: 'Light mode brand primary' },
        brandSecondary: { $value: model.light.brandSecondary, $type: 'color', $description: 'Light mode brand secondary' },
        brandForeground: { $value: model.light.brandForeground, $type: 'color', $description: 'Ink on light primary' },
        onBrandGradient: { $value: model.light.onBrandGradient, $type: 'color', $description: 'Ink on light gradient' },
      },
      dark: {
        canvas: { $value: model.dark.canvas, $type: 'color', $description: 'Dark mode page canvas' },
        elevated: { $value: model.dark.elevated, $type: 'color', $description: 'Dark mode elevated surface' },
        muted: { $value: model.dark.muted, $type: 'color', $description: 'Dark mode muted surface' },
        text: { $value: model.dark.text, $type: 'color', $description: 'Dark mode primary text' },
        border: { $value: model.dark.border, $type: 'color', $description: 'Dark mode hairline border' },
        brandPrimary: { $value: model.dark.brandPrimary, $type: 'color', $description: 'Dark mode brand primary' },
        brandSecondary: { $value: model.dark.brandSecondary, $type: 'color', $description: 'Dark mode brand secondary' },
        brandForeground: { $value: model.dark.brandForeground, $type: 'color', $description: 'Ink on dark primary' },
        onBrandGradient: { $value: model.dark.onBrandGradient, $type: 'color', $description: 'Ink on dark gradient' },
      },
    },
    radius: {
      sm: { $value: model.radius.sm, $type: 'dimension' },
      md: { $value: model.radius.md, $type: 'dimension' },
      lg: { $value: model.radius.lg, $type: 'dimension' },
    },
    typography: {
      display: { $value: model.typography.display, $type: 'fontFamily' },
      body: { $value: model.typography.body, $type: 'fontFamily' },
      mono: { $value: model.typography.mono, $type: 'fontFamily' },
    },
  };
}

function emitDesignMd(model, contrastReport) {
  const rows = [
    ['--surface-canvas', model.light.canvas, model.dark.canvas],
    ['--surface-elevated', model.light.elevated, model.dark.elevated],
    ['--surface-muted', model.light.muted, model.dark.muted],
    ['--text-primary', model.light.text, model.dark.text],
    ['--border-hairline', model.light.border, model.dark.border],
    ['--brand-primary', model.light.brandPrimary, model.dark.brandPrimary],
    ['--brand-secondary', model.light.brandSecondary, model.dark.brandSecondary],
    ['--brand-foreground', model.light.brandForeground, model.dark.brandForeground],
    ['--on-brand-gradient', model.light.onBrandGradient, model.dark.onBrandGradient],
  ];

  const contrastLines = contrastReport.checks.map(
    (c) =>
      `- **${c.polarity}** \`${c.pair}\` (\`${c.fg}\` on \`${c.bg}\`): **${c.wcagRatio}:1** (${c.wcagAA ? 'AA Pass' : 'AA Fail'}), APCA **Lc ${c.apcaLc}**`
  );

  return [
    `# ${model.brand} — DESIGN.md`,
    ``,
    `> Compiled by Precision Lab UI W3C DTCG 2025.10 Compiler (\`v4.0.0\`)`,
    ``,
    `## Dual-Polarity Token Matrix`,
    ``,
    `| Token | Crisp Light | Obsidian Dark |`,
    `| :--- | :--- | :--- |`,
    ...rows.map(([tok, l, d]) => `| \`${tok}\` | \`${l}\` | \`${d}\` |`),
    ``,
    `## Contrast Verification (WCAG AA + APCA)`,
    ``,
    `- **Overall Status:** ${contrastReport.passed ? 'PASS (all pairs >= 4.5:1)' : 'WARN (one or more pairs < 4.5:1)'}`,
    ...contrastLines,
  ].join('\n');
}

/**
 * Compile design tokens bidirectionally between W3C DTCG 2025.10 JSON,
 * Tailwind v4 `@theme` CSS, and `DESIGN.md`.
 */
export function compileDtcgTokens({
  inputFormat,
  content,
  brand = 'Precision Lab',
  outputFormats = DTCG_OUTPUT_FORMATS,
} = {}) {
  if (!DTCG_INPUT_FORMATS.includes(inputFormat)) {
    throw new Error(
      `Unsupported inputFormat "${inputFormat}". Expected one of: ${DTCG_INPUT_FORMATS.join(', ')}.`
    );
  }
  const requested = Array.isArray(outputFormats) && outputFormats.length > 0
    ? outputFormats
    : DTCG_OUTPUT_FORMATS;
  for (const fmt of requested) {
    if (!DTCG_OUTPUT_FORMATS.includes(fmt)) {
      throw new Error(
        `Unsupported outputFormat "${fmt}". Expected one of: ${DTCG_OUTPUT_FORMATS.join(', ')}.`
      );
    }
  }

  const model = createBaseModel(brand);

  if (inputFormat === 'dtcg') {
    parseDtcgInput(content, model);
  } else if (inputFormat === 'css') {
    parseCssInput(content, model);
  } else if (inputFormat === 'design-md') {
    parseDesignMdInput(content, model);
  }

  // Ensure brandForeground / onBrandGradient remain populated if omitted
  if (!model.light.brandForeground) {
    model.light.brandForeground = pickReadableForeground(model.light.brandPrimary).hex;
  }
  if (!model.dark.brandForeground) {
    model.dark.brandForeground = pickReadableForeground(model.dark.brandPrimary).hex;
  }
  if (!model.light.onBrandGradient) {
    model.light.onBrandGradient = pickGradientForeground(
      model.light.brandPrimary,
      model.light.brandSecondary
    ).hex;
  }
  if (!model.dark.onBrandGradient) {
    model.dark.onBrandGradient = pickGradientForeground(
      model.dark.brandPrimary,
      model.dark.brandSecondary
    ).hex;
  }

  const contrastReport = evaluateContrast(model);
  const outputs = {};
  if (requested.includes('css')) {
    outputs.css = emitTailwindCss(model);
  }
  if (requested.includes('dtcg')) {
    outputs.dtcg = emitDtcgJson(model);
  }
  if (requested.includes('design-md')) {
    outputs.designMd = emitDesignMd(model, contrastReport);
  }

  return {
    brand: model.brand,
    inputFormat,
    outputFormats: requested,
    contrastReport,
    outputs,
  };
}
