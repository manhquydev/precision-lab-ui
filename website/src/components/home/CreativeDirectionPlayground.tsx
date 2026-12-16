import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Check, Copy, Layers, Moon, Sliders, Sparkles, Sun } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import type { ThemePolarity } from '@/lib/theme';
import { HOME_COPY } from './home-copy';

export type ArchetypeId =
  | 'swiss-editorial'
  | 'neo-brutalist'
  | 'warm-organic'
  | 'spatial-bento'
  | 'high-craft-mono'
  | 'kinetic-type';

export type CanonicalMotionArchetypeId =
  | 'calm-zero-motion'
  | 'tactical-canvas-2d'
  | 'css-3d-micro-tilt'
  | 'parallax-depth-2_5d'
  | 'kinetic-type-choreography';

export type MotionArchetypeId =
  | CanonicalMotionArchetypeId
  | 'subtle'
  | 'editorial'
  | 'kinetic'
  | 'spatial-3d';

export type PlaygroundPolarity = ThemePolarity | 'dark-only' | 'light-only';

export type OutputTabId = 'css' | 'dtcg' | 'mcp' | 'design-md';

const AESTHETIC_SCHEMA_MAP: Record<ArchetypeId, string> = {
  'swiss-editorial': 'swiss-editorial',
  'neo-brutalist': 'neo-brutalist',
  'warm-organic': 'warm-organic',
  'spatial-bento': 'spatial-bento',
  'high-craft-mono': 'high-craft-monochrome',
  'kinetic-type': 'kinetic-typographic',
};

const MOTION_SCHEMA_MAP: Record<MotionArchetypeId, CanonicalMotionArchetypeId> = {
  'calm-zero-motion': 'calm-zero-motion',
  'tactical-canvas-2d': 'tactical-canvas-2d',
  'css-3d-micro-tilt': 'css-3d-micro-tilt',
  'parallax-depth-2_5d': 'parallax-depth-2_5d',
  'kinetic-type-choreography': 'kinetic-type-choreography',
  subtle: 'calm-zero-motion',
  editorial: 'tactical-canvas-2d',
  kinetic: 'kinetic-type-choreography',
  'spatial-3d': 'css-3d-micro-tilt',
};

export interface ArchetypeSpec {
  id: ArchetypeId;
  label: string;
  defaultHue: number;
  chromaDark: number;
  chromaLight: number;
  lightnessDark: number;
  lightnessLight: number;
  radius: string;
  borderWidth: string;
  fontDisplay: string;
  shadowDark: string;
  shadowLight: string;
  tracking: string;
}

