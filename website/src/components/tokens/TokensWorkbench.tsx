import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Code2,
  Copy,
  Layers,
  Moon,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import type { SynthesizedDesignDirection } from '@/server/edge-mcp';
import {
  runCompileDtcg,
  runSynthesizeDirection,
  type CompileDtcgResponse,
} from '@/server/tokens';
import { getTokensCopy } from './tokens-copy';

type WorkbenchTab = 'studio' | 'compiler';
type StudioOutputTab = 'css' | 'dtcg' | 'designMd' | 'mcp';
type CompilerOutputTab = 'css' | 'dtcg' | 'designMd';
type PolarityOption = 'dual-polarity' | 'dark-first' | 'light-first' | 'dark-only' | 'light-only';
type SourceFormatOption = 'auto' | 'dtcg' | 'css' | 'design-md' | 'resolver';

const AESTHETIC_OPTIONS = [
  { id: 'swiss-editorial', label: 'Swiss Editorial' },
  { id: 'neo-brutalist', label: 'Neo-Brutalist' },
  { id: 'warm-organic', label: 'Warm Organic' },
  { id: 'spatial-bento', label: 'Spatial Bento' },
  { id: 'high-craft-monochrome', label: 'High-Craft Monochrome' },
  { id: 'kinetic-typographic', label: 'Kinetic Typographic' },
] as const;

const LAYOUT_OPTIONS = [
  { id: 'editorial-monograph', label: 'Editorial Monograph' },
  { id: 'bento-modular', label: 'Bento Modular' },
  { id: 'asymmetric-split', label: 'Asymmetric Split' },
  { id: 'dashboard-workbench', label: 'Dashboard Workbench' },
  { id: 'narrative-scroll', label: 'Narrative Scroll' },
] as const;

const MOTION_OPTIONS = [
  { id: 'calm-zero-motion', label: 'Calm Zero-Motion' },
  { id: 'tactical-canvas-2d', label: 'Tactical Canvas 2D' },
  { id: 'css-3d-micro-tilt', label: 'CSS 3D Micro-Tilt' },
  { id: 'parallax-depth-2_5d', label: 'Parallax Depth 2.5D' },
  { id: 'kinetic-type-choreography', label: 'Kinetic Type Choreography' },
] as const;

const POLARITY_OPTIONS: readonly PolarityOption[] = [
  'dual-polarity',
  'dark-first',
  'light-first',
  'dark-only',
  'light-only',
] as const;

const SAMPLE_DTCG_JSON = JSON.stringify(
  {
    $description: 'Precision Lab — W3C DTCG 2025.10 Sample',
    color: {
      light: {
        canvas: { $value: '#ffffff', $type: 'color' },
        elevated: { $value: '#fafafa', $type: 'color' },
        muted: { $value: '#f4f4f5', $type: 'color' },
        text: { $value: '#09090b', $type: 'color' },
        border: { $value: '#e4e4e7', $type: 'color' },
        brandPrimary: { $value: '#0069ff', $type: 'color' },
        brandSecondary: { $value: '#047857', $type: 'color' },
      },
      dark: {
        canvas: { $value: '#09090b', $type: 'color' },
        elevated: { $value: '#111115', $type: 'color' },
        muted: { $value: '#1c1c22', $type: 'color' },
        text: { $value: '#fafafa', $type: 'color' },
        border: { $value: '#27272a', $type: 'color' },
        brandPrimary: { $value: '#4d9aff', $type: 'color' },
        brandSecondary: { $value: '#34d399', $type: 'color' },
      },
    },
    radius: {
      sm: { $value: '4px', $type: 'dimension' },
      md: { $value: '8px', $type: 'dimension' },
      lg: { $value: '14px', $type: 'dimension' },
    },
  },
  null,
  2
);

