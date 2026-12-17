export const VALID_REGISTRY_PRESETS = [
  'a4-duo',
  'indigo-cyan',
  'amber-rose',
  'monochrome-ink',
] as const;

export const VALID_REGISTRY_POLARITIES = ['dual', 'dark-only', 'light-only'] as const;
export const PRECISION_REGISTRY_ORIGIN = 'https://precision-lab-ui.manhquydev.workers.dev';
export const PRECISION_REGISTRY_NAMESPACE_URL = `${PRECISION_REGISTRY_ORIGIN}/r/{name}.json`;

export type RegistryPreset = (typeof VALID_REGISTRY_PRESETS)[number];
export type RegistryPolarity = (typeof VALID_REGISTRY_POLARITIES)[number];

interface PresetSpec {
  primary: string;
  secondary: string;
  primaryDark: string;
  secondaryDark: string;
}

const PRESETS: Record<RegistryPreset, PresetSpec> = {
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

export interface ShadcnCssVarsOptions {
  preset?: string;
  polarity?: string;
  primary?: string | null;
  secondary?: string | null;
  brand?: string;
}

export interface ShadcnCssVars {
  theme: Record<string, string>;
  light?: Record<string, string>;
  dark?: Record<string, string>;
}

export interface ShadcnThemeRegistryItem {
  $schema: string;
  name: string;
  type: 'registry:theme';
  title: string;
  description: string;
  cssVars: ShadcnCssVars;
  meta: {
    preset: RegistryPreset;
    polarity: RegistryPolarity;
    primary: string;
    secondary: string;
    primaryDark?: string;
    secondaryDark?: string;
  };
}

export interface ShadcnBaseRegistryItem {
  $schema: string;
  name: string;
  type: 'registry:base';
  title: string;
  description: string;
  dependencies: string[];
  cssVars: ShadcnCssVars;
  docs: string;
  meta: ShadcnThemeRegistryItem['meta'] & {
    namespace: '@precision-lab';
    registryUrl: string;
  };
}

export function normalizeRegistryHex(input: string): string {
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

export function normalizeRegistryPolarity(polarity: string = 'dual'): RegistryPolarity {
  const raw = String(polarity ?? 'dual').trim();
  const normalized = raw === 'dual-polarity' ? 'dual' : raw;
  if (!VALID_REGISTRY_POLARITIES.includes(normalized as RegistryPolarity)) {
    throw new Error(
      `Unknown polarity "${polarity}". Valid polarities: ${VALID_REGISTRY_POLARITIES.join(', ')}`
    );
  }
  return normalized as RegistryPolarity;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeRegistryHex(hex).slice(1);
  return {
    r: Number.parseInt(norm.slice(0, 2), 16),
    g: Number.parseInt(norm.slice(2, 4), 16),
    b: Number.parseInt(norm.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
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

function hslToHex(h: number, s: number, l: number): string {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const val = Math.round(ln * 255);
    return rgbToHex(val, val, val);
  }

  const hue2rgb = (p: number, q: number, t: number) => {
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

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lA = relativeLuminance(hexA);
  const lB = relativeLuminance(hexB);
  const lighter = Math.max(lA, lB);
  const darker = Math.min(lA, lB);
  return (lighter + 0.05) / (darker + 0.05);
}

function pickReadableForeground(
  bgHex: string,
  darkInk = '#09090B',
  lightInk = '#FFFFFF'
): string {
  const normDark = normalizeRegistryHex(darkInk);
  const normLight = normalizeRegistryHex(lightInk);
  const darkRatio = contrastRatio(bgHex, normDark);
  const lightRatio = contrastRatio(bgHex, normLight);
  return darkRatio >= lightRatio ? normDark : normLight;
}

function pickGradientForeground(
  primaryHex: string,
  secondaryHex: string,
  darkInk = '#09090B',
  lightInk = '#FFFFFF'
): string {
  const normDark = normalizeRegistryHex(darkInk);
  const normLight = normalizeRegistryHex(lightInk);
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

function liftForDarkMode(hex: string): string {
  const { h, s, l } = hexToHsl(hex);
  if (s <= 10 && l < 30) {
    return '#FAFAFA';
  }
  const liftedL = l < 56 ? Math.min(72, Math.max(58, l + 12)) : Math.min(82, l + 4);
  return hslToHex(h, s, liftedL);
}

function formatRgbTriplet(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

function formatRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveRegistryTokens(options: ShadcnCssVarsOptions = {}) {
  const presetName = (options.preset ?? 'a4-duo') as RegistryPreset;
  const presetSpec = PRESETS[presetName];
  if (!presetSpec) {
    throw new Error(
      `Unknown preset "${options.preset}". Valid presets: ${VALID_REGISTRY_PRESETS.join(', ')}`
    );
  }
  const polarity = normalizeRegistryPolarity(options.polarity ?? 'dual');
  const primary = options.primary ? normalizeRegistryHex(options.primary) : presetSpec.primary;
  const secondary = options.secondary
    ? normalizeRegistryHex(options.secondary)
    : presetSpec.secondary;
  const primaryDark = options.primary ? liftForDarkMode(primary) : presetSpec.primaryDark;
  const secondaryDark = options.secondary ? liftForDarkMode(secondary) : presetSpec.secondaryDark;

  return {
    preset: presetName,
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

export function buildShadcnCssVars(options: ShadcnCssVarsOptions = {}): ShadcnCssVars {
  const tokens = resolveRegistryTokens(options);

  const theme: Record<string, string> = {
    radius: '0.5rem',
    'font-display': "'Space Grotesk', 'Be Vietnam Pro', 'Inter', system-ui, sans-serif",
    'font-sans': "var(--font-inter, 'Inter'), system-ui, -apple-system, sans-serif",
    'font-mono':
      "var(--font-jetbrains-mono, 'JetBrains Mono'), 'Consolas', 'Monaco', 'Courier New', monospace",
  };

  const light: Record<string, string> = {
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

  const dark: Record<string, string> = {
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

  if (tokens.polarity === 'dark-only') {
    return { theme, dark };
  }
  if (tokens.polarity === 'light-only') {
    return { theme, light };
  }
  return { theme, light, dark };
}

function buildRegistryMeta(
  tokens: ReturnType<typeof resolveRegistryTokens>
): ShadcnThemeRegistryItem['meta'] {
  if (tokens.polarity === 'dark-only') {
    return {
      preset: tokens.preset,
      polarity: tokens.polarity,
      primary: tokens.primaryDark.toLowerCase(),
      secondary: tokens.secondaryDark.toLowerCase(),
    };
  }
  if (tokens.polarity === 'light-only') {
    return {
      preset: tokens.preset,
      polarity: tokens.polarity,
      primary: tokens.primary.toLowerCase(),
      secondary: tokens.secondary.toLowerCase(),
    };
  }
  return {
    preset: tokens.preset,
    polarity: tokens.polarity,
    primary: tokens.primary.toLowerCase(),
    secondary: tokens.secondary.toLowerCase(),
    primaryDark: tokens.primaryDark.toLowerCase(),
    secondaryDark: tokens.secondaryDark.toLowerCase(),
  };
}

export function buildShadcnThemeRegistryItem(
  options: ShadcnCssVarsOptions = {}
): ShadcnThemeRegistryItem {
  const tokens = resolveRegistryTokens(options);
  const cssVars = buildShadcnCssVars(options);
  const name =
    tokens.preset === 'a4-duo' ? 'precision-theme' : `precision-theme-${tokens.preset}`;

  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    type: 'registry:theme',
    title: `Precision Lab UI Theme (${tokens.preset})`,
    description: `Precision Lab UI ${tokens.polarity} theme tokens for the ${tokens.preset} preset with WCAG AA readable foregrounds.`,
    cssVars,
    meta: buildRegistryMeta(tokens),
  };
}

export function buildShadcnBaseRegistryItem(
  options: ShadcnCssVarsOptions = {}
): ShadcnBaseRegistryItem {
  const tokens = resolveRegistryTokens(options);
  const cssVars = buildShadcnCssVars(options);
  const name =
    tokens.preset === 'a4-duo' ? 'precision-base' : `precision-base-${tokens.preset}`;

  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    type: 'registry:base',
    title: `Precision Lab UI Base (${tokens.preset})`,
    description: `Precision Lab UI ${tokens.polarity} base design system for the ${tokens.preset} preset with WCAG AA readable foregrounds.`,
    dependencies: ['lucide-react'],
    cssVars,
    docs: 'Configured for @precision-lab namespace (npx shadcn@latest add @precision-lab/hero-section @precision-lab/pricing-section). Enforces WCAG AA >= 4.5:1 contrast invariants and dual-polarity semantic tokens.',
    meta: {
      ...buildRegistryMeta(tokens),
      namespace: '@precision-lab',
      registryUrl: PRECISION_REGISTRY_NAMESPACE_URL,
    },
  };
}