export const ARCHETYPES: ArchetypeSpec[] = [
  {
    id: 'swiss-editorial',
    label: 'Swiss Editorial',
    defaultHue: 250,
    chromaDark: 0.19,
    chromaLight: 0.21,
    lightnessDark: 0.68,
    lightnessLight: 0.52,
    radius: '0.75rem',
    borderWidth: '1px',
    fontDisplay: "var(--font-display)",
    shadowDark: 'none',
    shadowLight: '0 1px 2px rgba(9, 9, 11, 0.05)',
    tracking: '-0.025em',
  },
  {
    id: 'neo-brutalist',
    label: 'Neo-Brutalist',
    defaultHue: 45,
    chromaDark: 0.2,
    chromaLight: 0.2,
    lightnessDark: 0.78,
    lightnessLight: 0.74,
    radius: '0px',
    borderWidth: '2px',
    fontDisplay: "var(--font-display)",
    shadowDark: '4px 4px 0px rgba(250, 250, 250, 0.85)',
    shadowLight: '4px 4px 0px #09090B',
    tracking: '-0.03em',
  },
  {
    id: 'warm-organic',
    label: 'Warm Organic',
    defaultHue: 155,
    chromaDark: 0.15,
    chromaLight: 0.16,
    lightnessDark: 0.72,
    lightnessLight: 0.48,
    radius: '1.25rem',
    borderWidth: '1px',
    fontDisplay: "var(--font-vietnamese)",
    shadowDark: '0 12px 28px -12px rgba(0, 0, 0, 0.55)',
    shadowLight: '0 12px 28px -12px rgba(24, 24, 27, 0.12)',
    tracking: '-0.015em',
  },
  {
    id: 'spatial-bento',
    label: 'Spatial Bento',
    defaultHue: 215,
    chromaDark: 0.18,
    chromaLight: 0.2,
    lightnessDark: 0.7,
    lightnessLight: 0.52,
    radius: '1.5rem',
    borderWidth: '1px',
    fontDisplay: "var(--font-display)",
    shadowDark: '0 16px 36px -16px rgba(0, 0, 0, 0.65)',
    shadowLight: '0 16px 36px -16px rgba(9, 9, 11, 0.14)',
    tracking: '-0.02em',
  },
  {
    id: 'high-craft-mono',
    label: 'High-Craft Mono',
    defaultHue: 240,
    chromaDark: 0.03,
    chromaLight: 0.03,
    lightnessDark: 0.92,
    lightnessLight: 0.22,
    radius: '0.375rem',
    borderWidth: '1px',
    fontDisplay: "var(--font-mono)",
    shadowDark: 'none',
    shadowLight: 'none',
    tracking: '-0.02em',
  },
  {
    id: 'kinetic-type',
    label: 'Kinetic Type',
    defaultHue: 18,
    chromaDark: 0.21,
    chromaLight: 0.22,
    lightnessDark: 0.72,
    lightnessLight: 0.52,
    radius: '0.5rem',
    borderWidth: '2px',
    fontDisplay: "var(--font-display)",
    shadowDark: '0 8px 24px -10px rgba(0, 0, 0, 0.5)',
    shadowLight: '0 8px 24px -10px rgba(9, 9, 11, 0.15)',
    tracking: '-0.04em',
  },
];