const SAMPLE_TAILWIND_CSS = `/* Precision Lab UI — Tailwind v4 @theme inline & light-dark() */
:root {
  color-scheme: light dark;
  --surface-canvas: light-dark(#ffffff, #09090b);
  --surface-elevated: light-dark(#fafafa, #111115);
  --surface-muted: light-dark(#f4f4f5, #1c1c22);
  --text-primary: light-dark(#09090b, #fafafa);
  --border-hairline: light-dark(#e4e4e7, #27272a);
  --brand-primary: light-dark(#4f46e5, #818cf8);
  --brand-secondary: light-dark(#0e7490, #22d3ee);
}

@theme inline {
  --color-surface-canvas: var(--surface-canvas);
  --color-brand-primary: var(--brand-primary);
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 14px;
}`;

const SAMPLE_DESIGN_MD = `# Acme Studio — DESIGN.md

## Palette & Polarity
- Dark canvas: \`#09090B\`, text: \`#FAFAFA\`, primary: \`#F59E0B\`, secondary: \`#FB7185\`
- Light canvas: \`#FFFFFF\`, text: \`#09090B\`, primary: \`#B45309\`, secondary: \`#E11D48\`

## Typography & Radii
- Display: \`'Space Grotesk', system-ui, sans-serif\`
- Body: \`'Inter', system-ui, sans-serif\`
- Mono: \`'JetBrains Mono', monospace\`
- Radii: sm=4px, md=8px, lg=14px`;

