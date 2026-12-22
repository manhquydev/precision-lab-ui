import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Code2,
  Copy,
  Download,
  FileText,
  GitCompareArrows,
  Layers,
  Moon,
  Share2,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Terminal,
  Upload,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import type { ContrastDiffReport, SynthesizedDesignDirection } from '@/server/edge-mcp';
import {
  runCompileDtcg,
  runDiffDtcg,
  runSynthesizeDirection,
  type CompileDtcgResponse,
} from '@/server/tokens';
import { getTokensCopy } from './tokens-copy';
import {
  ASSISTANT_LABELS,
  BRIEF_SCENARIOS,
  BRIEF_SCENARIO_MAP,
  SAMPLE_COMPONENTS_JSON,
  SAMPLE_GLOBALS_CSS,
  MAX_PRIMARY_ARTIFACT_LENGTH,
  SAMPLE_TAILWIND_CONFIG,
  computeBriefFingerprint,
  createApprovedBriefSnapshot,
  decodeBriefFromSearchParams,
  detectBrownfieldSourceFormat,
  encodeBriefToSearchParams,
  extractBrownfieldFromCompiledDtcg,
  extractBrownfieldFromComponentsJson,
  extractBrownfieldFromTailwindConfig,
  extractBrownfieldFromWebSource,
  isApprovedSnapshotCurrent,
  isValidHexColor,
  recommendBriefFromIntent,
  type ApprovedBriefSnapshot,
  type BriefAssistant,
  type BriefDraftInput,
  type BriefFramework,
  type BriefGuards,
  type BriefPolarity,
  type BriefScenarioId,
  type BriefScope,
  type BrownfieldExtractionResult,
} from './brief-builder';
import type { ComponentsJsonInventory } from '@/lib/components-json-importer';

type WorkbenchTab = 'brief' | 'studio' | 'compiler' | 'diff';
const WORKBENCH_TABS: readonly WorkbenchTab[] = ['brief', 'studio', 'compiler', 'diff'];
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

const SAMPLE_SHADCN_GLOBALS_CSS = `/* shadcn/ui & v0 globals.css (bare HSL channels) */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --popover: 0 0% 100%;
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
  --card: 222.2 84% 4.9%;
  --popover: 222.2 84% 4.9%;
  --primary: 217.2 91.2% 59.8%;
  --primary-foreground: 222.2 47.4% 11.2%;
  --secondary: 217.2 32.6% 17.5%;
  --muted: 217.2 32.6% 17.5%;
  --border: 217.2 32.6% 17.5%;
  --input: 217.2 32.6% 17.5%;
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

const SAMPLE_DIFF_BEFORE = SAMPLE_DTCG_JSON;

const SAMPLE_DIFF_AFTER = JSON.stringify(
  {
    $description: 'Precision Lab — Candidate (With Light Text Regression)',
    color: {
      light: {
        canvas: { $value: '#ffffff', $type: 'color' },
        elevated: { $value: '#fafafa', $type: 'color' },
        muted: { $value: '#f4f4f5', $type: 'color' },
        text: { $value: '#9ca3af', $type: 'color' },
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
  },
  null,
  2
);

function normalizeQueryHex(raw: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const withHash = /^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(trimmed) ? `#${trimmed}` : trimmed;
  return isValidHexColor(withHash) ? withHash : '';
}

function escapePreviewHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildStandaloneDualViewportHtml(
  directionResult: SynthesizedDesignDirection,
  options: { primaryArtifact: string; visitorAction: string }
): string {
  const dir = directionResult.direction;
  const brand = escapePreviewHtml(dir.brand || 'Precision Lab App');
  const domain = escapePreviewHtml(dir.domain || 'product');
  const archetype = escapePreviewHtml(dir.aestheticLabel || dir.aesthetic);
  const layout = escapePreviewHtml(dir.layoutLabel || dir.layoutGrammar);
  const motion = escapePreviewHtml(dir.motionLabel || dir.motionArchetype);
  const polarity = escapePreviewHtml(dir.polarity);
  const primaryArtifact = escapePreviewHtml(options.primaryArtifact);
  const visitorAction = escapePreviewHtml(options.visitorAction);
  const isDual = dir.polarity === 'dual-polarity' || Boolean(directionResult.palette.light && directionResult.palette.dark);
  const initialTheme = dir.polarity === 'light-only' || dir.polarity === 'light-first' ? 'light' : 'dark';
  const activeContrast =
    initialTheme === 'light'
      ? (directionResult.contrastReport.light ?? directionResult.contrastReport.dark)
      : (directionResult.contrastReport.dark ?? directionResult.contrastReport.light);
  const wcagRatio = activeContrast?.bodyOnCanvas?.wcagRatio ?? '4.5+';
  const apcaLc = activeContrast?.bodyOnCanvas?.apcaLc ?? '90+';

  const stageMarkup = (label: string, modeClass: string) => `
    <div class="plui-stage ${modeClass}">
      <div class="plui-stage-top">
        <strong>${brand}</strong>
        <span class="plui-pill">${domain} · ${label}</span>
      </div>
      <div class="plui-stage-grid">
        <div>
          <p class="plui-kicker">${archetype} / ${layout}</p>
          <h2>${brand}</h2>
          <p class="plui-muted">${motion}</p>
          <button type="button" class="plui-cta">${visitorAction}</button>
        </div>
        <div class="plui-card">
          <div class="plui-kicker">Primary Artifact</div>
          <div class="plui-card-title">${primaryArtifact}</div>
        </div>
      </div>
    </div>
  `;

  return `<!doctype html>
<html lang="en" class="${initialTheme}" data-theme="${initialTheme}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${brand} — Pre-Approval Dual-Viewport Preview (375px + 1440px)</title>
  <style>
${directionResult.cssTokens}
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; background: var(--surface-canvas); color: var(--text-primary); font-family: system-ui, -apple-system, sans-serif; }
    .plui-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 20px; background: var(--surface-elevated); border-bottom: 1px solid var(--border-hairline); font-size: 12px; }
    .plui-badges { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .plui-badge { padding: 4px 10px; border-radius: 999px; border: 1px solid var(--border-hairline); background: var(--surface-muted); }
    .plui-stages { display: grid; grid-template-columns: 375px minmax(0, 1fr); gap: 24px; padding: 24px; align-items: start; }
    @media (max-width: 1100px) { .plui-stages { grid-template-columns: 1fr; } }
    .plui-frame-mobile { width: 375px; max-width: 100%; border: 1px solid var(--border-hairline); border-radius: 12px; overflow: hidden; }
    .plui-frame-desktop-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--border-hairline); border-radius: 12px; }
    .plui-frame-desktop { width: 1440px; }
    .plui-stage { padding: 20px; display: flex; flex-direction: column; gap: 16px; }
    .plui-stage-desktop { padding: 32px 44px; }
    .plui-stage-top { display: flex; justify-content: space-between; align-items: center; padding-bottom: 12px; border-bottom: 1px solid var(--border-hairline); }
    .plui-stage-grid { display: grid; gap: 16px; }
    .plui-stage-desktop .plui-stage-grid { grid-template-columns: 1.1fr 0.9fr; align-items: center; gap: 28px; }
    .plui-kicker { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--brand-primary); margin: 0 0 6px; }
    .plui-muted { color: var(--text-muted); font-size: 13px; margin: 0 0 14px; }
    .plui-pill { font-size: 11px; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--border-hairline); color: var(--text-muted); }
    .plui-cta { min-height: 44px; padding: 10px 18px; border-radius: 10px; border: 1px solid var(--brand-primary); background: var(--brand-primary); color: var(--brand-foreground); font-weight: 600; cursor: pointer; }
    .plui-card { padding: 16px; border-radius: 12px; border: 1px solid var(--border-hairline); background: var(--surface-elevated); }
    .plui-card-title { font-weight: 600; font-size: 16px; }
  </style>
</head>
<body>
  <header class="plui-bar">
    <strong>PRE-APPROVAL PREVIEW — 0 repository files modified</strong>
    <div class="plui-badges">
      <span class="plui-badge">${archetype}</span>
      <span class="plui-badge">${layout}</span>
      <span class="plui-badge">${motion}</span>
      <span class="plui-badge">${polarity}</span>
      <span class="plui-badge">WCAG AA (${escapePreviewHtml(String(wcagRatio))}:1)</span>
      <span class="plui-badge">APCA Lc ${escapePreviewHtml(String(apcaLc))}</span>
      ${isDual ? '<button type="button" id="plui-polarity-btn" class="plui-cta">Switch Polarity</button>' : ''}
    </div>
  </header>
  <section class="plui-stages">
    <div><div class="plui-kicker">Mobile Stage (375px)</div><div class="plui-frame-mobile">${stageMarkup('375px', 'plui-stage-mobile')}</div></div>
    <div><div class="plui-kicker">Desktop Stage (1440px)</div><div class="plui-frame-desktop-wrap"><div class="plui-frame-desktop">${stageMarkup('1440px', 'plui-stage-desktop')}</div></div></div>
  </section>
  ${
    isDual
      ? `<script>(function(){var b=document.getElementById('plui-polarity-btn');if(!b)return;b.addEventListener('click',function(){var r=document.documentElement;var n=r.getAttribute('data-theme')==='light'?'dark':'light';r.setAttribute('data-theme',n);r.classList.remove('light','dark');r.classList.add(n);});})();</script>`
      : ''
  }
</body>
</html>
`;
}