interface RgbTuple {
  r: number;
  g: number;
  b: number;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function linearToSrgbByte(c: number): number {
  const clamped = clamp01(c);
  const srgb =
    clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(clamp01(srgb) * 255);
}

/**
 * Converts OKLCH (L in [0,1], C >= 0, H in degrees) to clamped sRGB 0..255.
 */
export function oklchToSrgb(L: number, C: number, H: number): RgbTuple {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return {
    r: linearToSrgbByte(rLin),
    g: linearToSrgbByte(gLin),
    b: linearToSrgbByte(bLin),
  };
}

function rgbToHex({ r, g, b }: RgbTuple): string {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function relativeLuminance({ r, g, b }: RgbTuple): number {
  const [rs, gs, bs] = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function wcagContrast(a: RgbTuple, b: RgbTuple): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Simplified APCA-W3 Lc estimate for sRGB text/background pair.
 */
export function apcaLc(text: RgbTuple, bg: RgbTuple): number {
  const toY = ({ r, g, b }: RgbTuple) =>
    0.2126729 * Math.pow(r / 255, 2.4) +
    0.7151522 * Math.pow(g / 255, 2.4) +
    0.072175 * Math.pow(b / 255, 2.4);

  let yTxt = toY(text);
  let yBg = toY(bg);
  if (yTxt < 0.022) yTxt += Math.pow(0.022 - yTxt, 1.414);
  if (yBg < 0.022) yBg += Math.pow(0.022 - yBg, 1.414);

  if (Math.abs(yBg - yTxt) < 0.0005) return 0;

  if (yBg > yTxt) {
    const sapc = (Math.pow(yBg, 0.56) - Math.pow(yTxt, 0.57)) * 1.14;
    return Math.round((sapc < 0.1 ? 0 : sapc - 0.027) * 100);
  }
  const sapc = (Math.pow(yBg, 0.65) - Math.pow(yTxt, 0.62)) * 1.14;
  return Math.round(Math.abs(sapc > -0.1 ? 0 : sapc + 0.027) * 100);
}

const DARK_INK: RgbTuple = { r: 9, g: 9, b: 11 };
const LIGHT_INK: RgbTuple = { r: 255, g: 255, b: 255 };

export interface SynthesizedDirection {
  archetype: ArchetypeSpec;
  polarity: PlaygroundPolarity;
  hue: number;
  surfaceCanvas: string;
  surfaceElevated: string;
  textPrimary: string;
  textMuted: string;
  borderColor: string;
  accentOklch: string;
  accentHex: string;
  accentForeground: '#09090B' | '#FFFFFF';
  wcagRatio: number;
  apcaValue: number;
}

export function synthesizeDirection(
  archetype: ArchetypeSpec,
  hue: number,
  polarity: PlaygroundPolarity
): SynthesizedDirection {
  const isDark = polarity === 'dark' || polarity === 'dark-only';
  const C = isDark ? archetype.chromaDark : archetype.chromaLight;
  let L = isDark ? archetype.lightnessDark : archetype.lightnessLight;

  let accentRgb = oklchToSrgb(L, C, hue);
  let ratioDark = wcagContrast(accentRgb, DARK_INK);
  let ratioLight = wcagContrast(accentRgb, LIGHT_INK);

  // Ensure >= 4.5:1 WCAG AA contrast across all 360 hues
  for (let step = 0; step < 8 && Math.max(ratioDark, ratioLight) < 4.55; step++) {
    L = isDark ? Math.min(0.92, L + 0.03) : Math.max(0.24, L - 0.03);
    accentRgb = oklchToSrgb(L, C, hue);
    ratioDark = wcagContrast(accentRgb, DARK_INK);
    ratioLight = wcagContrast(accentRgb, LIGHT_INK);
  }

  const useDarkInk = ratioDark >= ratioLight;
  const accentForeground = useDarkInk ? '#09090B' : '#FFFFFF';
  const wcagRatio = Number((useDarkInk ? ratioDark : ratioLight).toFixed(2));
  const apcaValue = apcaLc(useDarkInk ? DARK_INK : LIGHT_INK, accentRgb);

  const isWarm = archetype.id === 'warm-organic';
  const surfaceCanvas = isDark
    ? isWarm
      ? '#12100E'
      : '#09090B'
    : isWarm
      ? '#FAF8F5'
      : '#FFFFFF';
  const surfaceElevated = isDark
    ? isWarm
      ? '#1A1714'
      : '#111115'
    : isWarm
      ? '#F3EFE9'
      : '#FAFAFA';
  const textPrimary = isDark ? '#FAFAFA' : '#09090B';
  const textMuted = isDark ? '#A1A1AA' : '#52525B';
  const borderColor = isDark
    ? archetype.id === 'neo-brutalist'
      ? 'rgba(250, 250, 250, 0.85)'
      : 'rgba(255, 255, 255, 0.14)'
    : archetype.id === 'neo-brutalist'
      ? '#09090B'
      : '#E4E4E7';

  return {
    archetype,
    polarity,
    hue,
    surfaceCanvas,
    surfaceElevated,
    textPrimary,
    textMuted,
    borderColor,
    accentOklch: `oklch(${L.toFixed(2)} ${C.toFixed(2)} ${hue})`,
    accentHex: rgbToHex(accentRgb),
    accentForeground,
    wcagRatio,
    apcaValue,
  };
}

export function buildDtcgPayload(direction: SynthesizedDirection) {
  return {
    $schema: 'https://tr.designtokens.org/format/',
    archetype: direction.archetype.id,
    polarity: direction.polarity,
    color: {
      surface: { $type: 'color', $value: direction.surfaceCanvas },
      elevated: { $type: 'color', $value: direction.surfaceElevated },
      brandPrimary: { $type: 'color', $value: direction.accentOklch },
      brandForeground: { $type: 'color', $value: direction.accentForeground },
    },
    dimension: {
      radiusCard: { $type: 'dimension', $value: direction.archetype.radius },
      borderWeight: { $type: 'dimension', $value: direction.archetype.borderWidth },
    },
  };
}

export function buildMcpToolPayload(
  direction: SynthesizedDirection,
  motionId: MotionArchetypeId
) {
  const mcpPolarity =
    direction.polarity === 'dark-only'
      ? ('dark-only' as const)
      : direction.polarity === 'light-only'
        ? ('light-only' as const)
        : direction.polarity === 'light'
          ? ('light-first' as const)
          : ('dark-first' as const);

  return {
    tool: 'synthesize_design_direction' as const,
    arguments: {
      brand: 'Precision Lab',
      domain: 'developer-platform',
      aesthetic: AESTHETIC_SCHEMA_MAP[direction.archetype.id],
      hue: direction.hue,
      polarity: mcpPolarity,
      motionArchetype: MOTION_SCHEMA_MAP[motionId],
    },
  };
}

export function CreativeDirectionPlayground() {
  const { locale, t } = useI18n();
  const homeCopy = HOME_COPY[locale] ?? HOME_COPY.en;
  const [archetypeId, setArchetypeId] = useState<ArchetypeId>('swiss-editorial');
  const [hue, setHue] = useState<number>(250);
  const [polarity, setPolarity] = useState<PlaygroundPolarity>('dark');
  const [motionId, setMotionId] = useState<CanonicalMotionArchetypeId>('tactical-canvas-2d');
  const [outputTab, setOutputTab] = useState<OutputTabId>('css');
  const [copied, setCopied] = useState(false);

  const activeArchetype =
    ARCHETYPES.find((item) => item.id === archetypeId) ?? ARCHETYPES[0];

  const direction = useMemo(
    () => synthesizeDirection(activeArchetype, hue, polarity),
    [activeArchetype, hue, polarity]
  );

  const motionOptions: { id: CanonicalMotionArchetypeId; label: string }[] = [
    { id: 'calm-zero-motion', label: homeCopy.playgroundExt.motionCalmZero },
    { id: 'tactical-canvas-2d', label: homeCopy.playgroundExt.motionTacticalCanvas },
    { id: 'css-3d-micro-tilt', label: homeCopy.playgroundExt.motionCss3d },
    { id: 'parallax-depth-2_5d', label: homeCopy.playgroundExt.motionParallax },
    { id: 'kinetic-type-choreography', label: homeCopy.playgroundExt.motionKineticType },
  ];

  const outputText = useMemo(() => {
    if (outputTab === 'css') {
      return `:root[data-archetype="${direction.archetype.id}"][data-theme="${direction.polarity}"] {
  --surface-canvas: ${direction.surfaceCanvas};
  --surface-elevated: ${direction.surfaceElevated};
  --brand-primary: ${direction.accentOklch};
  --brand-foreground: ${direction.accentForeground};
  --radius-card: ${direction.archetype.radius};
  --border-weight: ${direction.archetype.borderWidth};
}`;
    }

    if (outputTab === 'dtcg') {
      return JSON.stringify(buildDtcgPayload(direction), null, 2);
    }

    if (outputTab === 'design-md') {
      return `# DESIGN.md — ${direction.archetype.label}

## 1. Aesthetic Direction & Polarity
- **Archetype**: \`${direction.archetype.id}\` (${direction.archetype.label})
- **Polarity**: \`${direction.polarity}\`
- **Brand Hue**: \`${direction.hue}°\` (OKLCH \`${direction.accentOklch}\`)
- **Motion Archetype**: \`${motionId}\`
- **WCAG Contrast Floor**: \`${direction.wcagRatio.toFixed(2)}:1\` (>= 4.5:1 AA)

## 2. Core Tokens
\`\`\`css
:root[data-archetype="${direction.archetype.id}"][data-theme="${direction.polarity}"] {
  --surface-canvas: ${direction.surfaceCanvas};
  --surface-elevated: ${direction.surfaceElevated};
  --brand-primary: ${direction.accentOklch};
  --brand-foreground: ${direction.accentForeground};
  --radius-card: ${direction.archetype.radius};
  --border-weight: ${direction.archetype.borderWidth};
}
\`\`\`

## 3. Non-Negotiable Guardrails
- Compositor-only motion (\`transform\`, \`opacity\`) with \`prefers-reduced-motion\` lock.
- Minimum \`44px\` touch targets (\`min-h-11 min-w-11\`) on all interactive controls.
- Zero UI emojis (\`no-ui-emoji\`), iOS \`16px\` input floor (\`ios-input-zoom\`), and IME-safe inputs.`;
    }

    return JSON.stringify(buildMcpToolPayload(direction, motionId), null, 2);
  }, [direction, motionId, outputTab]);

  const handleSelectArchetype = (spec: ArchetypeSpec) => {
    setArchetypeId(spec.id);
    setHue(spec.defaultHue);
  };

  const handleCopyOutput = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const scopedStyle = {
    '--pg-canvas': direction.surfaceCanvas,
    '--pg-elevated': direction.surfaceElevated,
    '--pg-text': direction.textPrimary,
    '--pg-muted': direction.textMuted,
    '--pg-border': direction.borderColor,
    '--pg-accent': direction.accentOklch,
    '--pg-accent-fg': direction.accentForeground,
    '--pg-radius': direction.archetype.radius,
    '--pg-border-w': direction.archetype.borderWidth,
    '--pg-shadow':
      polarity === 'dark' || polarity === 'dark-only'
        ? direction.archetype.shadowDark
        : direction.archetype.shadowLight,
    '--pg-display-font': direction.archetype.fontDisplay,
    '--pg-tracking': direction.archetype.tracking,
  } as CSSProperties;

  return (
    <section
      aria-labelledby="creative-playground-heading"
      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl space-y-2">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--brand-primary)]">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{t.playground.eyebrow}</span>
          </p>
          <h2
            id="creative-playground-heading"
            className="font-site-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
          >
            {t.playground.title}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            {t.playground.subtitle}
          </p>
        </div>

        <Link
          to="/tokens"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
        >
          <span>{homeCopy.playgroundExt.tokensCta}</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="min-w-0 space-y-5 lg:col-span-5">
          {/* 6 Aesthetic Archetypes */}
          <div className="space-y-2">
            <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              <Layers className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
              <span>{t.playground.archetypeLabel}</span>
            </span>
            <div className="grid grid-cols-2 gap-2">
              {ARCHETYPES.map((spec) => {
                const active = spec.id === archetypeId;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectArchetype(spec)}
                    className={`min-h-[44px] rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    {spec.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hue Slider */}
          <div className="space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="playground-hue-slider"
                className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
              >
                <Sliders className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <span>{t.playground.hueLabel}</span>
              </label>
              <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
                {hue}°
              </span>
            </div>
            <input
              id="playground-hue-slider"
              type="range"
              min={0}
              max={360}
              value={hue}
              onChange={(e) => setHue(Number(e.target.value))}
              className="min-h-[44px] w-full cursor-pointer accent-[var(--brand-primary)]"
            />
          </div>

          {/* Polarity & Motion */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {t.playground.polarityLabel}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={polarity === 'dark'}
                  onClick={() => setPolarity('dark')}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    polarity === 'dark'
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t.playground.darkLabel}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={polarity === 'light'}
                  onClick={() => setPolarity('light')}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    polarity === 'light'
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t.playground.lightLabel}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={polarity === 'dark-only'}
                  onClick={() => setPolarity('dark-only')}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    polarity === 'dark-only'
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{homeCopy.playgroundExt.darkOnlyLabel}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={polarity === 'light-only'}
                  onClick={() => setPolarity('light-only')}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    polarity === 'light-only'
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{homeCopy.playgroundExt.lightOnlyLabel}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="playground-motion-select"
                className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
              >
                {t.playground.motionLabel}
              </label>
              <select
                id="playground-motion-select"
                value={motionId}
                onChange={(e) => setMotionId(e.target.value as CanonicalMotionArchetypeId)}
                className="min-h-[44px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-base md:text-xs text-[var(--text-primary)]"
              >
                {motionOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Scoped Live Preview + Token Output Column */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {/* Scoped Mini-App Preview Card */}
          <div
            style={{
              ...scopedStyle,
              backgroundColor: 'var(--pg-canvas)',
              color: 'var(--pg-text)',
              borderColor: 'var(--pg-border)',
              borderWidth: 'var(--pg-border-w)',
              borderRadius: 'var(--pg-radius)',
              boxShadow: 'var(--pg-shadow)',
            }}
            className="border p-5 transition-all duration-200 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                style={{
                  borderColor: 'var(--pg-border)',
                  backgroundColor: 'var(--pg-elevated)',
                  color: 'var(--pg-accent)',
                  borderRadius: 'var(--pg-radius)',
                }}
                className="inline-flex items-center border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider"
              >
                {t.playground.previewBadge} · {activeArchetype.label}
              </span>

              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
                <span
                  style={{
                    borderColor: 'var(--pg-border)',
                    backgroundColor: 'var(--pg-elevated)',
                    borderRadius: 'var(--pg-radius)',
                  }}
                  className="border px-2.5 py-1"
                >
                  {t.playground.wcagLabel}: {direction.wcagRatio.toFixed(2)}:1
                </span>
                <span
                  style={{
                    borderColor: 'var(--pg-border)',
                    backgroundColor: 'var(--pg-elevated)',
                    borderRadius: 'var(--pg-radius)',
                  }}
                  className="border px-2.5 py-1"
                >
                  {t.playground.apcaLabel}: {direction.apcaValue}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <h3
                style={{
                  fontFamily: 'var(--pg-display-font)',
                  letterSpacing: 'var(--pg-tracking)',
                }}
                className="text-xl font-bold sm:text-2xl"
              >
                {t.playground.previewTitle}
              </h3>
              <p style={{ color: 'var(--pg-muted)' }} className="text-sm leading-relaxed">
                {t.playground.previewBody}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  style={{
                    backgroundColor: 'var(--pg-accent)',
                    color: 'var(--pg-accent-fg)',
                    borderRadius: 'var(--pg-radius)',
                  }}
                  className="inline-flex min-h-[44px] items-center px-4 text-sm font-semibold transition-transform active:scale-[0.98]"
                >
                  {t.playground.previewPrimaryCta}
                </button>
                <button
                  type="button"
                  style={{
                    backgroundColor: 'var(--pg-elevated)',
                    borderColor: 'var(--pg-border)',
                    color: 'var(--pg-text)',
                    borderRadius: 'var(--pg-radius)',
                  }}
                  className="inline-flex min-h-[44px] items-center border px-4 text-sm font-medium"
                >
                  {t.playground.previewSecondaryCta}
                </button>
              </div>

              <span style={{ color: 'var(--pg-muted)' }} className="font-mono text-xs tabular-nums">
                {t.playground.previewMetricLabel}: {direction.accentHex} · {motionId}
              </span>
            </div>
          </div>

          {/* Tabbed Token / MCP Output */}
          <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3 py-2">
              <div className="flex flex-wrap items-center gap-1" role="tablist">
                {(
                  [
                    { id: 'css', label: t.playground.tabCss },
                    { id: 'dtcg', label: t.playground.tabDtcg },
                    { id: 'mcp', label: t.playground.tabMcp },
                    { id: 'design-md', label: 'DESIGN.md' },
                  ] as const
                ).map((tab) => {
                  const active = outputTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setOutputTab(tab.id)}
                      className={`min-h-[44px] rounded-md px-3 font-mono text-xs transition-colors ${
                        active
                          ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCopyOutput}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2} />
                    <span>{t.playground.copiedOutput}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{t.playground.copyOutput}</span>
                  </>
                )}
              </button>
            </div>

            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
              <code>{outputText}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