export function TokensWorkbench() {
  const { locale } = useI18n();
  const copy = getTokensCopy(locale);

  const [activeTab, setActiveTab] = useState<WorkbenchTab>('studio');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Tab 1: Direction & Polarity Studio state
  const [brand, setBrand] = useState('Precision Lab');
  const [domain, setDomain] = useState('developer-platform');
  const [aesthetic, setAesthetic] = useState<string>('swiss-editorial');
  const [layoutGrammar, setLayoutGrammar] = useState<string>('editorial-monograph');
  const [motionArchetype, setMotionArchetype] = useState<string>('calm-zero-motion');
  const [polarity, setPolarity] = useState<PolarityOption>('dual-polarity');
  const [hue, setHue] = useState<number>(215);
  const [secondaryHue, setSecondaryHue] = useState<number>(160);
  const [specimenMode, setSpecimenMode] = useState<'dark' | 'light'>('dark');
  const [studioOutputTab, setStudioOutputTab] = useState<StudioOutputTab>('css');
  const [studioLoading, setStudioLoading] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [studioResult, setStudioResult] = useState<SynthesizedDesignDirection | null>(null);

  // Tab 2: W3C DTCG 2025.10 Bidirectional Compiler state
  const [sourceFormat, setSourceFormat] = useState<SourceFormatOption>('auto');
  const [compilerBrand, setCompilerBrand] = useState('Precision Lab');
  const [legacyThemeSyntax, setLegacyThemeSyntax] = useState(false);
  const [compilerInput, setCompilerInput] = useState(SAMPLE_DTCG_JSON);
  const [compilerOutputTab, setCompilerOutputTab] = useState<CompilerOutputTab>('css');
  const [compilerLoading, setCompilerLoading] = useState(false);
  const [compilerError, setCompilerError] = useState<string | null>(null);
  const [compilerResult, setCompilerResult] = useState<CompileDtcgResponse | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (polarity === 'dark-only' || polarity === 'dark-first') {
      setSpecimenMode('dark');
    } else if (polarity === 'light-only' || polarity === 'light-first') {
      setSpecimenMode('light');
    }
  }, [polarity]);

  // Initial synthesis + compilation on mount
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [synth, compiled] = await Promise.all([
          runSynthesizeDirection({
            data: {
              brand: 'Precision Lab',
              domain: 'developer-platform',
              aesthetic: 'swiss-editorial',
              layoutGrammar: 'editorial-monograph',
              motionArchetype: 'calm-zero-motion',
              polarity: 'dual-polarity',
              hue: 215,
              secondaryHue: 160,
            },
          }),
          runCompileDtcg({
            data: {
              sourceFormat: 'dtcg',
              content: SAMPLE_DTCG_JSON,
              brand: 'Precision Lab',
              legacyThemeSyntax: false,
            },
          }),
        ]);
        if (!cancelled) {
          setStudioResult(synth);
          setCompilerResult(compiled);
        }
      } catch {
        // User can retry via explicit button
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCopy(key: string, text: string) {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  }

  async function handleSynthesize() {
    setStudioLoading(true);
    setStudioError(null);
    try {
      const res = await runSynthesizeDirection({
        data: {
          brand: brand.trim() || 'Precision Lab',
          domain: domain.trim() || 'developer-platform',
          aesthetic,
          layoutGrammar,
          motionArchetype,
          polarity,
          hue,
          secondaryHue,
        },
      });
      setStudioResult(res);
    } catch (err) {
      setStudioError(err instanceof Error ? err.message : copy.errors.synthesizeFailed);
    } finally {
      setStudioLoading(false);
    }
  }

  async function handleCompile(overrideContent?: string, overrideFormat?: SourceFormatOption) {
    const contentToCompile = overrideContent ?? compilerInput;
    if (!contentToCompile.trim()) {
      setCompilerError(copy.errors.emptyInput);
      return;
    }
    setCompilerLoading(true);
    setCompilerError(null);
    try {
      const res = await runCompileDtcg({
        data: {
          sourceFormat: overrideFormat ?? sourceFormat,
          content: contentToCompile,
          brand: compilerBrand.trim() || undefined,
          legacyThemeSyntax,
        },
      });
      setCompilerResult(res);
    } catch (err) {
      setCompilerError(err instanceof Error ? err.message : copy.errors.compileFailed);
    } finally {
      setCompilerLoading(false);
    }
  }

  function handleOpenInCompiler() {
    if (!studioResult) return;
    const dtcgJson = JSON.stringify(studioResult.dtcgTokens, null, 2);
    setCompilerInput(dtcgJson);
    setSourceFormat('dtcg');
    setCompilerBrand(studioResult.direction.brand);
    setActiveTab('compiler');
    void handleCompile(dtcgJson, 'dtcg');
  }

  function handleTextareaKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleCompile();
    }
  }

  const activeStudioSurface = (() => {
    if (!studioResult) return null;
    if (studioResult.direction.polarity === 'dark-only') return studioResult.palette.dark ?? null;
    if (studioResult.direction.polarity === 'light-only') return studioResult.palette.light ?? null;
    return specimenMode === 'dark'
      ? (studioResult.palette.dark ?? studioResult.palette.light ?? null)
      : (studioResult.palette.light ?? studioResult.palette.dark ?? null);
  })();

  const studioOutputText = (() => {
    if (!studioResult) return '';
    switch (studioOutputTab) {
      case 'css':
        return studioResult.cssTokens;
      case 'dtcg':
        return JSON.stringify(studioResult.dtcgTokens, null, 2);
      case 'designMd':
        return studioResult.designMd;
      case 'mcp':
        return JSON.stringify(
          {
            tool: 'synthesize_design_direction',
            arguments: {
              brand: studioResult.direction.brand,
              domain: studioResult.direction.domain,
              aesthetic: studioResult.direction.aesthetic,
              layoutGrammar: studioResult.direction.layoutGrammar,
              motionArchetype: studioResult.direction.motionArchetype,
              polarity: studioResult.direction.polarity,
              hue: studioResult.direction.hue,
              secondaryHue: studioResult.direction.secondaryHue,
            },
          },
          null,
          2
        );
    }
  })();

  const compilerOutputText = (() => {
    if (!compilerResult) return '';
    switch (compilerOutputTab) {
      case 'css':
        return compilerResult.cssTokens;
      case 'dtcg':
        return JSON.stringify(compilerResult.dtcgTokens, null, 2);
      case 'designMd':
        return compilerResult.designMd;
    }
  })();

  const isSingleDark = studioResult?.direction.polarity === 'dark-only';
  const isSingleLight = studioResult?.direction.polarity === 'light-only';
  const showLightMatrix = Boolean(studioResult?.contrastReport.light) && !isSingleDark;
  const showDarkMatrix = Boolean(studioResult?.contrastReport.dark) && !isSingleLight;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 border-b border-[var(--border-hairline)] pb-6">
        <div className="mb-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
          <Layers className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{copy.eyebrow}</span>
        </div>
        <h1 className="font-site-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">
          {copy.subtitle}
        </p>

        {/* Object-first primary tabs */}
        <div
          className="mt-6 flex flex-wrap gap-2"
          role="tablist"
          aria-label={copy.eyebrow}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'studio'}
            onClick={() => setActiveTab('studio')}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
              activeTab === 'studio'
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
            }`}
          >
            <Sliders className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.tabs.studio}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'compiler'}
            onClick={() => setActiveTab('compiler')}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
              activeTab === 'compiler'
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
            }`}
          >
            <Code2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{copy.tabs.compiler}</span>
          </button>
        </div>
      </header>

      {activeTab === 'studio' ? (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12" aria-label={copy.tabs.studio}>
          {/* Controls Column */}
          <div className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="studio-brand"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.studio.brandLabel}
                </label>
                <input
                  id="studio-brand"
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder={copy.studio.brandPlaceholder}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="studio-domain"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.studio.domainLabel}
                </label>
                <input
                  id="studio-domain"
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="studio-aesthetic"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.studio.aestheticLabel}
                </label>
                <select
                  id="studio-aesthetic"
                  value={aesthetic}
                  onChange={(e) => setAesthetic(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                >
                  {AESTHETIC_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="studio-layout"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.studio.layoutLabel}
                </label>
                <select
                  id="studio-layout"
                  value={layoutGrammar}
                  onChange={(e) => setLayoutGrammar(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                >
                  {LAYOUT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="studio-motion"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.studio.motionLabel}
                </label>
                <select
                  id="studio-motion"
                  value={motionArchetype}
                  onChange={(e) => setMotionArchetype(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                >
                  {MOTION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="studio-polarity"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.studio.polarityLabel}
                </label>
                <select
                  id="studio-polarity"
                  value={polarity}
                  onChange={(e) => setPolarity(e.target.value as PolarityOption)}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                >
                  {POLARITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {copy.polarities[opt]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <div className="mb-1.5 flex items-center justify-between font-mono text-xs text-[var(--text-muted)]">
                  <label htmlFor="studio-hue">{copy.studio.hueLabel}</label>
                  <span className="tabular-nums text-[var(--text-primary)]">{hue}°</span>
                </div>
                <input
                  id="studio-hue"
                  type="range"
                  min={0}
                  max={360}
                  value={hue}
                  onChange={(e) => setHue(Number(e.target.value))}
                  className="min-h-11 w-full cursor-pointer accent-[var(--brand-primary)]"
                />
              </div>
              <div className="min-w-0">
                <div className="mb-1.5 flex items-center justify-between font-mono text-xs text-[var(--text-muted)]">
                  <label htmlFor="studio-secondary-hue">{copy.studio.secondaryHueLabel}</label>
                  <span className="tabular-nums text-[var(--text-primary)]">{secondaryHue}°</span>
                </div>
                <input
                  id="studio-secondary-hue"
                  type="range"
                  min={0}
                  max={360}
                  value={secondaryHue}
                  onChange={(e) => setSecondaryHue(Number(e.target.value))}
                  className="min-h-11 w-full cursor-pointer accent-[var(--brand-secondary)]"
                />
              </div>
            </div>

            {studioError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[var(--text-primary)]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" strokeWidth={1.75} aria-hidden="true" />
                <span>{studioError}</span>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => void handleSynthesize()}
                disabled={studioLoading}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{studioLoading ? copy.studio.synthesizingBtn : copy.studio.synthesizeBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleOpenInCompiler}
                disabled={!studioResult}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                <span>{copy.studio.openInCompilerBtn}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Specimen, Contrast Matrix & Outputs Column */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            {/* Live Surface Specimen */}
            {studioResult && activeStudioSurface ? (
              <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    {copy.studio.specimenTitle}
                  </span>
                  {!isSingleDark && !isSingleLight ? (
                    <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0.5">
                      <button
                        type="button"
                        onClick={() => setSpecimenMode('dark')}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                          specimenMode === 'dark'
                            ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        <Moon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>{copy.studio.darkModeLabel}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpecimenMode('light')}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                          specimenMode === 'light'
                            ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        <Sun className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>{copy.studio.lightModeLabel}</span>
                      </button>
                    </div>
                  ) : null}
                </div>

                <div
                  style={
                    {
                      '--brand-primary': activeStudioSurface.primary,
                      '--brand-secondary': activeStudioSurface.secondary,
                      '--brand-foreground': activeStudioSurface.primaryForeground,
                      '--on-brand-gradient': activeStudioSurface.onBrandGradient,
                      '--brand-gradient': `linear-gradient(135deg, ${activeStudioSurface.primary}, ${activeStudioSurface.secondary})`,
                      backgroundColor: activeStudioSurface.canvas,
                      color: activeStudioSurface.text,
                      borderColor: activeStudioSurface.border,
                      borderRadius: studioResult.direction.radii.lg,
                    } as CSSProperties
                  }
                  className="border p-5"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs" style={{ color: activeStudioSurface.textMuted }}>
                      {studioResult.direction.brand} · {studioResult.direction.aestheticLabel}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-medium"
                      style={{
                        backgroundColor: activeStudioSurface.muted,
                        color: activeStudioSurface.text,
                      }}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>{copy.studio.specimenBadge}</span>
                    </span>
                  </div>
                  <h2
                    className="text-lg font-bold"
                    style={{
                      fontFamily: studioResult.direction.typography.display,
                      letterSpacing: studioResult.direction.typography.trackingDisplay,
                    }}
                  >
                    {copy.studio.specimenHeading}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed" style={{ color: activeStudioSurface.textMuted }}>
                    {copy.studio.specimenBody}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                      style={{ borderRadius: studioResult.direction.radii.md }}
                    >
                      {copy.studio.specimenPrimaryCta}
                    </button>
                    <button
                      type="button"
                      className="brand-gradient-surface min-h-11 rounded-lg px-4 py-2 text-sm font-semibold text-[var(--on-brand-gradient)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                      style={{ borderRadius: studioResult.direction.radii.md }}
                    >
                      {copy.studio.specimenSecondaryCta}
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {/* WCAG 2.2 AA & APCA Lc Contrast Matrix */}
            {studioResult ? (
              <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
                <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  {copy.studio.contrastTitle}
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {showDarkMatrix && studioResult.contrastReport.dark ? (
                    <ContrastCard
                      title={copy.studio.darkModeLabel}
                      report={studioResult.contrastReport.dark}
                      copy={copy}
                    />
                  ) : null}
                  {showLightMatrix && studioResult.contrastReport.light ? (
                    <ContrastCard
                      title={copy.studio.lightModeLabel}
                      report={studioResult.contrastReport.light}
                      copy={copy}
                    />
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Generated Artifacts */}
            {studioResult ? (
              <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    {copy.studio.outputTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy(`studio-${studioOutputTab}`, studioOutputText)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                  >
                    {copiedKey === `studio-${studioOutputTab}` ? (
                      <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span>
                      {copiedKey === `studio-${studioOutputTab}` ? copy.actions.copied : copy.actions.copy}
                    </span>
                  </button>
                </div>

                <div className="mb-3 flex flex-wrap gap-2">
                  {(['css', 'dtcg', 'designMd', 'mcp'] as const).map((tabId) => (
                    <button
                      key={tabId}
                      type="button"
                      onClick={() => setStudioOutputTab(tabId)}
                      className={`min-h-11 rounded-lg border px-3 py-2 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                        studioOutputTab === tabId
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {copy.studio.outputTabs[tabId]}
                    </button>
                  ))}
                </div>

                <pre className="max-h-96 overflow-x-auto overflow-y-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
                  <code>{studioOutputText}</code>
                </pre>
              </div>
            ) : null}
          </div>
        </section>
      ) : (
        /* Tab 2: W3C DTCG 2025.10 Bidirectional Compiler */
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12" aria-label={copy.tabs.compiler}>
          <div className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-6">
            {/* Sample Loaders */}
            <div>
              <span className="mb-2 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {copy.compiler.sampleLabel}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompilerInput(SAMPLE_DTCG_JSON);
                    setSourceFormat('dtcg');
                  }}
                  className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  {copy.compiler.samples.dtcg}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCompilerInput(SAMPLE_TAILWIND_CSS);
                    setSourceFormat('css');
                  }}
                  className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  {copy.compiler.samples.css}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCompilerInput(SAMPLE_DESIGN_MD);
                    setSourceFormat('design-md');
                  }}
                  className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  {copy.compiler.samples.designMd}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="compiler-source-format"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.compiler.sourceFormatLabel}
                </label>
                <select
                  id="compiler-source-format"
                  value={sourceFormat}
                  onChange={(e) => setSourceFormat(e.target.value as SourceFormatOption)}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                >
                  <option value="auto">{copy.compiler.sourceFormats.auto}</option>
                  <option value="dtcg">{copy.compiler.sourceFormats.dtcg}</option>
                  <option value="css">{copy.compiler.sourceFormats.css}</option>
                  <option value="design-md">{copy.compiler.sourceFormats.designMd}</option>
                  <option value="resolver">{copy.compiler.sourceFormats.resolver}</option>
                </select>
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="compiler-brand"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.compiler.brandLabel}
                </label>
                <input
                  id="compiler-brand"
                  type="text"
                  value={compilerBrand}
                  onChange={(e) => setCompilerBrand(e.target.value)}
                  placeholder={copy.compiler.brandPlaceholder}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                />
              </div>
            </div>

            <div className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2">
              <div className="min-w-0">
                <span className="block text-sm font-medium text-[var(--text-primary)]">
                  {copy.compiler.legacyThemeLabel}
                </span>
                <span className="block text-xs text-[var(--text-muted)]">
                  {copy.compiler.legacyThemeHint}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={legacyThemeSyntax}
                aria-label={copy.compiler.legacyThemeLabel}
                onClick={() => setLegacyThemeSyntax((v) => !v)}
                className={`relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border px-3 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                  legacyThemeSyntax
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)]'
                }`}
              >
                {legacyThemeSyntax ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="compiler-input"
                className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
              >
                {copy.compiler.inputLabel}
              </label>
              <textarea
                id="compiler-input"
                rows={12}
                value={compilerInput}
                onChange={(e) => setCompilerInput(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder={copy.compiler.inputPlaceholder}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-base leading-relaxed text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
              />
            </div>

            {compilerError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[var(--text-primary)]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" strokeWidth={1.75} aria-hidden="true" />
                <span>{compilerError}</span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => void handleCompile()}
              disabled={compilerLoading}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
            >
              <Code2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{compilerLoading ? copy.compiler.compilingBtn : copy.compiler.compileBtn}</span>
            </button>
          </div>

          {/* Compiler Output Column */}
          <div className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-6">
            {compilerResult ? (
              <>
                <div className="grid grid-cols-3 gap-3">
                  <div className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
                    <span className="block font-mono text-xs text-[var(--text-muted)]">
                      {copy.compiler.tokenCountLabel}
                    </span>
                    <span className="mt-1 block font-mono text-lg font-bold tabular-nums text-[var(--text-primary)]">
                      {compilerResult.tokenCount}
                    </span>
                  </div>
                  <div className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
                    <span className="block font-mono text-xs text-[var(--text-muted)]">
                      {copy.compiler.detectedFormatLabel}
                    </span>
                    <span className="mt-1 block truncate font-mono text-lg font-bold text-[var(--text-primary)]">
                      {compilerResult.inputFormat}
                    </span>
                  </div>
                  <div className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
                    <span className="block font-mono text-xs text-[var(--text-muted)]">
                      {copy.compiler.contrastStatusLabel}
                    </span>
                    <span
                      className={`mt-1 inline-flex items-center gap-1 font-mono text-lg font-bold ${
                        compilerResult.contrastReport.passed ? 'text-[#10B981]' : 'text-[#EF4444]'
                      }`}
                    >
                      {compilerResult.contrastReport.passed
                        ? copy.studio.passBadge
                        : copy.studio.warnBadge}
                    </span>
                  </div>
                </div>

                {/* Contrast Checks Summary */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {compilerResult.contrastReport.checks.map((chk) => (
                    <div
                      key={`${chk.polarity}-${chk.pair}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs"
                    >
                      <span className="truncate text-[var(--text-muted)]">
                        {chk.polarity} · {chk.pair}
                      </span>
                      <span className="shrink-0 tabular-nums text-[var(--text-primary)]">
                        {chk.wcagRatio}:1 (Lc {chk.apcaLc})
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    {copy.compiler.outputTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy(`compiler-${compilerOutputTab}`, compilerOutputText)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                  >
                    {copiedKey === `compiler-${compilerOutputTab}` ? (
                      <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span>
                      {copiedKey === `compiler-${compilerOutputTab}` ? copy.actions.copied : copy.actions.copy}
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(['css', 'dtcg', 'designMd'] as const).map((tabId) => (
                    <button
                      key={tabId}
                      type="button"
                      onClick={() => setCompilerOutputTab(tabId)}
                      className={`min-h-11 rounded-lg border px-3 py-2 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                        compilerOutputTab === tabId
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {copy.compiler.outputTabs[tabId]}
                    </button>
                  ))}
                </div>

                <pre className="max-h-[28rem] overflow-x-auto overflow-y-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
                  <code>{compilerOutputText}</code>
                </pre>
              </>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}

interface ContrastMetric {
  wcagRatio: number;
  apcaLc: number;
  aaPass: boolean;
}

interface PolarityContrastReport {
  bodyOnCanvas: ContrastMetric;
  mutedOnCanvas: ContrastMetric;
  foregroundOnPrimary: ContrastMetric;
  foregroundOnSecondary: ContrastMetric;
  gradientWorstCase: {
    foreground: string;
    minWcagRatio: number;
    aaPass: boolean;
  };
}

function ContrastCard({
  title,
  report,
  copy,
}: {
  title: string;
  report: PolarityContrastReport;
  copy: ReturnType<typeof getTokensCopy>;
}) {
  const rows = [
    { label: copy.studio.pairBodyOnCanvas, wcag: report.bodyOnCanvas.wcagRatio, apca: report.bodyOnCanvas.apcaLc, pass: report.bodyOnCanvas.aaPass },
    { label: copy.studio.pairMutedOnCanvas, wcag: report.mutedOnCanvas.wcagRatio, apca: report.mutedOnCanvas.apcaLc, pass: report.mutedOnCanvas.aaPass },
    { label: copy.studio.pairFgOnPrimary, wcag: report.foregroundOnPrimary.wcagRatio, apca: report.foregroundOnPrimary.apcaLc, pass: report.foregroundOnPrimary.aaPass },
    { label: copy.studio.pairFgOnSecondary, wcag: report.foregroundOnSecondary.wcagRatio, apca: report.foregroundOnSecondary.apcaLc, pass: report.foregroundOnSecondary.aaPass },
    { label: copy.studio.pairGradientWorstCase, wcag: report.gradientWorstCase.minWcagRatio, apca: null, pass: report.gradientWorstCase.aaPass },
  ];

  return (
    <div className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">{title}</span>
      </div>
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate text-[var(--text-muted)]">{row.label}</span>
            <div className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
              <span className="text-[var(--text-primary)]">
                {row.wcag}:1{row.apca !== null ? ` · Lc ${row.apca}` : ''}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  row.pass ? 'bg-[#10B981]/15 text-[#10B981]' : 'bg-[#EF4444]/15 text-[#EF4444]'
                }`}
              >
                {row.pass ? copy.studio.passBadge : copy.studio.warnBadge}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
