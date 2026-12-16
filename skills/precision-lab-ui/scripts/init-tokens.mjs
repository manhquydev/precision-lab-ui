#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMainModule } from './is-main-module.mjs';
import { extractBrandTokensFromWebSource, fetchPublicWebSource } from './brand-extractor.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ASSETS_DIR = path.resolve(__dirname, '..', 'assets');

export const VALID_POLARITIES = ['dual', 'dark-only', 'light-only'];

export const PRESETS = {
  'a4-duo': {
    primary: '#0069FF',
    secondary: '#047857',
    primaryDark: '#4D9AFF',
    secondaryDark: '#34D399',
  },
  'indigo-cyan': {
    primary: '#4F46E5',
    secondary: '#0E7490',
    primaryDark: '#818CF8',
    secondaryDark: '#22D3EE',
  },
  'amber-rose': {
    primary: '#B45309',
    secondary: '#E11D48',
    primaryDark: '#F59E0B',
    secondaryDark: '#FB7185',
  },
  'monochrome-ink': {
    primary: '#18181B',
    secondary: '#52525B',
    primaryDark: '#FAFAFA',
    secondaryDark: '#A1A1AA',
  },
};

const FALLBACK_DESIGN_TEMPLATE = `# {{BRAND_NAME}} — Design System

- **Default Theme:** Obsidian Dark (\`#09090B\` canvas, \`#111115\` elevated surface, \`#FAFAFA\` primary text)
- **Alternate Theme:** Crisp Light (\`#FFFFFF\` canvas, \`#FAFAFA\` surface, \`#09090B\` primary text)
- **Preset:** \`{{PRESET_NAME}}\`
- **Light Accent Duo:** \`{{PRIMARY_HEX}}\` -> \`{{SECONDARY_HEX}}\` (135deg)
- **Dark Accent Duo:** \`{{PRIMARY_DARK_HEX}}\` -> \`{{SECONDARY_DARK_HEX}}\` (135deg)

## Core Laws

1. No UI emojis anywhere; use crisp 1.6-2px stroke icons.
2. Enforce >= 44px touch targets on coarse pointers and >= 16px mobile inputs.
3. Preserve \`prefers-reduced-motion: reduce\` fallbacks for all motion primitives.
4. Soft gradients belong on hero/action surfaces only — never tables, inputs, or sidebars.
`;

export function normalizeHex(input) {
  if (typeof input !== 'string') {
    throw new Error(`Invalid hex color: ${String(input)}`);
  }
  const trimmed = input.trim();
  const match = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid hex color "${input}". Expected #RGB or #RRGGBB.`);
  }
  const raw = match[1];
  const expanded =
    raw.length === 3
      ? raw
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : raw;
  return `#${expanded.toUpperCase()}`;
}

export function hexToRgb(hex) {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: Number.parseInt(norm.slice(0, 2), 16),
    g: Number.parseInt(norm.slice(2, 4), 16),
    b: Number.parseInt(norm.slice(4, 6), 16),
  };
}

export function rgbToHex(r, g, b) {
  const toByte = (v) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

export function hexToHsl(hex) {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h, s, l) {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const val = Math.round(ln * 255);
    return rgbToHex(val, val, val);
  }

  const hue2rgb = (p, q, t) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return rgbToHex(
    hue2rgb(p, q, hn + 1 / 3) * 255,
    hue2rgb(p, q, hn) * 255,
    hue2rgb(p, q, hn - 1 / 3) * 255
  );
}

export function formatHslTriplet(hex) {
  const { h, s, l } = hexToHsl(hex);
  return `${h} ${s}% ${l}%`;
}

