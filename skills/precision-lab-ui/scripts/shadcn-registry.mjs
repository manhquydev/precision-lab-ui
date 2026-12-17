import {
  PRESETS,
  VALID_POLARITIES,
  formatRgba,
  formatRgbTriplet,
  normalizeHex,
  resolveTokens,
} from './init-tokens.mjs';

export const VALID_REGISTRY_PRESETS = Object.freeze(Object.keys(PRESETS));
export const VALID_REGISTRY_POLARITIES = Object.freeze([...VALID_POLARITIES]);
export const PRECISION_REGISTRY_ORIGIN = 'https://precision-lab-ui.manhquydev.workers.dev';
export const PRECISION_REGISTRY_NAMESPACE_URL = `${PRECISION_REGISTRY_ORIGIN}/r/{name}.json`;

/**
 * Normalize polarity string, accepting the `dual-polarity` alias for `dual`.
 * @param {string} [polarity='dual']
 * @returns {'dual' | 'dark-only' | 'light-only'}
 */
export function normalizeRegistryPolarity(polarity = 'dual') {
  const raw = String(polarity ?? 'dual').trim();
  const normalized = raw === 'dual-polarity' ? 'dual' : raw;
  if (!VALID_REGISTRY_POLARITIES.includes(normalized)) {
    throw new Error(
      `Unknown polarity "${polarity}". Valid polarities: ${VALID_REGISTRY_POLARITIES.join(', ')}`
    );
  }
  return normalized;
}

/**
 * Build shadcn/ui-compatible `cssVars` without leading `--` prefixes
 * (per shadcn-ui/ui#7584 & #7119).
 * @param {object} [options]
 * @param {string} [options.preset='a4-duo']
 * @param {string} [options.polarity='dual']
 * @param {string|null} [options.primary=null]
 * @param {string|null} [options.secondary=null]
 * @param {string} [options.brand='Precision Lab']
 * @returns {{ theme: Record<string, string>, light?: Record<string, string>, dark?: Record<string, string> }}
 */
export function buildShadcnCssVars(options = {}) {
  const preset = options.preset ?? 'a4-duo';
  const polarity = normalizeRegistryPolarity(options.polarity ?? 'dual');
  const primary = options.primary ? normalizeHex(options.primary) : null;
  const secondary = options.secondary ? normalizeHex(options.secondary) : null;

  const tokens = resolveTokens({
    brand: options.brand ?? 'Precision Lab',
    preset,
    polarity,
    primary,
    secondary,
  });

  const theme = {
    radius: '0.5rem',
    'font-display': "'Space Grotesk', 'Be Vietnam Pro', 'Inter', system-ui, sans-serif",
    'font-sans': "var(--font-inter, 'Inter'), system-ui, -apple-system, sans-serif",
    'font-mono':
      "var(--font-jetbrains-mono, 'JetBrains Mono'), 'Consolas', 'Monaco', 'Courier New', monospace",
  };

  const light = {
    background: '#ffffff',
    foreground: '#09090b',
    card: '#fafafa',
    'card-foreground': '#09090b',
    popover: '#ffffff',
    'popover-foreground': '#09090b',
    primary: tokens.primary.toLowerCase(),
    'primary-foreground': tokens.primaryForeground.toLowerCase(),
    secondary: '#f4f4f5',
    'secondary-foreground': '#09090b',
    muted: '#f4f4f5',
    'muted-foreground': '#52525b',
    accent: '#f4f4f5',
    'accent-foreground': '#09090b',
    border: '#e4e4e7',
    input: '#e4e4e7',
    ring: tokens.primary.toLowerCase(),
    radius: '0.5rem',
    'surface-canvas': '#ffffff',
    'surface-elevated': '#fafafa',
    'text-primary': '#09090b',
    'text-muted': '#52525b',
    'border-hairline': '#e4e4e7',
    'brand-primary': tokens.primary.toLowerCase(),
    'brand-secondary': tokens.secondary.toLowerCase(),
    'brand-foreground': tokens.primaryForeground.toLowerCase(),
    'on-brand-gradient': tokens.onBrandGradient.toLowerCase(),
    'spot-rgb': formatRgbTriplet(tokens.primary),
    'beam-c1': formatRgba(tokens.primary, 0.55),
    'beam-c2': formatRgba(tokens.secondary, 0.45),
  };

  const dark = {
    background: '#09090b',
    foreground: '#fafafa',
    card: '#111115',
    'card-foreground': '#fafafa',
    popover: '#111115',
    'popover-foreground': '#fafafa',
    primary: tokens.primaryDark.toLowerCase(),
    'primary-foreground': tokens.primaryDarkForeground.toLowerCase(),
    secondary: '#1c1c21',
    'secondary-foreground': '#fafafa',
    muted: '#1c1c21',
    'muted-foreground': '#a1a1aa',
    accent: '#1c1c21',
    'accent-foreground': '#fafafa',
    border: '#27272a',
    input: '#27272a',
    ring: tokens.primaryDark.toLowerCase(),
    radius: '0.5rem',
    'surface-canvas': '#09090b',
    'surface-elevated': '#111115',
    'text-primary': '#fafafa',
    'text-muted': '#a1a1aa',
    'border-hairline': 'rgba(255, 255, 255, 0.1)',
    'brand-primary': tokens.primaryDark.toLowerCase(),
    'brand-secondary': tokens.secondaryDark.toLowerCase(),
    'brand-foreground': tokens.primaryDarkForeground.toLowerCase(),
    'on-brand-gradient': tokens.onBrandGradientDark.toLowerCase(),
    'spot-rgb': formatRgbTriplet(tokens.primaryDark),
    'beam-c1': formatRgba(tokens.primaryDark, 0.68),
    'beam-c2': formatRgba(tokens.secondaryDark, 0.55),
  };

  if (polarity === 'dark-only') {
    return { theme, dark };
  }
  if (polarity === 'light-only') {
    return { theme, light };
  }
  return { theme, light, dark };
}

