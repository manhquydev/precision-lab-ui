import { SKILL_VERSION, SYSTEM_COUNTS } from '@/generated/meta';
import type { Locale } from '@/lib/i18n';

export interface HomeCopy {
  hero: {
    versionBadge: string;
    mcpBadge: string;
    headlinePrefix: string;
    headlineAccent: string;
    subtitle: string;
    exploreRecipes: string;
    tryAudit: string;
    installLabel: string;
    copyCommand: string;
    studioTitle: string;
    studioSubtitle: string;
    polarityLabel: string;
    darkLabel: string;
    lightLabel: string;
    presetLabel: string;
    canvasLabel: string;
    surfaceLabel: string;
    primaryLabel: string;
    secondaryLabel: string;
    gradientLabel: string;
    copyTokens: string;
  };
  recipes: {
    index: string;
    title: string;
    subtitle: string;
    cta: string;
    previewLabel: string;
    items: Array<{
      id: string;
      slug: string;
      name: string;
      filename: string;
      tag: string;
      summary: string;
      highlights: string[];
      snippet: string;
    }>;
  };
  guardrails: {
    index: string;
    title: string;
    subtitle: string;
    cta: string;
    colRule: string;
    colMode: string;
    colSeverity: string;
    colCatches: string;
    staticMode: string;
    liveMode: string;
    rules: Array<{
      id: string;
      mode: 'static' | 'live';
      severity: 'error' | 'warn';
      catches: string;
    }>;
  };
  quickStart: {
    index: string;
    title: string;
    subtitle: string;
    noteTitle: string;
    noteBody: string;
    copyCmd: string;
    platforms: Array<{
      id: string;
      label: string;
      badge: string;
      command: string;
      detail: string;
    }>;
  };
  mcp: {
    index: string;
    title: string;
    subtitle: string;
    toolsLabel: string;
    resourcesLabel: string;
    promptsLabel: string;
    configTitle: string;
    copyConfig: string;
    tools: Array<{ name: string; args: string; summary: string }>;
    resources: Array<{ uri: string; mime: string; summary: string }>;
    prompts: Array<{ name: string; args: string; summary: string }>;
  };
  ergonomics: {
    index: string;
    title: string;
    subtitle: string;
    proseTitle: string;
    proseSpecimenBadge: string;
    proseMeta: string;
    proseParagraph1: string;
    proseParagraph2: string;
    currencyTitle: string;
    currencyNote: string;
    currencyRows: Array<{ label: string; amount: string; status: string }>;
    checklistTitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    checklist: Array<{ metric: string; rule: string; detail: string }>;
  };
}