function downloadTextFile(
  filename: string,
  content: string,
  mimeType = 'text/markdown;charset=utf-8'
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function TokensWorkbench({
  initialTab,
  initialScope,
}: {
  initialTab?: WorkbenchTab;
  initialScope?: BriefScope;
} = {}) {
  const { locale } = useI18n();
  const copy = getTokensCopy(locale);

  const [activeTab, setActiveTab] = useState<WorkbenchTab>(initialTab ?? 'studio');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reviewControlsRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Partial<Record<WorkbenchTab, HTMLButtonElement | null>>>({});

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentTab: WorkbenchTab) => {
    const idx = WORKBENCH_TABS.indexOf(currentTab);
    if (idx === -1) return;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % WORKBENCH_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + WORKBENCH_TABS.length) % WORKBENCH_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = WORKBENCH_TABS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = WORKBENCH_TABS[nextIdx];
    setActiveTab(nextTab);
    tabButtonRefs.current[nextTab]?.focus();
  };

  // Tab 0: Project Brief & AI Prompt Builder state
  const [briefScenario, setBriefScenario] = useState<BriefScenarioId>('saas-pricing');
  const [customAesthetic, setCustomAesthetic] = useState<string>('swiss-editorial');
  const [customLayoutGrammar, setCustomLayoutGrammar] = useState<string>('asymmetric-split');
  const [briefScope, setBriefScope] = useState<BriefScope>(initialScope ?? 'brownfield');
  const [briefFramework, setBriefFramework] = useState<BriefFramework>('react');
  const [briefAssistant, setBriefAssistant] = useState<BriefAssistant>('claude');
  const [briefPrimaryHex, setBriefPrimaryHex] = useState<string>('');
  const [briefSecondaryHex, setBriefSecondaryHex] = useState<string>('');
  const [briefPolarity, setBriefPolarity] = useState<BriefPolarity>('dual-polarity');
  const [briefBrandName, setBriefBrandName] = useState<string>('Acme Studio');
  const [briefVisitorAction, setBriefVisitorAction] = useState<string>('');
  const [briefPrimaryArtifact, setBriefPrimaryArtifact] = useState<string>('');
  const [briefGuards, setBriefGuards] = useState<BriefGuards>({
    noEmoji: true,
    strictContrast: true,
    mobileTouchAndZoom: true,
    respectReducedMotion: true,
  });
  const [briefPreviewLoading, setBriefPreviewLoading] = useState(false);
  const [briefApproveLoading, setBriefApproveLoading] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);
  const [draftPreview, setDraftPreview] = useState<{
    fingerprint: string;
    directionResult: SynthesizedDesignDirection;
  } | null>(null);
  const [approvedSnapshot, setApprovedSnapshot] = useState<ApprovedBriefSnapshot | null>(null);
  const [briefInvalidated, setBriefInvalidated] = useState(false);
  const [brownfieldSource, setBrownfieldSource] = useState<string>('');
  const [brownfieldFilename, setBrownfieldFilename] = useState<string>('');
  const [brownfieldExtracting, setBrownfieldExtracting] = useState<boolean>(false);
  const [brownfieldSummary, setBrownfieldSummary] = useState<BrownfieldExtractionResult | null>(null);
  const [componentsInventory, setComponentsInventory] = useState<ComponentsJsonInventory | null>(null);
  const [intentQuery, setIntentQuery] = useState<string>('');
  const intentRecommendation = intentQuery.trim() ? recommendBriefFromIntent(intentQuery) : null;

  function applyIntentRecommendation(rec = intentRecommendation) {
    if (!rec) return;
    setBriefScenario(rec.scenarioId);
    setBriefPolarity(rec.polarity);
    if (rec.scenarioId === 'custom') {
      setCustomAesthetic(rec.aesthetic);
      setCustomLayoutGrammar(rec.layoutGrammar);
    }
    setBriefPrimaryArtifact(rec.primaryArtifact);
  }

  // Tab 1: Direction & Polarity Studio state
  const [brand, setBrand] = useState('Precision Lab');
  const [domain, setDomain] = useState('developer-platform');
  const [aesthetic, setAesthetic] = useState<string>('swiss-editorial');
  const [layoutGrammar, setLayoutGrammar] = useState<string>('editorial-monograph');
  const [motionArchetype, setMotionArchetype] = useState<string>('calm-zero-motion');
  const [polarity, setPolarity] = useState<PolarityOption>('dual-polarity');
  const [hue, setHue] = useState<number>(215);
  const [secondaryHue, setSecondaryHue] = useState<number>(160);
  const [studioPrimaryHex, setStudioPrimaryHex] = useState<string>('');
  const [studioSecondaryHex, setStudioSecondaryHex] = useState<string>('');
  const [specimenMode, setSpecimenMode] = useState<'dark' | 'light'>('dark');
  const [studioOutputTab, setStudioOutputTab] = useState<StudioOutputTab>('css');
  const [studioLoading, setStudioLoading] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [studioResult, setStudioResult] = useState<SynthesizedDesignDirection | null>(null);

  // Tab 2: W3C DTCG 2025.10 Bidirectional Compiler state
  const [sourceFormat, setSourceFormat] = useState<SourceFormatOption>('auto');
  const [compilerBrand, setCompilerBrand] = useState('Precision Lab');
  const [legacyThemeSyntax, setLegacyThemeSyntax] = useState(false);
  const [shadcnCompat, setShadcnCompat] = useState(false);
  const [compilerInput, setCompilerInput] = useState(SAMPLE_DTCG_JSON);
  const [compilerOutputTab, setCompilerOutputTab] = useState<CompilerOutputTab>('css');
  const [compilerLoading, setCompilerLoading] = useState(false);
  const [compilerError, setCompilerError] = useState<string | null>(null);
  const [compilerResult, setCompilerResult] = useState<CompileDtcgResponse | null>(null);

  // Tab 3: Contrast Regression Diff state
  const [diffBefore, setDiffBefore] = useState(SAMPLE_DIFF_BEFORE);
  const [diffAfter, setDiffAfter] = useState(SAMPLE_DIFF_AFTER);
  const [diffLoading, setDiffLoading] = useState(false);
  const [diffError, setDiffError] = useState<string | null>(null);
  const [diffResult, setDiffResult] = useState<ContrastDiffReport | null>(null);

  const [urlHydrated, setUrlHydrated] = useState(false);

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

  // Hydrate deep-linked query params on mount (SSR-safe) + run initial synthesis/compile/diff
  useEffect(() => {
    let initTab: WorkbenchTab = initialTab ?? 'studio';
    let initAesthetic = 'swiss-editorial';
    let initPolarity: PolarityOption = 'dual-polarity';
    let initHue = 215;
    let initSecondaryHue = 160;
    let initLayout = 'editorial-monograph';
    let initMotion = 'calm-zero-motion';

    let initBriefScenario: BriefScenarioId = 'saas-pricing';
    let initCustomAesthetic = 'swiss-editorial';
    let initCustomLayoutGrammar = 'asymmetric-split';
    let initBriefScope: BriefScope = initialScope ?? 'brownfield';
    let initBriefFramework: BriefFramework = 'react';
    let initBriefAssistant: BriefAssistant = 'claude';
    let initBriefPolarity: BriefPolarity = 'dual-polarity';
    let initBriefBrandName = 'Acme Studio';
    let initBriefPrimaryHex = '';
    let initBriefSecondaryHex = '';
    let initBriefVisitorAction = '';
    let initBriefPrimaryArtifact = '';
    let initBriefGuards: BriefGuards = {
      noEmoji: true,
      strictContrast: true,
      mobileTouchAndZoom: true,
      respectReducedMotion: true,
    };

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qTab = params.get('tab');
      if (qTab === 'brief' || qTab === 'studio' || qTab === 'compiler' || qTab === 'diff') {
        initTab = qTab;
        setActiveTab(qTab);
      }
      const qAesthetic = params.get('aesthetic');
      if (qAesthetic && AESTHETIC_OPTIONS.some((o) => o.id === qAesthetic)) {
        initAesthetic = qAesthetic;
        setAesthetic(qAesthetic);
      }
      const qPolarity = params.get('polarity') as PolarityOption | null;
      if (qPolarity && POLARITY_OPTIONS.includes(qPolarity)) {
        initPolarity = qPolarity;
        setPolarity(qPolarity);
      }
      const qHue = Number(params.get('hue'));
      if (params.has('hue') && Number.isFinite(qHue) && qHue >= 0 && qHue <= 360) {
        initHue = Math.round(qHue);
        setHue(initHue);
      }
      const qSecHue = Number(params.get('secondaryHue'));
      if (params.has('secondaryHue') && Number.isFinite(qSecHue) && qSecHue >= 0 && qSecHue <= 360) {
        initSecondaryHue = Math.round(qSecHue);
        setSecondaryHue(initSecondaryHue);
      }
      const qLayout = params.get('layout');
      if (qLayout && LAYOUT_OPTIONS.some((o) => o.id === qLayout)) {
        initLayout = qLayout;
        setLayoutGrammar(qLayout);
      }
      const qMotion = params.get('motion');
      if (qMotion && MOTION_OPTIONS.some((o) => o.id === qMotion)) {
        initMotion = qMotion;
        setMotionArchetype(qMotion);
      }

      const qScenario = params.get('scenario');
      if (qScenario && Object.prototype.hasOwnProperty.call(BRIEF_SCENARIO_MAP, qScenario)) {
        initBriefScenario = qScenario as BriefScenarioId;
        setBriefScenario(initBriefScenario);
      }
      const qCustomAes = params.get('cAes');
      if (qCustomAes && AESTHETIC_OPTIONS.some((o) => o.id === qCustomAes)) {
        initCustomAesthetic = qCustomAes;
        setCustomAesthetic(qCustomAes);
      }
      const qCustomLay = params.get('cLay');
      if (qCustomLay && LAYOUT_OPTIONS.some((o) => o.id === qCustomLay)) {
        initCustomLayoutGrammar = qCustomLay;
        setCustomLayoutGrammar(qCustomLay);
      }
      const qScope = params.get('scope');
      if (qScope === 'brownfield' || qScope === 'greenfield') {
        initBriefScope = qScope;
        setBriefScope(qScope);
      }
      const qFw = params.get('fw');
      if (qFw === 'react' || qFw === 'vue' || qFw === 'svelte' || qFw === 'web-components') {
        initBriefFramework = qFw;
        setBriefFramework(qFw);
      }
      const qAgent = params.get('agent');
      if (qAgent === 'claude' || qAgent === 'cursor' || qAgent === 'codex' || qAgent === 'antigravity') {
        initBriefAssistant = qAgent;
        setBriefAssistant(qAgent);
      }
      const qBriefPol = params.get('bPol');
      if (qBriefPol === 'light-only' || qBriefPol === 'dark-only' || qBriefPol === 'dual-polarity') {
        initBriefPolarity = qBriefPol;
        setBriefPolarity(qBriefPol);
      } else if (qScenario && Object.prototype.hasOwnProperty.call(BRIEF_SCENARIO_MAP, qScenario)) {
        initBriefPolarity = BRIEF_SCENARIO_MAP[initBriefScenario].defaultPolarity;
        setBriefPolarity(initBriefPolarity);
      }
      const qGuards = params.get('guards');
      if (qGuards && /^[01]{4}$/.test(qGuards)) {
        initBriefGuards = {
          noEmoji: qGuards[0] === '1',
          strictContrast: qGuards[1] === '1',
          mobileTouchAndZoom: qGuards[2] === '1',
          respectReducedMotion: qGuards[3] === '1',
        };
        setBriefGuards(initBriefGuards);
      }
      const qBrand = params.get('brand')?.trim();
      if (qBrand) {
        initBriefBrandName = qBrand;
        setBriefBrandName(qBrand);
      }
      const qPHex = normalizeQueryHex(params.get('pHex'));
      if (qPHex) {
        initBriefPrimaryHex = qPHex;
        setBriefPrimaryHex(qPHex);
      }
      const qSHex = normalizeQueryHex(params.get('sHex'));
      if (qSHex) {
        initBriefSecondaryHex = qSHex;
        setBriefSecondaryHex(qSHex);
      }
      const qAction = params.get('action')?.trim();
      if (qAction) {
        initBriefVisitorAction = qAction;
        setBriefVisitorAction(qAction);
      }
      const decodedBrief = decodeBriefFromSearchParams(params);
      if (decodedBrief.primaryArtifact) {
        initBriefPrimaryArtifact = decodedBrief.primaryArtifact;
        setBriefPrimaryArtifact(decodedBrief.primaryArtifact);
      }
    }
    setUrlHydrated(true);

    let cancelled = false;
    void (async () => {
      try {
        const scenarioSpec = BRIEF_SCENARIO_MAP[initBriefScenario];
        const [synth, compiled, diffed, briefSynth] = await Promise.all([
          runSynthesizeDirection({
            data: {
              brand: 'Precision Lab',
              domain: 'developer-platform',
              aesthetic: initAesthetic,
              layoutGrammar: initLayout,
              motionArchetype: initMotion,
              polarity: initPolarity,
              hue: initHue,
              secondaryHue: initSecondaryHue,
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
          runDiffDtcg({
            data: {
              beforeContent: SAMPLE_DIFF_BEFORE,
              afterContent: SAMPLE_DIFF_AFTER,
              brand: 'Precision Lab',
            },
          }),
          initTab === 'brief'
            ? runSynthesizeDirection({
                data: {
                  brand: initBriefBrandName || 'Acme Studio',
                  domain: scenarioSpec.domain,
                  aesthetic:
                    initBriefScenario === 'custom' ? initCustomAesthetic : scenarioSpec.aesthetic,
                  layoutGrammar:
                    initBriefScenario === 'custom'
                      ? initCustomLayoutGrammar
                      : scenarioSpec.layoutGrammar,
                  motionArchetype: scenarioSpec.motionArchetype,
                  polarity: initBriefPolarity,
                  primaryHex: initBriefPrimaryHex || undefined,
                  secondaryHex: initBriefSecondaryHex || undefined,
                },
              })
            : Promise.resolve(null),
        ]);
        if (!cancelled) {
          setStudioResult(synth);
          setCompilerResult(compiled);
          setDiffResult(diffed);
          if (briefSynth) {
            const initFingerprint = computeBriefFingerprint({
              scenarioId: initBriefScenario,
              customAesthetic: initBriefScenario === 'custom' ? initCustomAesthetic : undefined,
              customLayoutGrammar:
                initBriefScenario === 'custom' ? initCustomLayoutGrammar : undefined,
              scope: initBriefScope,
              framework: initBriefFramework,
              assistant: initBriefAssistant,
              polarity: initBriefPolarity,
              brandName: initBriefBrandName,
              visitorAction: initBriefVisitorAction,
              primaryArtifact: initBriefPrimaryArtifact,
              primaryHex: initBriefPrimaryHex || undefined,
              secondaryHex: initBriefSecondaryHex || undefined,
              guards: initBriefGuards,
            });
            setDraftPreview({
              fingerprint: initFingerprint,
              directionResult: briefSynth,
            });
          }
        }
      } catch {
        // User can retry via explicit button
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync workbench state to URL query string via replaceState
  useEffect(() => {
    if (!urlHydrated || typeof window === 'undefined') return;
    let params = new URLSearchParams();
    params.set('tab', activeTab);
    if (activeTab === 'brief') {
      params = encodeBriefToSearchParams({
        scenarioId: briefScenario,
        customAesthetic,
        customLayoutGrammar,
        scope: briefScope,
        framework: briefFramework,
        assistant: briefAssistant,
        polarity: briefPolarity,
        brandName: briefBrandName,
        primaryHex: briefPrimaryHex,
        secondaryHex: briefSecondaryHex,
        visitorAction: briefVisitorAction,
        primaryArtifact: briefPrimaryArtifact,
        guards: briefGuards,
      });
    } else {
      params.set('aesthetic', aesthetic);
      params.set('polarity', polarity);
      params.set('hue', String(hue));
      params.set('secondaryHue', String(secondaryHue));
      params.set('layout', layoutGrammar);
      params.set('motion', motionArchetype);
    }
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }, [
    urlHydrated,
    activeTab,
    aesthetic,
    polarity,
    hue,
    secondaryHue,
    layoutGrammar,
    motionArchetype,
    briefScenario,
    customAesthetic,
    customLayoutGrammar,
    briefScope,
    briefFramework,
    briefAssistant,
    briefPolarity,
    briefBrandName,
    briefPrimaryHex,
    briefSecondaryHex,
    briefVisitorAction,
    briefPrimaryArtifact,
    briefGuards,
  ]);

  const currentDraftInput: BriefDraftInput = {
    scenarioId: briefScenario,
    customAesthetic: briefScenario === 'custom' ? customAesthetic : undefined,
    customLayoutGrammar: briefScenario === 'custom' ? customLayoutGrammar : undefined,
    scope: briefScope,
    framework: briefFramework,
    assistant: briefAssistant,
    polarity: briefPolarity,
    brandName: briefBrandName,
    visitorAction: briefVisitorAction,
    primaryArtifact: briefPrimaryArtifact,
    primaryHex: briefPrimaryHex.trim() || undefined,
    secondaryHex: briefSecondaryHex.trim() || undefined,
    guards: briefGuards,
    componentsInventory,
  };
  const currentFingerprint = computeBriefFingerprint(currentDraftInput);
  const activeApprovedSnapshot = isApprovedSnapshotCurrent(approvedSnapshot, currentDraftInput)
    ? approvedSnapshot
    : null;
  const activeDraftPreview =
    draftPreview && draftPreview.fingerprint === currentFingerprint ? draftPreview : null;

  useEffect(() => {
    if (approvedSnapshot && approvedSnapshot.fingerprint !== currentFingerprint) {
      setApprovedSnapshot(null);
      setBriefInvalidated(true);
    }
    if (draftPreview && draftPreview.fingerprint !== currentFingerprint) {
      setDraftPreview(null);
      setBriefInvalidated(true);
    }
  }, [approvedSnapshot, draftPreview, currentFingerprint]);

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

  async function synthesizeForCurrentBrief(pHex: string, sHex: string) {
    const scenarioSpec = BRIEF_SCENARIO_MAP[briefScenario];
    const effectiveAesthetic = briefScenario === 'custom' ? customAesthetic : scenarioSpec.aesthetic;
    const effectiveLayout =
      briefScenario === 'custom' ? customLayoutGrammar : scenarioSpec.layoutGrammar;

    return runSynthesizeDirection({
      data: {
        brand: briefBrandName.trim() || 'Acme Studio',
        domain: scenarioSpec.domain,
        aesthetic: effectiveAesthetic,
        layoutGrammar: effectiveLayout,
        motionArchetype: scenarioSpec.motionArchetype,
        polarity: briefPolarity,
        primaryHex: pHex || undefined,
        secondaryHex: sHex || undefined,
      },
    });
  }

  async function handleBrownfieldFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setBrownfieldSource(text);
      setBrownfieldFilename(file.name);
      setBriefError(null);
    } catch {
      setBriefError(copy.brief.extractNoColorsError);
    }
  }

  async function handleExtractBrownfieldTokens() {
    if (!brownfieldSource.trim()) {
      setBriefError(copy.brief.extractEmptyError);
      return;
    }

    setBrownfieldExtracting(true);
    setBriefError(null);
    try {
      const detected = detectBrownfieldSourceFormat(brownfieldSource, brownfieldFilename);
      let extracted: BrownfieldExtractionResult;
      if (detected === 'components-json') {
        extracted = extractBrownfieldFromComponentsJson(brownfieldSource);
        if (!extracted.componentsInventory?.valid) {
          setBriefError(copy.brief.extractNoColorsError);
          return;
        }
        if (extracted.frameworkHint) setBriefFramework(extracted.frameworkHint);
        setComponentsInventory(extracted.componentsInventory);
      } else if (detected === 'tailwind-config') {
        extracted = extractBrownfieldFromTailwindConfig(brownfieldSource);
      } else if (detected === 'web-source') {
        extracted = extractBrownfieldFromWebSource(brownfieldSource);
      } else {
        const compiled = await runCompileDtcg({
          data: {
            sourceFormat: detected,
            content: brownfieldSource,
          },
        });
        extracted = extractBrownfieldFromCompiledDtcg(
          compiled.dtcgTokens as Record<string, unknown>,
          detected
        );
      }

      if (detected !== 'components-json' && !extracted.primaryHex && extracted.tokenCount === 0) {
        setBriefError(copy.brief.extractNoColorsError);
        return;
      }

      if (extracted.primaryHex) setBriefPrimaryHex(extracted.primaryHex);
      if (extracted.secondaryHex) setBriefSecondaryHex(extracted.secondaryHex);
      else if (extracted.primaryHex) setBriefSecondaryHex('');
      if (detected !== 'components-json') {
        setBriefPolarity(extracted.polarity);
      }
      setBrownfieldSummary(extracted);
      if (approvedSnapshot) {
        setApprovedSnapshot(null);
        setBriefInvalidated(true);
      }
      setDraftPreview(null);
    } catch (err) {
      setBriefError(err instanceof Error ? err.message : copy.brief.extractNoColorsError);
    } finally {
      setBrownfieldExtracting(false);
    }
  }

  async function handlePreviewDraftBrief() {
    const pHex = briefPrimaryHex.trim();
    const sHex = briefSecondaryHex.trim();
    if ((pHex && !isValidHexColor(pHex)) || (sHex && !isValidHexColor(sHex))) {
      setBriefError(copy.brief.invalidHexError);
      return;
    }

    setBriefPreviewLoading(true);
    setBriefError(null);
    try {
      const res = await synthesizeForCurrentBrief(pHex, sHex);
      setDraftPreview({
        fingerprint: currentFingerprint,
        directionResult: res,
      });
      setBriefInvalidated(false);
    } catch (err) {
      setBriefError(err instanceof Error ? err.message : copy.errors.synthesizeFailed);
    } finally {
      setBriefPreviewLoading(false);
    }
  }

  async function handleApproveBrief() {
    const pHex = briefPrimaryHex.trim();
    const sHex = briefSecondaryHex.trim();
    if ((pHex && !isValidHexColor(pHex)) || (sHex && !isValidHexColor(sHex))) {
      setBriefError(copy.brief.invalidHexError);
      return;
    }

    setBriefApproveLoading(true);
    setBriefError(null);
    try {
      const scenarioSpec = BRIEF_SCENARIO_MAP[briefScenario];
      const directionResult =
        activeDraftPreview?.directionResult ?? (await synthesizeForCurrentBrief(pHex, sHex));
      setDraftPreview({
        fingerprint: currentFingerprint,
        directionResult,
      });
      const snapshot = createApprovedBriefSnapshot(
        {
          scenario: scenarioSpec,
          customAesthetic: briefScenario === 'custom' ? customAesthetic : undefined,
          customLayoutGrammar: briefScenario === 'custom' ? customLayoutGrammar : undefined,
          scope: briefScope,
          framework: briefFramework,
          assistant: briefAssistant,
          polarity: briefPolarity,
          brandName: briefBrandName,
          visitorAction: briefVisitorAction,
          primaryArtifact: briefPrimaryArtifact,
          primaryHex: pHex || undefined,
          secondaryHex: sHex || undefined,
          guards: briefGuards,
          directionResult,
          componentsInventory,
        },
        currentFingerprint
      );
      setApprovedSnapshot(snapshot);
      setBriefInvalidated(false);
    } catch (err) {
      setBriefError(err instanceof Error ? err.message : copy.errors.synthesizeFailed);
    } finally {
      setBriefApproveLoading(false);
    }
  }

  function handleCustomizeInStudio() {
    const scenarioSpec = BRIEF_SCENARIO_MAP[briefScenario];
    const effectiveAesthetic = briefScenario === 'custom' ? customAesthetic : scenarioSpec.aesthetic;
    const effectiveLayout =
      briefScenario === 'custom' ? customLayoutGrammar : scenarioSpec.layoutGrammar;
    const currentResult = activeApprovedSnapshot?.directionResult ?? activeDraftPreview?.directionResult;
    setBrand(briefBrandName.trim() || 'Acme Studio');
    setDomain(scenarioSpec.domain);
    setAesthetic(effectiveAesthetic);
    setLayoutGrammar(effectiveLayout);
    setMotionArchetype(scenarioSpec.motionArchetype);
    setPolarity(briefPolarity);
    setStudioPrimaryHex(briefPrimaryHex.trim());
    setStudioSecondaryHex(briefSecondaryHex.trim());
    if (currentResult) {
      setHue(Math.round(currentResult.direction.hue));
      setSecondaryHue(Math.round(currentResult.direction.secondaryHue));
      setStudioResult(currentResult);
    }
    setActiveTab('studio');
  }

  async function handleSynthesize() {
    const pHex = studioPrimaryHex.trim();
    const sHex = studioSecondaryHex.trim();
    if ((pHex && !isValidHexColor(pHex)) || (sHex && !isValidHexColor(sHex))) {
      setStudioError(copy.brief.invalidHexError);
      return;
    }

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
          primaryHex: pHex || undefined,
          secondaryHex: sHex || undefined,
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
          shadcnCompat,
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

  async function handleCompareDiff(overrideBefore?: string, overrideAfter?: string) {
    const beforeContent = overrideBefore ?? diffBefore;
    const afterContent = overrideAfter ?? diffAfter;
    if (!beforeContent.trim() || !afterContent.trim()) {
      setDiffError(copy.errors.emptyDiffInput);
      return;
    }
    setDiffLoading(true);
    setDiffError(null);
    try {
      const res = await runDiffDtcg({
        data: {
          beforeContent,
          afterContent,
          brand: brand.trim() || undefined,
        },
      });
      setDiffResult(res);
    } catch (err) {
      setDiffError(err instanceof Error ? err.message : copy.errors.diffFailed);
    } finally {
      setDiffLoading(false);
    }
  }

  function formatDiffReportMarkdown(report: ContrastDiffReport): string {
    const lines = [
      `# Contrast Regression Diff — ${report.verdict}`,
      `Before: ${report.before.brand} (${report.before.tokenCount} tokens) | After: ${report.after.brand} (${report.after.tokenCount} tokens)`,
      `Regressions: ${report.regressions} | Improvements: ${report.improvements}`,
      '',
      '| Polarity | Pair | Before | After | Delta | Status |',
      '| --- | --- | --- | --- | --- | --- |',
      ...report.deltas.map((d) => {
        const bStr = d.beforeRatio !== null ? `${d.beforeRatio}:1 (Lc ${d.beforeApcaLc})` : '—';
        const aStr = d.afterRatio !== null ? `${d.afterRatio}:1 (Lc ${d.afterApcaLc})` : '—';
        const deltaStr = d.deltaRatio !== null ? `${d.deltaRatio >= 0 ? '+' : ''}${d.deltaRatio}:1` : '—';
        return `| ${d.polarity} | ${d.pair} | ${bStr} | ${aStr} | ${deltaStr} | ${d.status} |`;
      }),
    ];
    return lines.join('\n');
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
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label={copy.eyebrow}
          >
            <button
              ref={(el) => {
                tabButtonRefs.current.brief = el;
              }}
              id="tokens-tab-brief"
              type="button"
              role="tab"
              tabIndex={activeTab === 'brief' ? 0 : -1}
              aria-selected={activeTab === 'brief'}
              aria-controls="tokens-panel-brief"
              onClick={() => setActiveTab('brief')}
              onKeyDown={(e) => handleTabKeyDown(e, 'brief')}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                activeTab === 'brief'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.tabs.brief}</span>
            </button>
            <button
              ref={(el) => {
                tabButtonRefs.current.studio = el;
              }}
              id="tokens-tab-studio"
              type="button"
              role="tab"
              tabIndex={activeTab === 'studio' ? 0 : -1}
              aria-selected={activeTab === 'studio'}
              aria-controls="tokens-panel-studio"
              onClick={() => setActiveTab('studio')}
              onKeyDown={(e) => handleTabKeyDown(e, 'studio')}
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
              ref={(el) => {
                tabButtonRefs.current.compiler = el;
              }}
              id="tokens-tab-compiler"
              type="button"
              role="tab"
              tabIndex={activeTab === 'compiler' ? 0 : -1}
              aria-selected={activeTab === 'compiler'}
              aria-controls="tokens-panel-compiler"
              onClick={() => setActiveTab('compiler')}
              onKeyDown={(e) => handleTabKeyDown(e, 'compiler')}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                activeTab === 'compiler'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <Code2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.tabs.compiler}</span>
            </button>
            <button
              ref={(el) => {
                tabButtonRefs.current.diff = el;
              }}
              id="tokens-tab-diff"
              type="button"
              role="tab"
              tabIndex={activeTab === 'diff' ? 0 : -1}
              aria-selected={activeTab === 'diff'}
              aria-controls="tokens-panel-diff"
              onClick={() => setActiveTab('diff')}
              onKeyDown={(e) => handleTabKeyDown(e, 'diff')}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                activeTab === 'diff'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <GitCompareArrows className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.tabs.diff}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                void handleCopy('share-link', window.location.href);
              }
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
          >
            {copiedKey === 'share-link' ? (
              <Check className="h-4 w-4 text-[#10B981]" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>
              {copiedKey === 'share-link' ? copy.actions.shareLinkCopied : copy.actions.copyShareLink}
            </span>
          </button>
        </div>
      </header>

      <div
        id={`tokens-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tokens-tab-${activeTab}`}
      >
      {activeTab === 'brief' ? (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12" aria-label={copy.tabs.brief}>
          <div className="flex justify-start lg:col-span-12">
            <button
              type="button"
              onClick={() => reviewControlsRef.current?.focus()}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
            >
              <span>{copy.brief.jumpToReview}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          {/* Left Column: Q1 - Q4 Guided Brief */}
          <div className="min-w-0 space-y-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-6">
            {/* Plain-Language Intent Quick-Matcher */}
            <div className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
              <div>
                <h2 className="font-site-display text-sm font-semibold text-[var(--text-primary)]">
                  {copy.brief.intentTitle}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{copy.brief.intentHint}</p>
              </div>
              <input
                type="text"
                aria-label={copy.brief.intentTitle}
                value={intentQuery}
                onChange={(e) => setIntentQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                  if (e.key === 'Enter' && intentRecommendation) {
                    e.preventDefault();
                    applyIntentRecommendation(intentRecommendation);
                  }
                }}
                placeholder={copy.brief.intentPlaceholder}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
              />
              <div className="flex flex-wrap gap-2">
                {copy.brief.intentSamples.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setIntentQuery(sample.query)}
                    className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
              {intentRecommendation ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
                  <div className="min-w-0 space-y-1 text-xs">
                    <div className="font-mono text-[var(--text-primary)]">
                      {intentRecommendation.aesthetic} / {intentRecommendation.layoutGrammar} / {intentRecommendation.polarity}
                    </div>
                    <div className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      {copy.brief.intentConfidenceLabel}: {Math.round(intentRecommendation.confidence * 100)}%
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => applyIntentRecommendation(intentRecommendation)}
                    className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 py-2 text-xs font-semibold text-[var(--brand-foreground)] transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] motion-reduce:transition-none"
                  >
                    {copy.brief.intentApplyBtn}
                  </button>
                </div>
              ) : null}
            </div>

            {/* Q1: Product Scenario */}
            <div className="space-y-3">
              <div>
                <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                  {copy.brief.q1Title}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{copy.brief.q1Hint}</p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {BRIEF_SCENARIOS.map((spec) => {
                  const selected = briefScenario === spec.id;
                  const meta = copy.brief.scenarios[spec.id];
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => {
                        setBriefScenario(spec.id);
                        setBriefPolarity(spec.defaultPolarity);
                      }}
                      aria-pressed={selected}
                      className={`min-h-11 min-w-0 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                        selected
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/10'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] hover:border-[var(--brand-primary)]'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[var(--text-primary)]">{meta.label}</div>
                      <div className="mt-0.5 text-xs text-[var(--text-muted)]">{meta.summary}</div>
                    </button>
                  );
                })}
              </div>
              {briefScenario === 'custom' ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label
                      htmlFor="brief-custom-aesthetic"
                      className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {copy.brief.customAestheticLabel}
                    </label>
                    <select
                      id="brief-custom-aesthetic"
                      value={customAesthetic}
                      onChange={(e) => setCustomAesthetic(e.target.value)}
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
                      htmlFor="brief-custom-layout"
                      className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {copy.brief.customLayoutLabel}
                    </label>
                    <select
                      id="brief-custom-layout"
                      value={customLayoutGrammar}
                      onChange={(e) => setCustomLayoutGrammar(e.target.value)}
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
              ) : null}
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs">
                <div className="font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  {copy.brief.matchedDirectionLabel}:{' '}
                  <span className="text-[var(--text-primary)]">
                    {briefScenario === 'custom'
                      ? `${customAesthetic} / ${customLayoutGrammar}`
                      : `${BRIEF_SCENARIO_MAP[briefScenario].aesthetic} / ${BRIEF_SCENARIO_MAP[briefScenario].layoutGrammar}`}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[var(--text-muted)]">{copy.brief.recommendedRecipesLabel}:</span>
                  {BRIEF_SCENARIO_MAP[briefScenario].recommendedRecipes.map((slug) => (
                    <span
                      key={slug}
                      className="rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]"
                    >
                      {slug}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Q2: Scope, Framework, Assistant */}
            <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
              <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                {copy.brief.q2Title}
              </h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(['brownfield', 'greenfield'] as const).map((scopeOpt) => {
                  const selected = briefScope === scopeOpt;
                  const meta = copy.brief.scopes[scopeOpt];
                  return (
                    <button
                      key={scopeOpt}
                      type="button"
                      data-testid={`brief-scope-${scopeOpt}`}
                      onClick={() => setBriefScope(scopeOpt)}
                      aria-pressed={selected}
                      className={`min-h-11 min-w-0 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] ${
                        selected
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/10'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] hover:border-[var(--brand-primary)]'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[var(--text-primary)]">{meta.label}</div>
                      <div className="mt-0.5 text-xs text-[var(--text-muted)]">{meta.hint}</div>
                    </button>
                  );
                })}
              </div>
              {briefScope === 'brownfield' ? (
                <div
                  data-testid="brownfield-import-panel"
                  className="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4"
                >
                  <div className="min-w-0">
                    <h3 className="font-site-display text-sm font-semibold text-[var(--text-primary)]">
                      {copy.brief.brownfieldTitle}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {copy.brief.brownfieldHint}
                    </p>
                  </div>
                  <div className="flex min-w-0 flex-wrap gap-2">
                    <button
                      type="button"
                      data-testid="load-sample-tailwind-config-btn"
                      onClick={() => {
                        setBrownfieldSource(SAMPLE_TAILWIND_CONFIG);
                        setBrownfieldFilename('tailwind.config.ts');
                        setBriefError(null);
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                    >
                      <Code2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>{copy.brief.loadSampleTailwindBtn}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="load-sample-globals-css-btn"
                      onClick={() => {
                        setBrownfieldSource(SAMPLE_GLOBALS_CSS);
                        setBrownfieldFilename('globals.css');
                        setBriefError(null);
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                    >
                      <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>{copy.brief.loadSampleCssBtn}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="load-sample-components-json-btn"
                      onClick={() => {
                        setBrownfieldSource(SAMPLE_COMPONENTS_JSON);
                        setBrownfieldFilename('components.json');
                        setBriefError(null);
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                    >
                      <Code2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>{copy.brief.loadSampleComponentsJsonBtn}</span>
                    </button>
                    <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-within:ring-2 focus-within:ring-[var(--focus-ring-color)]">
                      <input
                        type="file"
                        accept=".css,.js,.ts,.mjs,.cjs,.mts,.cts,.json"
                        onChange={(e) => void handleBrownfieldFileChange(e)}
                        className="sr-only"
                      />
                      <Upload className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>{copy.brief.uploadFileBtn}</span>
                    </label>
                  </div>
                  <div className="min-w-0">
                    <label
                      htmlFor="brownfield-source-input"
                      className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {copy.brief.brownfieldTextareaLabel}
                    </label>
                    <textarea
                      id="brownfield-source-input"
                      rows={5}
                      value={brownfieldSource}
                      onChange={(e) => {
                        setBrownfieldSource(e.target.value);
                        setBrownfieldFilename('');
                      }}
                      placeholder={copy.brief.brownfieldTextareaPlaceholder}
                      className="min-h-24 w-full min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 font-mono text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                    />
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      data-testid="extract-brownfield-tokens-btn"
                      onClick={() => void handleExtractBrownfieldTokens()}
                      disabled={brownfieldExtracting}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--brand-primary)] bg-[var(--brand-primary)]/10 px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--brand-primary)]/20 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {brownfieldExtracting ? copy.brief.extractingDraftBtn : copy.brief.extractDraftBtn}
                      </span>
                    </button>
                    {brownfieldSummary ? (
                      <div
                        role="status"
                        data-testid="brownfield-extract-summary"
                        className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                      >
                        {copy.brief.extractedSummaryPrefix}: {brownfieldSummary.detectedFormat} |{' '}
                        {brownfieldSummary.polarity}
                        {brownfieldSummary.primaryHex ? ` | ${brownfieldSummary.primaryHex}` : ''}
                        {brownfieldSummary.secondaryHex ? ` / ${brownfieldSummary.secondaryHex}` : ''}
                        {brownfieldSummary.componentsInventory?.valid
                          ? ` | ${brownfieldSummary.componentsInventory.uiAlias ?? 'ui'} (${brownfieldSummary.componentsInventory.components.length})`
                          : ''}
                        {brownfieldSummary.fonts ? ` | ${brownfieldSummary.fonts.sans}` : ''}
                        {brownfieldSummary.contrastRepairs && brownfieldSummary.contrastRepairs.length > 0
                          ? ` | ${brownfieldSummary.contrastRepairs.length} contrast repair(s)`
                          : ''}
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="brief-framework"
                    className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {copy.brief.frameworkLabel}
                  </label>
                  <select
                    id="brief-framework"
                    value={briefFramework}
                    onChange={(e) => setBriefFramework(e.target.value as BriefFramework)}
                    className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                  >
                    {(['react', 'vue', 'svelte', 'web-components'] as const).map((fw) => (
                      <option key={fw} value={fw}>
                        {copy.brief.frameworks[fw]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="brief-assistant"
                    className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {copy.brief.assistantLabel}
                  </label>
                  <select
                    id="brief-assistant"
                    value={briefAssistant}
                    onChange={(e) => setBriefAssistant(e.target.value as BriefAssistant)}
                    className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                  >
                    {(['claude', 'cursor', 'codex', 'antigravity'] as const).map((asst) => (
                      <option key={asst} value={asst}>
                        {copy.brief.assistants[asst]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Q3: Optional Brand Colors & Polarity */}
            <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
              <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                {copy.brief.q3Title}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="brief-primary-hex"
                    className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {copy.brief.primaryHexLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label={copy.brief.primaryHexLabel}
                      value={isValidHexColor(briefPrimaryHex) ? briefPrimaryHex : '#1B4332'}
                      onChange={(e) => setBriefPrimaryHex(e.target.value.toUpperCase())}
                      className="min-h-11 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-1"
                    />
                    <input
                      id="brief-primary-hex"
                      type="text"
                      value={briefPrimaryHex}
                      onChange={(e) => setBriefPrimaryHex(e.target.value)}
                      placeholder={copy.brief.primaryHexPlaceholder}
                      className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                    />
                    {briefPrimaryHex ? (
                      <button
                        type="button"
                        onClick={() => setBriefPrimaryHex('')}
                        className="min-h-11 shrink-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      >
                        {copy.brief.clearHexBtn}
                      </button>
                    ) : null}
                  </div>
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="brief-secondary-hex"
                    className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {copy.brief.secondaryHexLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label={copy.brief.secondaryHexLabel}
                      value={isValidHexColor(briefSecondaryHex) ? briefSecondaryHex : '#2D6A4F'}
                      onChange={(e) => setBriefSecondaryHex(e.target.value.toUpperCase())}
                      className="min-h-11 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-1"
                    />
                    <input
                      id="brief-secondary-hex"
                      type="text"
                      value={briefSecondaryHex}
                      onChange={(e) => setBriefSecondaryHex(e.target.value)}
                      placeholder={copy.brief.secondaryHexPlaceholder}
                      className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                    />
                    {briefSecondaryHex ? (
                      <button
                        type="button"
                        onClick={() => setBriefSecondaryHex('')}
                        className="min-h-11 shrink-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      >
                        {copy.brief.clearHexBtn}
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="brief-polarity"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.brief.polarityLabel}
                </label>
                <select
                  id="brief-polarity"
                  value={briefPolarity}
                  onChange={(e) => setBriefPolarity(e.target.value as BriefPolarity)}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                >
                  {(['light-only', 'dark-only', 'dual-polarity'] as const).map((pol) => (
                    <option key={pol} value={pol}>
                      {copy.polarities[pol]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Q4: Project Identity & Anti-Slop Guards */}
            <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
              <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                {copy.brief.q4Title}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="brief-brand-name"
                    className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {copy.brief.brandNameLabel}
                  </label>
                  <input
                    id="brief-brand-name"
                    type="text"
                    value={briefBrandName}
                    onChange={(e) => setBriefBrandName(e.target.value)}
                    placeholder={copy.brief.brandNamePlaceholder}
                    className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                  />
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="brief-visitor-action"
                    className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {copy.brief.visitorActionLabel}
                  </label>
                  <input
                    id="brief-visitor-action"
                    type="text"
                    value={briefVisitorAction}
                    onChange={(e) => setBriefVisitorAction(e.target.value)}
                    placeholder={copy.brief.visitorActionPlaceholder}
                    className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                  />
                </div>
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="brief-primary-artifact"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.brief.primaryArtifactLabel}
                </label>
                <input
                  id="brief-primary-artifact"
                  type="text"
                  maxLength={MAX_PRIMARY_ARTIFACT_LENGTH}
                  value={briefPrimaryArtifact}
                  onChange={(e) => setBriefPrimaryArtifact(e.target.value.slice(0, MAX_PRIMARY_ARTIFACT_LENGTH))}
                  placeholder={BRIEF_SCENARIO_MAP[briefScenario].defaultArtifact || copy.brief.primaryArtifactPlaceholder}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                />
                <p className="mt-1 text-xs text-[var(--text-muted)]">{copy.brief.primaryArtifactHint}</p>
              </div>
              <div className="space-y-1.5">
                <div className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  {copy.brief.guardsLabel}
                </div>
                {(['noEmoji', 'strictContrast', 'mobileTouchAndZoom', 'respectReducedMotion'] as const).map(
                  (guardKey) => (
                    <label
                      key={guardKey}
                      className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    >
                      <input
                        type="checkbox"
                        checked={briefGuards[guardKey]}
                        onChange={(e) =>
                          setBriefGuards((prev) => ({ ...prev, [guardKey]: e.target.checked }))
                        }
                        className="h-4 w-4 shrink-0 accent-[var(--brand-primary)]"
                      />
                      <span>{copy.brief.guards[guardKey]}</span>
                    </label>
                  )
                )}
              </div>
            </div>

            {briefError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[var(--text-primary)]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" strokeWidth={1.75} aria-hidden="true" />
                <span>{briefError}</span>
              </div>
            ) : null}

            <div
              ref={reviewControlsRef}
              tabIndex={-1}
              role="group"
              aria-label={copy.brief.jumpToReview}
              className="flex scroll-mt-28 flex-col gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring-color)] sm:flex-row"
            >
              <button
                type="button"
                data-testid="preview-draft-brief-btn"
                onClick={() => void handlePreviewDraftBrief()}
                disabled={briefPreviewLoading || briefApproveLoading}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                <Sliders className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {briefPreviewLoading ? copy.brief.previewingDraftBtn : copy.brief.previewDraftBtn}
                </span>
              </button>
              <button
                type="button"
                data-testid="approve-brief-btn"
                onClick={() => void handleApproveBrief()}
                disabled={briefPreviewLoading || briefApproveLoading}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{briefApproveLoading ? copy.brief.approvingBtn : copy.brief.approveBtn}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Draft Preview OR Approved Exports */}
          <div
            className="min-w-0 space-y-6 lg:col-span-6"
            data-brief-status={activeApprovedSnapshot ? 'approved' : 'draft'}
          >
            {activeApprovedSnapshot ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    <ShieldCheck className="h-4 w-4 text-[#10B981]" strokeWidth={2} aria-hidden="true" />
                    <span>{copy.brief.approvedBadge}</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {activeApprovedSnapshot.directionResult.direction.brand}
                  </span>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                      {copy.brief.promptOutputTitle}
                    </h2>
                    <button
                      type="button"
                      onClick={() => void handleCopy('brief-prompt', activeApprovedSnapshot.approvedPrompt)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                    >
                      {copiedKey === 'brief-prompt' ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>
                        {copiedKey === 'brief-prompt'
                          ? copy.actions.copied
                          : `${copy.brief.copyPromptPrefix} ${ASSISTANT_LABELS[briefAssistant]}`}
                      </span>
                    </button>
                  </div>
                  <pre className="max-h-96 overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words">
                    {activeApprovedSnapshot.approvedPrompt}
                  </pre>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                      {copy.brief.designMdOutputTitle}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopy('brief-design-md', activeApprovedSnapshot.designMd)}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                      >
                        {copiedKey === 'brief-design-md' ? (
                          <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        )}
                        <span>
                          {copiedKey === 'brief-design-md' ? copy.actions.copied : copy.brief.copyDesignMdBtn}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCustomizeInStudio}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                      >
                        <span>{copy.brief.customizeInStudioBtn}</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <pre className="max-h-80 overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words">
                    {activeApprovedSnapshot.designMd}
                  </pre>
                </div>

                <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                        {copy.brief.rulesOutputTitle}
                      </h2>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{copy.brief.rulesOutputHint}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid="copy-agent-rules-btn"
                        onClick={() =>
                          void handleCopy('brief-agent-rules', activeApprovedSnapshot.persistentRule.content)
                        }
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                      >
                        {copiedKey === 'brief-agent-rules' ? (
                          <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        )}
                        <span>
                          {copiedKey === 'brief-agent-rules'
                            ? copy.actions.copied
                            : `${copy.brief.copyRulesPrefix} ${activeApprovedSnapshot.persistentRule.targetPath}`}
                        </span>
                      </button>
                      <button
                        type="button"
                        data-testid="download-agent-rules-btn"
                        onClick={() =>
                          downloadTextFile(
                            activeApprovedSnapshot.persistentRule.filename,
                            activeApprovedSnapshot.persistentRule.content
                          )
                        }
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                      >
                        <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>{`${copy.brief.downloadRulesPrefix} ${activeApprovedSnapshot.persistentRule.filename}`}</span>
                      </button>
                    </div>
                  </div>
                  <pre className="max-h-72 overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words">
                    {activeApprovedSnapshot.persistentRule.content}
                  </pre>

                  <div className="border-t border-[var(--border-hairline)] pt-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2">
                        <Terminal className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                        <h3 className="font-site-display text-sm font-semibold text-[var(--text-primary)]">
                          {copy.brief.cliOutputTitle}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopy('brief-cli-bootstrap', activeApprovedSnapshot.cliSnippet)}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                      >
                        {copiedKey === 'brief-cli-bootstrap' ? (
                          <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        )}
                        <span>
                          {copiedKey === 'brief-cli-bootstrap' ? copy.actions.copied : copy.brief.copyCliBtn}
                        </span>
                      </button>
                    </div>
                    <pre className="overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words">
                      {activeApprovedSnapshot.cliSnippet}
                    </pre>
                  </div>
                </div>
              </>
            ) : (
              <div
                data-testid="brief-draft-card"
                className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                      {copy.brief.draftBadge}
                    </span>
                    <h2 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                      {copy.brief.draftCardTitle}
                    </h2>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                  {copy.brief.draftCardHint}
                </p>

                {briefInvalidated || (draftPreview !== null && draftPreview.fingerprint !== currentFingerprint) ? (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs text-[var(--text-primary)]"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                    <span>{copy.brief.draftStaleNotice}</span>
                  </div>
                ) : null}

                {activeDraftPreview ? (
                  <div className="space-y-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
                    <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                      <div className="min-w-0">
                        <div className="font-mono uppercase tracking-wider text-[var(--text-muted)]">
                          {copy.studio.aestheticLabel}
                        </div>
                        <div className="mt-1 font-medium text-[var(--text-primary)]">
                          {activeDraftPreview.directionResult.direction.aestheticLabel}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono uppercase tracking-wider text-[var(--text-muted)]">
                          {copy.studio.layoutLabel}
                        </div>
                        <div className="mt-1 font-medium text-[var(--text-primary)]">
                          {activeDraftPreview.directionResult.direction.layoutLabel}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono uppercase tracking-wider text-[var(--text-muted)]">
                          {copy.brief.polarityLabel}
                        </div>
                        <div className="mt-1 font-mono text-[var(--text-primary)]">
                          {activeDraftPreview.directionResult.direction.polarity}
                        </div>
                      </div>
                    </div>

                    {(() => {
                      const previewPalette =
                        activeDraftPreview.directionResult.palette.light ??
                        activeDraftPreview.directionResult.palette.dark;
                      const previewContrast =
                        activeDraftPreview.directionResult.contrastReport.light ??
                        activeDraftPreview.directionResult.contrastReport.dark;
                      if (!previewPalette) return null;
                      return (
                        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] pt-3 text-xs">
                          <div className="inline-flex items-center gap-2">
                            <span
                              className="h-5 w-5 rounded border border-[var(--border-hairline)]"
                              style={{ backgroundColor: previewPalette.primary }}
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[var(--text-primary)]">
                              {previewPalette.primary}
                            </span>
                          </div>
                          <div className="inline-flex items-center gap-2">
                            <span
                              className="h-5 w-5 rounded border border-[var(--border-hairline)]"
                              style={{ backgroundColor: previewPalette.canvas }}
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[var(--text-primary)]">
                              {previewPalette.canvas}
                            </span>
                          </div>
                          {previewContrast ? (
                            <span className="font-mono text-[var(--text-muted)]">
                              {`${previewContrast.foregroundOnPrimary.wcagRatio}:1 WCAG`}
                            </span>
                          ) : null}
                        </div>
                      );
                    })()}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleApproveBrief()}
                        disabled={briefPreviewLoading || briefApproveLoading}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                      >
                        <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        <span>{briefApproveLoading ? copy.brief.approvingBtn : copy.brief.approveBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCustomizeInStudio}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                      >
                        <span>{copy.brief.customizeInStudioBtn}</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex min-h-[148px] items-center justify-center rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 font-mono text-xs text-[var(--text-muted)]"
                  >
                    Synthesizing design direction preview...
                  </div>
                )}
              </div>
            )}

            {(() => {
              const previewDir =
                activeApprovedSnapshot?.directionResult ?? activeDraftPreview?.directionResult;
              if (!previewDir) return null;
              const previewPalette = previewDir.palette.light ?? previewDir.palette.dark;
              const previewArtifact =
                briefPrimaryArtifact.trim() || copy.brief.primaryArtifactFallback;
              const previewAction =
                briefVisitorAction.trim() || copy.brief.visitorActionFallback;
              const previewBrand = briefBrandName.trim() || previewDir.direction.brand;

              return (
                <div
                  data-testid="dual-viewport-brief-preview"
                  className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {copy.brief.dualPreviewTitle}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {copy.brief.dualPreviewSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="download-html-preview-btn"
                      onClick={() =>
                        downloadTextFile(
                          'plui-dual-viewport-preview.html',
                          buildStandaloneDualViewportHtml(previewDir, {
                            primaryArtifact: previewArtifact,
                            visitorAction: previewAction,
                          }),
                          'text/html;charset=utf-8'
                        )
                      }
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>{copy.brief.downloadHtmlPreviewBtn}</span>
                    </button>
                  </div>

                  {previewPalette ? (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      {/* 375px Mobile Stage */}
                      <div className="min-w-0 lg:col-span-5">
                        <div className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          {copy.brief.mobileViewportLabel}
                        </div>
                        <div
                          className="mx-auto max-w-[375px] rounded-xl border p-4"
                          style={{
                            backgroundColor: previewPalette.canvas,
                            color: previewPalette.text,
                            borderColor: previewPalette.border,
                          }}
                        >
                          <div className="flex items-center justify-between gap-2 border-b pb-2.5 text-xs" style={{ borderColor: previewPalette.border }}>
                            <span className="font-semibold truncate">{previewBrand}</span>
                            <span className="font-mono text-[10px]" style={{ color: previewPalette.textMuted }}>
                              375px
                            </span>
                          </div>
                          <div className="mt-3 space-y-2.5">
                            <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: previewPalette.primary }}>
                              {previewDir.direction.aestheticLabel}
                            </div>
                            <div className="rounded-lg border p-3" style={{ backgroundColor: previewPalette.elevated, borderColor: previewPalette.border }}>
                              <div className="text-xs font-medium">{previewArtifact}</div>
                            </div>
                            <button
                              type="button"
                              className="inline-flex min-h-11 w-full items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold"
                              style={{
                                backgroundColor: previewPalette.primary,
                                color: previewPalette.primaryForeground,
                              }}
                            >
                              {previewAction}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 1440px Desktop Stage */}
                      <div className="min-w-0 lg:col-span-7">
                        <div className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          {copy.brief.desktopViewportLabel}
                        </div>
                        <div
                          className="rounded-xl border p-4"
                          style={{
                            backgroundColor: previewPalette.canvas,
                            color: previewPalette.text,
                            borderColor: previewPalette.border,
                          }}
                        >
                          <div className="flex items-center justify-between gap-2 border-b pb-2.5 text-xs" style={{ borderColor: previewPalette.border }}>
                            <span className="font-semibold truncate">{previewBrand}</span>
                            <span className="font-mono text-[10px]" style={{ color: previewPalette.textMuted }}>
                              1440px · {previewDir.direction.layoutLabel}
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-center">
                            <div className="space-y-2">
                              <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: previewPalette.primary }}>
                                {previewDir.direction.motionLabel}
                              </div>
                              <div className="text-sm font-semibold">{previewBrand}</div>
                              <button
                                type="button"
                                className="inline-flex min-h-11 items-center justify-center rounded-lg px-3.5 py-2 text-xs font-semibold"
                                style={{
                                  backgroundColor: previewPalette.primary,
                                  color: previewPalette.primaryForeground,
                                }}
                              >
                                {previewAction}
                              </button>
                            </div>
                            <div className="rounded-lg border p-3" style={{ backgroundColor: previewPalette.elevated, borderColor: previewPalette.border }}>
                              <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: previewPalette.textMuted }}>
                                Primary Artifact
                              </div>
                              <div className="mt-1 text-xs font-medium">{previewArtifact}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })()}
          </div>
        </section>
      ) : activeTab === 'studio' ? (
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="studio-primary-hex"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.studio.primaryHexLabel}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={copy.studio.primaryHexLabel}
                    value={isValidHexColor(studioPrimaryHex) ? studioPrimaryHex : '#1B4332'}
                    onChange={(e) => setStudioPrimaryHex(e.target.value.toUpperCase())}
                    className="min-h-11 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-1"
                  />
                  <input
                    id="studio-primary-hex"
                    type="text"
                    value={studioPrimaryHex}
                    onChange={(e) => setStudioPrimaryHex(e.target.value)}
                    placeholder={copy.studio.primaryHexPlaceholder}
                    className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                  />
                  {studioPrimaryHex ? (
                    <button
                      type="button"
                      onClick={() => setStudioPrimaryHex('')}
                      className="min-h-11 shrink-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {copy.studio.clearHexBtn}
                    </button>
                  ) : null}
                </div>
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="studio-secondary-hex"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.studio.secondaryHexLabel}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={copy.studio.secondaryHexLabel}
                    value={isValidHexColor(studioSecondaryHex) ? studioSecondaryHex : '#2D6A4F'}
                    onChange={(e) => setStudioSecondaryHex(e.target.value.toUpperCase())}
                    className="min-h-11 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-1"
                  />
                  <input
                    id="studio-secondary-hex"
                    type="text"
                    value={studioSecondaryHex}
                    onChange={(e) => setStudioSecondaryHex(e.target.value)}
                    placeholder={copy.studio.secondaryHexPlaceholder}
                    className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                  />
                  {studioSecondaryHex ? (
                    <button
                      type="button"
                      onClick={() => setStudioSecondaryHex('')}
                      className="min-h-11 shrink-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {copy.studio.clearHexBtn}
                    </button>
                  ) : null}
                </div>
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
      ) : activeTab === 'compiler' ? (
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
                <button
                  type="button"
                  onClick={() => {
                    setCompilerInput(SAMPLE_SHADCN_GLOBALS_CSS);
                    setSourceFormat('css');
                  }}
                  className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  {copy.compiler.loadShadcnSampleBtn}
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

            <label
              htmlFor="compiler-shadcn-compat"
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2"
            >
              <input
                id="compiler-shadcn-compat"
                type="checkbox"
                checked={shadcnCompat}
                onChange={(e) => setShadcnCompat(e.target.checked)}
                className="h-4 w-4 shrink-0 rounded border-[var(--border-hairline)] accent-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              />
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {copy.compiler.shadcnCompatLabel}
              </span>
            </label>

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
      ) : (
        /* Tab 3: Contrast Regression Diff */
        <section className="space-y-6" aria-label={copy.tabs.diff}>
          <div className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDiffBefore(SAMPLE_DIFF_BEFORE);
                    setDiffAfter(SAMPLE_DIFF_AFTER);
                    void handleCompareDiff(SAMPLE_DIFF_BEFORE, SAMPLE_DIFF_AFTER);
                  }}
                  className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  {copy.diff.loadSampleBtn}
                </button>
                <button
                  type="button"
                  disabled={!studioResult}
                  onClick={() => {
                    if (!studioResult) return;
                    const studioJson = JSON.stringify(studioResult.dtcgTokens, null, 2);
                    setDiffAfter(studioJson);
                    void handleCompareDiff(diffBefore, studioJson);
                  }}
                  className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--brand-primary)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  {copy.diff.useStudioAfterBtn}
                </button>
              </div>
              <button
                type="button"
                onClick={() => void handleCompareDiff()}
                disabled={diffLoading}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
              >
                <GitCompareArrows className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{diffLoading ? copy.diff.comparingBtn : copy.diff.compareBtn}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="diff-before"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.diff.beforeLabel}
                </label>
                <textarea
                  id="diff-before"
                  rows={12}
                  value={diffBefore}
                  onChange={(e) => setDiffBefore(e.target.value)}
                  placeholder={copy.diff.beforePlaceholder}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-base leading-relaxed text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="diff-after"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {copy.diff.afterLabel}
                </label>
                <textarea
                  id="diff-after"
                  rows={12}
                  value={diffAfter}
                  onChange={(e) => setDiffAfter(e.target.value)}
                  placeholder={copy.diff.afterPlaceholder}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-base leading-relaxed text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] md:text-sm"
                />
              </div>
            </div>

            {diffError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[var(--text-primary)]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" strokeWidth={1.75} aria-hidden="true" />
                <span>{diffError}</span>
              </div>
            ) : null}
          </div>

          {diffResult ? (
            <div className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
              {/* Verdict Banner */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 ${
                  diffResult.passed
                    ? 'border-[#10B981]/40 bg-[#10B981]/10'
                    : 'border-[#EF4444]/40 bg-[#EF4444]/10'
                }`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`font-mono text-sm font-bold ${
                      diffResult.passed ? 'text-[#10B981]' : 'text-[#EF4444]'
                    }`}
                  >
                    {diffResult.passed ? copy.diff.verdictPass : copy.diff.verdictRegression}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {copy.diff.regressionsLabel}: {diffResult.regressions} · {copy.diff.improvementsLabel}: {diffResult.improvements}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy('diff-report', formatDiffReportMarkdown(diffResult))}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                >
                  {copiedKey === 'diff-report' ? (
                    <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>
                    {copiedKey === 'diff-report' ? copy.actions.copied : copy.diff.copyReportBtn}
                  </span>
                </button>
              </div>

              {/* Responsive Delta Table */}
              <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
                <table className="w-full min-w-[540px] border-collapse text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                      <th className="px-3 py-2.5 font-medium">{copy.diff.polarityLabel}</th>
                      <th className="px-3 py-2.5 font-medium">{copy.diff.pairLabel}</th>
                      <th className="px-3 py-2.5 font-medium">{copy.diff.beforeRatioLabel}</th>
                      <th className="px-3 py-2.5 font-medium">{copy.diff.afterRatioLabel}</th>
                      <th className="px-3 py-2.5 font-medium">{copy.diff.deltaLabel}</th>
                      <th className="px-3 py-2.5 font-medium">{copy.diff.statusLabel}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diffResult.deltas.map((d) => {
                      const statusLabel =
                        d.status === 'regression'
                          ? copy.diff.statusRegression
                          : d.status === 'improved'
                            ? copy.diff.statusImproved
                            : d.status === 'added'
                              ? copy.diff.statusAdded
                              : d.status === 'removed'
                                ? copy.diff.statusRemoved
                                : copy.diff.statusUnchanged;
                      const statusClass =
                        d.status === 'regression'
                          ? 'bg-[#EF4444]/15 text-[#EF4444]'
                          : d.status === 'improved'
                            ? 'bg-[#10B981]/15 text-[#10B981]'
                            : 'bg-[var(--surface-muted)] text-[var(--text-muted)]';
                      return (
                        <tr
                          key={`${d.polarity}:${d.pair}`}
                          className="border-b border-[var(--border-hairline)] last:border-b-0"
                        >
                          <td className="px-3 py-2.5 text-[var(--text-muted)]">{d.polarity}</td>
                          <td className="px-3 py-2.5 text-[var(--text-primary)]">{d.pair}</td>
                          <td className="px-3 py-2.5 tabular-nums text-[var(--text-primary)]">
                            {d.beforeRatio !== null ? `${d.beforeRatio}:1 (Lc ${d.beforeApcaLc})` : '—'}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums text-[var(--text-primary)]">
                            {d.afterRatio !== null ? `${d.afterRatio}:1 (Lc ${d.afterApcaLc})` : '—'}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums text-[var(--text-primary)]">
                            {d.deltaRatio !== null ? `${d.deltaRatio >= 0 ? '+' : ''}${d.deltaRatio}:1` : '—'}
                          </td>
                          <td className="px-3 py-2.5">
                            <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${statusClass}`}>
                              {statusLabel}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </section>
      )}
      </div>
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