function buildRegistryMeta(tokens, preset, polarity) {
  if (polarity === 'dark-only') {
    return {
      preset,
      polarity,
      primary: tokens.primaryDark.toLowerCase(),
      secondary: tokens.secondaryDark.toLowerCase(),
    };
  }
  if (polarity === 'light-only') {
    return {
      preset,
      polarity,
      primary: tokens.primary.toLowerCase(),
      secondary: tokens.secondary.toLowerCase(),
    };
  }
  return {
    preset,
    polarity,
    primary: tokens.primary.toLowerCase(),
    secondary: tokens.secondary.toLowerCase(),
    primaryDark: tokens.primaryDark.toLowerCase(),
    secondaryDark: tokens.secondaryDark.toLowerCase(),
  };
}

/**
 * Build a complete shadcn `registry:theme` item JSON object.
 * @param {object} [options]
 * @returns {object}
 */
export function buildShadcnThemeRegistryItem(options = {}) {
  const preset = options.preset ?? 'a4-duo';
  const polarity = normalizeRegistryPolarity(options.polarity ?? 'dual');
  const primary = options.primary ? normalizeHex(options.primary) : null;
  const secondary = options.secondary ? normalizeHex(options.secondary) : null;

  const tokens = resolveTokens({
    brand: options.brand ?? 'Precision Lab',
    preset,
    polarity,
    primary,
    secondary,
  });

  const cssVars = buildShadcnCssVars({
    brand: options.brand,
    preset,
    polarity,
    primary,
    secondary,
  });

  const name = preset === 'a4-duo' ? 'precision-theme' : `precision-theme-${preset}`;

  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    type: 'registry:theme',
    title: `Precision Lab UI Theme (${preset})`,
    description: `Precision Lab UI ${polarity} theme tokens for the ${preset} preset with WCAG AA readable foregrounds.`,
    cssVars,
    meta: buildRegistryMeta(tokens, preset, polarity),
  };
}

/**
 * Build a complete shadcn/cli v4 `registry:base` item JSON object.
 * @param {object} [options]
 * @returns {object}
 */
export function buildShadcnBaseRegistryItem(options = {}) {
  const preset = options.preset ?? 'a4-duo';
  const polarity = normalizeRegistryPolarity(options.polarity ?? 'dual');
  const primary = options.primary ? normalizeHex(options.primary) : null;
  const secondary = options.secondary ? normalizeHex(options.secondary) : null;

  const tokens = resolveTokens({
    brand: options.brand ?? 'Precision Lab',
    preset,
    polarity,
    primary,
    secondary,
  });

  const cssVars = buildShadcnCssVars({
    brand: options.brand,
    preset,
    polarity,
    primary,
    secondary,
  });

  const name = preset === 'a4-duo' ? 'precision-base' : `precision-base-${preset}`;

  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    type: 'registry:base',
    title: `Precision Lab UI Base (${preset})`,
    description: `Precision Lab UI ${polarity} base design system for the ${preset} preset with WCAG AA readable foregrounds.`,
    dependencies: ['lucide-react'],
    cssVars,
    docs: 'Configured for @precision-lab namespace (npx shadcn@latest add @precision-lab/hero-section @precision-lab/pricing-section). Enforces WCAG AA >= 4.5:1 contrast invariants and dual-polarity semantic tokens.',
    meta: {
      ...buildRegistryMeta(tokens, preset, polarity),
      namespace: '@precision-lab',
      registryUrl: PRECISION_REGISTRY_NAMESPACE_URL,
    },
  };
}