export const HOME_COPY: Record<Locale, HomeCopy> = {
  en: {
    hero: {
      versionBadge: `v${SKILL_VERSION}`,
      mcpBadge: 'MCP 2026-07-28',
      headlinePrefix: 'Obsidian Dark & Crisp Light',
      headlineAccent: 'Swiss Editorial System',
      subtitle:
        `Production-hardened UI tokens, zero-WebGL 3D & viewport-gated motion primitives, object-first Admin Ops patterns, and a ${SYSTEM_COUNTS.staticRules}-rule static + ${SYSTEM_COUNTS.liveChecks}-check multi-device Playwright live auditor.`,
      exploreRecipes: 'Explore Recipes',
      tryAudit: 'Try Audit Sandbox',
      installLabel: 'Universal Skill Install',
      copyCommand: 'Copy',
      studioTitle: 'Live Polarity & Preset Studio',
      studioSubtitle: 'Instant CSS custom property switching across 4 brand presets',
      polarityLabel: 'Polarity',
      darkLabel: 'Obsidian Dark',
      lightLabel: 'Crisp Light',
      presetLabel: 'Preset',
      canvasLabel: 'Canvas',
      surfaceLabel: 'Surface',
      primaryLabel: 'Primary',
      secondaryLabel: 'Secondary',
      gradientLabel: '135deg Brand Gradient',
      copyTokens: 'Copy CSS Tokens',
    },
    recipes: {
      index: '02',
      title: 'Interactive Recipes',
      subtitle:
        `${SYSTEM_COUNTS.recipes} copy-ready React 19 + Tailwind CSS v4 primitives engineered for zero hydration mismatch, ViewTransition polarity ripples, and 0% offscreen CPU.`,
      cta: 'Open Recipes Lab',
      previewLabel: 'Contract & Snippet',
      items: [
        {
          id: 'command-palette',
          slug: 'command-palette',
          name: 'CommandPalette',
          filename: 'command-palette.tsx',
          tag: 'Native <dialog>',
          summary:
            'Cmd/Ctrl+K modal palette built on native HTMLDialogElement.showModal(), AbortController search, and mounted-gated shortcut labels.',
          highlights: [
            'Native top-layer <dialog> with @starting-style enter/exit',
            '16px mobile search input (text-base md:text-sm) prevents iOS zoom',
            '44x44px touch targets on close button and result rows',
          ],
          snippet: `<CommandPalette
  items={commandItems}
  placeholder="Search docs, recipes, or commands..."
/>`,
        },
        {
          id: 'cinematic-wordmark',
          slug: 'cinematic-wordmark',
          name: 'CinematicWordmark',
          filename: 'cinematic-wordmark.tsx',
          tag: 'IntersectionObserver',
          summary:
            '4-layer optical spotlight wordmark that suspends its requestAnimationFrame loop offscreen and falls back to static lighting on reduced motion.',
          highlights: [
            '0% CPU when scrolled outside viewport via IntersectionObserver',
            'Fine-pointer torchlight tracking (--spot-x / --spot-y)',
            'Automatic static fallback under prefers-reduced-motion: reduce',
          ],
          snippet: `<CinematicWordmark
  wordmark="PRECISION"
  className="border-y border-[var(--border-hairline)]"
/>`,
        },
        {
          id: 'motion-primitives',
          slug: 'motion-primitives',
          name: 'MotionPrimitives',
          filename: 'motion-primitives.tsx',
          tag: 'linear() Springs',
          summary:
            'SpotlightGrid, Tilt3DCard, MagneticButton, and CopyMorphButton using ResizeObserver-cached rects and independent CSS translate.',
          highlights: [
            'Cached getBoundingClientRect() + single rAF pointer updates',
            'Uses CSS translate: 0 -2px so hover lift never clobbers 3D tilt',
            'CopyMorphButton includes aria-live="polite" screen-reader feedback',
          ],
          snippet: `<SpotlightGrid className="grid gap-4 md:grid-cols-3">
  <Tilt3DCard maxDeg={5}>...</Tilt3DCard>
  <CopyMorphButton value={cmd} label="Copy" />
</SpotlightGrid>`,
        },
        {
          id: 'admin-surface-patterns',
          slug: 'admin-surface-patterns',
          name: 'AdminSurfacePatterns',
          filename: 'admin-surface-patterns.tsx',
          tag: 'Object-First Ops',
          summary:
            'AdminCard, AdminPageHeader, AdminStatCard, StickySaveBar, and AdminEmptyState following the 4-rung edit-affordance ladder.',
          highlights: [
            'StickySaveBar renders only when dirty === true with 4px top strip',
            'Zero surface gradients on tables, inputs, or body rows',
            'Monospace tabular-nums metrics for vertical scan alignment',
          ],
          snippet: `<AdminPageHeader title="Orders" badge="LIVE" />
<AdminStatCard label="Revenue" value="₫12,900,000" delta="+14.2%" />
<StickySaveBar dirty={dirty} onReset={reset} onSave={save} />`,
        },
        {
          id: 'loading-system',
          slug: 'loading-system',
          name: 'LoadingSystem',
          filename: 'loading-system.tsx',
          tag: 'Compositor-Only',
          summary:
            '3-tier loading architecture (BrandLogoSplash, BrandSpinner, AiThinkingLoader, ContextualCardSkeleton) animating only transform and opacity.',
          highlights: [
            'Zero layout-thrashing width/height/top/left animations',
            'dvh-safe full-screen splash (min-h-[100dvh])',
            'motion-safe: guards on all pulse and orbit keyframes',
          ],
          snippet: `<BrandSpinner size={18} />
<AiThinkingLoader label="Auditing tokens" />
<ContextualCardSkeleton />`,
        },
        {
          id: 'tactical-3d-canvas',
          slug: 'tactical-3d-canvas',
          name: 'Tactical3DCanvas',
          filename: 'tactical-3d-canvas.tsx',
          tag: 'Zero-WebGL 3D',
          summary:
            '26-node Fibonacci perspective lattice in Float32Array buffers with useCanvasLoop, preset-reactive palette sync, and telemetry pulse events.',
          highlights: [
            '0% offscreen CPU via IntersectionObserver, document.hidden, and reduced-motion',
            'Coarse-pointer DPR cap (1.5) and MutationObserver token sync',
            'Event-driven emitTelemetryPulse() for preset and polarity bursts',
          ],
          snippet: `<Tactical3DCanvas className="opacity-75" />
emitTelemetryPulse({ source: 'preset-studio', intensity: 1.3 });`,
        },
        {
          id: 'theme-view-transition',
          slug: 'theme-view-transition',
          name: 'ThemeViewTransition',
          filename: 'theme-view-transition.tsx',
          tag: 'ViewTransition',
          summary:
            'Circular clipPath ViewTransition ripple (triggerThemeTransition) paired with Single-SVG Sun-Moon morph toggle and color-scheme meta sync.',
          highlights: [
            'Syncs <meta name="color-scheme"> and root.style.colorScheme atomically',
            'Circular clipPath ripple anchored to pointer click coordinates',
            'Clean fallback when prefers-reduced-motion or API is unavailable',
          ],
          snippet: `triggerThemeTransition({
  x: e.clientX,
  y: e.clientY,
  nextTheme,
  setTheme,
});`,
        },
        {
          id: 'editorial-overlays',
          slug: 'editorial-overlays',
          name: 'EditorialOverlays',
          filename: 'editorial-overlays.tsx',
          tag: 'Top-Layer UI',
          summary:
            'ScrollProgressRail, MobileNavDrawer (<dialog closedby="any">), and PrecisionTooltip using native HTML Top Layer and popover/anchor patterns.',
          highlights: [
            'Native <dialog closedby="any"> with backdrop pointerdown light-dismiss',
            'ScrollProgressRail driven by CSS scroll-timeline with rAF fallback',
            'Safe-area-inset padding and 100dvh mobile drawer containment',
          ],
          snippet: `<MobileNavDrawer open={open} onClose={() => setOpen(false)}>
  {navLinks}
</MobileNavDrawer>`,
        },
        {
          id: 'parallax-depth-stage',
          slug: 'parallax-depth-stage',
          name: 'ParallaxDepthStage',
          filename: 'parallax-depth-stage.tsx',
          tag: 'Scroll-Driven',
          summary:
            'Multi-plane depth stage with CSS animation-timeline: view() parallax layers, sticky editorial framing, and reduced-motion static collapse.',
          highlights: [
            'Pure CSS scroll-driven transforms with zero main-thread scroll listeners',
            'Automatic flat-plane collapse under prefers-reduced-motion: reduce',
            'Compositor-only translate3d/opacity layers without layout thrashing',
          ],
          snippet: `<ParallaxDepthStage layers={depthLayers}>
  <MonographSection />
</ParallaxDepthStage>`,
        },
      ],
    },
    guardrails: {
      index: '03',
      title: 'Automated Guardrails',
      subtitle:
        `${SYSTEM_COUNTS.staticRules} static AST/regex rules (audit-ui) plus ${SYSTEM_COUNTS.liveChecks} live multi-device Playwright UX guardrails (audit-live) enforce accessibility, polarity, IME, and motion discipline.`,
      cta: 'Launch Audit Sandbox',
      colRule: 'Rule ID',
      colMode: 'Engine',
      colSeverity: 'Severity',
      colCatches: 'What It Catches',
      staticMode: 'Static',
      liveMode: 'Live Playwright',
      rules: [
        {
          id: 'no-ui-emoji',
          mode: 'static',
          severity: 'error',
          catches: 'Pictographic emojis in UI components, badges, buttons, or docs instead of Lucide stroke icons.',
        },
        {
          id: 'ios-input-zoom',
          mode: 'static',
          severity: 'error',
          catches: 'Mobile <input>, <textarea>, or <select> (single- or multi-line JSX) below 16px computed font size.',
        },
        {
          id: 'forbidden-surface-gradient',
          mode: 'static',
          severity: 'error',
          catches: 'Brand gradients applied to <table>, <input>, <select>, <aside>, or body rows.',
        },
        {
          id: 'touch-target-44',
          mode: 'static',
          severity: 'warn',
          catches: 'Interactive buttons, links, or tabs sized under 44x44px (min-h-11 min-w-11).',
        },
        {
          id: 'dvh-viewport',
          mode: 'static',
          severity: 'warn',
          catches: 'Raw static vh or h-screen classes instead of dynamic viewport units (100dvh / h-dvh).',
        },
        {
          id: 'reduced-motion-guard',
          mode: 'static',
          severity: 'warn',
          catches: 'CSS @keyframes or animations missing @media (prefers-reduced-motion: reduce) fallbacks.',
        },
        {
          id: 'shadow-stacking',
          mode: 'static',
          severity: 'warn',
          catches: 'Multiple stacked box-shadows competing with 1px Swiss hairline borders.',
        },
        {
          id: 'no-raw-template-leak',
          mode: 'static',
          severity: 'warn',
          catches: 'Unreplaced double-brace template placeholders or internal prompt jargon leaking into UI copy.',
        },
        {
          id: 'ime-safe-enter-submit',
          mode: 'static',
          severity: 'error',
          catches: 'Enter keydown handlers missing !e.nativeEvent.isComposing && e.keyCode !== 229, breaking Vietnamese/CJK IME input.',
        },
        {
          id: 'color-scheme-meta-sync',
          mode: 'static',
          severity: 'warn',
          catches: 'Theme toggles persisting to localStorage without syncing root.style.colorScheme and meta[name="color-scheme"].',
        },
        {
          id: 'overflow-risk-layout',
          mode: 'static',
          severity: 'warn',
          catches: 'Preformatted code blocks missing overflow-x-auto/whitespace-pre-wrap or negative -left/-right offsets without overflow clipping.',
        },
        {
          id: 'content-visibility-trap',
          mode: 'static',
          severity: 'warn',
          catches: 'CSS content-visibility: auto without contain-intrinsic-size, causing scroll-jump and measurement glitches.',
        },
        {
          id: 'missing-touch-action',
          mode: 'static',
          severity: 'warn',
          catches: 'Global CSS entry defining :root and button/a rules without touch-action: manipulation.',
        },
        {
          id: 'horizontal-overflow',
          mode: 'live',
          severity: 'error',
          catches: 'Runtime scrollWidth > innerWidth horizontal overflow across iPhone SE (375px), iPhone 15, Pixel 7, and 1440px desktop.',
        },
        {
          id: 'live-ios-input-zoom',
          mode: 'live',
          severity: 'error',
          catches: 'Live computed mobile <input>/<textarea>/<select> font-size below 16px on coarse-pointer viewports.',
        },
        {
          id: 'touch-target-40',
          mode: 'live',
          severity: 'error',
          catches: 'Interactive controls below 40x40px on mobile/touch viewports (or 40-43px warnings).',
        },
        {
          id: 'theme-polarity',
          mode: 'live',
          severity: 'error',
          catches: 'Broken Obsidian Dark (lum > 0.25) or Crisp Light (lum < 0.50) surface luminance.',
        },
        {
          id: 'live-reduced-motion',
          mode: 'live',
          severity: 'warn',
          catches: 'Active CSS animations or transitions failing to collapse under prefers-reduced-motion: reduce.',
        },
        {
          id: 'runtime-errors-and-images',
          mode: 'live',
          severity: 'error',
          catches: 'Uncaught pageerror exceptions, React hydration mismatches, or broken visible <img> elements.',
        },
        {
          id: 'fixed-overlap',
          mode: 'live',
          severity: 'error',
          catches: 'Fixed headers/bars overlapping interactive controls or occluding focused mobile elements.',
        },
      ],
    },
    quickStart: {
      index: '04',
      title: 'Quick Start Multi-Platform',
      subtitle:
        'Install Precision Lab UI into any AI coding agent or editor CLI in one command.',
      noteTitle: 'Skill vs. Plugin Install',
      noteBody:
        'npx skills add installs the standalone skill and CLI scripts into .agents/skills/precision-lab-ui/. Full plugin installs (Claude Code, Codex, Gemini CLI, Antigravity) also wire the built-in MCP server automatically.',
      copyCmd: 'Copy Command',
      platforms: [
        {
          id: 'skills-sh',
          label: 'Skills.sh',
          badge: 'Universal',
          command: 'npx skills add manhquydev/precision-lab-ui',
          detail: 'Installs the standalone skill, DESIGN.template.md, recipes, and Node >= 20 audit scripts.',
        },
        {
          id: 'claude-code',
          label: 'Claude Code',
          badge: 'Plugin + MCP',
          command: '/plugin marketplace add manhquydev/precision-lab-ui && /plugin install precision-lab-ui@precision-lab-marketplace',
          detail: 'Adds the marketplace plugin with automatic stdio MCP server registration.',
        },
        {
          id: 'codex',
          label: 'Codex',
          badge: 'Plugin + MCP',
          command: 'codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex',
          detail: 'Registers Precision Lab UI skills and MCP tools in OpenAI Codex.',
        },
        {
          id: 'gemini-cli',
          label: 'Gemini CLI',
          badge: 'Extension',
          command: 'gemini extensions install https://github.com/manhquydev/precision-lab-ui',
          detail: 'Installs gemini-extension.json with bundled MCP server and reference docs.',
        },
        {
          id: 'antigravity',
          label: 'Antigravity',
          badge: 'Native Plugin',
          command: 'git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui',
          detail: 'Installs the native Antigravity plugin with MCP 2026-07-28 discovery support.',
        },
        {
          id: 'cursor-opencode',
          label: 'Cursor / OpenCode',
          badge: 'Agent Flag',
          command: 'npx skills add manhquydev/precision-lab-ui -a cursor # or -a opencode',
          detail: 'Targets Cursor or OpenCode skill directories directly via skills.sh.',
        },
      ],
    },
    mcp: {
      index: '05',
      title: 'Built-in MCP Server Reference',
      subtitle:
        'Zero-dependency stdio JSON-RPC 2.0 server (Node.js >= 20) supporting MCP 2026-07-28 server/discover and 2025-11-25 initialize.',
      toolsLabel: 'Tools',
      resourcesLabel: 'Resources',
      promptsLabel: 'Prompts',
      configTitle: 'mcp_config.json',
      copyConfig: 'Copy JSON',
      tools: [
        {
          name: 'get_design_tokens',
          args: 'preset, primary, secondary, brand',
          summary: 'Return Obsidian Dark & Crisp Light CSS custom properties and gradient variables.',
        },
        {
          name: 'scaffold_design_system',
          args: 'brand, preset, outDir, designDocPath, dryRun',
          summary: 'Generate precision-tokens.css, precision-modern-ui.css, and customized DESIGN.md.',
        },
        {
          name: 'audit_ui_code',
          args: 'targetPath | content + filename, strict',
          summary: 'Run all 14 static Precision Lab UI rules against files or inline source.',
        },
        {
          name: 'get_component_recipe',
          args: 'kind ("recipe" | "reference"), name',
          summary: 'Fetch copy-ready React + Tailwind v4 recipes or markdown architecture specs.',
        },
        {
          name: 'audit_live_ui',
          args: 'url, theme, viewports, screenshotDir, timeout',
          summary: 'Run opt-in Playwright DOM & computed-style audit across mobile devices and 1440px desktop.',
        },
        {
          name: 'audit_ux_surface',
          args: 'targetPath | content + filename, strict',
          summary: 'Score static UX ergonomics, touch targets, IME safety, and layout overflow risk.',
        },
        {
          name: 'scaffold_mobile_qa',
          args: 'baseUrl, routes, devices',
          summary: 'Generate a multi-device Playwright mobile QA matrix for iPhone SE, iPhone 15, and Pixel 7.',
        },
        {
          name: 'get_interaction_blueprint',
          args: 'pattern, framework',
          summary: 'Return interaction contracts for dialogs, ViewTransitions, IME inputs, and 3D canvas loops.',
        },
      ],
      resources: [
        {
          uri: 'precision-lab://tokens/css',
          mime: 'text/css',
          summary: 'Obsidian Dark & Crisp Light CSS tokens and Tailwind v4 @theme block.',
        },
        {
          uri: 'precision-lab://modern-ui/css',
          mime: 'text/css',
          summary: 'Progressive-enhancement primitives (@starting-style, scroll-driven, 44px guards).',
        },
        {
          uri: 'precision-lab://design-template/md',
          mime: 'text/markdown',
          summary: 'Parameterized DESIGN.md template for brand tokens and UI laws.',
        },
        {
          uri: 'precision-lab://references/admin-ux-law',
          mime: 'text/markdown',
          summary: 'Object-first Admin Ops, 4-rung edit ladder, and StickySaveBar rules.',
        },
        {
          uri: 'precision-lab://references/anti-patterns-and-scar-tissue',
          mime: 'text/markdown',
          summary: 'Commit-evidenced optical, hydration, and layout regression fixes.',
        },
        {
          uri: 'precision-lab://references/design-tokens-and-polarity',
          mime: 'text/markdown',
          summary: 'Dual polarity palette, 4 presets, typography trio, and CLI flags.',
        },
        {
          uri: 'precision-lab://references/mobile-a11y-and-modern-css',
          mime: 'text/markdown',
          summary: 'WCAG 2.2 AA touch targets, dvh viewports, and safe-area helpers.',
        },
        {
          uri: 'precision-lab://references/modern-web-baseline',
          mime: 'text/markdown',
          summary: 'Modern Web Baseline 2025/2026: ViewTransitions, <dialog closedby>, and CSS linear().',
        },
        {
          uri: 'precision-lab://references/public-editorial-and-motion',
          mime: 'text/markdown',
          summary: 'Swiss grid contracts, linear() springs, and 3-tier loading system.',
        },
        {
          uri: 'precision-lab://references/tactical-3d-and-canvas',
          mime: 'text/markdown',
          summary: 'Zero-WebGL 3D Fibonacci lattice, useCanvasLoop gating, and telemetry pulses.',
        },
        {
          uri: 'precision-lab://references/touch-tap-and-interactions',
          mime: 'text/markdown',
          summary: 'Touch-action ergonomics, pointer-coarse targets, and IME-safe Enter handlers.',
        },
        {
          uri: 'precision-lab://references/vietnamese-conventions',
          mime: 'text/markdown',
          summary: 'Be Vietnam Pro diacritics, .prose 1.85 rhythm, ₫ currency, and VietQR.',
        },
      ],
      prompts: [
        {
          name: 'init-precision-ui',
          args: 'brand, preset, outDir',
          summary: 'Preview and scaffold dual-polarity tokens and DESIGN.md for a brand.',
        },
        {
          name: 'audit-ui-surface',
          args: 'targetPath, strict, url',
          summary: 'Run static audit_ui_code and optional Playwright audit_live_ui.',
        },
        {
          name: 'build-admin-ops-view',
          args: 'entityName, locale',
          summary: 'Design an object-first Admin Ops detail view with StickySaveBar.',
        },
        {
          name: 'build-tactical-3d-hero',
          args: 'brand, surface',
          summary: 'Compose a Swiss editorial hero with Tactical3DCanvas and preset telemetry.',
        },
        {
          name: 'run-mobile-ux-audit',
          args: 'baseUrl, routes',
          summary: 'Run multi-device Playwright mobile UX verification across iPhone and Pixel presets.',
        },
      ],
    },
    ergonomics: {
      index: '06',
      title: 'Vietnamese Typography & Mobile Ergonomics Proof',
      subtitle:
        'Live .prose (line-height: 1.85) diacritics specimen, tabular-nums ₫ currency strip, and WCAG 2.2 AA input/target verification.',
      proseTitle: 'Live .prose Diacritics Specimen',
      proseSpecimenBadge: 'LIVE SPECIMEN (VI)',
      proseMeta: 'line-height: 1.85 · Be Vietnam Pro + Space Grotesk',
      proseParagraph1:
        'Hệ thống chữ tiếng Việt đòi hỏi khoảng thở dọc đủ rộng để các dấu thanh ghép như ệ, ở, ữ, ậ, ồ không chạm vào dòng trên hoặc dưới.',
      proseParagraph2:
        'Với .prose { line-height: 1.85; text-wrap: pretty; }, đoạn văn dài giữ được nhịp đọc tự nhiên trên cả Obsidian Dark lẫn Crisp Light mà không bị lệch nét chữ.',
      currencyTitle: 'Tabular Currency Strip (₫)',
      currencyNote: 'font-mono tabular-nums ensures vertical alignment across ledger rows',
      currencyRows: [
        { label: 'Starter Audit', amount: '₫750,000', status: 'PASS' },
        { label: 'Team Workspace', amount: '₫1,450,000', status: 'PASS' },
        { label: 'Enterprise Suite', amount: '₫12,900,000', status: 'LIVE' },
      ],
      checklistTitle: 'Mobile Ergonomics Proof',
      inputLabel: '16px Mobile-Safe Search Input (text-base md:text-sm)',
      inputPlaceholder: 'Try focusing on iOS Safari — zero auto-zoom...',
      checklist: [
        {
          metric: '>= 44x44px',
          rule: 'touch-target-44',
          detail: 'All buttons, links, and tabs enforce min-h-11 min-w-11 on coarse pointers.',
        },
        {
          metric: '>= 16px',
          rule: 'ios-input-zoom',
          detail: 'Inputs use text-base md:text-sm (16px on mobile) to prevent iOS Safari zoom.',
        },
        {
          metric: '100dvh',
          rule: 'dvh-viewport',
          detail: 'Dynamic viewport units avoid mobile address-bar clipping on drawers and modals.',
        },
      ],
    },
  },
  vi: {
    hero: {
      versionBadge: `v${SKILL_VERSION}`,
      mcpBadge: 'MCP 2026-07-28',
      headlinePrefix: 'Obsidian Dark & Crisp Light',
      headlineAccent: 'Hệ Thống Swiss Editorial',
      subtitle:
        `Bộ token giao diện chuẩn hóa, 3D không WebGL & motion primitive tối ưu compositor, mẫu Admin Ops lấy đối tượng làm trung tâm và bộ kiểm định ${SYSTEM_COUNTS.staticRules} quy tắc tĩnh + ${SYSTEM_COUNTS.liveChecks} kiểm tra Playwright đa thiết bị.`,
      exploreRecipes: 'Xem Mẫu Thành Phần',
      tryAudit: 'Mở Audit Sandbox',
      installLabel: 'Cài Đặt Toàn Cầu',
      copyCommand: 'Sao chép',
      studioTitle: 'Studio Cực Sáng/Tối & Bảng Màu',
      studioSubtitle: 'Chuyển đổi CSS custom properties tức thì qua 4 preset thương hiệu',
      polarityLabel: 'Cực màu',
      darkLabel: 'Obsidian Dark',
      lightLabel: 'Crisp Light',
      presetLabel: 'Bảng màu',
      canvasLabel: 'Nền chính',
      surfaceLabel: 'Bề mặt',
      primaryLabel: 'Màu chính',
      secondaryLabel: 'Màu phụ',
      gradientLabel: 'Dải màu 135deg',
      copyTokens: 'Sao chép CSS Tokens',
    },
    recipes: {
      index: '02',
      title: 'Mẫu Thành Phần Tương Tác',
      subtitle:
        `${SYSTEM_COUNTS.recipes} thành phần React 19 + Tailwind CSS v4 sẵn sàng sao chép, hiệu ứng chuyển cực ViewTransition, tránh lệch hydration và 0% CPU khi nằm ngoài khung nhìn.`,
      cta: 'Mở Phòng Mẫu',
      previewLabel: 'Đặc tả & Mã nguồn',
      items: [
        {
          id: 'command-palette',
          slug: 'command-palette',
          name: 'CommandPalette',
          filename: 'command-palette.tsx',
          tag: '<dialog> Chuẩn',
          summary:
            'Bảng lệnh Cmd/Ctrl+K dùng HTMLDialogElement.showModal(), tìm kiếm AbortController và nhãn phím tắt an toàn hydration.',
          highlights: [
            'Top-layer <dialog> gốc với hiệu ứng @starting-style',
            'Ô tìm kiếm 16px (text-base md:text-sm) chống tự phóng to trên iOS',
            'Vùng chạm tối thiểu 44x44px cho nút đóng và từng dòng kết quả',
          ],
          snippet: `<CommandPalette
  items={commandItems}
  placeholder="Tìm tài liệu, mẫu UI hoặc lệnh..."
/>`,
        },
        {
          id: 'cinematic-wordmark',
          slug: 'cinematic-wordmark',
          name: 'CinematicWordmark',
          filename: 'cinematic-wordmark.tsx',
          tag: 'IntersectionObserver',
          summary:
            'Chữ lớn 4 lớp ánh sáng tự động tạm dừng requestAnimationFrame khi ra khỏi màn hình và chuyển tĩnh khi bật giảm chuyển động.',
          highlights: [
            '0% CPU khi cuộn ra ngoài khung nhìn nhờ IntersectionObserver',
            'Theo dõi con trỏ tinh tế (--spot-x / --spot-y)',
            'Tự động fallback tĩnh khi prefers-reduced-motion: reduce',
          ],
          snippet: `<CinematicWordmark
  wordmark="PRECISION"
  className="border-y border-[var(--border-hairline)]"
/>`,
        },
        {
          id: 'motion-primitives',
          slug: 'motion-primitives',
          name: 'MotionPrimitives',
          filename: 'motion-primitives.tsx',
          tag: 'Lò xo linear()',
          summary:
            'SpotlightGrid, Tilt3DCard, MagneticButton và CopyMorphButton dùng ResizeObserver cache tọa độ và thuộc tính translate độc lập.',
          highlights: [
            'Cache getBoundingClientRect() + cập nhật 1 rAF duy nhất',
            'Dùng CSS translate: 0 -2px để không ghi đè transform 3D tilt',
            'CopyMorphButton tích hợp aria-live="polite" cho trình đọc màn hình',
          ],
          snippet: `<SpotlightGrid className="grid gap-4 md:grid-cols-3">
  <Tilt3DCard maxDeg={5}>...</Tilt3DCard>
  <CopyMorphButton value={cmd} label="Sao chép" />
</SpotlightGrid>`,
        },
        {
          id: 'admin-surface-patterns',
          slug: 'admin-surface-patterns',
          name: 'AdminSurfacePatterns',
          filename: 'admin-surface-patterns.tsx',
          tag: 'Admin Ops',
          summary:
            'AdminCard, AdminPageHeader, AdminStatCard, StickySaveBar và AdminEmptyState theo thang chỉnh sửa 4 bậc.',
          highlights: [
            'StickySaveBar chỉ hiển thị khi dirty === true với dải màu 4px',
            'Cấm tuyệt đối gradient trên bảng dữ liệu, ô nhập và hàng nội dung',
            'Số liệu font-mono tabular-nums thẳng hàng theo cột dọc',
          ],
          snippet: `<AdminPageHeader title="Đơn hàng" badge="LIVE" />
<AdminStatCard label="Doanh thu" value="₫12,900,000" delta="+14.2%" />
<StickySaveBar dirty={dirty} onReset={reset} onSave={save} />`,
        },
        {
          id: 'loading-system',
          slug: 'loading-system',
          name: 'LoadingSystem',
          filename: 'loading-system.tsx',
          tag: 'Chỉ Compositor',
          summary:
            'Hệ thống tải 3 tầng (BrandLogoSplash, BrandSpinner, AiThinkingLoader, ContextualCardSkeleton) chỉ animate transform và opacity.',
          highlights: [
            'Không animate width/height/top/left gây giật bố cục',
            'Splash dùng min-h-[100dvh] an toàn thanh địa chỉ di động',
            'Bọc motion-safe: cho mọi hiệu ứng pulse và xoay',
          ],
          snippet: `<BrandSpinner size={18} />
<AiThinkingLoader label="Đang kiểm định" />
<ContextualCardSkeleton />`,
        },
        {
          id: 'tactical-3d-canvas',
          slug: 'tactical-3d-canvas',
          name: 'Tactical3DCanvas',
          filename: 'tactical-3d-canvas.tsx',
          tag: '3D Không WebGL',
          summary:
            'Lưới cầu Fibonacci 26 nút trong bộ đệm Float32Array với useCanvasLoop, tự đồng bộ màu preset và xung telemetry theo sự kiện.',
          highlights: [
            '0% CPU ngoài khung nhìn qua IntersectionObserver, document.hidden và reduced-motion',
            'Giới hạn DPR 1.5 trên màn hình cảm ứng và MutationObserver đồng bộ token',
            'Phát xung emitTelemetryPulse() khi đổi preset hoặc cực sáng/tối',
          ],
          snippet: `<Tactical3DCanvas className="opacity-75" />
emitTelemetryPulse({ source: 'preset-studio', intensity: 1.3 });`,
        },
        {
          id: 'theme-view-transition',
          slug: 'theme-view-transition',
          name: 'ThemeViewTransition',
          filename: 'theme-view-transition.tsx',
          tag: 'ViewTransition',
          summary:
            'Hiệu ứng gợn sóng tròn clipPath ViewTransition (triggerThemeTransition) kết hợp nút Mặt Trời/Mặt Trăng SVG đơn và đồng bộ meta color-scheme.',
          highlights: [
            'Đồng bộ đồng thời <meta name="color-scheme"> và root.style.colorScheme',
            'Gợn sóng clipPath tỏa ra từ tọa độ click chuột',
            'Fallback tức thì khi bật prefers-reduced-motion hoặc trình duyệt chưa hỗ trợ',
          ],
          snippet: `triggerThemeTransition({
  x: e.clientX,
  y: e.clientY,
  nextTheme,
  setTheme,
});`,
        },
        {
          id: 'editorial-overlays',
          slug: 'editorial-overlays',
          name: 'EditorialOverlays',
          filename: 'editorial-overlays.tsx',
          tag: 'Top-Layer UI',
          summary:
            'ScrollProgressRail, MobileNavDrawer (<dialog closedby="any">) và PrecisionTooltip dùng HTML Top Layer gốc và light-dismiss.',
          highlights: [
            'Thẻ <dialog closedby="any"> gốc hỗ trợ pointerdown đóng khi chạm nền mờ',
            'ScrollProgressRail dùng CSS scroll-timeline kèm fallback rAF',
            'Đệm vùng an toàn tai thỏ và chiều cao 100dvh cho ngăn kéo di động',
          ],
          snippet: `<MobileNavDrawer open={open} onClose={() => setOpen(false)}>
  {navLinks}
</MobileNavDrawer>`,
        },
        {
          id: 'parallax-depth-stage',
          slug: 'parallax-depth-stage',
          name: 'ParallaxDepthStage',
          filename: 'parallax-depth-stage.tsx',
          tag: 'Scroll-Driven',
          summary:
            'Sân khấu chiều sâu đa lớp với CSS animation-timeline: view(), khung editorial dính và tự thu phẳng khi bật giảm chuyển động.',
          highlights: [
            'Chuyển động theo cuộn thuần CSS không dùng scroll listener trên main thread',
            'Tự động thu về mặt phẳng tĩnh khi prefers-reduced-motion: reduce',
            'Chỉ dùng translate3d/opacity trên compositor, không gây giật bố cục',
          ],
          snippet: `<ParallaxDepthStage layers={depthLayers}>
  <MonographSection />
</ParallaxDepthStage>`,
        },
      ],
    },
    guardrails: {
      index: '03',
      title: 'Hàng Rào Kiểm Định Tự Động',
      subtitle:
        `${SYSTEM_COUNTS.staticRules} quy tắc tĩnh (audit-ui) và ${SYSTEM_COUNTS.liveChecks} kiểm tra trình duyệt đa thiết bị (audit-live) bảo vệ khả năng truy cập, cực màu, bộ gõ IME và chuyển động.`,
      cta: 'Thử Audit Sandbox',
      colRule: 'Mã quy tắc',
      colMode: 'Chế độ',
      colSeverity: 'Mức độ',
      colCatches: 'Phát hiện lỗi',
      staticMode: 'Tĩnh (Static)',
      liveMode: 'Live Playwright',
      rules: [
        {
          id: 'no-ui-emoji',
          mode: 'static',
          severity: 'error',
          catches: 'Emoji hình ảnh trong nút, huy hiệu hoặc tài liệu thay cho icon nét mảnh Lucide.',
        },
        {
          id: 'ios-input-zoom',
          mode: 'static',
          severity: 'error',
          catches: 'Thẻ <input>, <textarea>, <select> (1 dòng hoặc nhiều dòng) nhỏ hơn 16px trên mobile.',
        },
        {
          id: 'forbidden-surface-gradient',
          mode: 'static',
          severity: 'error',
          catches: 'Áp dụng gradient thương hiệu lên <table>, <input>, <select>, <aside> hoặc hàng bảng.',
        },
        {
          id: 'touch-target-44',
          mode: 'static',
          severity: 'warn',
          catches: 'Nút bấm, liên kết hoặc tab có kích thước nhỏ hơn 44x44px (min-h-11 min-w-11).',
        },
        {
          id: 'dvh-viewport',
          mode: 'static',
          severity: 'warn',
          catches: 'Dùng đơn vị vh tĩnh hoặc h-screen thay cho đơn vị động 100dvh (h-dvh).',
        },
        {
          id: 'reduced-motion-guard',
          mode: 'static',
          severity: 'warn',
          catches: 'CSS @keyframes thiếu khối @media (prefers-reduced-motion: reduce).',
        },
        {
          id: 'shadow-stacking',
          mode: 'static',
          severity: 'warn',
          catches: 'Chồng nhiều lớp box-shadow làm mờ ranh giới viền mảnh 1px.',
        },
        {
          id: 'no-raw-template-leak',
          mode: 'static',
          severity: 'warn',
          catches: 'Sót biến mẫu ngoặc nhọn kép hoặc thuật ngữ nội bộ lọt ra giao diện người dùng.',
        },
        {
          id: 'ime-safe-enter-submit',
          mode: 'static',
          severity: 'error',
          catches: 'Bắt sự kiện Enter thiếu kiểm tra IME (!e.nativeEvent.isComposing && e.keyCode !== 229), làm hỏng bộ gõ tiếng Việt.',
        },
        {
          id: 'color-scheme-meta-sync',
          mode: 'static',
          severity: 'warn',
          catches: 'Đổi theme lưu localStorage nhưng quên đồng bộ root.style.colorScheme và meta[name="color-scheme"].',
        },
        {
          id: 'overflow-risk-layout',
          mode: 'static',
          severity: 'warn',
          catches: 'Khối mã định dạng sẵn thiếu overflow-x-auto/whitespace-pre-wrap hoặc dùng -left/-right âm mà thiếu overflow-hidden.',
        },
        {
          id: 'content-visibility-trap',
          mode: 'static',
          severity: 'warn',
          catches: 'Dùng CSS content-visibility: auto thiếu contain-intrinsic-size gây nhảy thanh cuộn.',
        },
        {
          id: 'missing-touch-action',
          mode: 'static',
          severity: 'warn',
          catches: 'Tệp CSS gốc định nghĩa :root và button/a nhưng thiếu touch-action: manipulation.',
        },
        {
          id: 'horizontal-overflow',
          mode: 'live',
          severity: 'error',
          catches: 'Tràn ngang (scrollWidth > innerWidth) trên iPhone SE (375px), iPhone 15, Pixel 7 và desktop 1440px.',
        },
        {
          id: 'live-ios-input-zoom',
          mode: 'live',
          severity: 'error',
          catches: 'Kích thước chữ thực tế của ô nhập liệu < 16px trên thiết bị cảm ứng gây tự zoom iOS.',
        },
        {
          id: 'touch-target-40',
          mode: 'live',
          severity: 'error',
          catches: 'Vùng chạm thực tế dưới 40x40px trên mobile (hoặc cảnh báo ở ngưỡng 40-43px).',
        },
        {
          id: 'theme-polarity',
          mode: 'live',
          severity: 'error',
          catches: 'Sai độ sáng nền Obsidian Dark (lum > 0.25) hoặc Crisp Light (lum < 0.50).',
        },
        {
          id: 'live-reduced-motion',
          mode: 'live',
          severity: 'warn',
          catches: 'Chuyển động CSS không tự tắt khi trình duyệt bật prefers-reduced-motion: reduce.',
        },
        {
          id: 'runtime-errors-and-images',
          mode: 'live',
          severity: 'error',
          catches: 'Lỗi runtime pageerror, lệch hydration React hoặc ảnh <img> hiển thị bị gãy.',
        },
        {
          id: 'fixed-overlap',
          mode: 'live',
          severity: 'error',
          catches: 'Thanh cố định (fixed/sticky) đè lên nút tương tác hoặc che phần tử đang focus trên di động.',
        },
      ],
    },
    quickStart: {
      index: '04',
      title: 'Cài Đặt Nhanh Đa Nền Tảng',
      subtitle:
        'Tích hợp Precision Lab UI vào mọi công cụ lập trình AI chỉ với một dòng lệnh.',
      noteTitle: 'Cài Skill hay Plugin?',
      noteBody:
        'npx skills add cài đặt skill và CLI vào .agents/skills/precision-lab-ui/. Cài đặt dạng plugin đầy đủ (Claude Code, Codex, Gemini CLI, Antigravity) sẽ tự động kết nối luôn máy chủ MCP.',
      copyCmd: 'Sao chép lệnh',
      platforms: [
        {
          id: 'skills-sh',
          label: 'Skills.sh',
          badge: 'Đa nền tảng',
          command: 'npx skills add manhquydev/precision-lab-ui',
          detail: 'Cài đặt skill độc lập, DESIGN.template.md, mẫu React và bộ script kiểm định Node >= 20.',
        },
        {
          id: 'claude-code',
          label: 'Claude Code',
          badge: 'Plugin + MCP',
          command: '/plugin marketplace add manhquydev/precision-lab-ui && /plugin install precision-lab-ui@precision-lab-marketplace',
          detail: 'Thêm plugin từ marketplace và tự động đăng ký máy chủ MCP stdio.',
        },
        {
          id: 'codex',
          label: 'Codex',
          badge: 'Plugin + MCP',
          command: 'codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex',
          detail: 'Đăng ký skill Precision Lab UI và công cụ MCP trong OpenAI Codex.',
        },
        {
          id: 'gemini-cli',
          label: 'Gemini CLI',
          badge: 'Extension',
          command: 'gemini extensions install https://github.com/manhquydev/precision-lab-ui',
          detail: 'Cài đặt gemini-extension.json kèm máy chủ MCP và tài liệu tham chiếu.',
        },
        {
          id: 'antigravity',
          label: 'Antigravity',
          badge: 'Plugin gốc',
          command: 'git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui',
          detail: 'Cài đặt plugin Antigravity hỗ trợ chuẩn khám phá MCP 2026-07-28.',
        },
        {
          id: 'cursor-opencode',
          label: 'Cursor / OpenCode',
          badge: 'Agent Flag',
          command: 'npx skills add manhquydev/precision-lab-ui -a cursor # hoặc -a opencode',
          detail: 'Cài trực tiếp vào thư mục skill của Cursor hoặc OpenCode qua skills.sh.',
        },
      ],
    },
    mcp: {
      index: '05',
      title: 'Tham Chiếu Máy Chủ MCP Tích Hợp',
      subtitle:
        'Máy chủ stdio JSON-RPC 2.0 không phụ thuộc thư viện ngoài (Node.js >= 20), hỗ trợ MCP 2026-07-28 server/discover và 2025-11-25 initialize.',
      toolsLabel: 'Công cụ',
      resourcesLabel: 'Tài nguyên',
      promptsLabel: 'Prompt mẫu',
      configTitle: 'mcp_config.json',
      copyConfig: 'Sao chép JSON',
      tools: [
        {
          name: 'get_design_tokens',
          args: 'preset, primary, secondary, brand',
          summary: 'Trả về biến CSS Obsidian Dark & Crisp Light và dải màu thương hiệu.',
        },
        {
          name: 'scaffold_design_system',
          args: 'brand, preset, outDir, designDocPath, dryRun',
          summary: 'Khởi tạo precision-tokens.css, precision-modern-ui.css và DESIGN.md.',
        },
        {
          name: 'audit_ui_code',
          args: 'targetPath | content + filename, strict',
          summary: 'Chạy toàn bộ 14 quy tắc kiểm định tĩnh trên thư mục hoặc mã nguồn trực tiếp.',
        },
        {
          name: 'get_component_recipe',
          args: 'kind ("recipe" | "reference"), name',
          summary: 'Lấy mã nguồn React + Tailwind v4 hoặc tài liệu kiến trúc chuẩn.',
        },
        {
          name: 'audit_live_ui',
          args: 'url, theme, viewports, screenshotDir, timeout',
          summary: 'Chạy kiểm tra Playwright DOM & computed-style trên đa thiết bị mobile và desktop 1440px.',
        },
        {
          name: 'audit_ux_surface',
          args: 'targetPath | content + filename, strict',
          summary: 'Chấm điểm công thái học UX tĩnh, vùng chạm, an toàn bộ gõ IME và rủi ro tràn ngang.',
        },
        {
          name: 'scaffold_mobile_qa',
          args: 'baseUrl, routes, devices',
          summary: 'Tạo ma trận kiểm thử Playwright đa thiết bị cho iPhone SE, iPhone 15 và Pixel 7.',
        },
        {
          name: 'get_interaction_blueprint',
          args: 'pattern, framework',
          summary: 'Trả về đặc tả tương tác cho dialog, ViewTransition, bộ gõ IME và vòng lặp 3D canvas.',
        },
      ],
      resources: [
        {
          uri: 'precision-lab://tokens/css',
          mime: 'text/css',
          summary: 'Biến CSS Obsidian Dark & Crisp Light và khối @theme Tailwind v4.',
        },
        {
          uri: 'precision-lab://modern-ui/css',
          mime: 'text/css',
          summary: 'CSS hiện đại (@starting-style, scroll-driven, vùng chạm 44px).',
        },
        {
          uri: 'precision-lab://design-template/md',
          mime: 'text/markdown',
          summary: 'Mẫu DESIGN.md tham số hóa cho token và quy tắc giao diện.',
        },
        {
          uri: 'precision-lab://references/admin-ux-law',
          mime: 'text/markdown',
          summary: 'Luật Admin Ops lấy đối tượng làm trung tâm và StickySaveBar.',
        },
        {
          uri: 'precision-lab://references/anti-patterns-and-scar-tissue',
          mime: 'text/markdown',
          summary: 'Các lỗi thực tế về hiển thị, hydration và bố cục cần tránh.',
        },
        {
          uri: 'precision-lab://references/design-tokens-and-polarity',
          mime: 'text/markdown',
          summary: 'Bảng màu hai cực, 4 preset, bộ ba phông chữ và cờ CLI.',
        },
        {
          uri: 'precision-lab://references/mobile-a11y-and-modern-css',
          mime: 'text/markdown',
          summary: 'Chuẩn chạm WCAG 2.2 AA, đơn vị dvh và vùng an toàn tai thỏ.',
        },
        {
          uri: 'precision-lab://references/modern-web-baseline',
          mime: 'text/markdown',
          summary: 'Chuẩn Web Hiện Đại 2025/2026: ViewTransition, <dialog closedby> và CSS linear().',
        },
        {
          uri: 'precision-lab://references/public-editorial-and-motion',
          mime: 'text/markdown',
          summary: 'Bố cục Swiss editorial, lò xo linear() và hệ thống tải 3 tầng.',
        },
        {
          uri: 'precision-lab://references/tactical-3d-and-canvas',
          mime: 'text/markdown',
          summary: 'Lưới cầu 3D không WebGL, giới hạn vòng lặp useCanvasLoop và xung telemetry.',
        },
        {
          uri: 'precision-lab://references/touch-tap-and-interactions',
          mime: 'text/markdown',
          summary: 'Công thái học touch-action, vùng chạm cảm ứng và xử lý Enter an toàn IME.',
        },
        {
          uri: 'precision-lab://references/vietnamese-conventions',
          mime: 'text/markdown',
          summary: 'Chữ tiếng Việt Be Vietnam Pro, nhịp .prose 1.85, tiền ₫ và VietQR.',
        },
      ],
      prompts: [
        {
          name: 'init-precision-ui',
          args: 'brand, preset, outDir',
          summary: 'Xem trước và khởi tạo token hai cực cùng DESIGN.md cho thương hiệu.',
        },
        {
          name: 'audit-ui-surface',
          args: 'targetPath, strict, url',
          summary: 'Chạy kiểm định tĩnh audit_ui_code và tùy chọn Playwright audit_live_ui.',
        },
        {
          name: 'build-admin-ops-view',
          args: 'entityName, locale',
          summary: 'Thiết kế trang chi tiết Admin Ops với StickySaveBar.',
        },
        {
          name: 'build-tactical-3d-hero',
          args: 'brand, surface',
          summary: 'Xây dựng Hero Swiss editorial với Tactical3DCanvas và xung telemetry preset.',
        },
        {
          name: 'run-mobile-ux-audit',
          args: 'baseUrl, routes',
          summary: 'Chạy kiểm định UX di động đa thiết bị trên iPhone và Pixel.',
        },
      ],
    },
    ergonomics: {
      index: '06',
      title: 'Kiểm Chứng Tiếng Việt & Công Thái Học Di Động',
      subtitle:
        'Mẫu văn bản .prose (line-height: 1.85) đầy đủ dấu thanh, dải tiền tệ ₫ tabular-nums và danh sách kiểm tra 44x44px / 16px.',
      proseTitle: 'Mẫu Dấu Thanh Tiếng Việt (.prose)',
      proseSpecimenBadge: 'MẪU THỰC TẾ (VI)',
      proseMeta: 'line-height: 1.85 · Be Vietnam Pro + Space Grotesk',
      proseParagraph1:
        'Hệ thống chữ tiếng Việt đòi hỏi khoảng thở dọc đủ rộng để các dấu thanh ghép như ệ, ở, ữ, ậ, ồ không chạm vào dòng trên hoặc dưới.',
      proseParagraph2:
        'Với .prose { line-height: 1.85; text-wrap: pretty; }, đoạn văn dài giữ được nhịp đọc tự nhiên trên cả Obsidian Dark lẫn Crisp Light mà không bị lệch nét chữ.',
      currencyTitle: 'Dải Tiền Tệ Thẳng Hàng (₫)',
      currencyNote: 'font-mono tabular-nums giúp các chữ số thẳng cột tuyệt đối',
      currencyRows: [
        { label: 'Gói Kiểm Định Cơ Bản', amount: '₫750,000', status: 'PASS' },
        { label: 'Gói Nhóm Kỹ Thuật', amount: '₫1,450,000', status: 'PASS' },
        { label: 'Gói Doanh Nghiệp', amount: '₫12,900,000', status: 'LIVE' },
      ],
      checklistTitle: 'Kiểm Chứng Công Thái Học Di Động',
      inputLabel: 'Ô Nhập 16px Chống Phóng To iOS (text-base md:text-sm)',
      inputPlaceholder: 'Thử chạm trên iOS Safari — không tự zoom...',
      checklist: [
        {
          metric: '>= 44x44px',
          rule: 'touch-target-44',
          detail: 'Mọi nút, liên kết và tab đều đạt min-h-11 min-w-11 trên màn hình cảm ứng.',
        },
        {
          metric: '>= 16px',
          rule: 'ios-input-zoom',
          detail: 'Ô nhập dùng text-base md:text-sm (16px trên mobile) để chặn iOS Safari tự zoom.',
        },
        {
          metric: '100dvh',
          rule: 'dvh-viewport',
          detail: 'Dùng đơn vị dvh động để thanh địa chỉ trình duyệt không che khuất nút hành động.',
        },
      ],
    },
  },
};
