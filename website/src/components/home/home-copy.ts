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
    briefBuilderCta: string;
    problemLanesTitle: string;
    problemLanes: Array<{
      id: string;
      badge: string;
      title: string;
      summary: string;
      href: string;
      cta: string;
      command: string;
    }>;
    starterPrompt: {
      title: string;
      prompt: string;
      copyLabel: string;
      note: string;
    };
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
  playgroundExt: {
    darkOnlyLabel: string;
    lightOnlyLabel: string;
    motionCalmZero: string;
    motionTacticalCanvas: string;
    motionCss3d: string;
    motionParallax: string;
    motionKineticType: string;
    tokensCta: string;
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
      briefBuilderCta: 'Build Project Brief & AI Prompt',
      problemLanesTitle: 'Choose Your Entry Lane',
      problemLanes: [
        {
          id: 'new-idea',
          badge: 'LANE 01',
          title: 'New Idea -> 375px + 1440px Approved Preview',
          summary: 'Lock palette, layout, and motion in a dual-viewport HTML contract before writing repo files.',
          href: '/tokens?tab=brief',
          cta: 'Open Brief & Dual Preview',
          command: 'node skills/precision-lab-ui/scripts/creative-engine.mjs --emit-preview /tmp/plui-preview.html',
        },
        {
          id: 'existing-repo',
          badge: 'LANE 02',
          title: 'Existing Repo -> 1-Command Brownfield Bootstrap',
          summary: 'Scan existing tokens, framework, and CSS variables safely in dry-run before touching code.',
          href: '/tokens?tab=brief&scope=brownfield',
          cta: 'Open Brownfield Importer',
          command: 'precision-lab-scan . --bootstrap --dry-run',
        },
        {
          id: 'fix-ai-ui',
          badge: 'LANE 03',
          title: 'Fix AI-Generated UI -> Anti-Slop Critic',
          summary: 'Catch hardcoded colors, emoji clutter, and UX anti-patterns with strict deterministic checks.',
          href: '/audit',
          cta: 'Run Live Audit',
          command: 'precision-lab-audit ./src --ux --strict',
        },
      ],
      starterPrompt: {
        title: 'Start from your design choices',
        prompt:
          'Use precision-lab-ui to design a UI for <your product/domain>. Ask one material question at a time about missing decisions, propose distinct visual directions, recap the brief, and wait for my approval before choosing a preset or editing files.',
        copyLabel: 'Copy Prompt',
        note: 'Complete briefs, explicit presets, and read-only audit requests skip the interview automatically.',
      },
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
          command: '/plugin marketplace add manhquydev/precision-lab-ui\n/plugin install precision-lab-ui@precision-lab-marketplace',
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
          summary: 'Run all 18 static Precision Lab UI rules against files or inline source.',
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
    playgroundExt: {
      darkOnlyLabel: 'Dark Only',
      lightOnlyLabel: 'Light Only',
      motionCalmZero: 'Calm Zero-Motion',
      motionTacticalCanvas: 'Tactical Canvas 2D',
      motionCss3d: 'CSS 3D Micro-Tilt',
      motionParallax: 'Parallax Depth 2.5D',
      motionKineticType: 'Kinetic Type Choreography',
      tokensCta: 'Open Full DTCG Workbench',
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
      briefBuilderCta: 'Tạo Brief Dự Án & AI Prompt',
      problemLanesTitle: 'Chọn Luồng Khởi Đầu Theo Bài Toán',
      problemLanes: [
        {
          id: 'new-idea',
          badge: 'LUỒNG 01',
          title: 'Ý tưởng mới -> Xem trước Duyệt 375px + 1440px',
          summary: 'Chốt bảng màu, bố cục và chuyển động trên bản xem trước HTML hai khung hình trước khi ghi tệp repo.',
          href: '/tokens?tab=brief',
          cta: 'Mở Brief & Xem trước 2 Khung hình',
          command: 'node skills/precision-lab-ui/scripts/creative-engine.mjs --emit-preview /tmp/plui-preview.html',
        },
        {
          id: 'existing-repo',
          badge: 'LUỒNG 02',
          title: 'Repo sẵn có -> Khởi tạo Brownfield 1 Lệnh',
          summary: 'Quét token, framework và biến CSS hiện có ở chế độ dry-run an toàn trước khi sửa mã.',
          href: '/tokens?tab=brief&scope=brownfield',
          cta: 'Mở Trình nhập Brownfield',
          command: 'precision-lab-scan . --bootstrap --dry-run',
        },
        {
          id: 'fix-ai-ui',
          badge: 'LUỒNG 03',
          title: 'Sửa UI do AI tạo -> Bộ kiểm tra Anti-Slop',
          summary: 'Phát hiện màu hardcode, emoji thừa và lỗi UX bằng bộ kiểm tra xác định nghiêm ngặt.',
          href: '/audit',
          cta: 'Chạy Kiểm tra Trực tiếp',
          command: 'precision-lab-audit ./src --ux --strict',
        },
      ],
      starterPrompt: {
        title: 'Bắt đầu từ lựa chọn thiết kế của bạn',
        prompt:
          'Dùng precision-lab-ui để thiết kế giao diện cho <sản phẩm/lĩnh vực của bạn>. Hãy hỏi từng câu hỏi quan trọng về các quyết định còn thiếu, đề xuất các hướng thẩm mỹ khác biệt, tóm tắt brief và chờ tôi duyệt trước khi chọn preset hoặc sửa file.',
        copyLabel: 'Sao chép prompt',
        note: 'Brief đầy đủ, preset chỉ định sẵn và yêu cầu kiểm định chỉ đọc sẽ tự động bỏ qua bước phỏng vấn.',
      },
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
          command: '/plugin marketplace add manhquydev/precision-lab-ui\n/plugin install precision-lab-ui@precision-lab-marketplace',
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
          summary: 'Chạy toàn bộ 18 quy tắc kiểm định tĩnh trên thư mục hoặc mã nguồn trực tiếp.',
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
    playgroundExt: {
      darkOnlyLabel: 'Chỉ Tối',
      lightOnlyLabel: 'Chỉ Sáng',
      motionCalmZero: 'Tĩnh Chuẩn Xác (Zero-Motion)',
      motionTacticalCanvas: 'Canvas 2D Chiến Thuật',
      motionCss3d: 'Nghiêng Vi Mô CSS 3D',
      motionParallax: 'Chiều Sâu Parallax 2.5D',
      motionKineticType: 'Biên Đạo Chữ Kinetic',
      tokensCta: 'Mở Bàn Làm Việc DTCG Đầy Đủ',
    },
  },
  zh: {
    hero: {
      versionBadge: `v${SKILL_VERSION}`,
      mcpBadge: 'MCP 2026-07-28',
      headlinePrefix: 'Obsidian Dark 与 Crisp Light',
      headlineAccent: '瑞士编辑风设计系统',
      subtitle: `经过生产验证的 UI 令牌、零 WebGL 3D 与视口门控动效原语、对象优先的 Admin Ops 模式，以及 ${SYSTEM_COUNTS.staticRules} 条静态规则 + ${SYSTEM_COUNTS.liveChecks} 项多设备 Playwright 实时审计器。`,
      exploreRecipes: '探索组件配方',
      tryAudit: '试用审计沙盒',
      installLabel: '通用技能安装',
      copyCommand: '复制',
      studioTitle: '实时极性与预设工作室',
      studioSubtitle: '在 4 套品牌预设间即时切换 CSS 自定义属性',
      polarityLabel: '明暗极性',
      darkLabel: 'Obsidian Dark',
      lightLabel: 'Crisp Light',
      presetLabel: '预设',
      canvasLabel: '画布',
      surfaceLabel: '表面',
      primaryLabel: '主色',
      secondaryLabel: '辅色',
      gradientLabel: '135deg 品牌渐变',
      copyTokens: '复制 CSS 令牌',
    },
    recipes: {
      index: '02',
      title: '交互式组件配方',
      subtitle: `${SYSTEM_COUNTS.recipes} 个可直接复制的 React 19 + Tailwind CSS v4 原语，零水合不匹配、支持 ViewTransition 极性波纹且离屏 0% CPU。`,
      cta: '打开配方实验室',
      previewLabel: '契约与代码片段',
      items: [
        {
          id: 'command-palette',
          slug: 'command-palette',
          name: 'CommandPalette',
          filename: 'command-palette.tsx',
          tag: '原生 <dialog>',
          summary: '基于原生 HTMLDialogElement.showModal()、AbortController 搜索与挂载门控快捷键标签的 Cmd/Ctrl+K 命令面板。',
          highlights: [
            '带 @starting-style 入场/退场过渡的原生顶层 <dialog>',
            '16px 移动端搜索输入（text-base md:text-sm）防止 iOS 自动放大',
            '关闭按钮与结果行均具备 44x44px 触控热区',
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
          summary: '4 层光学聚光灯字标，滚出视口时自动暂停 requestAnimationFrame 循环，并在减弱动效时回退为静态光照。',
          highlights: [
            '通过 IntersectionObserver 实现视口外 0% CPU 占用',
            '精细指针聚光灯追踪（--spot-x / --spot-y）',
            '在 prefers-reduced-motion: reduce 下自动静态回退',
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
          tag: 'linear() 弹簧',
          summary: 'SpotlightGrid、Tilt3DCard、MagneticButton 与 CopyMorphButton，使用 ResizeObserver 缓存矩形与独立 CSS translate。',
          highlights: [
            '缓存 getBoundingClientRect() + 单一 rAF 指针更新',
            '使用 CSS translate: 0 -2px 确保悬停抬升不覆盖 3D 倾斜',
            'CopyMorphButton 内置 aria-live="polite" 屏幕阅读器反馈',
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
          tag: '对象优先运维',
          summary: '遵循 4 阶编辑能力梯度的 AdminCard、AdminPageHeader、AdminStatCard、StickySaveBar 与 AdminEmptyState。',
          highlights: [
            'StickySaveBar 仅在 dirty === true 时渲染 4px 顶部指示条',
            '表格、输入框与数据行严禁使用表面渐变',
            '等宽 tabular-nums 指标确保垂直对齐扫视',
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
          tag: '纯合成器',
          summary: '仅使用 transform 与 opacity 动画的三层加载架构（BrandLogoSplash、BrandSpinner、AiThinkingLoader、ContextualCardSkeleton）。',
          highlights: [
            '零引起重排的 width/height/top/left 动画',
            '支持 dvh 的全屏启动页（min-h-[100dvh]）',
            '所有脉冲与轨道关键帧均带 motion-safe 守卫',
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
          tag: '零 WebGL 3D',
          summary: '基于 Float32Array 缓冲区的 26 节点斐波那契透视晶格，集成 useCanvasLoop、预设色板同步与遥测脉冲事件。',
          highlights: [
            '通过 IntersectionObserver、document.hidden 与减弱动效实现离屏 0% CPU',
            '粗指针 DPR 上限（1.5）与 MutationObserver 令牌同步',
            '事件驱动的 emitTelemetryPulse() 用于预设与极性脉冲',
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
          summary: '圆形 clipPath ViewTransition 波纹（triggerThemeTransition）搭配单 SVG 日月变形开关与 color-scheme 元标签同步。',
          highlights: [
            '原子同步 <meta name="color-scheme"> 与 root.style.colorScheme',
            '锚定于指针点击坐标的圆形 clipPath 波纹扩散',
            '当 prefers-reduced-motion 开启或 API 不可用时优雅回退',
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
          tag: '顶层 UI',
          summary: '使用原生 HTML 顶层与 popover/anchor 模式的 ScrollProgressRail、MobileNavDrawer（<dialog closedby="any">）与 PrecisionTooltip。',
          highlights: [
            '原生 <dialog closedby="any"> 配合遮罩 pointerdown 轻点关闭',
            '由 CSS scroll-timeline 驱动并带 rAF 回退的阅读进度条',
            '安全区边距与 100dvh 移动端抽屉容器隔离',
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
          tag: '滚动驱动',
          summary: '带有 CSS animation-timeline: view() 视差层、粘性编辑框与减弱动效静态折叠的多平面深度舞台。',
          highlights: [
            '纯 CSS 滚动驱动变换，零主线程滚动监听器',
            '在 prefers-reduced-motion: reduce 下自动折叠为平面',
            '仅使用合成器 translate3d/opacity 图层，杜绝布局抖动',
          ],
          snippet: `<ParallaxDepthStage layers={depthLayers}>
  <MonographSection />
</ParallaxDepthStage>`,
        },
      ],
    },
    guardrails: {
      index: '03',
      title: '自动化护栏',
      subtitle: `${SYSTEM_COUNTS.staticRules} 条静态 AST/正则规则（audit-ui）加 ${SYSTEM_COUNTS.liveChecks} 项多设备 Playwright 实时 UX 护栏（audit-live），强制保障无障碍、极性、输入法与动效规范。`,
      cta: '启动审计沙盒',
      colRule: '规则 ID',
      colMode: '引擎',
      colSeverity: '级别',
      colCatches: '检测内容',
      staticMode: '静态',
      liveMode: '实时 Playwright',
      rules: [
        { id: 'no-ui-emoji', mode: 'static', severity: 'error', catches: '在 UI 组件、徽章、按钮或文档中使用象形 Emoji 而非 Lucide 描边图标。' },
        { id: 'ios-input-zoom', mode: 'static', severity: 'error', catches: '移动端 <input>、<textarea> 或 <select> 计算字号低于 16px。' },
        { id: 'forbidden-surface-gradient', mode: 'static', severity: 'error', catches: '将品牌渐变应用于 <table>、<input>、<select>、<aside> 或数据行。' },
        { id: 'touch-target-44', mode: 'static', severity: 'warn', catches: '交互按钮、链接或选项卡尺寸小于 44x44px（min-h-11 min-w-11）。' },
        { id: 'dvh-viewport', mode: 'static', severity: 'warn', catches: '使用静态 vh 或 h-screen 而非动态视口单位（100dvh / h-dvh）。' },
        { id: 'reduced-motion-guard', mode: 'static', severity: 'warn', catches: 'CSS @keyframes 或动画缺少 @media (prefers-reduced-motion: reduce) 回退。' },
        { id: 'shadow-stacking', mode: 'static', severity: 'warn', catches: '多层堆叠 box-shadow 干扰 1px 瑞士细线边框。' },
        { id: 'no-raw-template-leak', mode: 'static', severity: 'warn', catches: '未替换的双大括号模板占位符或内部提示词术语泄露至 UI 文案。' },
        { id: 'ime-safe-enter-submit', mode: 'static', severity: 'error', catches: 'Enter 按键处理缺少 !e.nativeEvent.isComposing && e.keyCode !== 229，破坏越南语/中日韩输入法。' },
        { id: 'color-scheme-meta-sync', mode: 'static', severity: 'warn', catches: '主题切换持久化到 localStorage 时未同步 root.style.colorScheme 与 meta[name="color-scheme"]。' },
        { id: 'overflow-risk-layout', mode: 'static', severity: 'warn', catches: '预格式化代码块缺少 overflow-x-auto/whitespace-pre-wrap 或负偏移未裁剪溢出。' },
        { id: 'content-visibility-trap', mode: 'static', severity: 'warn', catches: 'CSS content-visibility: auto 缺少 contain-intrinsic-size，导致滚动跳动与测量异常。' },
        { id: 'missing-touch-action', mode: 'static', severity: 'warn', catches: '全局 CSS 入口定义了 :root 与 button/a 规则但缺少 touch-action: manipulation。' },
        { id: 'horizontal-overflow', mode: 'live', severity: 'error', catches: '在 iPhone SE (375px)、iPhone 15、Pixel 7 与 1440px 桌面端发生 scrollWidth > innerWidth 水平溢出。' },
        { id: 'live-ios-input-zoom', mode: 'live', severity: 'error', catches: '粗指针视口下移动端 <input>/<textarea>/<select> 实时计算字号低于 16px。' },
        { id: 'touch-target-40', mode: 'live', severity: 'error', catches: '移动端/触控视口下交互控件小于 40x40px（40-43px 触发警告）。' },
        { id: 'theme-polarity', mode: 'live', severity: 'error', catches: 'Obsidian Dark（亮度 > 0.25）或 Crisp Light（亮度 < 0.50）表面亮度异常。' },
        { id: 'live-reduced-motion', mode: 'live', severity: 'warn', catches: '在 prefers-reduced-motion: reduce 下未能收起的活动 CSS 动画或过渡。' },
        { id: 'runtime-errors-and-images', mode: 'live', severity: 'error', catches: '未捕获的 pageerror 异常、React 水合不匹配或可见 <img> 加载失败。' },
        { id: 'fixed-overlap', mode: 'live', severity: 'error', catches: '固定顶栏/底栏遮挡交互控件或覆盖聚焦的移动端元素。' },
      ],
    },
    quickStart: {
      index: '04',
      title: '多平台快速开始',
      subtitle: '一条命令将 Precision Lab UI 安装到任意 AI 编程智能体或编辑器 CLI。',
      noteTitle: 'Skill 与 Plugin 安装区别',
      noteBody: 'npx skills add 仅将独立技能与 CLI 脚本安装至 .agents/skills/precision-lab-ui/。完整插件安装（Claude Code、Codex、Gemini CLI、Antigravity）还会自动连接内置 MCP 服务器。',
      copyCmd: '复制命令',
      briefBuilderCta: '生成项目简报与 AI 提示词',
      problemLanesTitle: '按场景选择入口通道',
      problemLanes: [
        {
          id: 'new-idea',
          badge: '通道 01',
          title: '新想法 -> 375px + 1440px 审批预览',
          summary: '在写入仓库文件之前，先通过双视口 HTML 预览锁定配色、布局与动效契约。',
          href: '/tokens?tab=brief',
          cta: '打开简报与双视口预览',
          command: 'node skills/precision-lab-ui/scripts/creative-engine.mjs --emit-preview /tmp/plui-preview.html',
        },
        {
          id: 'existing-repo',
          badge: '通道 02',
          title: '现有仓库 -> 一键存量项目引导',
          summary: '以 dry-run 模式安全扫描现有 Token、框架与 CSS 变量，零侵入启动。',
          href: '/tokens?tab=brief&scope=brownfield',
          cta: '打开存量导入器',
          command: 'precision-lab-scan . --bootstrap --dry-run',
        },
        {
          id: 'fix-ai-ui',
          badge: '通道 03',
          title: '修复 AI 生成界面 -> Anti-Slop 审查器',
          summary: '通过严格确定性规则捕获硬编码颜色、冗余 Emoji 与 UX 反模式。',
          href: '/audit',
          cta: '运行在线审查',
          command: 'precision-lab-audit ./src --ux --strict',
        },
      ],
      starterPrompt: {
        title: '从您的设计选择开始',
        prompt:
          '使用 precision-lab-ui 为 <您的产品/领域> 设计界面。每次针对缺失的设计决策提出一个关键问题，给出不同视觉方向，汇总设计简报并等待我确认后再选择预设或修改文件。',
        copyLabel: '复制提示词',
        note: '完整简报、明确指定的预设以及只读审计请求将自动跳过访谈步骤。',
      },
      platforms: [
        { id: 'skills-sh', label: 'Skills.sh', badge: '通用', command: 'npx skills add manhquydev/precision-lab-ui', detail: '安装独立技能、DESIGN.template.md、组件配方与 Node >= 20 审计脚本。' },
        { id: 'claude-code', label: 'Claude Code', badge: '插件 + MCP', command: '/plugin marketplace add manhquydev/precision-lab-ui\n/plugin install precision-lab-ui@precision-lab-marketplace', detail: '添加插件市场条目并自动注册 stdio MCP 服务器。' },
        { id: 'codex', label: 'Codex', badge: '插件 + MCP', command: 'codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex', detail: '在 OpenAI Codex 中注册 Precision Lab UI 技能与 MCP 工具。' },
        { id: 'gemini-cli', label: 'Gemini CLI', badge: '扩展', command: 'gemini extensions install https://github.com/manhquydev/precision-lab-ui', detail: '安装包含内置 MCP 服务器与参考文档的 gemini-extension.json。' },
        { id: 'antigravity', label: 'Antigravity', badge: '原生插件', command: 'git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui', detail: '安装支持 MCP 2026-07-28 发现协议的原生 Antigravity 插件。' },
        { id: 'cursor-opencode', label: 'Cursor / OpenCode', badge: '智能体参数', command: 'npx skills add manhquydev/precision-lab-ui -a cursor # or -a opencode', detail: '通过 skills.sh 直接面向 Cursor 或 OpenCode 技能目录安装。' },
      ],
    },
    mcp: {
      index: '05',
      title: '内置 MCP 服务器参考',
      subtitle: '零外部依赖的 stdio JSON-RPC 2.0 服务器（Node.js >= 20），支持 MCP 2026-07-28 server/discover 与 2025-11-25 initialize。',
      toolsLabel: '工具',
      resourcesLabel: '资源',
      promptsLabel: '提示词',
      configTitle: 'mcp_config.json',
      copyConfig: '复制 JSON',
      tools: [
        { name: 'get_design_tokens', args: 'preset, primary, secondary, brand', summary: '返回 Obsidian Dark 与 Crisp Light CSS 自定义属性及渐变变量。' },
        { name: 'scaffold_design_system', args: 'brand, preset, outDir, designDocPath, dryRun', summary: '生成 precision-tokens.css、precision-modern-ui.css 与定制 DESIGN.md。' },
        { name: 'audit_ui_code', args: 'targetPath | content + filename, strict', summary: '对文件或内联源码运行全部 18 条 Precision Lab UI 静态规则。' },
        { name: 'get_component_recipe', args: 'kind ("recipe" | "reference"), name', summary: '获取可直接复制的 React + Tailwind v4 配方或 Markdown 架构规范。' },
        { name: 'audit_live_ui', args: 'url, theme, viewports, screenshotDir, timeout', summary: '跨移动设备与 1440px 桌面端运行按需 Playwright DOM 与计算样式审计。' },
        { name: 'audit_ux_surface', args: 'targetPath | content + filename, strict', summary: '评估静态 UX 人体工学、触控热区、IME 安全与布局溢出风险。' },
        { name: 'scaffold_mobile_qa', args: 'baseUrl, routes, devices', summary: '生成覆盖 iPhone SE、iPhone 15 与 Pixel 7 的多设备 Playwright 移动 QA 矩阵。' },
        { name: 'get_interaction_blueprint', args: 'pattern, framework', summary: '返回对话框、ViewTransition、IME 输入与 3D 画布循环的交互契约。' },
      ],
      resources: [
        { uri: 'precision-lab://tokens/css', mime: 'text/css', summary: 'Obsidian Dark 与 Crisp Light CSS 令牌及 Tailwind v4 @theme 块。' },
        { uri: 'precision-lab://modern-ui/css', mime: 'text/css', summary: '渐进增强原语（@starting-style、滚动驱动、44px 守卫）。' },
        { uri: 'precision-lab://design-template/md', mime: 'text/markdown', summary: '用于品牌令牌与 UI 法则的参数化 DESIGN.md 模板。' },
        { uri: 'precision-lab://references/admin-ux-law', mime: 'text/markdown', summary: '对象优先 Admin Ops、4 阶编辑梯度与 StickySaveBar 规则。' },
        { uri: 'precision-lab://references/anti-patterns-and-scar-tissue', mime: 'text/markdown', summary: '经提交记录验证的视觉、水合与布局回退修复经验。' },
        { uri: 'precision-lab://references/design-tokens-and-polarity', mime: 'text/markdown', summary: '双极调色板、4 套预设、字体组合与 CLI 参数。' },
        { uri: 'precision-lab://references/mobile-a11y-and-modern-css', mime: 'text/markdown', summary: 'WCAG 2.2 AA 触控热区、dvh 视口与安全区辅助类。' },
        { uri: 'precision-lab://references/modern-web-baseline', mime: 'text/markdown', summary: 'Modern Web Baseline 2025/2026：ViewTransition、<dialog closedby> 与 CSS linear()。' },
        { uri: 'precision-lab://references/public-editorial-and-motion', mime: 'text/markdown', summary: '瑞士网格契约、linear() 弹簧与 3 层加载系统。' },
        { uri: 'precision-lab://references/tactical-3d-and-canvas', mime: 'text/markdown', summary: '零 WebGL 3D 斐波那契晶格、useCanvasLoop 门控与遥测脉冲。' },
        { uri: 'precision-lab://references/touch-tap-and-interactions', mime: 'text/markdown', summary: 'touch-action 人体工学、粗指针热区与 IME 安全 Enter 处理。' },
        { uri: 'precision-lab://references/vietnamese-conventions', mime: 'text/markdown', summary: 'Be Vietnam Pro 变音符号、.prose 1.85 节奏、₫ 货币与 VietQR。' },
      ],
      prompts: [
        { name: 'init-precision-ui', args: 'brand, preset, outDir', summary: '为品牌预览并生成双极令牌与 DESIGN.md。' },
        { name: 'audit-ui-surface', args: 'targetPath, strict, url', summary: '运行静态 audit_ui_code 与可选的 Playwright audit_live_ui。' },
        { name: 'build-admin-ops-view', args: 'entityName, locale', summary: '设计带有 StickySaveBar 的对象优先 Admin Ops 详情视图。' },
        { name: 'build-tactical-3d-hero', args: 'brand, surface', summary: '使用 Tactical3DCanvas 与预设遥测构建瑞士编辑风 Hero。' },
        { name: 'run-mobile-ux-audit', args: 'baseUrl, routes', summary: '跨 iPhone 与 Pixel 预设运行多设备 Playwright 移动 UX 验证。' },
      ],
    },
    ergonomics: {
      index: '06',
      title: '多语言排版与移动端人体工学验证',
      subtitle: '实时 .prose（line-height: 1.85）变音符号与 CJK 排版样本、tabular-nums ₫ 货币条与 WCAG 2.2 AA 输入/热区验证。',
      proseTitle: '实时 .prose 变音符号样本',
      proseSpecimenBadge: '实时样本 (VI)',
      proseMeta: 'line-height: 1.85 · Be Vietnam Pro + Space Grotesk',
      proseParagraph1:
        'Hệ thống chữ tiếng Việt đòi hỏi khoảng thở dọc đủ rộng để các dấu thanh ghép như ệ, ở, ữ, ậ, ồ không chạm vào dòng trên hoặc dưới.',
      proseParagraph2:
        'Với .prose { line-height: 1.85; text-wrap: pretty; }, đoạn văn dài giữ được nhịp đọc tự nhiên trên cả Obsidian Dark lẫn Crisp Light mà không bị lệch nét chữ.',
      currencyTitle: '等宽货币条 (₫)',
      currencyNote: 'font-mono tabular-nums 确保账目行之间的垂直对齐',
      currencyRows: [
        { label: '入门审计', amount: '₫750,000', status: 'PASS' },
        { label: '团队工作区', amount: '₫1,450,000', status: 'PASS' },
        { label: '企业套件', amount: '₫12,900,000', status: 'LIVE' },
      ],
      checklistTitle: '移动端人体工学验证',
      inputLabel: '16px 移动端防放大输入框 (text-base md:text-sm)',
      inputPlaceholder: '在 iOS Safari 上聚焦测试 — 零自动放大...',
      checklist: [
        { metric: '>= 44x44px', rule: 'touch-target-44', detail: '所有按钮、链接与选项卡在粗指针设备上均强制 min-h-11 min-w-11。' },
        { metric: '>= 16px', rule: 'ios-input-zoom', detail: '输入框使用 text-base md:text-sm（移动端 16px），防止 iOS Safari 自动放大。' },
        { metric: '100dvh', rule: 'dvh-viewport', detail: '动态视口单位避免移动端地址栏裁切抽屉与模态框。' },
      ],
    },
    playgroundExt: {
      darkOnlyLabel: '仅暗色',
      lightOnlyLabel: '仅亮色',
      motionCalmZero: '零动效静谧',
      motionTacticalCanvas: '2D 战术画布',
      motionCss3d: 'CSS 3D 微倾',
      motionParallax: '2.5D 视差景深',
      motionKineticType: '动态排版编排',
      tokensCta: '打开完整 DTCG 工作台',
    },
  },
  ja: {
    hero: {
      versionBadge: `v${SKILL_VERSION}`,
      mcpBadge: 'MCP 2026-07-28',
      headlinePrefix: 'Obsidian Dark & Crisp Light',
      headlineAccent: 'スイス・エディトリアルシステム',
      subtitle: `本番検証済みの UI トークン、WebGL 不要 3D & ビューポート制御モーションプリミティブ、オブジェクト優先 Admin Ops パターン、${SYSTEM_COUNTS.staticRules} 個の静的ルール + ${SYSTEM_COUNTS.liveChecks} 項目のマルチデバイス Playwright 実機監査を提供します。`,
      exploreRecipes: 'レシピを見る',
      tryAudit: '監査サンドボックスを試す',
      installLabel: 'ユニバーサルスキル導入',
      copyCommand: 'コピー',
      studioTitle: 'ライブ極性 & プリセットスタジオ',
      studioSubtitle: '4 つのブランドプリセットで CSS カスタムプロパティを即座に切り替え',
      polarityLabel: '極性',
      darkLabel: 'Obsidian Dark',
      lightLabel: 'Crisp Light',
      presetLabel: 'プリセット',
      canvasLabel: 'キャンバス',
      surfaceLabel: 'サーフェス',
      primaryLabel: 'プライマリ',
      secondaryLabel: 'セカンダリ',
      gradientLabel: '135deg ブランドグラデーション',
      copyTokens: 'CSS トークンをコピー',
    },
    recipes: {
      index: '02',
      title: 'インタラクティブレシピ',
      subtitle: `ハイドレーション不整合ゼロ、ViewTransition 極性リップル、画面外 CPU 0% を実現する ${SYSTEM_COUNTS.recipes} 個の React 19 + Tailwind CSS v4 プリミティブ。`,
      cta: 'レシピラボを開く',
      previewLabel: 'コントラクト & スニペット',
      items: [
        {
          id: 'command-palette',
          slug: 'command-palette',
          name: 'CommandPalette',
          filename: 'command-palette.tsx',
          tag: 'ネイティブ <dialog>',
          summary: 'HTMLDialogElement.showModal()、AbortController 検索、マウント制御ショートカット表示を備えた Cmd/Ctrl+K パレット。',
          highlights: [
            '@starting-style 入退場アニメーション付きネイティブ最上位 <dialog>',
            '16px モバイル検索入力（text-base md:text-sm）で iOS 自動ズームを防止',
            '閉じるボタンと結果行に 44x44px タップ領域を確保',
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
          summary: '画面外で requestAnimationFrame を停止し、モーション低減設定時は静的ライティングにフォールバックする 4 層光学スポットライトワードマーク。',
          highlights: [
            'IntersectionObserver によりビューポート外で CPU 消費 0%',
            '精密ポインタ追従トーチライト（--spot-x / --spot-y）',
            'prefers-reduced-motion: reduce 時に自動で静的表示へ切替',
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
          tag: 'linear() スプリング',
          summary: 'ResizeObserver キャッシュと独立 CSS translate を採用した SpotlightGrid、Tilt3DCard、MagneticButton、CopyMorphButton。',
          highlights: [
            'getBoundingClientRect() キャッシュ + 単一 rAF ポインタ更新',
            'CSS translate: 0 -2px を用いてホバー浮上と 3D チルトを両立',
            'CopyMorphButton に aria-live="polite" 音声読み上げ通知を内蔵',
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
          tag: 'オブジェクト優先運用',
          summary: '4 段階編集ラダーに準拠した AdminCard、AdminPageHeader、AdminStatCard、StickySaveBar、AdminEmptyState。',
          highlights: [
            'StickySaveBar は dirty === true の時のみ 4px 上部バー付きで表示',
            'テーブル、入力欄、データ行へのグラデーション適用を禁止',
            '等幅 tabular-nums 指標により縦方向の視線スキャンを整列',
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
          tag: 'コンポジタ専用',
          summary: 'transform と opacity のみで動作する 3 層ローディング（BrandLogoSplash、BrandSpinner、AiThinkingLoader、ContextualCardSkeleton）。',
          highlights: [
            'レイアウト再計算を伴う width/height/top/left アニメーションはゼロ',
            'dvh 対応フルスクリーンスプラッシュ（min-h-[100dvh]）',
            'すべてのパルス・軌道キーフレームに motion-safe ガードを適用',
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
          tag: 'WebGL 不要 3D',
          summary: 'Float32Array バッファによる 26 ノードフィボナッチ透視格子。useCanvasLoop、プリセット連動パレット、テレメトリパルスを統合。',
          highlights: [
            'IntersectionObserver、document.hidden、reduced-motion で画面外 CPU 0%',
            '粗ポインタ DPR 上限（1.5）と MutationObserver トークン同期',
            'プリセット・極性変更時に emitTelemetryPulse() でバースト発火',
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
          summary: '円形 clipPath ViewTransition リップル（triggerThemeTransition）と単一 SVG 太陽月モーフィング、color-scheme メタ同期。',
          highlights: [
            '<meta name="color-scheme"> と root.style.colorScheme を原子的に同期',
            'クリック座標を起点とする円形 clipPath リップル展開',
            'prefers-reduced-motion 有効時や API 非対応時は安全にフォールバック',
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
          tag: 'トップレイヤー UI',
          summary: 'ネイティブ HTML Top Layer と popover/anchor パターンを用いた ScrollProgressRail、MobileNavDrawer、PrecisionTooltip。',
          highlights: [
            'ネイティブ <dialog closedby="any"> + 背景 pointerdown ライトディスミス',
            'CSS scroll-timeline 駆動（rAF フォールバック付き）の読書進捗バー',
            'セーフエリア余白と 100dvh モバイルドロワー閉じ込め',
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
          tag: 'スクロール連動',
          summary: 'CSS animation-timeline: view() パララックス層、スティッキー額縁、モーション低減時の平面折りたたみを備えた多層深度ステージ。',
          highlights: [
            'メインスレッドのスクロールリスナー不要の純粋 CSS スクロール連動',
            'prefers-reduced-motion: reduce 時に自動でフラット面へ折りたたみ',
            'レイアウトスラッシングのないコンポジタ専用 translate3d/opacity 層',
          ],
          snippet: `<ParallaxDepthStage layers={depthLayers}>
  <MonographSection />
</ParallaxDepthStage>`,
        },
      ],
    },
    guardrails: {
      index: '03',
      title: '自動ガードレール',
      subtitle: `${SYSTEM_COUNTS.staticRules} 個の静的 AST/正規表現ルール（audit-ui）と ${SYSTEM_COUNTS.liveChecks} 項目のマルチデバイス Playwright UX ガードレール（audit-live）がアクセシビリティ、極性、IME、モーション規律を強制します。`,
      cta: '監査サンドボックスを起動',
      colRule: 'ルール ID',
      colMode: 'エンジン',
      colSeverity: '重要度',
      colCatches: '検出対象',
      staticMode: '静的',
      liveMode: 'ライブ Playwright',
      rules: [
        { id: 'no-ui-emoji', mode: 'static', severity: 'error', catches: 'Lucide ストロークアイコンの代わりに UI コンポーネントやバッジ、ドキュメントへ絵文字を使用している箇所。' },
        { id: 'ios-input-zoom', mode: 'static', severity: 'error', catches: 'モバイルの <input>、<textarea>、<select> で計算フォントサイズが 16px 未満の箇所。' },
        { id: 'forbidden-surface-gradient', mode: 'static', severity: 'error', catches: '<table>、<input>、<select>、<aside>、データ行にブランドグラデーションを適用している箇所。' },
        { id: 'touch-target-44', mode: 'static', severity: 'warn', catches: '44x44px（min-h-11 min-w-11）未満のボタン、リンク、タブ。' },
        { id: 'dvh-viewport', mode: 'static', severity: 'warn', catches: '動的ビューポート単位（100dvh / h-dvh）ではなく静的 vh / h-screen を使用している箇所。' },
        { id: 'reduced-motion-guard', mode: 'static', severity: 'warn', catches: '@media (prefers-reduced-motion: reduce) フォールバックが欠落している CSS @keyframes / アニメーション。' },
        { id: 'shadow-stacking', mode: 'static', severity: 'warn', catches: '1px スイスヘアラインボーダーと競合する多重 box-shadow。' },
        { id: 'no-raw-template-leak', mode: 'static', severity: 'warn', catches: 'UI コピーに漏出した未展開の二重波括弧テンプレートや内部プロンプト用語。' },
        { id: 'ime-safe-enter-submit', mode: 'static', severity: 'error', catches: '!e.nativeEvent.isComposing && e.keyCode !== 229 が欠落し、日本語/CJK/ベトナム語 IME 変換中に誤送信する Enter ハンドラ。' },
        { id: 'color-scheme-meta-sync', mode: 'static', severity: 'warn', catches: 'localStorage 保存時に root.style.colorScheme と meta[name="color-scheme"] を同期していないテーマ切替。' },
        { id: 'overflow-risk-layout', mode: 'static', severity: 'warn', catches: 'overflow-x-auto/whitespace-pre-wrap 欠落のコードブロック、またはクリッピングなしの負のオフセット。' },
        { id: 'content-visibility-trap', mode: 'static', severity: 'warn', catches: 'contain-intrinsic-size なしで content-visibility: auto を使用しスクロールジャンプを起こす箇所。' },
        { id: 'missing-touch-action', mode: 'static', severity: 'warn', catches: ':root と button/a ルールを定義しつつ touch-action: manipulation が欠落しているグローバル CSS。' },
        { id: 'horizontal-overflow', mode: 'live', severity: 'error', catches: 'iPhone SE (375px)、iPhone 15、Pixel 7、1440px デスクトップでの scrollWidth > innerWidth 横溢れ。' },
        { id: 'live-ios-input-zoom', mode: 'live', severity: 'error', catches: '粗ポインタビューポートにおける <input>/<textarea>/<select> の実測 16px 未満。' },
        { id: 'touch-target-40', mode: 'live', severity: 'error', catches: 'モバイル/タッチ環境で 40x40px 未満のインタラクティブ要素（40-43px は警告）。' },
        { id: 'theme-polarity', mode: 'live', severity: 'error', catches: 'Obsidian Dark（輝度 > 0.25）または Crisp Light（輝度 < 0.50）の背景輝度破綻。' },
        { id: 'live-reduced-motion', mode: 'live', severity: 'warn', catches: 'prefers-reduced-motion: reduce 下で停止しないアクティブな CSS アニメーション/トランジション。' },
        { id: 'runtime-errors-and-images', mode: 'live', severity: 'error', catches: '未捕捉の pageerror 例外、React ハイドレーション不整合、表示中の <img> 読み込み失敗。' },
        { id: 'fixed-overlap', mode: 'live', severity: 'error', catches: '固定ヘッダー/バーがインタラクティブ要素やフォーカス中のモバイル要素を覆い隠す問題。' },
      ],
    },
    quickStart: {
      index: '04',
      title: 'マルチプラットフォーム・クイックスタート',
      subtitle: '1 コマンドで任意の AI コーディングエージェントやエディタ CLI に Precision Lab UI を導入できます。',
      noteTitle: 'Skill と Plugin の違い',
      noteBody: 'npx skills add は独立スキルと CLI スクリプトを .agents/skills/precision-lab-ui/ に導入します。フルプラグイン導入（Claude Code、Codex、Gemini CLI、Antigravity）は内蔵 MCP サーバーも自動接続します。',
      copyCmd: 'コマンドをコピー',
      briefBuilderCta: 'ブリーフ & AI プロンプトを作成',
      problemLanesTitle: '課題別のエントリーレーンを選択',
      problemLanes: [
        {
          id: 'new-idea',
          badge: 'レーン 01',
          title: '新規アイデア -> 375px + 1440px 承認プレビュー',
          summary: 'リポジトリに書き込む前に、デュアルビューポート HTML で配色・レイアウト・モーションを確定します。',
          href: '/tokens?tab=brief',
          cta: 'ブリーフ & デュアルプレビューを開く',
          command: 'node skills/precision-lab-ui/scripts/creative-engine.mjs --emit-preview /tmp/plui-preview.html',
        },
        {
          id: 'existing-repo',
          badge: 'レーン 02',
          title: '既存リポジトリ -> 1コマンド Brownfield 初期化',
          summary: '既存トークンやフレームワーク、CSS 変数を dry-run で安全にスキャンします。',
          href: '/tokens?tab=brief&scope=brownfield',
          cta: 'Brownfield インポーターを開く',
          command: 'precision-lab-scan . --bootstrap --dry-run',
        },
        {
          id: 'fix-ai-ui',
          badge: 'レーン 03',
          title: 'AI 生成 UI の修正 -> Anti-Slop 監査',
          summary: 'ハードコード色、絵文字の乱用、UX アンチパターンを厳格な検証で検出します。',
          href: '/audit',
          cta: 'ライブ監査を実行',
          command: 'precision-lab-audit ./src --ux --strict',
        },
      ],
      starterPrompt: {
        title: 'デザインの選択から始める',
        prompt:
          'precision-lab-ui を使って <製品・ドメイン> の UI を設計してください。不足している決定事項について重要な質問を 1 つずつ行い、異なる方向性を提案し、ブリーフを要約して承認を待ってからプリセット選択やファイル編集を行ってください。',
        copyLabel: 'プロンプトをコピー',
        note: '完全なブリーフ、明示的なプリセット指定、読み取り専用監査ではインタビューは自動的にスキップされます。',
      },
      platforms: [
        { id: 'skills-sh', label: 'Skills.sh', badge: 'ユニバーサル', command: 'npx skills add manhquydev/precision-lab-ui', detail: '独立スキル、DESIGN.template.md、レシピ、Node >= 20 監査スクリプトを導入。' },
        { id: 'claude-code', label: 'Claude Code', badge: 'Plugin + MCP', command: '/plugin marketplace add manhquydev/precision-lab-ui\n/plugin install precision-lab-ui@precision-lab-marketplace', detail: 'マーケットプレイスプラグインを追加し、stdio MCP サーバーを自動登録。' },
        { id: 'codex', label: 'Codex', badge: 'Plugin + MCP', command: 'codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex', detail: 'OpenAI Codex に Precision Lab UI スキルと MCP ツールを登録。' },
        { id: 'gemini-cli', label: 'Gemini CLI', badge: '拡張機能', command: 'gemini extensions install https://github.com/manhquydev/precision-lab-ui', detail: '内蔵 MCP サーバーとリファレンス文書を含む gemini-extension.json を導入。' },
        { id: 'antigravity', label: 'Antigravity', badge: 'ネイティブ Plugin', command: 'git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui', detail: 'MCP 2026-07-28 ディスカバリ対応のネイティブ Antigravity プラグインを導入。' },
        { id: 'cursor-opencode', label: 'Cursor / OpenCode', badge: 'Agent フラグ', command: 'npx skills add manhquydev/precision-lab-ui -a cursor # or -a opencode', detail: 'skills.sh 経由で Cursor または OpenCode のスキルディレクトリへ直接導入。' },
      ],
    },
    mcp: {
      index: '05',
      title: '内蔵 MCP サーバーリファレンス',
      subtitle: '依存関係ゼロの stdio JSON-RPC 2.0 サーバー（Node.js >= 20）。MCP 2026-07-28 server/discover および 2025-11-25 initialize に対応。',
      toolsLabel: 'ツール',
      resourcesLabel: 'リソース',
      promptsLabel: 'プロンプト',
      configTitle: 'mcp_config.json',
      copyConfig: 'JSON をコピー',
      tools: [
        { name: 'get_design_tokens', args: 'preset, primary, secondary, brand', summary: 'Obsidian Dark & Crisp Light の CSS カスタムプロパティとグラデーション変数を返却。' },
        { name: 'scaffold_design_system', args: 'brand, preset, outDir, designDocPath, dryRun', summary: 'precision-tokens.css、precision-modern-ui.css、カスタム DESIGN.md を生成。' },
        { name: 'audit_ui_code', args: 'targetPath | content + filename, strict', summary: 'ファイルまたはインラインコードに対し 18 個の静的 Precision Lab UI ルールを実行。' },
        { name: 'get_component_recipe', args: 'kind ("recipe" | "reference"), name', summary: 'コピー可能な React + Tailwind v4 レシピまたは Markdown アーキテクチャ仕様を取得。' },
        { name: 'audit_live_ui', args: 'url, theme, viewports, screenshotDir, timeout', summary: 'モバイル端末と 1440px デスクトップ横断のオンデマンド Playwright DOM・計算スタイル監査を実行。' },
        { name: 'audit_ux_surface', args: 'targetPath | content + filename, strict', summary: '静的 UX エルゴノミクス、タップ領域、IME 安全性、レイアウト溢れリスクを採点。' },
        { name: 'scaffold_mobile_qa', args: 'baseUrl, routes, devices', summary: 'iPhone SE、iPhone 15、Pixel 7 向けのマルチデバイス Playwright モバイル QA マトリックスを生成。' },
        { name: 'get_interaction_blueprint', args: 'pattern, framework', summary: 'ダイアログ、ViewTransition、IME 入力、3D Canvas ループのインタラクション契約を返却。' },
      ],
      resources: [
        { uri: 'precision-lab://tokens/css', mime: 'text/css', summary: 'Obsidian Dark & Crisp Light CSS トークンと Tailwind v4 @theme ブロック。' },
        { uri: 'precision-lab://modern-ui/css', mime: 'text/css', summary: 'プログレッシブエンハンスメント原語（@starting-style、スクロール連動、44px ガード）。' },
        { uri: 'precision-lab://design-template/md', mime: 'text/markdown', summary: 'ブランドトークンと UI ルール用のパラメータ化 DESIGN.md テンプレート。' },
        { uri: 'precision-lab://references/admin-ux-law', mime: 'text/markdown', summary: 'オブジェクト優先 Admin Ops、4 段階編集ラダー、StickySaveBar ルール。' },
        { uri: 'precision-lab://references/anti-patterns-and-scar-tissue', mime: 'text/markdown', summary: 'コミット実績に基づく視覚・ハイドレーション・レイアウト回帰修正集。' },
        { uri: 'precision-lab://references/design-tokens-and-polarity', mime: 'text/markdown', summary: 'デュアル極性パレット、4 プリセット、書体トリオ、CLI フラグ。' },
        { uri: 'precision-lab://references/mobile-a11y-and-modern-css', mime: 'text/markdown', summary: 'WCAG 2.2 AA タップ領域、dvh ビューポート、セーフエリアヘルパー。' },
        { uri: 'precision-lab://references/modern-web-baseline', mime: 'text/markdown', summary: 'Modern Web Baseline 2025/2026：ViewTransition、<dialog closedby>、CSS linear()。' },
        { uri: 'precision-lab://references/public-editorial-and-motion', mime: 'text/markdown', summary: 'スイスグリッド契約、linear() スプリング、3 層ローディングシステム。' },
        { uri: 'precision-lab://references/tactical-3d-and-canvas', mime: 'text/markdown', summary: 'WebGL 不要 3D フィボナッチ格子、useCanvasLoop 制御、テレメトリパルス。' },
        { uri: 'precision-lab://references/touch-tap-and-interactions', mime: 'text/markdown', summary: 'touch-action エルゴノミクス、粗ポインタ領域、IME 安全 Enter ハンドラ。' },
        { uri: 'precision-lab://references/vietnamese-conventions', mime: 'text/markdown', summary: 'Be Vietnam Pro 声調記号、.prose 1.85 リズム、₫ 通貨、VietQR。' },
      ],
      prompts: [
        { name: 'init-precision-ui', args: 'brand, preset, outDir', summary: 'ブランド向けにデュアル極性トークンと DESIGN.md をプレビュー・生成。' },
        { name: 'audit-ui-surface', args: 'targetPath, strict, url', summary: '静的 audit_ui_code と任意の Playwright audit_live_ui を実行。' },
        { name: 'build-admin-ops-view', args: 'entityName, locale', summary: 'StickySaveBar 付きオブジェクト優先 Admin Ops 詳細ビューを設計。' },
        { name: 'build-tactical-3d-hero', args: 'brand, surface', summary: 'Tactical3DCanvas とプリセットテレメトリを用いたスイス・エディトリアル Hero を構成。' },
        { name: 'run-mobile-ux-audit', args: 'baseUrl, routes', summary: 'iPhone と Pixel プリセット横断のマルチデバイス Playwright モバイル UX 検証を実行。' },
      ],
    },
    ergonomics: {
      index: '06',
      title: '多言語タイポグラフィ & モバイル人間工学検証',
      subtitle: 'ライブ .prose（line-height: 1.85）声調記号サンプル、tabular-nums ₫ 通貨リスト、WCAG 2.2 AA 入力・タップ領域検証。',
      proseTitle: 'ライブ .prose 声調記号サンプル',
      proseSpecimenBadge: 'ライブサンプル (VI)',
      proseMeta: 'line-height: 1.85 · Be Vietnam Pro + Space Grotesk',
      proseParagraph1:
        'Hệ thống chữ tiếng Việt đòi hỏi khoảng thở dọc đủ rộng để các dấu thanh ghép như ệ, ở, ữ, ậ, ồ không chạm vào dòng trên hoặc dưới.',
      proseParagraph2:
        'Với .prose { line-height: 1.85; text-wrap: pretty; }, đoạn văn dài giữ được nhịp đọc tự nhiên trên cả Obsidian Dark lẫn Crisp Light mà không bị lệch nét chữ.',
      currencyTitle: '等幅通貨ストリップ (₫)',
      currencyNote: 'font-mono tabular-nums により台帳行の数値桁が縦方向に揃います',
      currencyRows: [
        { label: 'スターター監査', amount: '₫750,000', status: 'PASS' },
        { label: 'チームワークスペース', amount: '₫1,450,000', status: 'PASS' },
        { label: 'エンタープライズ', amount: '₫12,900,000', status: 'LIVE' },
      ],
      checklistTitle: 'モバイル人間工学チェック',
      inputLabel: '16px iOS 自動ズーム防止入力 (text-base md:text-sm)',
      inputPlaceholder: 'iOS Safari でフォーカスしても自動ズームしません...',
      checklist: [
        { metric: '>= 44x44px', rule: 'touch-target-44', detail: 'すべてのボタン、リンク、タブで min-h-11 min-w-11 を強制します。' },
        { metric: '>= 16px', rule: 'ios-input-zoom', detail: '入力欄は text-base md:text-sm（モバイル 16px）を使用し自動ズームを防ぎます。' },
        { metric: '100dvh', rule: 'dvh-viewport', detail: '動的ビューポート単位によりモバイルのアドレスバー被りを回避します。' },
      ],
    },
    playgroundExt: {
      darkOnlyLabel: 'ダーク専用',
      lightOnlyLabel: 'ライト専用',
      motionCalmZero: 'カーム・ゼロモーション',
      motionTacticalCanvas: 'タクティカル Canvas 2D',
      motionCss3d: 'CSS 3D マイクロチルト',
      motionParallax: '視差深度 2.5D',
      motionKineticType: 'キネティック・タイポグラフィ',
      tokensCta: 'DTCG ワークベンチを開く',
    },
  },
  ko: {
    hero: {
      versionBadge: `v${SKILL_VERSION}`,
      mcpBadge: 'MCP 2026-07-28',
      headlinePrefix: 'Obsidian Dark & Crisp Light',
      headlineAccent: '스위스 에디토리얼 시스템',
      subtitle: `프로덕션 검증을 거친 UI 토큰, WebGL 없는 3D 및 뷰포트 제어 모션 프리미티브, 객체 우선 Admin Ops 패턴, ${SYSTEM_COUNTS.staticRules}개 정적 규칙 + ${SYSTEM_COUNTS.liveChecks}개 멀티 디바이스 Playwright 실기 감사를 제공합니다.`,
      exploreRecipes: '레시피 탐색',
      tryAudit: '감사 샌드박스 체험',
      installLabel: '유니버설 스킬 설치',
      copyCommand: '복사',
      studioTitle: '라이브 극성 및 프리셋 스튜디오',
      studioSubtitle: '4가지 브랜드 프리셋으로 CSS 사용자 지정 속성을 즉시 전환하세요',
      polarityLabel: '극성',
      darkLabel: 'Obsidian Dark',
      lightLabel: 'Crisp Light',
      presetLabel: '프리셋',
      canvasLabel: '캔버스',
      surfaceLabel: '표면',
      primaryLabel: '기본색',
      secondaryLabel: '보조색',
      gradientLabel: '135deg 브랜드 그라데이션',
      copyTokens: 'CSS 토큰 복사',
    },
    recipes: {
      index: '02',
      title: '인터랙티브 레시피',
      subtitle: `하이드레이션 불일치 제로, ViewTransition 극성 리플, 화면 밖 CPU 0%를 달성하는 ${SYSTEM_COUNTS.recipes}개의 React 19 + Tailwind CSS v4 프리미티브.`,
      cta: '레시피 랩 열기',
      previewLabel: '계약 및 스니펫',
      items: [
        {
          id: 'command-palette',
          slug: 'command-palette',
          name: 'CommandPalette',
          filename: 'command-palette.tsx',
          tag: '네이티브 <dialog>',
          summary: 'HTMLDialogElement.showModal(), AbortController 검색, 마운트 제어 단축키 배지를 갖춘 Cmd/Ctrl+K 팔레트.',
          highlights: [
            '@starting-style 진입/종료 전환이 적용된 네이티브 최상위 <dialog>',
            '16px 모바일 검색 입력(text-base md:text-sm)으로 iOS 자동 확대 방지',
            '닫기 버튼 및 결과 행에 44x44px 터치 타겟 확보',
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
          summary: '화면 밖에서 requestAnimationFrame을 중지하고 모션 축소 시 정적 조명으로 폴백하는 4계층 광학 스포트라이트 워드마크.',
          highlights: [
            'IntersectionObserver를 통해 뷰포트 외부에서 CPU 사용량 0% 유지',
            '정밀 포인터 추적 토치라이트(--spot-x / --spot-y)',
            'prefers-reduced-motion: reduce 시 자동으로 정적 모드로 전환',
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
          tag: 'linear() 스프링',
          summary: 'ResizeObserver 캐시와 독립 CSS translate를 적용한 SpotlightGrid, Tilt3DCard, MagneticButton, CopyMorphButton.',
          highlights: [
            'getBoundingClientRect() 캐시 + 단일 rAF 포인터 업데이트',
            'CSS translate: 0 -2px로 호버 리프트와 3D 틸트 충돌 없이 합성',
            'CopyMorphButton에 aria-live="polite" 스크린 리더 알림 내장',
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
          tag: '객체 우선 운영',
          summary: '4단계 편집 사다리를 따르는 AdminCard, AdminPageHeader, AdminStatCard, StickySaveBar, AdminEmptyState.',
          highlights: [
            'StickySaveBar는 dirty === true일 때만 4px 상단 바와 함께 표시',
            '테이블, 입력 필드, 데이터 행에 그라데이션 사용 금지',
            '고정폭 tabular-nums 지표로 수직 시선 스캔 정렬',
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
          tag: '컴포지터 전용',
          summary: 'transform과 opacity만 사용하는 3계층 로딩(BrandLogoSplash, BrandSpinner, AiThinkingLoader, ContextualCardSkeleton).',
          highlights: [
            '레이아웃 재계산을 유발하는 width/height/top/left 애니메이션 제로',
            'dvh 지원 전체 화면 스플래시(min-h-[100dvh])',
            '모든 펄스 및 궤도 키프레임에 motion-safe 가드 적용',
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
          tag: 'WebGL 없는 3D',
          summary: 'Float32Array 버퍼 기반 26노드 피보나치 원근 격자. useCanvasLoop, 프리셋 연동 팔레트, 텔레메트리 펄스 통합.',
          highlights: [
            'IntersectionObserver, document.hidden, reduced-motion으로 화면 밖 CPU 0%',
            '거친 포인터 DPR 상한(1.5) 및 MutationObserver 토큰 동기화',
            '프리셋/극성 변경 시 emitTelemetryPulse() 버스트 발사',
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
          summary: '원형 clipPath ViewTransition 리플(triggerThemeTransition), 단일 SVG 해/달 모핑, color-scheme 메타 동기화.',
          highlights: [
            '<meta name="color-scheme">과 root.style.colorScheme을 원자적으로 동기화',
            '클릭 좌표를 기점으로 원형 clipPath 리플 확장',
            'prefers-reduced-motion 활성화 또는 API 미지원 시 안전하게 폴백',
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
          tag: '최상위 레이어 UI',
          summary: '네이티브 HTML Top Layer와 popover/anchor 패턴을 사용한 ScrollProgressRail, MobileNavDrawer, PrecisionTooltip.',
          highlights: [
            '네이티브 <dialog closedby="any"> + 배경 pointerdown 라이트 디스미스',
            'CSS scroll-timeline 구동(rAF 폴백 포함) 읽기 진행률 레일',
            '세이프 에어리어 패딩 및 100dvh 모바일 드로어 격리',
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
          tag: '스크롤 연동',
          summary: 'CSS animation-timeline: view() 패럴랙스 레이어, 스티키 프레임, 모션 축소 시 평면 폴백을 갖춘 다층 깊이 스테이지.',
          highlights: [
            '메인 스레드 스크롤 리스너 없는 순수 CSS 스크롤 연동',
            'prefers-reduced-motion: reduce 시 자동으로 평면 레이아웃으로 축소',
            '레이아웃 스래싱 없는 컴포지터 전용 translate3d/opacity 레이어',
          ],
          snippet: `<ParallaxDepthStage layers={depthLayers}>
  <MonographSection />
</ParallaxDepthStage>`,
        },
      ],
    },
    guardrails: {
      index: '03',
      title: '자동 가드레일',
      subtitle: `${SYSTEM_COUNTS.staticRules}개 정적 AST/정규식 규칙(audit-ui)과 ${SYSTEM_COUNTS.liveChecks}개 멀티 디바이스 Playwright UX 가드레일(audit-live)이 접근성, 극성, IME, 모션 규율을 강제합니다.`,
      cta: '감사 샌드박스 실행',
      colRule: '규칙 ID',
      colMode: '엔진',
      colSeverity: '심각도',
      colCatches: '검출 대상',
      staticMode: '정적',
      liveMode: '라이브 Playwright',
      rules: [
        { id: 'no-ui-emoji', mode: 'static', severity: 'error', catches: 'Lucide 스트로크 아이콘 대신 UI 컴포넌트, 배지 또는 문서에 이모지를 사용한 경우.' },
        { id: 'ios-input-zoom', mode: 'static', severity: 'error', catches: '모바일 <input>, <textarea>, <select>의 계산된 글꼴 크기가 16px 미만인 경우.' },
        { id: 'forbidden-surface-gradient', mode: 'static', severity: 'error', catches: '<table>, <input>, <select>, <aside>, 데이터 행에 브랜드 그라데이션을 적용한 경우.' },
        { id: 'touch-target-44', mode: 'static', severity: 'warn', catches: '44x44px(min-h-11 min-w-11) 미만으로 렌더링되는 버튼, 링크, 탭.' },
        { id: 'dvh-viewport', mode: 'static', severity: 'warn', catches: '동적 뷰포트 단위(100dvh / h-dvh) 대신 정적 vh / h-screen을 사용한 경우.' },
        { id: 'reduced-motion-guard', mode: 'static', severity: 'warn', catches: '@media (prefers-reduced-motion: reduce) 폴백이 누락된 CSS @keyframes 또는 애니메이션.' },
        { id: 'shadow-stacking', mode: 'static', severity: 'warn', catches: '1px 스위스 헤어라인 테두리와 충돌하는 다중 box-shadow.' },
        { id: 'no-raw-template-leak', mode: 'static', severity: 'warn', catches: 'UI 문구에 노출된 미치환 이중 중괄호 템플릿 또는 내부 프롬프트 문구.' },
        { id: 'ime-safe-enter-submit', mode: 'static', severity: 'error', catches: '!e.nativeEvent.isComposing && e.keyCode !== 229가 누락되어 한국어/CJK/베트남어 IME 조합 중 조기 제출되는 Enter 핸들러.' },
        { id: 'color-scheme-meta-sync', mode: 'static', severity: 'warn', catches: 'localStorage 저장 시 root.style.colorScheme과 meta[name="color-scheme"]을 동기화하지 않는 테마 토글.' },
        { id: 'overflow-risk-layout', mode: 'static', severity: 'warn', catches: 'overflow-x-auto/whitespace-pre-wrap이 누락된 코드 블록 또는 클리핑 없는 음수 오프셋.' },
        { id: 'content-visibility-trap', mode: 'static', severity: 'warn', catches: 'contain-intrinsic-size 없이 content-visibility: auto를 사용하여 스크롤 점프를 유발하는 경우.' },
        { id: 'missing-touch-action', mode: 'static', severity: 'warn', catches: ':root와 button/a 규칙을 정의하면서 touch-action: manipulation이 누락된 전역 CSS.' },
        { id: 'horizontal-overflow', mode: 'live', severity: 'error', catches: 'iPhone SE(375px), iPhone 15, Pixel 7, 1440px 데스크톱에서의 scrollWidth > innerWidth 가로 넘침.' },
        { id: 'live-ios-input-zoom', mode: 'live', severity: 'error', catches: '거친 포인터 뷰포트에서 <input>/<textarea>/<select>의 실측 글꼴 크기가 16px 미만인 경우.' },
        { id: 'touch-target-40', mode: 'live', severity: 'error', catches: '모바일/터치 뷰포트에서 40x40px 미만인 상호작용 요소(40-43px은 경고).' },
        { id: 'theme-polarity', mode: 'live', severity: 'error', catches: 'Obsidian Dark(휘도 > 0.25) 또는 Crisp Light(휘도 < 0.50) 배경 휘도 이탈.' },
        { id: 'live-reduced-motion', mode: 'live', severity: 'warn', catches: 'prefers-reduced-motion: reduce 상태에서 중지되지 않는 활성 CSS 애니메이션/전환.' },
        { id: 'runtime-errors-and-images', mode: 'live', severity: 'error', catches: '미처리 pageerror 예외, React 하이드레이션 불일치, 표시 중인 <img> 로드 실패.' },
        { id: 'fixed-overlap', mode: 'live', severity: 'error', catches: '고정 헤더/바가 상호작용 요소나 포커스된 모바일 입력을 가리는 문제.' },
      ],
    },
    quickStart: {
      index: '04',
      title: '멀티 플랫폼 빠른 시작',
      subtitle: '단 한 줄의 명령으로 모든 AI 코딩 에이전트나 에디터 CLI에 Precision Lab UI를 설치하세요.',
      noteTitle: 'Skill과 Plugin의 차이',
      noteBody: 'npx skills add는 독립 스킬과 CLI 스크립트를 .agents/skills/precision-lab-ui/에 설치합니다. 전체 플러그인 설치(Claude Code, Codex, Gemini CLI, Antigravity)는 내장 MCP 서버도 자동으로 연결합니다.',
      copyCmd: '명령 복사',
      briefBuilderCta: '프로젝트 브리프 & AI 프롬프트 생성',
      problemLanesTitle: '문제별 시작 레인 선택',
      problemLanes: [
        {
          id: 'new-idea',
          badge: '레인 01',
          title: '새 아이디어 -> 375px + 1440px 승인 미리보기',
          summary: '저장소 파일을 수정하기 전에 듀얼 뷰포트 HTML 계약으로 팔레트, 레이아웃, 모션을 확정합니다.',
          href: '/tokens?tab=brief',
          cta: '브리프 및 듀얼 미리보기 열기',
          command: 'node skills/precision-lab-ui/scripts/creative-engine.mjs --emit-preview /tmp/plui-preview.html',
        },
        {
          id: 'existing-repo',
          badge: '레인 02',
          title: '기존 저장소 -> 1커맨드 브라운필드 부트스트랩',
          summary: '기존 토큰, 프레임워크, CSS 변수를 dry-run 모드로 안전하게 스캔합니다.',
          href: '/tokens?tab=brief&scope=brownfield',
          cta: '브라운필드 임포터 열기',
          command: 'precision-lab-scan . --bootstrap --dry-run',
        },
        {
          id: 'fix-ai-ui',
          badge: '레인 03',
          title: 'AI 생성 UI 수정 -> Anti-Slop 검사기',
          summary: '하드코딩된 색상, 이모지 남용, UX 안티패턴을 엄격한 결정론적 규칙으로 잡아냅니다.',
          href: '/audit',
          cta: '라이브 감사 실행',
          command: 'precision-lab-audit ./src --ux --strict',
        },
      ],
      starterPrompt: {
        title: '디자인 선택에서 시작하기',
        prompt:
          'precision-lab-ui를 사용해 <제품/도메인> UI를 설계하세요. 누락된 결정 사항에 대해 한 번에 하나씩 핵심 질문을 하고, 서로 다른 방향을 제안한 뒤, 브리프를 요약하고 승인을 기다린 후 프리셋을 선택하거나 파일을 수정하세요.',
        copyLabel: '프롬프트 복사',
        note: '완전한 브리프, 명시적 프리셋 지정 및 읽기 전용 감사 요청은 인터뷰를 자동으로 건너뜁니다.',
      },
      platforms: [
        { id: 'skills-sh', label: 'Skills.sh', badge: '유니버설', command: 'npx skills add manhquydev/precision-lab-ui', detail: '독립 스킬, DESIGN.template.md, 레시피 및 Node >= 20 감사 스크립트를 설치합니다.' },
        { id: 'claude-code', label: 'Claude Code', badge: 'Plugin + MCP', command: '/plugin marketplace add manhquydev/precision-lab-ui\n/plugin install precision-lab-ui@precision-lab-marketplace', detail: '마켓플레이스 플러그인을 추가하고 stdio MCP 서버를 자동 등록합니다.' },
        { id: 'codex', label: 'Codex', badge: 'Plugin + MCP', command: 'codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex', detail: 'OpenAI Codex에 Precision Lab UI 스킬과 MCP 도구를 등록합니다.' },
        { id: 'gemini-cli', label: 'Gemini CLI', badge: '확장 기능', command: 'gemini extensions install https://github.com/manhquydev/precision-lab-ui', detail: '내장 MCP 서버와 레퍼런스 문서가 포함된 gemini-extension.json을 설치합니다.' },
        { id: 'antigravity', label: 'Antigravity', badge: '네이티브 Plugin', command: 'git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui', detail: 'MCP 2026-07-28 디스커버리를 지원하는 네이티브 Antigravity 플러그인을 설치합니다.' },
        { id: 'cursor-opencode', label: 'Cursor / OpenCode', badge: 'Agent 플래그', command: 'npx skills add manhquydev/precision-lab-ui -a cursor # or -a opencode', detail: 'skills.sh를 통해 Cursor 또는 OpenCode 스킬 디렉터리에 직접 설치합니다.' },
      ],
    },
    mcp: {
      index: '05',
      title: '내장 MCP 서버 레퍼런스',
      subtitle: '외부 의존성 없는 stdio JSON-RPC 2.0 서버(Node.js >= 20). MCP 2026-07-28 server/discover 및 2025-11-25 initialize를 지원합니다.',
      toolsLabel: '도구',
      resourcesLabel: '리소스',
      promptsLabel: '프롬프트',
      configTitle: 'mcp_config.json',
      copyConfig: 'JSON 복사',
      tools: [
        { name: 'get_design_tokens', args: 'preset, primary, secondary, brand', summary: 'Obsidian Dark & Crisp Light CSS 사용자 지정 속성과 그라데이션 변수를 반환합니다.' },
        { name: 'scaffold_design_system', args: 'brand, preset, outDir, designDocPath, dryRun', summary: 'precision-tokens.css, precision-modern-ui.css, 맞춤형 DESIGN.md를 생성합니다.' },
        { name: 'audit_ui_code', args: 'targetPath | content + filename, strict', summary: '파일 또는 인라인 코드에 대해 정적 Precision Lab UI 규칙을 실행합니다.' },
        { name: 'get_component_recipe', args: 'kind ("recipe" | "reference"), name', summary: '복사 가능한 React + Tailwind v4 레시피 또는 Markdown 아키텍처 명세를 가져옵니다.' },
        { name: 'audit_live_ui', args: 'url, theme, viewports, screenshotDir, timeout', summary: '모바일 디바이스와 1440px 데스크톱을 아우르는 온디맨드 Playwright DOM 및 계산 스타일 감사를 실행합니다.' },
        { name: 'audit_ux_surface', args: 'targetPath | content + filename, strict', summary: '정적 UX 인체공학, 터치 영역, IME 안전성 및 레이아웃 넘침 위험을 채점합니다.' },
        { name: 'scaffold_mobile_qa', args: 'baseUrl, routes, devices', summary: 'iPhone SE, iPhone 15, Pixel 7용 멀티 디바이스 Playwright 모바일 QA 매트릭스를 생성합니다.' },
        { name: 'get_interaction_blueprint', args: 'pattern, framework', summary: '다이얼로그, ViewTransition, IME 입력, 3D Canvas 루프의 상호작용 계약을 반환합니다.' },
      ],
      resources: [
        { uri: 'precision-lab://tokens/css', mime: 'text/css', summary: 'Obsidian Dark & Crisp Light CSS 토큰 및 Tailwind v4 @theme 블록.' },
        { uri: 'precision-lab://modern-ui/css', mime: 'text/css', summary: '점진적 향상 프리미티브(@starting-style, 스크롤 연동, 44px 가드).' },
        { uri: 'precision-lab://design-template/md', mime: 'text/markdown', summary: '브랜드 토큰과 UI 규칙을 위한 매개변수화된 DESIGN.md 템플릿.' },
        { uri: 'precision-lab://references/admin-ux-law', mime: 'text/markdown', summary: '객체 우선 Admin Ops, 4단계 편집 사다리, StickySaveBar 규칙.' },
        { uri: 'precision-lab://references/anti-patterns-and-scar-tissue', mime: 'text/markdown', summary: '커밋 이력에 기반한 시각·하이드레이션·레이아웃 회귀 수정 사례집.' },
        { uri: 'precision-lab://references/design-tokens-and-polarity', mime: 'text/markdown', summary: '이중 극성 팔레트, 4가지 프리셋, 타이포그래피 트리오, CLI 플래그.' },
        { uri: 'precision-lab://references/mobile-a11y-and-modern-css', mime: 'text/markdown', summary: 'WCAG 2.2 AA 터치 영역, dvh 뷰포트, 세이프 에어리어 헬퍼.' },
        { uri: 'precision-lab://references/modern-web-baseline', mime: 'text/markdown', summary: 'Modern Web Baseline 2025/2026: ViewTransition, <dialog closedby>, CSS linear().' },
        { uri: 'precision-lab://references/public-editorial-and-motion', mime: 'text/markdown', summary: '스위스 그리드 계약, linear() 스프링, 3계층 로딩 시스템.' },
        { uri: 'precision-lab://references/tactical-3d-and-canvas', mime: 'text/markdown', summary: 'WebGL 없는 3D 피보나치 격자, useCanvasLoop 제어, 텔레메트리 펄스.' },
        { uri: 'precision-lab://references/touch-tap-and-interactions', mime: 'text/markdown', summary: 'touch-action 인체공학, 거친 포인터 영역, IME 안전 Enter 핸들러.' },
        { uri: 'precision-lab://references/vietnamese-conventions', mime: 'text/markdown', summary: 'Be Vietnam Pro 성조 기호, .prose 1.85 리듬, ₫ 통화, VietQR.' },
      ],
      prompts: [
        { name: 'init-precision-ui', args: 'brand, preset, outDir', summary: '브랜드용 이중 극성 토큰과 DESIGN.md를 미리 보고 생성합니다.' },
        { name: 'audit-ui-surface', args: 'targetPath, strict, url', summary: '정적 audit_ui_code와 선택적 Playwright audit_live_ui를 실행합니다.' },
        { name: 'build-admin-ops-view', args: 'entityName, locale', summary: 'StickySaveBar가 포함된 객체 우선 Admin Ops 상세 화면을 설계합니다.' },
        { name: 'build-tactical-3d-hero', args: 'brand, surface', summary: 'Tactical3DCanvas와 프리셋 텔레메트리를 사용한 스위스 에디토리얼 히어로를 구성합니다.' },
        { name: 'run-mobile-ux-audit', args: 'baseUrl, routes', summary: 'iPhone 및 Pixel 프리셋 전반의 멀티 디바이스 Playwright 모바일 UX 검증을 실행합니다.' },
      ],
    },
    ergonomics: {
      index: '06',
      title: '다국어 타이포그래피 및 모바일 인체공학 검증',
      subtitle: '라이브 .prose(line-height: 1.85) 성조 기호 샘플, tabular-nums ₫ 통화 목록, WCAG 2.2 AA 입력 및 터치 영역 검증.',
      proseTitle: '라이브 .prose 성조 기호 샘플',
      proseSpecimenBadge: '라이브 샘플 (VI)',
      proseMeta: 'line-height: 1.85 · Be Vietnam Pro + Space Grotesk',
      proseParagraph1:
        'Hệ thống chữ tiếng Việt đòi hỏi khoảng thở dọc đủ rộng để các dấu thanh ghép như ệ, ở, ữ, ậ, ồ không chạm vào dòng trên hoặc dưới.',
      proseParagraph2:
        'Với .prose { line-height: 1.85; text-wrap: pretty; }, đoạn văn dài giữ được nhịp đọc tự nhiên trên cả Obsidian Dark lẫn Crisp Light mà không bị lệch nét chữ.',
      currencyTitle: '고정폭 통화 스트립 (₫)',
      currencyNote: 'font-mono tabular-nums가 원장 행의 숫자 자릿수를 수직으로 정렬합니다',
      currencyRows: [
        { label: '스타터 감사', amount: '₫750,000', status: 'PASS' },
        { label: '팀 워크스페이스', amount: '₫1,450,000', status: 'PASS' },
        { label: '엔터프라이즈', amount: '₫12,900,000', status: 'LIVE' },
      ],
      checklistTitle: '모바일 인체공학 체크리스트',
      inputLabel: '16px iOS 자동 확대 방지 입력 (text-base md:text-sm)',
      inputPlaceholder: 'iOS Safari에서 포커스해도 자동 확대되지 않습니다...',
      checklist: [
        { metric: '>= 44x44px', rule: 'touch-target-44', detail: '모든 버튼, 링크, 탭에 min-h-11 min-w-11을 적용합니다.' },
        { metric: '>= 16px', rule: 'ios-input-zoom', detail: '입력 필드는 text-base md:text-sm(모바일 16px)을 사용해 자동 확대를 방지합니다.' },
        { metric: '100dvh', rule: 'dvh-viewport', detail: '동적 뷰포트 단위로 모바일 주소창 겹침을 방지합니다.' },
      ],
    },
    playgroundExt: {
      darkOnlyLabel: '다크 전용',
      lightOnlyLabel: '라이트 전용',
      motionCalmZero: '차분한 제로 모션',
      motionTacticalCanvas: '전술 캔버스 2D',
      motionCss3d: 'CSS 3D 마이크로 틸트',
      motionParallax: '패럴랙스 깊이 2.5D',
      motionKineticType: '키네틱 타이포 안무',
      tokensCta: '전체 DTCG 워크벤치 열기',
    },
  },
  es: {
    hero: {
      versionBadge: `v${SKILL_VERSION}`,
      mcpBadge: 'MCP 2026-07-28',
      headlinePrefix: 'Obsidian Dark & Crisp Light',
      headlineAccent: 'Sistema editorial suizo',
      subtitle: `Tokens UI probados en producción, primitivas de movimiento y 3D sin WebGL acotadas por viewport, patrones Admin Ops centrados en objetos y auditoría de ${SYSTEM_COUNTS.staticRules} reglas estáticas + ${SYSTEM_COUNTS.liveChecks} comprobaciones Playwright multidispositivo.`,
      exploreRecipes: 'Explorar recetas',
      tryAudit: 'Probar auditoría',
      installLabel: 'Instalación universal de skill',
      copyCommand: 'Copiar',
      studioTitle: 'Estudio en vivo de polaridad y preajustes',
      studioSubtitle: 'Alterna propiedades personalizadas CSS al instante entre 4 preajustes de marca',
      polarityLabel: 'Polaridad',
      darkLabel: 'Obsidian Dark',
      lightLabel: 'Crisp Light',
      presetLabel: 'Preajuste',
      canvasLabel: 'Lienzo',
      surfaceLabel: 'Superficie',
      primaryLabel: 'Primario',
      secondaryLabel: 'Secundario',
      gradientLabel: 'Degradado de marca 135deg',
      copyTokens: 'Copiar tokens CSS',
    },
    recipes: {
      index: '02',
      title: 'Recetas interactivas',
      subtitle: `${SYSTEM_COUNTS.recipes} primitivas en React 19 + Tailwind CSS v4 sin desajustes de hidratación, con transición de polaridad ViewTransition y 0% de CPU fuera de pantalla.`,
      cta: 'Abrir laboratorio de recetas',
      previewLabel: 'Contrato y fragmento',
      items: [
        {
          id: 'command-palette',
          slug: 'command-palette',
          name: 'CommandPalette',
          filename: 'command-palette.tsx',
          tag: '<dialog> nativo',
          summary: 'Paleta Cmd/Ctrl+K con HTMLDialogElement.showModal(), búsqueda con AbortController e insignias de atajo seguras en hidratación.',
          highlights: [
            '<dialog> nativo de capa superior con entrada/salida @starting-style',
            'Entrada móvil de 16px (text-base md:text-sm) que evita el zoom en iOS',
            'Objetivos táctiles de 44x44px en el botón de cierre y filas de resultados',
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
          summary: 'Logotipo tipográfico con foco óptico de 4 capas que pausa requestAnimationFrame fuera de pantalla y recurre a iluminación estática con movimiento reducido.',
          highlights: [
            '0% de consumo de CPU fuera del viewport mediante IntersectionObserver',
            'Luz de seguimiento de puntero fino (--spot-x / --spot-y)',
            'Degradación automática a modo estático con prefers-reduced-motion: reduce',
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
          tag: 'Resortes linear()',
          summary: 'SpotlightGrid, Tilt3DCard, MagneticButton y CopyMorphButton con caché ResizeObserver y translate CSS independiente.',
          highlights: [
            'getBoundingClientRect() en caché + actualización de puntero en un solo rAF',
            'Usa CSS translate: 0 -2px para elevar al pasar el cursor sin chocar con la inclinación 3D',
            'CopyMorphButton incluye anuncios aria-live="polite" para lectores de pantalla',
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
          tag: 'Operaciones por objeto',
          summary: 'AdminCard, AdminPageHeader, AdminStatCard, StickySaveBar y AdminEmptyState siguiendo la escalera de edición de 4 niveles.',
          highlights: [
            'StickySaveBar solo se muestra cuando dirty === true con barra superior de 4px',
            'Cero degradados en tablas, campos de entrada o filas de datos',
            'Métricas monoespaciadas tabular-nums para alinear la lectura vertical',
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
          tag: 'Solo compositor',
          summary: 'Carga en 3 niveles solo con transform y opacity (BrandLogoSplash, BrandSpinner, AiThinkingLoader, ContextualCardSkeleton).',
          highlights: [
            'Cero animaciones de width/height/top/left que provoquen reflows',
            'Pantalla de bienvenida dvh (min-h-[100dvh])',
            'Guardas motion-safe en cada pulso y órbita de fotogramas clave',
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
          tag: '3D sin WebGL',
          summary: 'Celosía de perspectiva Fibonacci de 26 nodos con Float32Array, useCanvasLoop, paletas sincronizadas y pulsos de telemetría.',
          highlights: [
            '0% de CPU fuera de pantalla vía IntersectionObserver, document.hidden y reduced-motion',
            'Límite de DPR en puntero grueso (1.5) y sincronización de tokens con MutationObserver',
            'Dispara ráfagas emitTelemetryPulse() al cambiar de preajuste o polaridad',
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
          summary: 'Onda circular clipPath con ViewTransition (triggerThemeTransition), morfismo SVG sol-luna y sincronización meta color-scheme.',
          highlights: [
            'Sincroniza atómicamente <meta name="color-scheme"> y root.style.colorScheme',
            'Expansión circular clipPath originada en las coordenadas del clic',
            'Alternativa segura cuando prefers-reduced-motion está activo o falta la API',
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
          tag: 'UI en capa superior',
          summary: 'ScrollProgressRail, MobileNavDrawer y PrecisionTooltip usando capa superior HTML nativa y patrones popover/anchor.',
          highlights: [
            '<dialog closedby="any"> nativo con cierre ligero pointerdown en el fondo',
            'Riel de progreso de lectura impulsado por CSS scroll-timeline con respaldo rAF',
            'Relleno de área segura y contención de cajón móvil 100dvh',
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
          tag: 'Impulsado por scroll',
          summary: 'Escenario de profundidad multicapa con CSS animation-timeline: view(), marco fijo y plegado plano con movimiento reducido.',
          highlights: [
            'Sincronización de scroll en CSS puro sin listeners en el hilo principal',
            'Se pliega automáticamente a un plano estático con prefers-reduced-motion: reduce',
            'Capas translate3d/opacity exclusivas de compositor sin layout thrashing',
          ],
          snippet: `<ParallaxDepthStage layers={depthLayers}>
  <MonographSection />
</ParallaxDepthStage>`,
        },
      ],
    },
    guardrails: {
      index: '03',
      title: 'Barreras automatizadas',
      subtitle: `${SYSTEM_COUNTS.staticRules} reglas estáticas AST/regex (audit-ui) y ${SYSTEM_COUNTS.liveChecks} comprobaciones UX en Playwright multidispositivo (audit-live) garantizan accesibilidad, polaridad, IME y disciplina de movimiento.`,
      cta: 'Abrir entorno de auditoría',
      colRule: 'ID de regla',
      colMode: 'Motor',
      colSeverity: 'Severidad',
      colCatches: 'Qué detecta',
      staticMode: 'Estático',
      liveMode: 'Playwright en vivo',
      rules: [
        { id: 'no-ui-emoji', mode: 'static', severity: 'error', catches: 'Emojis en componentes UI, insignias o documentación en lugar de iconos de trazo Lucide.' },
        { id: 'ios-input-zoom', mode: 'static', severity: 'error', catches: 'Tamaño de fuente computado < 16px en <input>, <textarea> o <select> móviles.' },
        { id: 'forbidden-surface-gradient', mode: 'static', severity: 'error', catches: 'Degradados de marca aplicados a <table>, <input>, <select>, <aside> o filas de datos.' },
        { id: 'touch-target-44', mode: 'static', severity: 'warn', catches: 'Botones, enlaces o pestañas renderizados por debajo de 44x44px (min-h-11 min-w-11).' },
        { id: 'dvh-viewport', mode: 'static', severity: 'warn', catches: 'Unidades estáticas vh / h-screen en lugar de unidades dinámicas de viewport (100dvh / h-dvh).' },
        { id: 'reduced-motion-guard', mode: 'static', severity: 'warn', catches: '@keyframes o animaciones CSS sin respaldo @media (prefers-reduced-motion: reduce).' },
        { id: 'shadow-stacking', mode: 'static', severity: 'warn', catches: 'Múltiples box-shadow apilados en conflicto con bordes finos suizos de 1px.' },
        { id: 'no-raw-template-leak', mode: 'static', severity: 'warn', catches: 'Marcadores de doble llave sin renderizar o texto interno de prompts filtrado en la UI.' },
        { id: 'ime-safe-enter-submit', mode: 'static', severity: 'error', catches: 'Manejadores de Enter sin !e.nativeEvent.isComposing && e.keyCode !== 229 que envían durante la composición IME.' },
        { id: 'color-scheme-meta-sync', mode: 'static', severity: 'warn', catches: 'Alternadores de tema que guardan en localStorage sin sincronizar root.style.colorScheme ni meta[name="color-scheme"].' },
        { id: 'overflow-risk-layout', mode: 'static', severity: 'warn', catches: 'Bloques de código sin overflow-x-auto/whitespace-pre-wrap o desplazamientos negativos sin recorte.' },
        { id: 'content-visibility-trap', mode: 'static', severity: 'warn', catches: 'content-visibility: auto sin contain-intrinsic-size causando saltos de scroll.' },
        { id: 'missing-touch-action', mode: 'static', severity: 'warn', catches: 'CSS global que define :root y reglas button/a sin touch-action: manipulation.' },
        { id: 'horizontal-overflow', mode: 'live', severity: 'error', catches: 'Desbordamiento horizontal scrollWidth > innerWidth en iPhone SE (375px), iPhone 15, Pixel 7 y escritorio 1440px.' },
        { id: 'live-ios-input-zoom', mode: 'live', severity: 'error', catches: 'Tamaño de fuente computado < 16px en <input>/<textarea>/<select> en viewports de puntero grueso.' },
        { id: 'touch-target-40', mode: 'live', severity: 'error', catches: 'Elementos interactivos por debajo de 40x40px en viewports móviles/táctiles (advertencia entre 40-43px).' },
        { id: 'theme-polarity', mode: 'live', severity: 'error', catches: 'Desviación de luminancia de fondo en Obsidian Dark (luma > 0.25) o Crisp Light (luma < 0.50).' },
        { id: 'live-reduced-motion', mode: 'live', severity: 'warn', catches: 'Animaciones o transiciones CSS activas que no se detienen bajo prefers-reduced-motion: reduce.' },
        { id: 'runtime-errors-and-images', mode: 'live', severity: 'error', catches: 'Excepciones pageerror no capturadas, desajustes de hidratación React o <img> rotas visibles.' },
        { id: 'fixed-overlap', mode: 'live', severity: 'error', catches: 'Cabeceras o barras fijas que ocultan elementos interactivos o el campo móvil enfocado.' },
      ],
    },
    quickStart: {
      index: '04',
      title: 'Inicio rápido multiplataforma',
      subtitle: 'Instala Precision Lab UI en cualquier agente de programación con IA o CLI de editor con un solo comando.',
      noteTitle: 'Diferencia entre Skill y Plugin',
      noteBody: 'npx skills add instala la skill independiente y los scripts CLI en .agents/skills/precision-lab-ui/. Las instalaciones completas de plugin (Claude Code, Codex, Gemini CLI, Antigravity) también conectan el servidor MCP integrado.',
      copyCmd: 'Copiar comando',
      briefBuilderCta: 'Crear Brief de Proyecto y Prompt IA',
      problemLanesTitle: 'Elige tu Carril de Entrada',
      problemLanes: [
        {
          id: 'new-idea',
          badge: 'CARRIL 01',
          title: 'Nueva Idea -> Vista Previa Aprobada 375px + 1440px',
          summary: 'Fija paleta, diseno y movimiento en un contrato HTML de doble viewport antes de escribir archivos.',
          href: '/tokens?tab=brief',
          cta: 'Abrir Brief y Vista Previa',
          command: 'node skills/precision-lab-ui/scripts/creative-engine.mjs --emit-preview /tmp/plui-preview.html',
        },
        {
          id: 'existing-repo',
          badge: 'CARRIL 02',
          title: 'Repo Existente -> Bootstrap Brownfield en 1 Comando',
          summary: 'Escanea tokens, framework y variables CSS existentes en modo dry-run seguro antes de editar.',
          href: '/tokens?tab=brief&scope=brownfield',
          cta: 'Abrir Importador Brownfield',
          command: 'precision-lab-scan . --bootstrap --dry-run',
        },
        {
          id: 'fix-ai-ui',
          badge: 'CARRIL 03',
          title: 'Corregir UI Generada por IA -> Critico Anti-Slop',
          summary: 'Detecta colores hardcodeados, exceso de emojis y antipatrones UX con reglas estrictas.',
          href: '/audit',
          cta: 'Ejecutar Auditoria en Vivo',
          command: 'precision-lab-audit ./src --ux --strict',
        },
      ],
      starterPrompt: {
        title: 'Empieza por tus decisiones de diseño',
        prompt:
          'Usa precision-lab-ui para diseñar la interfaz de <tu producto/dominio>. Haz una pregunta clave a la vez sobre las decisiones que falten, propón direcciones visuales distintas, resume el brief y espera mi aprobación antes de elegir un preset o editar archivos.',
        copyLabel: 'Copiar prompt',
        note: 'Los briefs completos, presets explícitos y auditorías de solo lectura omiten la entrevista automáticamente.',
      },
      platforms: [
        { id: 'skills-sh', label: 'Skills.sh', badge: 'Universal', command: 'npx skills add manhquydev/precision-lab-ui', detail: 'Instala la skill independiente, DESIGN.template.md, recetas y scripts de auditoría Node >= 20.' },
        { id: 'claude-code', label: 'Claude Code', badge: 'Plugin + MCP', command: '/plugin marketplace add manhquydev/precision-lab-ui\n/plugin install precision-lab-ui@precision-lab-marketplace', detail: 'Agrega el plugin del marketplace y registra automáticamente el servidor MCP stdio.' },
        { id: 'codex', label: 'Codex', badge: 'Plugin + MCP', command: 'codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex', detail: 'Registra la skill Precision Lab UI y las herramientas MCP en OpenAI Codex.' },
        { id: 'gemini-cli', label: 'Gemini CLI', badge: 'Extensión', command: 'gemini extensions install https://github.com/manhquydev/precision-lab-ui', detail: 'Instala gemini-extension.json con el servidor MCP integrado y documentación de referencia.' },
        { id: 'antigravity', label: 'Antigravity', badge: 'Plugin nativo', command: 'git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui', detail: 'Instala el plugin nativo de Antigravity con descubrimiento MCP 2026-07-28.' },
        { id: 'cursor-opencode', label: 'Cursor / OpenCode', badge: 'Flag de agente', command: 'npx skills add manhquydev/precision-lab-ui -a cursor # or -a opencode', detail: 'Instala directamente en el directorio de skills de Cursor u OpenCode mediante skills.sh.' },
      ],
    },
    mcp: {
      index: '05',
      title: 'Referencia del servidor MCP integrado',
      subtitle: 'Servidor stdio JSON-RPC 2.0 sin dependencias externas (Node.js >= 20). Compatible con MCP 2026-07-28 server/discover y 2025-11-25 initialize.',
      toolsLabel: 'Herramientas',
      resourcesLabel: 'Recursos',
      promptsLabel: 'Prompts',
      configTitle: 'mcp_config.json',
      copyConfig: 'Copiar JSON',
      tools: [
        { name: 'get_design_tokens', args: 'preset, primary, secondary, brand', summary: 'Devuelve propiedades personalizadas CSS Obsidian Dark & Crisp Light y variables de degradado.' },
        { name: 'scaffold_design_system', args: 'brand, preset, outDir, designDocPath, dryRun', summary: 'Genera precision-tokens.css, precision-modern-ui.css y un DESIGN.md personalizado.' },
        { name: 'audit_ui_code', args: 'targetPath | content + filename, strict', summary: 'Ejecuta las reglas estáticas de Precision Lab UI sobre archivos o código en línea.' },
        { name: 'get_component_recipe', args: 'kind ("recipe" | "reference"), name', summary: 'Obtiene una receta React + Tailwind v4 lista para copiar o una especificación Markdown.' },
        { name: 'audit_live_ui', args: 'url, theme, viewports, screenshotDir, timeout', summary: 'Ejecuta una auditoría Playwright DOM y de estilos computados bajo demanda en móvil y escritorio 1440px.' },
        { name: 'audit_ux_surface', args: 'targetPath | content + filename, strict', summary: 'Evalúa ergonomía UX estática, objetivos táctiles, seguridad IME y riesgo de desbordamiento.' },
        { name: 'scaffold_mobile_qa', args: 'baseUrl, routes, devices', summary: 'Genera una matriz QA móvil Playwright multidispositivo para iPhone SE, iPhone 15 y Pixel 7.' },
        { name: 'get_interaction_blueprint', args: 'pattern, framework', summary: 'Devuelve contratos de interacción para diálogos, ViewTransition, entradas IME y bucles 3D Canvas.' },
      ],
      resources: [
        { uri: 'precision-lab://tokens/css', mime: 'text/css', summary: 'Tokens CSS Obsidian Dark & Crisp Light y bloque @theme de Tailwind v4.' },
        { uri: 'precision-lab://modern-ui/css', mime: 'text/css', summary: 'Primitivas de mejora progresiva (@starting-style, scroll-driven, guarda 44px).' },
        { uri: 'precision-lab://design-template/md', mime: 'text/markdown', summary: 'Plantilla parametrizada DESIGN.md para tokens de marca y reglas de UI.' },
        { uri: 'precision-lab://references/admin-ux-law', mime: 'text/markdown', summary: 'Admin Ops centrado en objetos, escalera de edición de 4 niveles y reglas StickySaveBar.' },
        { uri: 'precision-lab://references/anti-patterns-and-scar-tissue', mime: 'text/markdown', summary: 'Correcciones de regresiones visuales, de hidratación y de diseño basadas en historial real.' },
        { uri: 'precision-lab://references/design-tokens-and-polarity', mime: 'text/markdown', summary: 'Paletas de doble polaridad, 4 preajustes, trío tipográfico y opciones CLI.' },
        { uri: 'precision-lab://references/mobile-a11y-and-modern-css', mime: 'text/markdown', summary: 'Objetivos táctiles WCAG 2.2 AA, viewport dvh y utilidades de área segura.' },
        { uri: 'precision-lab://references/modern-web-baseline', mime: 'text/markdown', summary: 'Modern Web Baseline 2025/2026: ViewTransition, <dialog closedby> y CSS linear().' },
        { uri: 'precision-lab://references/public-editorial-and-motion', mime: 'text/markdown', summary: 'Contratos de cuadrícula suiza, resortes linear() y sistema de carga de 3 niveles.' },
        { uri: 'precision-lab://references/tactical-3d-and-canvas', mime: 'text/markdown', summary: 'Celosía Fibonacci 3D sin WebGL, límites useCanvasLoop y pulsos de telemetría.' },
        { uri: 'precision-lab://references/touch-tap-and-interactions', mime: 'text/markdown', summary: 'Ergonomía touch-action, objetivos de puntero grueso y manejadores Enter seguros para IME.' },
        { uri: 'precision-lab://references/vietnamese-conventions', mime: 'text/markdown', summary: 'Diacríticos Be Vietnam Pro, ritmo .prose 1.85, moneda ₫ y VietQR.' },
      ],
      prompts: [
        { name: 'init-precision-ui', args: 'brand, preset, outDir', summary: 'Previsualiza y genera tokens de doble polaridad y DESIGN.md para una marca.' },
        { name: 'audit-ui-surface', args: 'targetPath, strict, url', summary: 'Ejecuta audit_ui_code estático y audit_live_ui opcional con Playwright.' },
        { name: 'build-admin-ops-view', args: 'entityName, locale', summary: 'Diseña una vista de detalle Admin Ops centrada en objetos con StickySaveBar.' },
        { name: 'build-tactical-3d-hero', args: 'brand, surface', summary: 'Construye un Hero editorial suizo con Tactical3DCanvas y telemetría de preajustes.' },
        { name: 'run-mobile-ux-audit', args: 'baseUrl, routes', summary: 'Ejecuta verificación UX móvil en Playwright multidispositivo para iPhone y Pixel.' },
      ],
    },
    ergonomics: {
      index: '06',
      title: 'Tipografía multilingüe y ergonomía móvil',
      subtitle: 'Muestra en vivo .prose (line-height: 1.85) con diacríticos, lista de moneda ₫ con tabular-nums y comprobaciones WCAG 2.2 AA.',
      proseTitle: 'Muestra en vivo .prose de diacríticos',
      proseSpecimenBadge: 'MUESTRA EN VIVO (VI)',
      proseMeta: 'line-height: 1.85 · Be Vietnam Pro + Space Grotesk',
      proseParagraph1:
        'Hệ thống chữ tiếng Việt đòi hỏi khoảng thở dọc đủ rộng để các dấu thanh ghép như ệ, ở, ữ, ậ, ồ không chạm vào dòng trên hoặc dưới.',
      proseParagraph2:
        'Với .prose { line-height: 1.85; text-wrap: pretty; }, đoạn văn dài giữ được nhịp đọc tự nhiên trên cả Obsidian Dark lẫn Crisp Light mà không bị lệch nét chữ.',
      currencyTitle: 'Tira de moneda monoespaciada (₫)',
      currencyNote: 'font-mono tabular-nums alinea verticalmente los dígitos en las filas del libro mayor',
      currencyRows: [
        { label: 'Auditoría inicial', amount: '₫750,000', status: 'PASS' },
        { label: 'Espacio de equipo', amount: '₫1,450,000', status: 'PASS' },
        { label: 'Escala empresarial', amount: '₫12,900,000', status: 'LIVE' },
      ],
      checklistTitle: 'Lista de ergonomía móvil',
      inputLabel: 'Entrada de 16px sin zoom en iOS (text-base md:text-sm)',
      inputPlaceholder: 'Enfocar en iOS Safari nunca provoca zoom automático...',
      checklist: [
        { metric: '>= 44x44px', rule: 'touch-target-44', detail: 'Exige min-h-11 min-w-11 en cada botón, enlace y pestaña.' },
        { metric: '>= 16px', rule: 'ios-input-zoom', detail: 'Los campos usan text-base md:text-sm (16px móvil) para evitar zoom automático.' },
        { metric: '100dvh', rule: 'dvh-viewport', detail: 'Las unidades dinámicas de viewport evitan recortes de la barra de direcciones móvil.' },
      ],
    },
    playgroundExt: {
      darkOnlyLabel: 'Solo Oscuro',
      lightOnlyLabel: 'Solo Claro',
      motionCalmZero: 'Cero Movimiento Sereno',
      motionTacticalCanvas: 'Lienzo Táctico 2D',
      motionCss3d: 'Micro-Inclinación CSS 3D',
      motionParallax: 'Profundidad Parallax 2.5D',
      motionKineticType: 'Coreografía Tipográfica',
      tokensCta: 'Abrir Banco DTCG Completo',
    },
  },
};