export function formatRgbTriplet(hex) {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

export function formatRgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Compute WCAG 2.2 relative luminance for an sRGB hex color.
 * @param {string} hex
 * @returns {number}
 */
export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Compute WCAG 2.2 contrast ratio between two hex colors (1 to 21).
 * @param {string} hexA
 * @param {string} hexB
 * @returns {number}
 */
export function contrastRatio(hexA, hexB) {
  const lA = relativeLuminance(hexA);
  const lB = relativeLuminance(hexB);
  const lighter = Math.max(lA, lB);
  const darker = Math.min(lA, lB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Compute APCA-W3 Lc contrast between textHex and bgHex.
 * Positive Lc indicates dark text on light background; negative indicates light text on dark background.
 * @param {string} textHex
 * @param {string} bgHex
 * @returns {number}
 */
export function apcaContrast(textHex, bgHex) {
  const sRco = 0.2126729;
  const sGco = 0.7151522;
  const sBco = 0.0721750;
  const blkThrs = 0.022;
  const blkClmp = 1.414;
  const normBG = 0.56;
  const normTXT = 0.57;
  const revTXT = 0.62;
  const revBG = 0.65;
  const scaleBoW = 1.14;
  const scaleWoB = 1.14;
  const loBoWoffset = 0.027;
  const loWoBoffset = 0.027;
  const loClip = 0.1;
  const deltaYmin = 0.0005;

  const toY = (hex) => {
    const { r, g, b } = hexToRgb(hex);
    const y =
      (r / 255) ** 2.4 * sRco +
      (g / 255) ** 2.4 * sGco +
      (b / 255) ** 2.4 * sBco;
    return y > blkThrs ? y : y + (blkThrs - y) ** blkClmp;
  };

  const yTxt = toY(textHex);
  const yBg = toY(bgHex);
  if (Math.abs(yBg - yTxt) < deltaYmin) return 0;

  let outputContrast = 0;
  if (yBg > yTxt) {
    const sapc = (yBg ** normBG - yTxt ** normTXT) * scaleBoW;
    outputContrast = sapc < loClip ? 0 : sapc - loBoWoffset;
  } else {
    const sapc = (yBg ** revBG - yTxt ** revTXT) * scaleWoB;
    outputContrast = sapc > -loClip ? 0 : sapc + loWoBoffset;
  }
  return Math.round(outputContrast * 1000) / 10;
}

/**
 * Pick the higher-contrast foreground ink (#09090B or #FFFFFF by default) for a solid background.
 * @param {string} bgHex
 * @param {string} [darkInk='#09090B']
 * @param {string} [lightInk='#FFFFFF']
 * @returns {string}
 */
export function pickReadableForeground(bgHex, darkInk = '#09090B', lightInk = '#FFFFFF') {
  const normDark = normalizeHex(darkInk);
  const normLight = normalizeHex(lightInk);
  const darkRatio = contrastRatio(bgHex, normDark);
  const lightRatio = contrastRatio(bgHex, normLight);
  return darkRatio >= lightRatio ? normDark : normLight;
}

/**
 * Pick the foreground ink that maximizes the worst-case minimum contrast across both gradient endpoints.
 * @param {string} primaryHex
 * @param {string} secondaryHex
 * @param {string} [darkInk='#09090B']
 * @param {string} [lightInk='#FFFFFF']
 * @returns {string}
 */
export function pickGradientForeground(
  primaryHex,
  secondaryHex,
  darkInk = '#09090B',
  lightInk = '#FFFFFF'
) {
  const normDark = normalizeHex(darkInk);
  const normLight = normalizeHex(lightInk);
  const darkMin = Math.min(
    contrastRatio(primaryHex, normDark),
    contrastRatio(secondaryHex, normDark)
  );
  const lightMin = Math.min(
    contrastRatio(primaryHex, normLight),
    contrastRatio(secondaryHex, normLight)
  );
  return darkMin >= lightMin ? normDark : normLight;
}

export function liftForDarkMode(hex) {
  const { h, s, l } = hexToHsl(hex);
  if (s <= 10 && l < 30) {
    return '#FAFAFA';
  }
  const liftedL = l < 56 ? Math.min(72, Math.max(58, l + 12)) : Math.min(82, l + 4);
  return hslToHex(h, s, liftedL);
}

export function replaceMarkedBlock(content, marker, replacementLines) {
  const startTag = `/* ${marker}:start */`;
  const endTag = `/* ${marker}:end */`;
  const startIdx = content.indexOf(startTag);
  const endIdx = content.indexOf(endTag);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return content;
  }
  const before = content.slice(0, startIdx + startTag.length);
  const after = content.slice(endIdx);
  const indentMatch = content.slice(0, startIdx).match(/([ \t]*)$/);
  const indent = indentMatch ? indentMatch[1] : '';
  const body = replacementLines.map((line) => `${indent}${line}`).join('\n');
  return `${before}\n${body}\n${indent}${after}`;
}

export function generateTokensCss(baseCss, tokens) {
  let out = baseCss;
  out = replaceMarkedBlock(out, 'precision-lab-brand', [
    `--color-brand-primary: ${tokens.primary.toLowerCase()};`,
    `--color-brand-secondary: ${tokens.secondary.toLowerCase()};`,
    `--color-brand-primary-dark: ${tokens.primaryDark.toLowerCase()};`,
    `--color-brand-secondary-dark: ${tokens.secondaryDark.toLowerCase()};`,
  ]);
  out = replaceMarkedBlock(out, 'precision-lab-dark-tokens', [
    `--brand-primary: ${tokens.primaryDark.toLowerCase()};`,
    `--brand-secondary: ${tokens.secondaryDark.toLowerCase()};`,
    `--brand-primary-hsl: ${formatHslTriplet(tokens.primaryDark)};`,
    `--brand-secondary-hsl: ${formatHslTriplet(tokens.secondaryDark)};`,
    `--brand-foreground: ${tokens.primaryDarkForeground.toLowerCase()};`,
    `--brand-secondary-foreground: ${tokens.secondaryDarkForeground.toLowerCase()};`,
    `--on-brand-gradient: ${tokens.onBrandGradientDark.toLowerCase()};`,
    `--spot-rgb: ${formatRgbTriplet(tokens.primaryDark)};`,
    `--beam-c1: ${formatRgba(tokens.primaryDark, 0.68)};`,
    `--beam-c2: ${formatRgba(tokens.secondaryDark, 0.55)};`,
  ]);
  out = replaceMarkedBlock(out, 'precision-lab-light-tokens', [
    `--brand-primary: ${tokens.primary.toLowerCase()};`,
    `--brand-secondary: ${tokens.secondary.toLowerCase()};`,
    `--brand-primary-hsl: ${formatHslTriplet(tokens.primary)};`,
    `--brand-secondary-hsl: ${formatHslTriplet(tokens.secondary)};`,
    `--brand-foreground: ${tokens.primaryForeground.toLowerCase()};`,
    `--brand-secondary-foreground: ${tokens.secondaryForeground.toLowerCase()};`,
    `--on-brand-gradient: ${tokens.onBrandGradient.toLowerCase()};`,
    `--spot-rgb: ${formatRgbTriplet(tokens.primary)};`,
    `--beam-c1: ${formatRgba(tokens.primary, 0.55)};`,
    `--beam-c2: ${formatRgba(tokens.secondary, 0.45)};`,
  ]);
  const polarity = tokens.polarity || 'dual';
  if (polarity === 'dark-only') {
    out = out.replace(
      /:root,\s*\n\.dark,\s*\n\[data-theme='dark'\]\s*\{/,
      ':root {'
    );
    out = out.replace(
      /\n:root\.light,\s*\n\.light,\s*\n\[data-theme='light'\]\s*\{[\s\S]*?\n\}\n/,
      '\n'
    );
  } else if (polarity === 'light-only') {
    out = out.replace(
      /\n:root,\s*\n\.dark,\s*\n\[data-theme='dark'\]\s*\{[\s\S]*?\n\}\n/,
      '\n'
    );
    out = out.replace(
      /:root\.light,\s*\n\.light,\s*\n\[data-theme='light'\]\s*\{/,
      ':root {'
    );
  }
  return out;
}

export function renderDesignDoc(template, tokens) {
  const polarity = tokens.polarity || 'dual';
  let out = template;
  if (polarity === 'dark-only') {
    out = out
      .replace(/\n### Crisp Light[\s\S]*?(?=\n---|\n## )/, '')
      .replace(/^- \*\*Alternate Theme:\*\* Crisp Light[^\n]*\n/m, '')
      .replace(/^- \*\*Light Mode Gradient[^\n]*\n/m, '')
      .replace(/^- \*\*Light Accent Duo:[^\n]*\n/m, '')
      .replace(
        /- \*\*Focus Ring:\*\* `2px solid \{\{PRIMARY_HEX\}\}` \(light\) \/ `\{\{PRIMARY_DARK_HEX\}\}` \(dark\), `outline-offset: 2px`/,
        '- **Focus Ring:** `2px solid {{PRIMARY_DARK_HEX}}`, `outline-offset: 2px`'
      );
  } else if (polarity === 'light-only') {
    out = out
      .replace(/\n### Obsidian Dark \(Default\)[\s\S]*?(?=\n### Crisp Light|\n---|\n## )/, '')
      .replace('### Crisp Light\n', '### Crisp Light (Default)\n')
      .replace(/^- \*\*Default Theme:\*\* Obsidian Dark[^\n]*\n/m, '')
      .replace(/^- \*\*Dark Mode Gradient[^\n]*\n/m, '')
      .replace(/^- \*\*Dark Accent Duo:[^\n]*\n/m, '')
      .replace(
        /- \*\*Focus Ring:\*\* `2px solid \{\{PRIMARY_HEX\}\}` \(light\) \/ `\{\{PRIMARY_DARK_HEX\}\}` \(dark\), `outline-offset: 2px`/,
        '- **Focus Ring:** `2px solid {{PRIMARY_HEX}}`, `outline-offset: 2px`'
      );
  }
  return out
    .replaceAll('{{BRAND_NAME}}', tokens.brand)
    .replaceAll('{{PRESET_NAME}}', tokens.preset)
    .replaceAll('{{PRIMARY_HEX}}', tokens.primary)
    .replaceAll('{{SECONDARY_HEX}}', tokens.secondary)
    .replaceAll('{{PRIMARY_DARK_HEX}}', tokens.primaryDark)
    .replaceAll('{{SECONDARY_DARK_HEX}}', tokens.secondaryDark);
}

export function printHelp() {
  const text = `Usage: init-tokens.mjs [options]

Generate customized Precision Lab UI CSS tokens and DESIGN.md.

Options:
  --brand <name>        Brand name for DESIGN.md (default: "Precision Lab")
  --preset <name>       Color preset: a4-duo | indigo-cyan | amber-rose | monochrome-ink (default: a4-duo)
  --polarity <mode>     Theme polarity: dual | dark-only | light-only (default: dual)
  --primary <#hex>      Override light-mode primary hex color (e.g. #0069FF)
  --secondary <#hex>    Override light-mode secondary hex color (e.g. #10B981)
  --from-file <path>    Extract brand tokens from local HTML, CSS, or computed-styles JSON file
  --from-url <url>      Fetch and extract brand tokens from a public http(s) URL
  --allow-local         Allow localhost/private IPs when using --from-url
  --out <dir>           Output directory for CSS files (default: .)
  --design-doc <path>   Output path for DESIGN.md (default: <out>/DESIGN.md)
  --dry-run             Print planned outputs without writing files
  -h, --help            Show this help message
`;
  process.stdout.write(text);
}

export function parseArgs(argv) {
  const opts = {
    brand: 'Precision Lab',
    preset: 'a4-duo',
    polarity: 'dual',
    primary: null,
    secondary: null,
    fromFile: null,
    fromUrl: null,
    allowLocal: false,
    out: '.',
    designDoc: null,
    dryRun: false,
    help: false,
    _brandSet: false,
    _polaritySet: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--allow-local') {
      opts.allowLocal = true;
    } else if (
      arg === '--brand' ||
      arg === '--preset' ||
      arg === '--polarity' ||
      arg === '--primary' ||
      arg === '--secondary' ||
      arg === '--from-file' ||
      arg === '--from-url' ||
      arg === '--out' ||
      arg === '--design-doc'
    ) {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error(`Missing value for ${arg}`);
      }
      if (arg === '--brand') {
        opts.brand = val;
        opts._brandSet = true;
      }
      if (arg === '--preset') opts.preset = val;
      if (arg === '--polarity') {
        opts.polarity = val;
        opts._polaritySet = true;
      }
      if (arg === '--primary') opts.primary = val;
      if (arg === '--secondary') opts.secondary = val;
      if (arg === '--from-file') opts.fromFile = val;
      if (arg === '--from-url') opts.fromUrl = val;
      if (arg === '--out') opts.out = val;
      if (arg === '--design-doc') opts.designDoc = val;
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return opts;
}

export function resolveTokens(opts) {
  const presetSpec = PRESETS[opts.preset];
  if (!presetSpec) {
    throw new Error(
      `Unknown preset "${opts.preset}". Valid presets: ${Object.keys(PRESETS).join(', ')}`
    );
  }
  const polarity = opts.polarity ?? 'dual';
  if (!VALID_POLARITIES.includes(polarity)) {
    throw new Error(
      `Unknown polarity "${polarity}". Valid polarities: ${VALID_POLARITIES.join(', ')}`
    );
  }

  const primary = opts.primary ? normalizeHex(opts.primary) : presetSpec.primary;
  const secondary = opts.secondary ? normalizeHex(opts.secondary) : presetSpec.secondary;
  const primaryDark = opts.primary ? liftForDarkMode(primary) : presetSpec.primaryDark;
  const secondaryDark = opts.secondary ? liftForDarkMode(secondary) : presetSpec.secondaryDark;

  return {
    brand: opts.brand.trim() || 'Precision Lab',
    preset: opts.preset,
    polarity,
    primary,
    secondary,
    primaryDark,
    secondaryDark,
    primaryForeground: pickReadableForeground(primary),
    secondaryForeground: pickReadableForeground(secondary),
    onBrandGradient: pickGradientForeground(primary, secondary),
    primaryDarkForeground: pickReadableForeground(primaryDark),
    secondaryDarkForeground: pickReadableForeground(secondaryDark),
    onBrandGradientDark: pickGradientForeground(primaryDark, secondaryDark),
  };
}

function buildTokensFromWebExtraction(extracted, opts) {
  const effectiveOpts = {
    ...opts,
    brand: opts._brandSet ? opts.brand : extracted.brand || opts.brand,
    polarity: opts._polaritySet ? opts.polarity : extracted.polarity || opts.polarity,
    primary: opts.primary ?? extracted.primary,
    secondary: opts.secondary ?? extracted.secondary,
  };
  const tokens = resolveTokens(effectiveOpts);
  if (!opts.primary && extracted.primaryDark) {
    tokens.primaryDark = extracted.primaryDark;
    tokens.primaryDarkForeground = pickReadableForeground(tokens.primaryDark);
  }
  if (!opts.secondary && extracted.secondaryDark) {
    tokens.secondaryDark = extracted.secondaryDark;
    tokens.secondaryDarkForeground = pickReadableForeground(tokens.secondaryDark);
  }
  tokens.onBrandGradientDark = pickGradientForeground(tokens.primaryDark, tokens.secondaryDark);
  tokens.extracted = extracted;
  return tokens;
}

function emitInitTokenOutputs(opts, tokens) {
  const outDir = path.resolve(process.cwd(), opts.out);
  const designDocPath = opts.designDoc
    ? path.resolve(process.cwd(), opts.designDoc)
    : path.join(outDir, 'DESIGN.md');

  const tokensBasePath = path.join(ASSETS_DIR, 'precision-tokens.css');
  const modernUiBasePath = path.join(ASSETS_DIR, 'precision-modern-ui.css');
  const designTemplatePath = path.join(ASSETS_DIR, 'DESIGN.template.md');

  const baseTokensCss = fs.readFileSync(tokensBasePath, 'utf8');
  const modernUiCss = fs.readFileSync(modernUiBasePath, 'utf8');
  const designTemplate = fs.existsSync(designTemplatePath)
    ? fs.readFileSync(designTemplatePath, 'utf8')
    : FALLBACK_DESIGN_TEMPLATE;

  const customTokensCss = generateTokensCss(baseTokensCss, tokens);
  const customDesignDoc = renderDesignDoc(designTemplate, tokens);

  const outputs = [
    { path: path.join(outDir, 'precision-tokens.css'), content: customTokensCss },
    { path: path.join(outDir, 'precision-modern-ui.css'), content: modernUiCss },
    { path: designDocPath, content: customDesignDoc },
  ];

  if (opts.dryRun) {
    process.stdout.write(
      JSON.stringify(
        {
          dryRun: true,
          tokens,
          files: outputs.map((f) => ({ path: f.path, bytes: Buffer.byteLength(f.content, 'utf8') })),
        },
        null,
        2
      ) + '\n'
    );
    return { exitCode: 0, dryRun: true, tokens, outputs };
  }

  for (const file of outputs) {
    fs.mkdirSync(path.dirname(file.path), { recursive: true });
    fs.writeFileSync(file.path, file.content, 'utf8');
  }

  process.stdout.write(
    `Generated Precision Lab UI tokens (${tokens.preset}) for "${tokens.brand}":\n` +
      outputs.map((f) => `  - ${f.path}`).join('\n') +
      '\n'
  );
  return { exitCode: 0, dryRun: false, tokens, outputs };
}

export function runInitTokens(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) {
    printHelp();
    return { exitCode: 0, help: true };
  }
  if (opts.fromUrl) {
    throw new Error('Use runInitTokensAsync() when --from-url is provided.');
  }

  let tokens;
  if (opts.fromFile) {
    const filePath = path.resolve(process.cwd(), opts.fromFile);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Input file not found: ${filePath}`);
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    const extracted = extractBrandTokensFromWebSource(raw, {
      brand: opts._brandSet ? opts.brand : undefined,
    });
    tokens = buildTokensFromWebExtraction(extracted, opts);
  } else {
    tokens = resolveTokens(opts);
  }

  return emitInitTokenOutputs(opts, tokens);
}

export async function runInitTokensAsync(argv = process.argv.slice(2), options = {}) {
  const opts = parseArgs(argv);
  if (opts.help) {
    printHelp();
    return { exitCode: 0, help: true };
  }

  if (!opts.fromUrl) {
    return runInitTokens(argv);
  }

  const fetched = await fetchPublicWebSource(opts.fromUrl, {
    allowLocal: opts.allowLocal,
    ...(options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}),
  });
  const extracted = extractBrandTokensFromWebSource(fetched, {
    brand: opts._brandSet ? opts.brand : undefined,
  });
  const tokens = buildTokensFromWebExtraction(extracted, opts);
  return emitInitTokenOutputs(opts, tokens);
}

if (isMainModule(import.meta.url)) {
  runInitTokensAsync()
    .then((res) => {
      process.exit(res.exitCode);
    })
    .catch((err) => {
      process.stderr.write(`Error: ${err.message}\n`);
      process.exit(1);
    });
}
