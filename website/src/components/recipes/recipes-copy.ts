import type { Locale } from '@/lib/i18n';

export type RecipeSlug =
  | 'command-palette'
  | 'cinematic-wordmark'
  | 'motion-primitives'
  | 'admin-surface-patterns'
  | 'loading-system'
  | 'tactical-3d-canvas'
  | 'parallax-depth-stage'
  | 'theme-view-transition'
  | 'editorial-overlays'
  | 'ai-agent-surface'
  | 'tactile-controls'
  | 'adaptive-bento-grid'
  | 'footer-architectures'
  | 'navigation-chrome'
  | 'feedback-primitives'
  | 'accessible-combobox'
  | 'admin-data-table'
  | 'tabs-and-accordion'
  | 'bottom-sheet'
  | 'form-validation-kit'
  | 'auth-and-settings-flow'
  | 'pricing-and-booking-trust'
  | 'onboarding-and-async-states'
  | 'upload-and-media-dropzone'
  | 'responsive-app-shell'
  | 'kpi-and-sparkline-telemetry'
  | 'ai-approval-and-diff-review'
  | 'faceted-filter-and-wizard'
  | 'ai-prompt-composer'
  | 'billing-and-quota-plans'
  | 'split-pane-triage-inspector'
  | 'async-lifecycle-data-view'
  | 'progressive-booking-and-form-flow'
  | 'accessible-chart-and-telemetry'
  | 'accessible-kanban-and-board';

export type AestheticArchetypeId =
  | 'swiss-editorial'
  | 'neo-brutalist'
  | 'warm-organic'
  | 'spatial-bento'
  | 'high-craft-monochrome'
  | 'kinetic-typographic';

export type RecipeCategory =
  | 'All'
  | 'AI & Agent'
  | 'Controls'
  | 'Motion & 3D'
  | 'Editorial & Ops';

export interface RecipesCopy {
  page: {
    eyebrow: string;
    title: string;
    subtitle: string;
    jumpLabel: string;
    viewSource: string;
    hideSource: string;
    copySource: string;
    copiedSource: string;
    copyPrompt: string;
    copiedPrompt: string;
    sourceFileLabel: string;
    interactiveLabel: string;
    searchPlaceholder: string;
    allCategory: string;
    emptyFilter: string;
    clearFilters: string;
    showingLabel: string;
    archetypeLabel: string;
    frameworkLabel: string;
    viewportLabel: string;
    viewportFull: string;
    viewportTablet: string;
    viewportMobile: string;
    copyCode: string;
    copyRegistry: string;
    copiedRegistry: string;
    openRegistryJson: string;
    dependenciesLabel: string;
    zeroDepsLabel: string;
  };
  archetypes: Record<AestheticArchetypeId, string>;
  categories: Record<Exclude<RecipeCategory, 'All'>, string>;
  blocksSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    depsLabel: string;
    copyCliLabel: string;
    copiedCliLabel: string;
    openJsonLabel: string;
    previewLabel: string;
    sourceLabel: string;
    hideSourceLabel: string;
    copyCodeLabel: string;
    copiedCodeLabel: string;
    copyPromptLabel: string;
    copiedPromptLabel: string;
    viewportFull: string;
    viewportTablet: string;
    viewportMobile: string;
  };
  sections: Record<
    RecipeSlug,
    {
      index: string;
      tabLabel: string;
      title: string;
      summary: string;
    }
  >;
  commandPalette: {
    triggerLabel: string;
    shortcutHint: string;
    inlineSearchLabel: string;
    placeholder: string;
    tryHint: string;
    sampleChips: Array<{ label: string; query: string }>;
    emptyMessage: string;
    lastExecuted: string;
    dialogTitle: string;
    closeLabel: string;
  };
  cinematicWordmark: {
    inputLabel: string;
    inputPlaceholder: string;
    presetNote: string;
    layerBadges: [string, string, string, string];
  };
  motionPrimitives: {
    pointerNote: string;
    spotlightTitle: string;
    tiltTitle: string;
    tiltBody: string;
    magneticLabel: string;
    magneticClicks: string;
    copySnippetLabel: string;
    copySnippetButton: string;
    borderBeamBody: string;
    borderBeamOn: string;
    borderBeamOff: string;
  };
  tactical3d: {
    pulsePrimary: string;
    pulseSecondary: string;
    nodesLabel: string;
    pulsesLabel: string;
    runtimeNote: string;
  };
  parallaxStage: {
    progressLabel: string;
    reducedOn: string;
    reducedOff: string;
    resetLabel: string;
    stageEyebrow: string;
    stageTitle: string;
    stageBody: string;
  };
  themeTransition: {
    toggleLabel: string;
    darkLabel: string;
    lightLabel: string;
    previewTitle: string;
    previewBody: string;
  };
  editorialOverlays: {
    openPreviewLabel: string;
    dismissHint: string;
    dialogTitle: string;
    dialogSubtitle: string;
    dialogBody: string;
    closeLabel: string;
  };
  adminSurface: {
    headerTitle: string;
    headerSubtitle: string;
    headerBadge: string;
    newDeployment: string;
    resetDemo: string;
    stats: {
      revenueLabel: string;
      revenueDelta: string;
      latencyLabel: string;
      latencyDelta: string;
      activeLabel: string;
      activeDelta: string;
    };
    tableTitle: string;
    inlineEditHint: string;
    columns: {
      order: string;
      customer: string;
      tier: string;
      region: string;
      amount: string;
      actions: string;
    };
    regions: string[];
    tiers: string[];
    popoverLabel: string;
    popoverHint: string;
    unsavedChanges: string;
    discard: string;
    save: string;
    saving: string;
    savedToast: string;
    modalTitle: string;
    modalSubtitle: string;
    fieldOrderName: string;
    fieldCustomer: string;
    fieldAmount: string;
    fieldTier: string;
    fieldRegion: string;
    moreOptions: string;
    fieldNotes: string;
    createAction: string;
    cancelAction: string;
    clearAllAction: string;
    confirmTitle: string;
    confirmBody: string;
    confirmDanger: string;
    emptyTitle: string;
    emptyDescription: string;
    emptyRestore: string;
  };
  loadingSystem: {
    splashTitle: string;
    splashLabel: string;
    topProgressLabel: string;
    topProgressOn: string;
    topProgressOff: string;
    spinnerLabel: string;
    aiThinkingLabel: string;
    aiThinkingText: string;
    skeletonTitle: string;
    toggleSkeletonLoading: string;
    toggleSkeletonLoaded: string;
    loadedCardTitle: string;
    loadedCardMetric: string;
    loadedCardBody: string;
    compositorNote: string;
  };
}

export const RECIPES_COPY: Record<Locale, RecipesCopy> = {
  en: {
    page: {
      eyebrow: 'AI Design Workbench',
      title: 'Component Recipes',
      subtitle:
        'Live, production-grade reference primitives for Precision Lab UI. Filter by category, test keyboard and pointer ergonomics, and copy TSX or agent prompts.',
      jumpLabel: 'Jump to recipe',
      viewSource: 'View source',
      hideSource: 'Hide source',
      copySource: 'Copy TSX',
      copiedSource: 'Copied',
      copyPrompt: 'Copy for Claude / Codex',
      copiedPrompt: 'Prompt copied',
      sourceFileLabel: 'Source',
      interactiveLabel: 'Live Demo',
      searchPlaceholder: 'Search recipes (e.g. bento, streaming, dialog)...',
      allCategory: 'All',
      emptyFilter: 'No recipes match the current filter.',
      clearFilters: 'Reset filters',
      showingLabel: 'Showing',
      archetypeLabel: 'Live Aesthetic Archetype',
      frameworkLabel: 'Target Framework',
      viewportLabel: 'Stage Width',
      viewportFull: 'Full',
      viewportTablet: '768px',
      viewportMobile: '375px',
      copyCode: 'Copy Code',
      copyRegistry: 'Copy Registry CLI',
      copiedRegistry: 'Registry Copied',
      openRegistryJson: 'Open Registry JSON',
      dependenciesLabel: 'Dependencies',
      zeroDepsLabel: 'Zero external deps',
    },
    archetypes: {
      'swiss-editorial': 'Swiss Editorial',
      'neo-brutalist': 'Neo-Brutalist',
      'warm-organic': 'Warm Organic',
      'spatial-bento': 'Spatial Bento',
      'high-craft-monochrome': 'High-Craft Monochrome',
      'kinetic-typographic': 'Kinetic Typographic',
    },
    categories: {
      'AI & Agent': 'AI & Agent',
      Controls: 'Controls',
      'Motion & 3D': 'Motion & 3D',
      'Editorial & Ops': 'Editorial & Ops',
    },
    sections: {
      'command-palette': {
        index: '01',
        tabLabel: 'Command Palette',
        title: 'Native <dialog> Command Palette',
        summary:
          'Top-layer modal with @starting-style transitions, diacritic-insensitive Vietnamese + English search, and global Cmd/Ctrl+K support.',
      },
      'cinematic-wordmark': {
        index: '02',
        tabLabel: 'Cinematic Wordmark',
        title: '4-Layer Optical Spotlight Wordmark',
        summary:
          'Viewport-gated rAF spotlight reacting to active brand preset, dark/light polarity, and pointer coordinates with reduced-motion fallback.',
      },
      'motion-primitives': {
        index: '03',
        tabLabel: 'Motion Primitives',
        title: 'Tactile Pointer & Spring Primitives',
        summary:
          'SpotlightGrid, Tilt3DCard, MagneticButton, and CopyMorphButton gated behind (hover: hover) and prefers-reduced-motion: no-preference.',
      },
      'admin-surface-patterns': {
        index: '04',
        tabLabel: 'Admin Surface',
        title: 'Object-First Admin Ops Workspace',
        summary:
          'Inline Rung 1-3 edit affordances, tabular-nums VND metrics, dirty-state StickySaveBar, AdminModal, ConfirmDialog, and AdminEmptyState.',
      },
      'loading-system': {
        index: '05',
        tabLabel: 'Loading System',
        title: 'Compositor-Only 3-Tier Loading System',
        summary:
          'BrandLogoSplash, BrandTopProgress, BrandSpinner, AiThinkingLoader, and ContextualSkeletons animated exclusively with transform and opacity.',
      },
      'tactical-3d-canvas': {
        index: '06',
        tabLabel: 'Tactical 3D Canvas',
        title: 'Zero-WebGL 3D Fibonacci Lattice',
        summary:
          'Typed-array 26-node 3D projection on Canvas 2D with useCanvasLoop (IntersectionObserver, tab visibility, coarse-pointer DPR cap) and telemetry pulses.',
      },
      'parallax-depth-stage': {
        index: '07',
        tabLabel: '2.5D Parallax',
        title: 'Multi-Layer 2.5D Parallax Depth Stage',
        summary:
          'Three compositor-only depth planes driven by scroll progress and fine-pointer parallax, with deterministic QA overrides and reduced-motion static lock.',
      },
      'theme-view-transition': {
        index: '08',
        tabLabel: 'Theme Transition',
        title: 'Circular View Transition & Morph Toggle',
        summary:
          'Single-SVG sun-to-moon morph button triggering document.startViewTransition circular clipPath ripple while syncing <meta name="color-scheme">.',
      },
      'editorial-overlays': {
        index: '09',
        tabLabel: 'Editorial Overlays',
        title: 'Light-Dismiss <dialog> & Monolith Footer',
        summary:
          'Native top-layer QuickPreviewDialog with closedby="any" + pointerdown fallback, @starting-style transitions, and collapsible $ tree sitemap.',
      },
      'ai-agent-surface': {
        index: '10',
        tabLabel: 'AI Agent Surface',
        title: 'Streaming AI Agent & Citation Surface',
        summary:
          'Streaming response toggle, collapsible thinking trace with tabular-nums latency, MCP tool-call status pills, and interactive citation chips.',
      },
      'tactile-controls': {
        index: '11',
        tabLabel: 'Tactile Controls',
        title: 'Compositor Segmented Control & Switch',
        summary:
          '44px-safe segmented control, tabular-nums confidence meter, accessible role="switch", and one-click token copy feedback pill.',
      },
      'adaptive-bento-grid': {
        index: '12',
        tabLabel: 'Adaptive Bento',
        title: 'Asymmetric Responsive Bento Matrix',
        summary:
          'Mobile-safe asymmetric Bento grid collapsing cleanly to single-column at 375px with interactive cell inspection.',
      },
      'footer-architectures': {
        index: '13',
        tabLabel: 'Footer Archetypes',
        title: '5-Archetype Footer & StatusPill',
        summary:
          'Purpose-matched footer archetypes (SaaS, Dev/Docs, Editorial, Minimal, Commerce) paired with single-mount StatusPill health telemetry.',
      },
      'navigation-chrome': {
        index: '14',
        tabLabel: 'Navigation Chrome',
        title: 'WCAG AA Navigation & Recovery Chrome',
        summary:
          'SkipToContent, BackToTop, Breadcrumbs, ScrollSpyToc with aria-current="location", and tabular-nums Pagination.',
      },
      'feedback-primitives': {
        index: '15',
        tabLabel: 'Feedback Kit',
        title: 'Non-Blocking Feedback & Micro-Overlays',
        summary:
          'ToastProvider/ToastRegion (aria-live="polite"), Popover, CopyCodeButton, and EmptyState with >=44px targets and zero emojis.',
      },
      'accessible-combobox': {
        index: '16',
        tabLabel: 'Combobox',
        title: 'WAI-ARIA 1.2 Accessible Combobox',
        summary:
          'Autocomplete combobox with ArrowUp/ArrowDown navigation, IME-safe Enter/Escape, order-preserving clear, and 44px option rows.',
      },
      'admin-data-table': {
        index: '17',
        tabLabel: 'Data Table',
        title: '1px Hairline Admin Data Table',
        summary:
          'Sortable columns (aria-sort), IME-safe filter, indeterminate row selection, tabular-nums metrics, and md:hidden mobile card stack.',
      },
      'tabs-and-accordion': {
        index: '18',
        tabLabel: 'Tabs & Accordion',
        title: 'Roving-Tabindex Tabs & Accordion',
        summary:
          'WAI-ARIA tablist with Arrow/Home/End keyboard navigation paired with reduced-motion-guarded grid-row Accordion disclosure.',
      },
      'bottom-sheet': {
        index: '19',
        tabLabel: 'Bottom Sheet',
        title: 'Mobile-First <dialog> Bottom Sheet',
        summary:
          'Top-layer <dialog closedby="any"> with max-h-[85dvh], overscroll-contain, safe-area footer, and visualViewport keyboard padding.',
      },
      'form-validation-kit': {
        index: '20',
        tabLabel: 'Form Validation',
        title: 'Accessible Form & Alert Kit',
        summary:
          'FormField with aria-describedby inline errors, 44px Checkbox/RadioGroup rows, AlertBanner, and ConfirmAlertDialog.',
      },
      'auth-and-settings-flow': {
        index: '21',
        tabLabel: 'Auth & Settings',
        title: 'Auth & Account Settings Flow',
        summary:
          'AuthSignInCard (44px password reveal, Passkey/Magic-Link, role="alert"), 6-digit OtpVerificationCard, and AccountApiKeySettings.',
      },
      'pricing-and-booking-trust': {
        index: '22',
        tabLabel: 'Pricing & Booking',
        title: 'Pricing & Booking Trust',
        summary:
          'Asymmetric 3-tier PricingTierMatrix with radiogroup billing toggle and BookingCheckoutTrustCard with 44px slots and VietQR trust footer.',
      },
      'onboarding-and-async-states': {
        index: '23',
        tabLabel: 'Onboarding & Async',
        title: 'Onboarding & Async States',
        summary:
          'OnboardingChecklistCard with role="progressbar" and tabular-nums counter plus AsyncSurfaceState for empty, error, offline, and restricted states.',
      },
      'upload-and-media-dropzone': {
        index: '24',
        tabLabel: 'Upload Dropzone',
        title: 'Upload & Media Dropzone',
        summary:
          'Accessible FileUploadDropzone built on a real sr-only file input, 44px browse button, role="alert" MIME/size validation, and upload progress bars.',
      },
      'responsive-app-shell': {
        index: '25',
        tabLabel: 'App Shell',
        title: 'Responsive App Shell',
        summary:
          'Sticky SaaS workspace shell with overflow-x-clip, collapsible left/right rails, native <dialog> mobile drawer, IME-safe search, and 4-state canvas.',
      },
      'kpi-and-sparkline-telemetry': {
        index: '26',
        tabLabel: 'KPI Telemetry',
        title: 'KPI & Sparkline Telemetry',
        summary:
          'Zero-dependency SVG sparkline, tabular-nums TrendDeltaPill, ComparisonMeterList, and .sr-only data table fallback with 44px timeframe filters.',
      },
      'ai-approval-and-diff-review': {
        index: '27',
        tabLabel: 'AI Approval & Diff',
        title: 'AI Approval & Diff Review',
        summary:
          'Human-in-the-loop AI proposal card with unified/split semantic diff (+/- markers), risk level pill, input-safe A/R/E shortcuts, and rollback bar.',
      },
      'faceted-filter-and-wizard': {
        index: '28',
        tabLabel: 'Filter & Wizard',
        title: 'Faceted Filter & Multi-Step Wizard',
        summary:
          'IME-safe FacetedFilterToolbar with aria-pressed pills and tabular-nums count, paired with a validated MultiStepWizard and safe-area footer.',
      },
      'ai-prompt-composer': {
        index: '29',
        tabLabel: 'AI Composer',
        title: 'AI Prompt Composer',
        summary:
          'Multimodal AI prompt bar with IME-safe Enter, attachment chips, model/reasoning selector, slash quick-prompt pills, and tabular-nums context budget meter.',
      },
      'billing-and-quota-plans': {
        index: '30',
        tabLabel: 'Billing & Quota',
        title: 'Billing & Quota Plans',
        summary:
          'Monthly/annual billing cycle switcher, role="meter" usage quota bars, 3 plan tier cards, native <dialog> confirmation, and overflow-x-auto invoice table.',
      },
      'split-pane-triage-inspector': {
        index: '31',
        tabLabel: 'Triage Inspector',
        title: 'Split-Pane Triage Inspector',
        summary:
          'Filterable operational queue with roving keyboard selection, sticky desktop inspector, ready/loading/empty/error states, and mobile native <dialog> detail sheet.',
      },
      'async-lifecycle-data-view': {
        index: '32',
        tabLabel: 'Async Lifecycle',
        title: 'Async Lifecycle Data View',
        summary:
          'Complete 4-state async telemetry view with aria-busy skeleton, first-run vs zero-match empty states, role="alert" retry with stale-snapshot toggle, and filterable table.',
      },
      'progressive-booking-and-form-flow': {
        index: '33',
        tabLabel: 'Progressive Booking',
        title: 'Progressive Booking & Form Flow',
        summary:
          '3-step progressive booking & onboarding stepper with >=44px touch targets, text-base md:text-sm IME-safe inputs, autoComplete, aria-invalid validation, and double-submit confirmation guard.',
      },
      'accessible-chart-and-telemetry': {
        index: '34',
        tabLabel: 'Accessible Chart',
        title: 'Accessible Chart & Telemetry',
        summary:
          'Multi-series SVG time-series chart with role="img", <title>, timeframe and series toggles, keyboard point navigation (ArrowLeft/ArrowRight), non-clipping readout bar, and toggleable overflow-x-auto data table.',
      },
      'accessible-kanban-and-board': {
        index: '35',
        tabLabel: 'Accessible Kanban',
        title: 'Accessible Kanban & Board',
        summary:
          'Mobile-first responsive Kanban board with Space/Enter grab-drop, Arrow key movement, >=44px touch Move buttons, IME-safe quick-add, and optimistic rollback on simulated API failure.',
      },
    },
    blocksSection: {
      eyebrow: 'Full-Page Blueprints (5 registry:block)',
      title: 'Full-Page Registry Blocks',
      subtitle: 'Install multi-recipe page architectures in one shadcn CLI command with resolved registryDependencies and framework variants.',
      depsLabel: 'Composed recipes',
      copyCliLabel: 'Copy npx shadcn add',
      copiedCliLabel: 'Copied',
      openJsonLabel: 'Open block JSON',
      previewLabel: 'Interactive Stage Preview',
      sourceLabel: 'Inspect Source & Prompt',
      hideSourceLabel: 'Hide Source',
      copyCodeLabel: 'Copy Framework Code',
      copiedCodeLabel: 'Code Copied',
      copyPromptLabel: 'Copy Agent Prompt',
      copiedPromptLabel: 'Prompt Copied',
      viewportFull: 'Full (100%)',
      viewportTablet: 'Tablet (768px)',
      viewportMobile: 'Mobile (375px)',
    },
    commandPalette: {
      triggerLabel: 'Open Recipe Palette',
      shortcutHint: 'Global Cmd/Ctrl+K opens header palette',
      inlineSearchLabel: 'Live bilingual accent-insensitive filter',
      placeholder: 'Try "audit", "preset", "tokens", or "dark"...',
      tryHint: 'Quick queries:',
      sampleChips: [
        { label: 'audit', query: 'audit' },
        { label: 'preset', query: 'preset' },
        { label: 'tokens', query: 'tokens' },
        { label: 'dark', query: 'dark' },
      ],
      emptyMessage: 'No matching commands found.',
      lastExecuted: 'Last triggered:',
      dialogTitle: 'Recipe Command Palette',
      closeLabel: 'Close dialog',
    },
    cinematicWordmark: {
      inputLabel: 'Customize wordmark text',
      inputPlaceholder: 'PRECISION',
      presetNote: 'Reflects active header preset and dark/light polarity in real time.',
      layerBadges: [
        'L1 Base Ink',
        'L2 Ambient Wash',
        'L3 Optical Torchlight',
        'L4 Specular Sweep',
      ],
    },
    motionPrimitives: {
      pointerNote:
        'Pointer effects activate only on (hover: hover) with (pointer: fine) and prefers-reduced-motion: no-preference.',
      spotlightTitle: 'SpotlightGrid + Tilt3DCard',
      tiltTitle: 'Independent translate & 3D perspective',
      tiltBody:
        'Hover lift uses CSS translate so it composes cleanly with perspective(1000px) rotateX/Y.',
      magneticLabel: 'Magnetic Pull',
      magneticClicks: 'Activations:',
      copySnippetLabel: 'CopyMorphButton',
      copySnippetButton: 'Copy CLI',
      borderBeamBody:
        'GPU-animated @property --beam-angle conic-gradient 1px border spin; collapses to static gradient under reduced motion.',
      borderBeamOn: 'Beam: Active',
      borderBeamOff: 'Beam: Paused',
    },
    tactical3d: {
      pulsePrimary: 'Emit Primary Pulse',
      pulseSecondary: 'Emit Secondary Pulse',
      nodesLabel: '26 Fibonacci Nodes (TypedArray)',
      pulsesLabel: 'Pulses',
      runtimeNote: 'useCanvasLoop: IO + visibility + DPR <= 1.5 coarse',
    },
    parallaxStage: {
      progressLabel: 'Scroll Progress',
      reducedOn: 'Reduced Motion: ON',
      reducedOff: 'Reduced Motion: OFF',
      resetLabel: 'Reset',
      stageEyebrow: '2.5D DEPTH STAGE',
      stageTitle: 'Compositor Parallax',
      stageBody: 'Scene, midground, title, and near planes translate3d independently.',
    },
    themeTransition: {
      toggleLabel: 'Toggle Polarity Ripple',
      darkLabel: 'Obsidian Dark (#09090B)',
      lightLabel: 'Crisp Light (#FFFFFF)',
      previewTitle: 'Synchronized Polarity Surface',
      previewBody: 'Updates root.style.colorScheme and <meta name="color-scheme"> inside startViewTransition.',
    },
    editorialOverlays: {
      openPreviewLabel: 'Open QuickPreview <dialog>',
      dismissHint: 'Esc or tap backdrop to light-dismiss',
      dialogTitle: 'QuickPreviewDialog (Top-Layer)',
      dialogSubtitle: 'Native <dialog> with overscroll-behavior: contain',
      dialogBody:
        'Uses showModal(), closedby="any" for Chromium/Firefox, and an onPointerDown backdrop check for Safari without mutating body overflow.',
      closeLabel: 'Close preview',
    },
    adminSurface: {
      headerTitle: 'Order & Deployment Ops',
      headerSubtitle:
        'Object-first workspace: click any customer name to edit inline, adjust tier/region, or create a new deployment.',
      headerBadge: 'PROD-VN-01',
      newDeployment: 'New Order',
      resetDemo: 'Restore Defaults',
      stats: {
        revenueLabel: 'Monthly Recurring (VND)',
        revenueDelta: '+14.2%',
        latencyLabel: 'Edge P95 Latency',
        latencyDelta: '-8ms',
        activeLabel: 'Active Deployments',
        activeDelta: '99.94%',
      },
      tableTitle: 'Active Orders',
      inlineEditHint: 'Click name to edit (Enter saves, Esc reverts)',
      columns: {
        order: 'ID',
        customer: 'Customer',
        tier: 'Tier',
        region: 'Region & SLA',
        amount: 'Amount (VND)',
        actions: 'Actions',
      },
      regions: ['HAN-01', 'SGN-02', 'SIN-01'],
      tiers: ['Starter', 'Growth', 'Enterprise'],
      popoverLabel: 'Config',
      popoverHint: 'Rung 3 Popover Composite',
      unsavedChanges: 'Unsaved changes in order workspace',
      discard: 'Discard',
      save: 'Save changes',
      saving: 'Saving...',
      savedToast: 'Changes saved to workspace state.',
      modalTitle: 'Create Order Deployment',
      modalSubtitle: 'Single-column form capped at 6 visible fields.',
      fieldOrderName: 'Order Reference',
      fieldCustomer: 'Customer Name',
      fieldAmount: 'Amount (VND)',
      fieldTier: 'Plan Tier',
      fieldRegion: 'Edge Region',
      moreOptions: 'More options',
      fieldNotes: 'Deployment Notes',
      createAction: 'Create Order',
      cancelAction: 'Cancel',
      clearAllAction: 'Clear All',
      confirmTitle: 'Clear all orders?',
      confirmBody:
        'This switches the workspace to AdminEmptyState so you can inspect the empty-state contract. You can restore defaults immediately.',
      confirmDanger: 'Clear Orders',
      emptyTitle: 'No active deployments',
      emptyDescription:
        'All orders have been cleared. Restore sample records or create a new deployment.',
      emptyRestore: 'Restore Sample Orders',
    },
    loadingSystem: {
      splashTitle: 'Tier 1 — BrandLogoSplash (Contained Stage)',
      splashLabel: 'Initializing Precision Lab',
      topProgressLabel: 'Tier 2 — BrandTopProgress (Viewport Top Bar)',
      topProgressOn: 'Active: Bar Sweeping',
      topProgressOff: 'Trigger Top Progress',
      spinnerLabel: 'Tier 2 — BrandSpinner',
      aiThinkingLabel: 'Tier 2 — AiThinkingLoader',
      aiThinkingText: 'Analyzing tokens',
      skeletonTitle: 'Tier 3 — ContextualSkeletons (Zero CLS)',
      toggleSkeletonLoading: 'Show Skeletons',
      toggleSkeletonLoaded: 'Show Loaded Card',
      loadedCardTitle: 'Edge Worker Bundle',
      loadedCardMetric: '42.8 kB',
      loadedCardBody: 'Gzipped SSR + client hydration payload verified.',
      compositorNote:
        'All animations use compositor-only transform & opacity and collapse under prefers-reduced-motion: reduce.',
    },
  },
  vi: {
    page: {
      eyebrow: 'Bàn thử nghiệm thiết kế AI',
      title: 'Mẫu thành phần (Recipes)',
      subtitle:
        'Các thành phần chuẩn sản xuất của Precision Lab UI. Lọc theo nhóm, kiểm tra thao tác bàn phím/con trỏ và sao chép mã TSX hoặc prompt cho AI.',
      jumpLabel: 'Chuyển nhanh tới mẫu',
      viewSource: 'Xem mã nguồn',
      hideSource: 'Ẩn mã nguồn',
      copySource: 'Sao chép TSX',
      copiedSource: 'Đã sao chép',
      copyPrompt: 'Chép cho Claude / Codex',
      copiedPrompt: 'Đã chép prompt',
      sourceFileLabel: 'Tệp nguồn',
      interactiveLabel: 'Thử nghiệm trực tiếp',
      searchPlaceholder: 'Tìm mẫu thành phần (ví dụ: bento, streaming, bảng lệnh)...',
      allCategory: 'Tất cả',
      emptyFilter: 'Không có mẫu nào khớp với bộ lọc hiện tại.',
      clearFilters: 'Đặt lại bộ lọc',
      showingLabel: 'Đang hiển thị',
      archetypeLabel: 'Nguyên mẫu Thẩm mỹ Trực tiếp',
      frameworkLabel: 'Framework Mục tiêu',
      viewportLabel: 'Chiều rộng Sân khấu',
      viewportFull: 'Đầy đủ',
      viewportTablet: '768px',
      viewportMobile: '375px',
      copyCode: 'Sao chép Mã',
      copyRegistry: 'Sao chép Registry CLI',
      copiedRegistry: 'Đã chép Registry',
      openRegistryJson: 'Mở Registry JSON',
      dependenciesLabel: 'Phụ thuộc',
      zeroDepsLabel: 'Không có phụ thuộc ngoài',
    },
    archetypes: {
      'swiss-editorial': 'Swiss Editorial',
      'neo-brutalist': 'Neo-Brutalist',
      'warm-organic': 'Warm Organic',
      'spatial-bento': 'Spatial Bento',
      'high-craft-monochrome': 'Đơn sắc Tinh xảo',
      'kinetic-typographic': 'Typography Động',
    },
    categories: {
      'AI & Agent': 'AI & Agent',
      Controls: 'Điều khiển',
      'Motion & 3D': 'Chuyển động & 3D',
      'Editorial & Ops': 'Biên tập & Vận hành',
    },
    sections: {
      'command-palette': {
        index: '01',
        tabLabel: 'Bảng lệnh',
        title: 'Bảng lệnh <dialog> gốc (Command Palette)',
        summary:
          'Hộp thoại lớp trên cùng với hiệu ứng @starting-style, tìm kiếm tiếng Việt không dấu + tiếng Anh và phím tắt Cmd/Ctrl+K.',
      },
      'cinematic-wordmark': {
        index: '02',
        tabLabel: 'Chữ nổi 4 lớp',
        title: 'Cinematic Wordmark 4 lớp quang học',
        summary:
          'Đèn quét rAF chỉ chạy khi nằm trong khung nhìn, tự đồng bộ bảng màu preset, chế độ sáng/tối và tôn trọng giảm chuyển động.',
      },
      'motion-primitives': {
        index: '03',
        tabLabel: 'Chuyển động',
        title: 'Thành phần chuyển động & con trỏ',
        summary:
          'SpotlightGrid, Tilt3DCard, MagneticButton và CopyMorphButton chỉ kích hoạt trên (hover: hover) và prefers-reduced-motion: no-preference.',
      },
      'admin-surface-patterns': {
        index: '04',
        tabLabel: 'Giao diện Admin',
        title: 'Không gian vận hành Admin theo đối tượng',
        summary:
          'Chỉnh sửa trực tiếp bậc 1-3, số liệu VND tabular-nums, thanh StickySaveBar, AdminModal, ConfirmDialog và AdminEmptyState.',
      },
      'loading-system': {
        index: '05',
        tabLabel: 'Hệ thống tải',
        title: 'Hệ thống tải 3 tầng chỉ dùng Compositor',
        summary:
          'BrandLogoSplash, BrandTopProgress, BrandSpinner, AiThinkingLoader và ContextualSkeletons chỉ dùng transform và opacity.',
      },
      'tactical-3d-canvas': {
        index: '06',
        tabLabel: 'Canvas 3D',
        title: 'Lưới Fibonacci 3D không cần WebGL',
        summary:
          'Chiếu 3D 26 nút bằng TypedArray trên Canvas 2D với useCanvasLoop (IntersectionObserver, tab ẩn, giới hạn DPR) và xung telemetry.',
      },
      'parallax-depth-stage': {
        index: '07',
        tabLabel: 'Chiều sâu 2.5D',
        title: 'Sân khấu Parallax 2.5D đa tầng',
        summary:
          'Ba tầng chiều sâu chỉ dùng compositor theo tiến trình cuộn và con trỏ, hỗ trợ ghi đè QA và khóa tĩnh khi giảm chuyển động.',
      },
      'theme-view-transition': {
        index: '08',
        tabLabel: 'Chuyển giao diện',
        title: 'Chuyển giao diện gợn sóng & Nút biến hình',
        summary:
          'Nút SVG đơn biến hình mặt trời/mặt trăng kích hoạt document.startViewTransition clipPath tròn và đồng bộ <meta name="color-scheme">.',
      },
      'editorial-overlays': {
        index: '09',
        tabLabel: 'Hộp thoại lớp trên',
        title: 'Hộp thoại <dialog> & Chân trang Monolith',
        summary:
          'QuickPreviewDialog lớp trên cùng với closedby="any" + pointerdown, hiệu ứng @starting-style và cây tuyến đường $ tree thu gọn.',
      },
      'ai-agent-surface': {
        index: '10',
        tabLabel: 'Giao diện AI Agent',
        title: 'Bề mặt AI Streaming & Trích dẫn nguồn',
        summary:
          'Nút bật/tắt streaming, nhật ký suy luận thu gọn với thời gian tabular-nums, thẻ trạng thái tool MCP và nút trích dẫn tương tác.',
      },
      'tactile-controls': {
        index: '11',
        tabLabel: 'Điều khiển xúc giác',
        title: 'Segmented Control & Công tắc chuẩn Compositor',
        summary:
          'Bộ chọn phân đoạn 44px, thước đo độ tin cậy tabular-nums, công tắc role="switch" và nút chép token phản hồi tức thì.',
      },
      'adaptive-bento-grid': {
        index: '12',
        tabLabel: 'Lưới Bento thích ứng',
        title: 'Ma trận Bento bất đối xứng đa thiết bị',
        summary:
          'Lưới Bento bất đối xứng tự động thu gọn về 1 cột ở 375px với thanh xem chi tiết từng ô.',
      },
      'footer-architectures': {
        index: '13',
        tabLabel: 'Kiến trúc Footer',
        title: '5 Kiến Trúc Footer & StatusPill',
        summary:
          'Năm mẫu footer theo mục đích (SaaS, Dev/Docs, Editorial, Minimal, Commerce) đi kèm StatusPill probe một lần khi mount.',
      },
      'navigation-chrome': {
        index: '14',
        tabLabel: 'Điều hướng Chrome',
        title: 'Điều Hướng & Khôi Phục Chuẩn WCAG AA',
        summary:
          'SkipToContent, BackToTop, Breadcrumbs, ScrollSpyToc với aria-current="location" và Pagination tabular-nums.',
      },
      'feedback-primitives': {
        index: '15',
        tabLabel: 'Bộ Phản Hồi',
        title: 'Phản Hồi Không Chặn & Micro-Overlay',
        summary:
          'ToastProvider/ToastRegion (aria-live="polite"), Popover, CopyCodeButton và EmptyState đạt chuẩn 44px, không emoji.',
      },
      'accessible-combobox': {
        index: '16',
        tabLabel: 'Combobox',
        title: 'Combobox Chuẩn WAI-ARIA 1.2',
        summary:
          'Tự động gợi ý với phím Lên/Xuống, Enter/Esc an toàn IME, nút xóa giữ nguyên thứ tự và hàng tùy chọn 44px.',
      },
      'admin-data-table': {
        index: '17',
        tabLabel: 'Bảng Dữ Liệu',
        title: 'Bảng Dữ Liệu Admin Viền 1px',
        summary:
          'Cột sắp xếp (aria-sort), bộ lọc an toàn IME, chọn hàng indeterminate, số tabular-nums và thẻ xếp chồng di động.',
      },
      'tabs-and-accordion': {
        index: '18',
        tabLabel: 'Tabs & Accordion',
        title: 'Tabs Roving-Tabindex & Accordion',
        summary:
          'Tablist WAI-ARIA điều hướng phím mũi tên/Home/End kết hợp Accordion co giãn lưới an toàn prefers-reduced-motion.',
      },
      'bottom-sheet': {
        index: '19',
        tabLabel: 'Bottom Sheet',
        title: 'Bottom Sheet Di Động Trên <dialog>',
        summary:
          'Thẻ <dialog closedby="any"> với max-h-[85dvh], overscroll-contain, safe-area và đệm bàn phím visualViewport.',
      },
      'form-validation-kit': {
        index: '20',
        tabLabel: 'Kiểm Định Form',
        title: 'Bộ Kiểm Định Biểu Mẫu & Cảnh Báo',
        summary:
          'FormField gắn lỗi qua aria-describedby, hàng Checkbox/RadioGroup 44px, AlertBanner và ConfirmAlertDialog.',
      },
      'auth-and-settings-flow': {
        index: '21',
        tabLabel: 'Xác Thực & Cài Đặt',
        title: 'Luồng Xác Thực & Cài Đặt Tài Khoản',
        summary:
          'AuthSignInCard (nút ẩn/hiện mật khẩu 44px, Passkey/Magic-Link, role="alert"), OtpVerificationCard 6 chữ số và AccountApiKeySettings.',
      },
      'pricing-and-booking-trust': {
        index: '22',
        tabLabel: 'Bảng Giá & Đặt Lịch',
        title: 'Bảng Giá & Đặt Lịch Tin Cậy',
        summary:
          'PricingTierMatrix 3 cột bất đối xứng với công tắc radiogroup và BookingCheckoutTrustCard kèm khung giờ 44px và chân trang VietQR.',
      },
      'onboarding-and-async-states': {
        index: '23',
        tabLabel: 'Onboarding & Bất Đồng Bộ',
        title: 'Onboarding & Trạng Thái Bất Đồng Bộ',
        summary:
          'OnboardingChecklistCard với role="progressbar" và bộ đếm tabular-nums cùng AsyncSurfaceState cho trạng thái rỗng, lỗi, ngoại tuyến và hạn chế quyền.',
      },
      'upload-and-media-dropzone': {
        index: '24',
        tabLabel: 'Tải Tệp & Dropzone',
        title: 'Tải Tệp & Vùng Kéo Thả Media',
        summary:
          'FileUploadDropzone chuẩn tiếp cận với input file thật sr-only, nút chọn tệp 44px, thông báo lỗi MIME/dung lượng role="alert" và thanh tiến trình.',
      },
      'responsive-app-shell': {
        index: '25',
        tabLabel: 'Khung Ứng Dụng',
        title: 'Khung Ứng Dụng Đáp Ứng',
        summary:
          'Khung làm việc SaaS dùng overflow-x-clip cho thanh bên cố định, ngăn kéo dialog di động, tìm kiếm an toàn IME và vùng nội dung 4 trạng thái.',
      },
      'kpi-and-sparkline-telemetry': {
        index: '26',
        tabLabel: 'Chỉ Số KPI',
        title: 'Chỉ Số KPI & Biểu Đồ Sparkline',
        summary:
          'Biểu đồ đường SVG không phụ thuộc thư viện, TrendDeltaPill dùng tabular-nums, thanh so sánh và bảng dữ liệu ẩn .sr-only kèm bộ lọc 44px.',
      },
      'ai-approval-and-diff-review': {
        index: '27',
        tabLabel: 'Duyệt AI & Diff',
        title: 'Phê Duyệt AI & Xem Diff Mã Nguồn',
        summary:
          'Thẻ kiểm duyệt đề xuất AI với chế độ xem diff gộp/tách đôi (+/-), nhãn mức độ rủi ro, phím tắt A/R/E an toàn ô nhập và thanh hoàn tác.',
      },
      'faceted-filter-and-wizard': {
        index: '28',
        tabLabel: 'Bộ Lọc & Wizard',
        title: 'Bộ Lọc Đa Tiêu Chí & Trình Hướng Dẫn Nhiều Bước',
        summary:
          'Thanh lọc an toàn IME với thẻ aria-pressed và bộ đếm tabular-nums, kết hợp trình hướng dẫn có kiểm tra hợp lệ và chân trang safe-area.',
      },
      'ai-prompt-composer': {
        index: '29',
        tabLabel: 'Soạn Prompt AI',
        title: 'Khung Soạn Prompt AI Đa Phương Thức',
        summary:
          'Thanh nhập prompt an toàn IME với thẻ đính kèm, bộ chọn mô hình/suy luận, lệnh gạch chéo nhanh và thanh đo ngân sách token tabular-nums.',
      },
      'billing-and-quota-plans': {
        index: '30',
        tabLabel: 'Gói & Hạn Mức',
        title: 'Quản Lý Gói Cước & Hạn Mức Sử Dụng',
        summary:
          'Bộ chuyển chu kỳ tháng/năm, thanh đo hạn mức role="meter", 3 thẻ gói cước, hộp thoại <dialog> xác nhận đổi gói và bảng hóa đơn overflow-x-auto.',
      },
      'split-pane-triage-inspector': {
        index: '31',
        tabLabel: 'Kiểm Tra Phân Loại',
        title: 'Trình Kiểm Tra Phân Loại Hai Khung',
        summary:
          'Hàng đợi lọc theo mức độ với điều hướng bàn phím, khung chi tiết cố định trên desktop, 4 trạng thái và hộp thoại <dialog> trên mobile.',
      },
      'async-lifecycle-data-view': {
        index: '32',
        tabLabel: 'Vòng Đời Bất Đồng Bộ',
        title: 'Bảng Dữ Liệu Vòng Đời Bất Đồng Bộ',
        summary:
          'Đầy đủ 4 trạng thái bất đồng bộ: khung xương aria-busy, rỗng lần đầu vs không khớp bộ lọc, cảnh báo lỗi role="alert" kèm bản lưu tạm và bảng lọc được.',
      },
      'progressive-booking-and-form-flow': {
        index: '33',
        tabLabel: 'Đặt Lịch Từng Bước',
        title: 'Luồng Đặt Lịch & Biểu Mẫu Từng Bước',
        summary:
          'Stepper đặt lịch 3 bước với vùng chạm >=44px, ô nhập text-base md:text-sm an toàn IME, autoComplete, xác thực aria-invalid và khóa gửi trùng lặp.',
      },
      'accessible-chart-and-telemetry': {
        index: '34',
        tabLabel: 'Biểu Đồ Telemetry',
        title: 'Biểu Đồ & Telemetry Tiếp Cận Được',
        summary:
          'Biểu đồ chuỗi thời gian SVG đa chuỗi với role="img", <title>, chuyển đổi khung thời gian, điều hướng điểm bằng bàn phím (ArrowLeft/ArrowRight), thanh đọc không cắt chữ và bảng dữ liệu chuyển đổi được.',
      },
      'accessible-kanban-and-board': {
        index: '35',
        tabLabel: 'Bảng Kanban',
        title: 'Bảng Kanban Tiếp Cận Được',
        summary:
          'Bảng Kanban đáp ứng đa thiết bị với Space/Enter nhấc-thả, điều hướng phím mũi tên, nút di chuyển chạm >=44px, thêm nhanh an toàn IME và hoàn tác lạc quan khi giả lập lỗi API.',
      },
    },
    blocksSection: {
      eyebrow: 'Bản Thiết Kế Toàn Trang (5 registry:block)',
      title: 'Khối Giao Diện Toàn Trang (Registry Blocks)',
      subtitle: 'Cài đặt kiến trúc toàn trang kết hợp nhiều mẫu chỉ với một lệnh shadcn CLI kèm registryDependencies đã phân giải.',
      depsLabel: 'Thành phần kết hợp',
      copyCliLabel: 'Sao chép npx shadcn add',
      copiedCliLabel: 'Đã sao chép',
      openJsonLabel: 'Mở JSON khối',
      previewLabel: 'Xem trước sân khấu tương tác',
      sourceLabel: 'Xem mã nguồn & Prompt',
      hideSourceLabel: 'Ẩn mã nguồn',
      copyCodeLabel: 'Sao chép mã Framework',
      copiedCodeLabel: 'Đã sao chép mã',
      copyPromptLabel: 'Sao chép Agent Prompt',
      copiedPromptLabel: 'Đã sao chép Prompt',
      viewportFull: 'Đầy đủ (100%)',
      viewportTablet: 'Máy tính bảng (768px)',
      viewportMobile: 'Di động (375px)',
    },
    commandPalette: {
      triggerLabel: 'Mở bảng lệnh mẫu',
      shortcutHint: 'Cmd/Ctrl+K toàn cục mở bảng lệnh trên thanh đầu trang',
      inlineSearchLabel: 'Bộ lọc song ngữ không phân biệt dấu',
      placeholder: 'Thử "kiem dinh", "mau", "tok" hoặc "dark"...',
      tryHint: 'Gợi ý nhanh:',
      sampleChips: [
        { label: 'kiem dinh', query: 'kiem dinh' },
        { label: 'bang mau', query: 'bang mau' },
        { label: 'tokens', query: 'tokens' },
        { label: 'dark', query: 'dark' },
      ],
      emptyMessage: 'Không tìm thấy lệnh phù hợp.',
      lastExecuted: 'Vừa kích hoạt:',
      dialogTitle: 'Bảng lệnh mẫu thành phần',
      closeLabel: 'Đóng hộp thoại',
    },
    cinematicWordmark: {
      inputLabel: 'Tùy chỉnh chữ hiển thị',
      inputPlaceholder: 'PRECISION',
      presetNote: 'Tự động phản chiếu bảng màu preset và chế độ sáng/tối đang chọn.',
      layerBadges: [
        'L1 Nền chữ',
        'L2 Ánh mờ',
        'L3 Đèn rọi quang học',
        'L4 Quét biên sáng',
      ],
    },
    motionPrimitives: {
      pointerNote:
        'Hiệu ứng con trỏ chỉ bật trên (hover: hover) + (pointer: fine) và khi tắt chế độ giảm chuyển động.',
      spotlightTitle: 'SpotlightGrid + Tilt3DCard',
      tiltTitle: 'Tách biệt translate & phối cảnh 3D',
      tiltBody:
        'Nhấc thẻ khi di chuột dùng thuộc tính CSS translate để không ghi đè transform perspective(1000px) rotateX/Y.',
      magneticLabel: 'Nút hút từ tính',
      magneticClicks: 'Số lần nhấn:',
      copySnippetLabel: 'CopyMorphButton',
      copySnippetButton: 'Chép lệnh CLI',
      borderBeamBody:
        'Viền 1px conic-gradient xoay trên GPU qua @property --beam-angle; tự chuyển tĩnh khi bật giảm chuyển động.',
      borderBeamOn: 'Viền sáng: Bật',
      borderBeamOff: 'Viền sáng: Tạm dừng',
    },
    tactical3d: {
      pulsePrimary: 'Phát xung chính',
      pulseSecondary: 'Phát xung phụ',
      nodesLabel: '26 nút Fibonacci (TypedArray)',
      pulsesLabel: 'Số xung',
      runtimeNote: 'useCanvasLoop: IO + tab ẩn + DPR <= 1.5 cảm ứng',
    },
    parallaxStage: {
      progressLabel: 'Tiến trình cuộn',
      reducedOn: 'Giảm chuyển động: BẬT',
      reducedOff: 'Giảm chuyển động: TẮT',
      resetLabel: 'Đặt lại',
      stageEyebrow: 'SÂN KHẤU CHIỀU SÂU 2.5D',
      stageTitle: 'Parallax Compositor',
      stageBody: 'Các tầng nền, trung cảnh, tiêu đề và tiền cảnh dịch chuyển translate3d độc lập.',
    },
    themeTransition: {
      toggleLabel: 'Chuyển cực sáng/tối gợn sóng',
      darkLabel: 'Tối Obsidian (#09090B)',
      lightLabel: 'Sáng Crisp (#FFFFFF)',
      previewTitle: 'Bề mặt đồng bộ cực sáng/tối',
      previewBody: 'Cập nhật root.style.colorScheme và <meta name="color-scheme"> bên trong startViewTransition.',
    },
    editorialOverlays: {
      openPreviewLabel: 'Mở hộp thoại QuickPreview',
      dismissHint: 'Nhấn Esc hoặc vùng nền để đóng nhanh',
      dialogTitle: 'QuickPreviewDialog (Lớp trên cùng)',
      dialogSubtitle: '<dialog> gốc với overscroll-behavior: contain',
      dialogBody:
        'Dùng showModal(), closedby="any" cho Chromium/Firefox và kiểm tra onPointerDown cho Safari mà không khóa overflow của body.',
      closeLabel: 'Đóng xem trước',
    },
    adminSurface: {
      headerTitle: 'Quản lý Đơn hàng & Triển khai',
      headerSubtitle:
        'Giao diện hướng đối tượng: nhấn tên khách hàng để sửa tại chỗ, đổi gói/khu vực hoặc tạo đơn triển khai mới.',
      headerBadge: 'PROD-VN-01',
      newDeployment: 'Tạo đơn mới',
      resetDemo: 'Khôi phục mẫu',
      stats: {
        revenueLabel: 'Doanh thu định kỳ tháng',
        revenueDelta: '+14.2%',
        latencyLabel: 'Độ trễ Edge P95',
        latencyDelta: '-8ms',
        activeLabel: 'Triển khai hoạt động',
        activeDelta: '99.94%',
      },
      tableTitle: 'Danh sách đơn hàng',
      inlineEditHint: 'Nhấn vào tên để sửa (Enter để lưu, Esc để hoàn tác)',
      columns: {
        order: 'Mã',
        customer: 'Khách hàng',
        tier: 'Gói',
        region: 'Vùng & SLA',
        amount: 'Giá trị (VND)',
        actions: 'Thao tác',
      },
      regions: ['HAN-01', 'SGN-02', 'SIN-01'],
      tiers: ['Starter', 'Growth', 'Enterprise'],
      popoverLabel: 'Cấu hình',
      popoverHint: 'Popover tổ hợp bậc 3',
      unsavedChanges: 'Có thay đổi chưa lưu trong bảng đơn hàng',
      discard: 'Hoàn tác',
      save: 'Lưu thay đổi',
      saving: 'Đang lưu...',
      savedToast: 'Đã lưu thay đổi vào trạng thái làm việc.',
      modalTitle: 'Tạo đơn triển khai mới',
      modalSubtitle: 'Biểu mẫu 1 cột giới hạn tối đa 6 trường hiển thị.',
      fieldOrderName: 'Mã tham chiếu',
      fieldCustomer: 'Tên khách hàng',
      fieldAmount: 'Giá trị (VND)',
      fieldTier: 'Gói dịch vụ',
      fieldRegion: 'Vùng máy chủ',
      moreOptions: 'Tùy chọn thêm',
      fieldNotes: 'Ghi chú triển khai',
      createAction: 'Tạo đơn',
      cancelAction: 'Hủy',
      clearAllAction: 'Xóa tất cả',
      confirmTitle: 'Xóa toàn bộ đơn hàng?',
      confirmBody:
        'Thao tác này chuyển bảng sang AdminEmptyState để bạn kiểm tra trạng thái trống. Bạn có thể khôi phục dữ liệu mẫu ngay sau đó.',
      confirmDanger: 'Xác nhận xóa',
      emptyTitle: 'Chưa có đơn triển khai nào',
      emptyDescription:
        'Toàn bộ đơn hàng đã được dọn sạch. Khôi phục dữ liệu mẫu hoặc tạo đơn mới.',
      emptyRestore: 'Khôi phục đơn mẫu',
    },
    loadingSystem: {
      splashTitle: 'Tầng 1 — BrandLogoSplash (Khung thu gọn)',
      splashLabel: 'Đang khởi tạo Precision Lab',
      topProgressLabel: 'Tầng 2 — BrandTopProgress (Thanh tiến trình đỉnh)',
      topProgressOn: 'Đang chạy: Thanh quét đỉnh',
      topProgressOff: 'Kích hoạt thanh tiến trình',
      spinnerLabel: 'Tầng 2 — BrandSpinner',
      aiThinkingLabel: 'Tầng 2 — AiThinkingLoader',
      aiThinkingText: 'Đang phân tích token',
      skeletonTitle: 'Tầng 3 — ContextualSkeletons (Không lệch bố cục)',
      toggleSkeletonLoading: 'Hiện khung xương',
      toggleSkeletonLoaded: 'Hiện thẻ dữ liệu',
      loadedCardTitle: 'Gói Edge Worker',
      loadedCardMetric: '42.8 kB',
      loadedCardBody: 'Đã kiểm chứng dung lượng SSR + hydration nén gzip.',
      compositorNote:
        'Mọi hiệu ứng chỉ dùng transform và opacity của compositor, tự thu gọn khi bật prefers-reduced-motion: reduce.',
    },
  },
  zh: {
    page: {
      eyebrow: 'AI 设计工作台',
      title: '组件配方库',
      subtitle:
        'Precision Lab UI 生产级参考原语。按分类筛选、测试键盘与指针人体工学，并复制 TSX 源码或智能体提示词。',
      jumpLabel: '跳转至配方',
      viewSource: '查看源码',
      hideSource: '隐藏源码',
      copySource: '复制 TSX',
      copiedSource: '已复制',
      copyPrompt: '复制给 Claude / Codex',
      copiedPrompt: '提示词已复制',
      sourceFileLabel: '源码',
      interactiveLabel: '实时演示',
      searchPlaceholder: '搜索配方（如 bento、streaming、dialog）...',
      allCategory: '全部',
      emptyFilter: '没有匹配当前筛选条件的配方。',
      clearFilters: '重置筛选',
      showingLabel: '当前显示',
      archetypeLabel: '实时美学原型切换',
      frameworkLabel: '目标框架',
      viewportLabel: '舞台宽度',
      viewportFull: '全宽',
      viewportTablet: '768px',
      viewportMobile: '375px',
      copyCode: '复制代码',
      copyRegistry: '复制 Registry CLI',
      copiedRegistry: '已复制 Registry',
      openRegistryJson: '打开 Registry JSON',
      dependenciesLabel: '依赖项',
      zeroDepsLabel: '零外部依赖',
    },
    archetypes: {
      'swiss-editorial': '瑞士编辑风',
      'neo-brutalist': '新粗野主义',
      'warm-organic': '温暖有机风',
      'spatial-bento': '空间便当盒',
      'high-craft-monochrome': '高精单色风',
      'kinetic-typographic': '动态排版风',
    },
    categories: {
      'AI & Agent': 'AI 与智能体',
      Controls: '交互控件',
      'Motion & 3D': '动效与 3D',
      'Editorial & Ops': '编辑与运维',
    },
    sections: {
      'command-palette': {
        index: '01',
        tabLabel: '命令面板',
        title: '原生 <dialog> 命令面板',
        summary: '配备 @starting-style 过渡、不区分声调的多语言检索及全局 Cmd/Ctrl+K 快捷键的顶层模态框。',
      },
      'cinematic-wordmark': {
        index: '02',
        tabLabel: '电影级字标',
        title: '4 层光学聚光灯字标',
        summary: '视口门控 rAF 聚光灯，实时响应当前品牌预设、深浅极性与指针坐标，并支持减弱动效回退。',
      },
      'motion-primitives': {
        index: '03',
        tabLabel: '动效原语',
        title: '触感指针与弹簧原语',
        summary: 'SpotlightGrid、Tilt3DCard、MagneticButton 与 CopyMorphButton，受限于 (hover: hover) 与 prefers-reduced-motion: no-preference。',
      },
      'admin-surface-patterns': {
        index: '04',
        tabLabel: '管理后台表面',
        title: '对象优先的 Admin Ops 工作台',
        summary: 'Rung 1-3 行内编辑、tabular-nums 货币指标、脏状态 StickySaveBar、AdminModal、ConfirmDialog 与 AdminEmptyState。',
      },
      'loading-system': {
        index: '05',
        tabLabel: '加载系统',
        title: '纯合成器 3 层加载系统',
        summary: 'BrandLogoSplash、BrandTopProgress、BrandSpinner、AiThinkingLoader 与 ContextualSkeletons，仅使用 transform 与 opacity 动画。',
      },
      'tactical-3d-canvas': {
        index: '06',
        tabLabel: '战术 3D 画布',
        title: '零 WebGL 3D 斐波那契晶格',
        summary: '基于 Canvas 2D 与类型化数组的 26 节点 3D 投影，结合 useCanvasLoop（IO、页面可见性、粗指针 DPR 限制）与遥测脉冲。',
      },
      'parallax-depth-stage': {
        index: '07',
        tabLabel: '2.5D 视差',
        title: '多层 2.5D 视差深度舞台',
        summary: '由滚动进度与精细指针驱动的三个纯合成器深度平面，支持确定性 QA 覆盖与减弱动效静态锁定。',
      },
      'theme-view-transition': {
        index: '08',
        tabLabel: '主题过渡',
        title: '圆形视图过渡与变形切换',
        summary: '单 SVG 日月变形按钮触发 document.startViewTransition 圆形 clipPath 波纹，并同步 <meta name="color-scheme">。',
      },
      'editorial-overlays': {
        index: '09',
        tabLabel: '编辑风浮层',
        title: '轻点关闭 <dialog> 与巨石页脚',
        summary: '原生顶层 QuickPreviewDialog（closedby="any" + pointerdown 回退）、@starting-style 过渡与可折叠 $ tree 站点地图。',
      },
      'ai-agent-surface': {
        index: '10',
        tabLabel: 'AI 智能体表面',
        title: '流式 AI 智能体与引用表面',
        summary: '流式响应切换、含 tabular-nums 延迟的折叠思考轨迹、MCP 工具调用状态胶囊与可交互引用标签。',
      },
      'tactile-controls': {
        index: '11',
        tabLabel: '触感控件',
        title: '合成器分段控制器与开关',
        summary: '44px 安全触控分段控制器、tabular-nums 置信度仪表、无障碍 role="switch" 与一键复制令牌反馈胶囊。',
      },
      'adaptive-bento-grid': {
        index: '12',
        tabLabel: '自适应 Bento',
        title: '非对称响应式 Bento 矩阵',
        summary: '移动端安全的非对称 Bento 网格，在 375px 下优雅折叠为单列并支持交互式单元格检视。',
      },
      'footer-architectures': {
        index: '13',
        tabLabel: '页脚架构',
        title: '5 种页脚原型与 StatusPill',
        summary: '按场景匹配的 5 种页脚架构（SaaS、Dev/Docs、Editorial、Minimal、Commerce）与单次挂载 StatusPill。',
      },
      'navigation-chrome': {
        index: '14',
        tabLabel: '导航框架',
        title: 'WCAG AA 导航与恢复组件',
        summary: 'SkipToContent、BackToTop、Breadcrumbs、支持 aria-current="location" 的 ScrollSpyToc 及 tabular-nums 分页器。',
      },
      'feedback-primitives': {
        index: '15',
        tabLabel: '反馈原语',
        title: '非阻塞反馈与微浮层套件',
        summary: 'ToastProvider/ToastRegion (aria-live="polite")、Popover、CopyCodeButton 与 EmptyState（44px 触控，零表情符号）。',
      },
      'accessible-combobox': {
        index: '16',
        tabLabel: '组合框',
        title: 'WAI-ARIA 1.2 无障碍组合框',
        summary: '支持上下键导航、IME 安全的 Enter/Escape、保序清除按钮以及 44px 选项行。',
      },
      'admin-data-table': {
        index: '17',
        tabLabel: '数据表格',
        title: '1px 细线管理端数据表格',
        summary: '支持列排序 (aria-sort)、IME 安全筛选、半选复选框、tabular-nums 指标与移动端卡片堆叠。',
      },
      'tabs-and-accordion': {
        index: '18',
        tabLabel: '选项卡与折叠',
        title: '移动 Tabindex 选项卡与手风琴',
        summary: '符合 WAI-ARIA 的键盘方向键/Home/End 选项卡，搭配支持减弱动效的手风琴折叠面板。',
      },
      'bottom-sheet': {
        index: '19',
        tabLabel: '底部弹窗',
        title: '移动优先 <dialog> 底部抽屉',
        summary: '基于 <dialog closedby="any">、max-h-[85dvh]、overscroll-contain 与 visualViewport 键盘避让。',
      },
      'form-validation-kit': {
        index: '20',
        tabLabel: '表单校验',
        title: '无障碍表单校验与警告套件',
        summary: '支持 aria-describedby 行内错误的 FormField、44px Checkbox/RadioGroup、AlertBanner 与 ConfirmAlertDialog。',
      },
      'auth-and-settings-flow': {
        index: '21',
        tabLabel: '认证与设置',
        title: '认证与账户设置流程',
        summary: 'AuthSignInCard（44px 密码显隐、Passkey/魔法链接、role="alert"）、6 位 OtpVerificationCard 与 AccountApiKeySettings。',
      },
      'pricing-and-booking-trust': {
        index: '22',
        tabLabel: '定价与预约',
        title: '定价矩阵与预约信任结算',
        summary: '带 radiogroup 计费切换的非对称三栏 PricingTierMatrix 与含 44px 时段及 VietQR 信任页脚的 BookingCheckoutTrustCard。',
      },
      'onboarding-and-async-states': {
        index: '23',
        tabLabel: '引导与异步状态',
        title: '引导清单与异步异常状态',
        summary: '配备 role="progressbar" 与 tabular-nums 计数的 OnboardingChecklistCard，以及支持空、错误、离线与受限状态的 AsyncSurfaceState。',
      },
      'upload-and-media-dropzone': {
        index: '24',
        tabLabel: '文件上传区',
        title: '无障碍文件上传与媒体拖放区',
        summary: '基于真实 sr-only 文件输入框与 44px 浏览按钮的 FileUploadDropzone，支持 role="alert" 格式大小校验与进度条。',
      },
      'responsive-app-shell': {
        index: '25',
        tabLabel: '应用外壳',
        title: '响应式工作区应用外壳',
        summary: '采用 overflow-x-clip 的粘性 SaaS 外壳，包含可折叠左右栏、原生 dialog 移动抽屉、IME 安全搜索与四态画布。',
      },
      'kpi-and-sparkline-telemetry': {
        index: '26',
        tabLabel: 'KPI 遥测',
        title: 'KPI 与 Sparkline 遥测套件',
        summary: '零依赖 SVG 趋势线、tabular-nums 涨跌徽章、对比进度条与 .sr-only 表格回退，配备 44px 时间范围筛选器。',
      },
      'ai-approval-and-diff-review': {
        index: '27',
        tabLabel: 'AI 审批与 Diff',
        title: 'AI 审批网关与 Diff 审阅',
        summary: '人机协同 AI 提案卡片，支持统一/分栏语义 Diff（+/- 标记）、风险等级徽章、输入框安全的 A/R/E 快捷键与撤销栏。',
      },
      'faceted-filter-and-wizard': {
        index: '28',
        tabLabel: '分面筛选与向导',
        title: '分面筛选与多步向导',
        summary: 'IME 安全的分面筛选栏（aria-pressed 与 tabular-nums 计数），搭配带校验网关与安全区底栏的多步向导。',
      },
      'ai-prompt-composer': {
        index: '29',
        tabLabel: 'AI 提示词输入',
        title: 'AI 多模态提示词编辑器',
        summary: '支持 IME 安全回车的提示词输入栏，内置附件标签、模型与推理档位选择、斜杠快捷指令与 tabular-nums 上下文预算条。',
      },
      'billing-and-quota-plans': {
        index: '30',
        tabLabel: '计费与配额',
        title: '计费方案与用量配额',
        summary: '月付/年付切换、role="meter" 用量配额条、三档方案卡片、原生 <dialog> 变更确认弹窗与可横向滚动账单表。',
      },
      'split-pane-triage-inspector': {
        index: '31',
        tabLabel: '分诊检查器',
        title: '双栏分诊检查器',
        summary: '可筛选运营队列、方向键导航、桌面端吸顶检查器、四态切换以及移动端原生 <dialog> 详情抽屉。',
      },
      'async-lifecycle-data-view': {
        index: '32',
        tabLabel: '异步生命周期',
        title: '异步生命周期数据视图',
        summary: '完整涵盖四态异步数据视图：aria-busy 骨架屏、首次空态与零匹配重置、role="alert" 重试与缓存快照切换及可筛选表格。',
      },
      'progressive-booking-and-form-flow': {
        index: '33',
        tabLabel: '渐进式预约表单',
        title: '渐进式预约与引导流程',
        summary: '3 步渐进式预约引导步进器：>=44px 触控目标、text-base md:text-sm IME 安全输入、autoComplete、aria-invalid 校验与防重复提交确认。',
      },
      'accessible-chart-and-telemetry': {
        index: '34',
        tabLabel: '无障碍遥测图表',
        title: '无障碍时序图表与遥测',
        summary: '多序列 SVG 时序图表：支持 role="img"、<title>、时间范围与指标切换、键盘数据点导航（ArrowLeft/ArrowRight）、防裁切读数栏及可切换数据表格。',
      },
      'accessible-kanban-and-board': {
        index: '35',
        tabLabel: '无障碍看板',
        title: '无障碍任务看板',
        summary: '移动优先响应式看板：支持 Space/Enter 抓取放置、方向键移动、>=44px 触控移动按钮、IME 安全快速添加及模拟 API 失败时的乐观回滚。',
      },
    },
    blocksSection: {
      eyebrow: '整页蓝图 (5 registry:block)',
      title: '整页注册表区块 (Registry Blocks)',
      subtitle: '通过一条 shadcn CLI 命令安装组合多个配方的整页架构，自动解析 registryDependencies 与多框架变体。',
      depsLabel: '组合配方',
      copyCliLabel: '复制 npx shadcn add',
      copiedCliLabel: '已复制',
      openJsonLabel: '打开区块 JSON',
      previewLabel: '交互式舞台预览',
      sourceLabel: '查看源码与提示词',
      hideSourceLabel: '隐藏源码',
      copyCodeLabel: '复制框架代码',
      copiedCodeLabel: '代码已复制',
      copyPromptLabel: '复制 Agent 提示词',
      copiedPromptLabel: '提示词已复制',
      viewportFull: '全宽 (100%)',
      viewportTablet: '平板 (768px)',
      viewportMobile: '手机 (375px)',
    },
    commandPalette: {
      triggerLabel: '打开配方命令面板',
      shortcutHint: '全局 Cmd/Ctrl+K 打开顶部命令面板',
      inlineSearchLabel: '实时无声调多语言筛选',
      placeholder: '试试 "audit"、"preset"、"tokens" 或 "dark"...',
      tryHint: '快捷查询：',
      sampleChips: [
        { label: 'audit', query: 'audit' },
        { label: 'preset', query: 'preset' },
        { label: 'tokens', query: 'tokens' },
        { label: 'dark', query: 'dark' },
      ],
      emptyMessage: '未找到匹配的命令。',
      lastExecuted: '最近触发：',
      dialogTitle: '配方命令面板',
      closeLabel: '关闭对话框',
    },
    cinematicWordmark: {
      inputLabel: '自定义字标文本',
      inputPlaceholder: 'PRECISION',
      presetNote: '实时同步当前顶部配色预设与深浅明暗极性。',
      layerBadges: ['L1 基础墨色', 'L2 环境光晕', 'L3 光学探照灯', 'L4 镜面扫光'],
    },
    motionPrimitives: {
      pointerNote: '指针效果仅在 (hover: hover)、(pointer: fine) 且 prefers-reduced-motion: no-preference 时激活。',
      spotlightTitle: 'SpotlightGrid + Tilt3DCard',
      tiltTitle: '独立位移与 3D 透视',
      tiltBody: '悬停抬升使用 CSS translate，可与 perspective(1000px) rotateX/Y 无缝合成。',
      magneticLabel: '磁吸牵引',
      magneticClicks: '触发次数：',
      copySnippetLabel: 'CopyMorphButton',
      copySnippetButton: '复制 CLI',
      borderBeamBody: 'GPU 驱动的 @property --beam-angle 圆锥渐变 1px 边框旋转；减弱动效下回退为静态渐变。',
      borderBeamOn: '光束：开启',
      borderBeamOff: '光束：暂停',
    },
    tactical3d: {
      pulsePrimary: '发射主脉冲',
      pulseSecondary: '发射辅脉冲',
      nodesLabel: '26 个斐波那契节点 (TypedArray)',
      pulsesLabel: '脉冲数',
      runtimeNote: 'useCanvasLoop：IO + 可见性 + 粗指针 DPR <= 1.5',
    },
    parallaxStage: {
      progressLabel: '滚动进度',
      reducedOn: '减弱动效：开启',
      reducedOff: '减弱动效：关闭',
      resetLabel: '重置',
      stageEyebrow: '2.5D 深度舞台',
      stageTitle: '合成器视差',
      stageBody: '背景、中景、标题与近景平面各自独立执行 translate3d。',
    },
    themeTransition: {
      toggleLabel: '切换极性波纹',
      darkLabel: 'Obsidian Dark (#09090B)',
      lightLabel: 'Crisp Light (#FFFFFF)',
      previewTitle: '同步极性表面',
      previewBody: '在 startViewTransition 内同步更新 root.style.colorScheme 与 <meta name="color-scheme">。',
    },
    editorialOverlays: {
      openPreviewLabel: '打开 QuickPreview <dialog>',
      dismissHint: '按 Esc 或点击遮罩即可轻点关闭',
      dialogTitle: 'QuickPreviewDialog（顶层）',
      dialogSubtitle: '带 overscroll-behavior: contain 的原生 <dialog>',
      dialogBody: '使用 showModal()、Chromium/Firefox 的 closedby="any" 以及 Safari 的 onPointerDown 遮罩检测，无需修改 body overflow。',
      closeLabel: '关闭预览',
    },
    adminSurface: {
      headerTitle: '订单与部署运维',
      headerSubtitle: '对象优先工作台：点击任意客户名称行内编辑、调整套餐/区域或创建新部署。',
      headerBadge: 'PROD-VN-01',
      newDeployment: '新建订单',
      resetDemo: '恢复默认',
      stats: {
        revenueLabel: '月度经常性收入 (VND)',
        revenueDelta: '+14.2%',
        latencyLabel: '边缘 P95 延迟',
        latencyDelta: '-8ms',
        activeLabel: '活跃部署数',
        activeDelta: '99.94%',
      },
      tableTitle: '活跃订单',
      inlineEditHint: '点击名称即可编辑（Enter 保存，Esc 还原）',
      columns: {
        order: '编号',
        customer: '客户',
        tier: '套餐',
        region: '区域与 SLA',
        amount: '金额 (VND)',
        actions: '操作',
      },
      regions: ['HAN-01', 'SGN-02', 'SIN-01'],
      tiers: ['Starter', 'Growth', 'Enterprise'],
      popoverLabel: '配置',
      popoverHint: 'Rung 3 Popover 复合层',
      unsavedChanges: '订单工作台有未保存的更改',
      discard: '放弃',
      save: '保存更改',
      saving: '保存中...',
      savedToast: '更改已保存至工作台状态。',
      modalTitle: '创建订单部署',
      modalSubtitle: '单列表单，可见字段上限为 6 个。',
      fieldOrderName: '订单编号',
      fieldCustomer: '客户名称',
      fieldAmount: '金额 (VND)',
      fieldTier: '套餐等级',
      fieldRegion: '边缘区域',
      moreOptions: '更多选项',
      fieldNotes: '部署备注',
      createAction: '创建订单',
      cancelAction: '取消',
      clearAllAction: '全部清空',
      confirmTitle: '确认清空所有订单？',
      confirmBody: '此操作会将工作台切换至 AdminEmptyState 以展示空状态契约，您可以随时恢复默认数据。',
      confirmDanger: '清空订单',
      emptyTitle: '暂无活跃部署',
      emptyDescription: '所有订单已清空。请恢复示例记录或创建新部署。',
      emptyRestore: '恢复示例订单',
    },
    loadingSystem: {
      splashTitle: '第 1 层 — BrandLogoSplash（受控舞台）',
      splashLabel: '正在初始化 Precision Lab',
      topProgressLabel: '第 2 层 — BrandTopProgress（视口顶部进度条）',
      topProgressOn: '运行中：顶部扫光',
      topProgressOff: '触发顶部进度条',
      spinnerLabel: '第 2 层 — BrandSpinner',
      aiThinkingLabel: '第 2 层 — AiThinkingLoader',
      aiThinkingText: '正在分析令牌',
      skeletonTitle: '第 3 层 — ContextualSkeletons（零布局偏移）',
      toggleSkeletonLoading: '显示骨架屏',
      toggleSkeletonLoaded: '显示已加载卡片',
      loadedCardTitle: 'Edge Worker 构建产物',
      loadedCardMetric: '42.8 kB',
      loadedCardBody: '已校验 Gzip 压缩后的 SSR 与客户端水合体积。',
      compositorNote: '所有动画均仅使用合成器 transform 与 opacity，并在 prefers-reduced-motion: reduce 下自动收起。',
    },
  },
  ja: {
    page: {
      eyebrow: 'AI デザインワークベンチ',
      title: 'コンポーネントレシピ',
      subtitle:
        'Precision Lab UI の本番対応リファレンスプリミティブ。カテゴリ絞り込み、キーボード/ポインタ操作の検証、TSX やプロンプトのコピーが可能です。',
      jumpLabel: 'レシピへ移動',
      viewSource: 'ソースを見る',
      hideSource: 'ソースを隠す',
      copySource: 'TSX をコピー',
      copiedSource: 'コピー済み',
      copyPrompt: 'Claude / Codex 用にコピー',
      copiedPrompt: 'プロンプトをコピー済み',
      sourceFileLabel: 'ソース',
      interactiveLabel: 'ライブデモ',
      searchPlaceholder: 'レシピを検索（例: bento, streaming, dialog）...',
      allCategory: 'すべて',
      emptyFilter: '現在のフィルターに一致するレシピはありません。',
      clearFilters: 'フィルターをリセット',
      showingLabel: '表示中',
      archetypeLabel: 'ライブ美学アーキタイプ',
      frameworkLabel: '対象フレームワーク',
      viewportLabel: 'ステージ幅',
      viewportFull: 'フル幅',
      viewportTablet: '768px',
      viewportMobile: '375px',
      copyCode: 'コードをコピー',
      copyRegistry: 'Registry CLI をコピー',
      copiedRegistry: 'Registry コピー済み',
      openRegistryJson: 'Registry JSON を開く',
      dependenciesLabel: '依存関係',
      zeroDepsLabel: '外部依存なし',
    },
    archetypes: {
      'swiss-editorial': 'Swiss Editorial',
      'neo-brutalist': 'Neo-Brutalist',
      'warm-organic': 'Warm Organic',
      'spatial-bento': 'Spatial Bento',
      'high-craft-monochrome': 'High-Craft Monochrome',
      'kinetic-typographic': 'Kinetic Typographic',
    },
    categories: {
      'AI & Agent': 'AI & エージェント',
      Controls: 'コントロール',
      'Motion & 3D': 'モーション & 3D',
      'Editorial & Ops': 'エディトリアル & 運用',
    },
    sections: {
      'command-palette': {
        index: '01',
        tabLabel: 'コマンドパレット',
        title: 'ネイティブ <dialog> コマンドパレット',
        summary: '@starting-style トランジション、多言語検索、グローバル Cmd/Ctrl+K 対応のトップレイヤーモーダル。',
      },
      'cinematic-wordmark': {
        index: '02',
        tabLabel: 'シネマティックワードマーク',
        title: '4 層光学スポットライトワードマーク',
        summary: 'ブランドプリセット、明暗極性、ポインタ座標に反応するビューポート制御 rAF スポットライト（低減設定フォールバック付き）。',
      },
      'motion-primitives': {
        index: '03',
        tabLabel: 'モーションプリミティブ',
        title: 'タクタイルポインタ & スプリング原語',
        summary: '(hover: hover) と prefers-reduced-motion: no-preference で制御される SpotlightGrid、Tilt3DCard、MagneticButton、CopyMorphButton。',
      },
      'admin-surface-patterns': {
        index: '04',
        tabLabel: '管理画面パターン',
        title: 'オブジェクト優先 Admin Ops ワークスペース',
        summary: 'Rung 1-3 インライン編集、tabular-nums 指標、未保存検知 StickySaveBar、AdminModal、ConfirmDialog、AdminEmptyState。',
      },
      'loading-system': {
        index: '05',
        tabLabel: 'ローディングシステム',
        title: 'コンポジタ専用 3 層ローディング',
        summary: 'transform と opacity のみでアニメーションする BrandLogoSplash、BrandTopProgress、BrandSpinner、AiThinkingLoader、ContextualSkeletons。',
      },
      'tactical-3d-canvas': {
        index: '06',
        tabLabel: 'タクティカル 3D Canvas',
        title: 'WebGL 不要の 3D フィボナッチ格子',
        summary: 'useCanvasLoop（IO・タブ可視性・粗ポインタ DPR 制限）とテレメトリパルスを備えた TypedArray 26 ノード Canvas 2D 投影。',
      },
      'parallax-depth-stage': {
        index: '07',
        tabLabel: '2.5D パララックス',
        title: '多層 2.5D パララックス深度ステージ',
        summary: 'スクロール進捗と精密ポインタで駆動する 3 つのコンポジタ深度レイヤー。QA オーバーライドと低減時固定ロックに対応。',
      },
      'theme-view-transition': {
        index: '08',
        tabLabel: 'テーマトランジション',
        title: '円形 View Transition & 太陽月モーフィング',
        summary: '単一 SVG ボタンから document.startViewTransition の円形 clipPath リップルを起動し、<meta name="color-scheme"> を同期。',
      },
      'editorial-overlays': {
        index: '09',
        tabLabel: 'エディトリアルオーバーレイ',
        title: 'ライトディスミス <dialog> & モノリスフッター',
        summary: 'closedby="any" + pointerdown フォールバック付き QuickPreviewDialog、@starting-style 遷移、折りたたみ式 $ tree サイトマップ。',
      },
      'ai-agent-surface': {
        index: '10',
        tabLabel: 'AI エージェントサーフェス',
        title: 'ストリーミング AI エージェント & 引用 UI',
        summary: 'ストリーミング応答切替、tabular-nums レイテンシ付き思考トレース、MCP ツール実行ピル、インタラクティブ引用チップ。',
      },
      'tactile-controls': {
        index: '11',
        tabLabel: 'タクタイルコントロール',
        title: 'コンポジタセグメント制御 & スイッチ',
        summary: '44px 準拠セグメントコントロール、tabular-nums 信頼度メーター、role="switch"、ワンクリックトークンコピー。',
      },
      'adaptive-bento-grid': {
        index: '12',
        tabLabel: 'アダプティブ Bento',
        title: '非対称レスポンシブ Bento マトリックス',
        summary: '375px で 1 列に美しく折りたたまれるモバイル安全設計の非対称 Bento グリッドとセル詳細インスペクター。',
      },
      'footer-architectures': {
        index: '13',
        tabLabel: 'フッター設計',
        title: '5種フッターアーキタイプ & StatusPill',
        summary: '目的に応じた5種類のフッター構成（SaaS / Dev・Docs / Editorial / Minimal / Commerce）と単一マウント StatusPill。',
      },
      'navigation-chrome': {
        index: '14',
        tabLabel: 'ナビゲーション',
        title: 'WCAG AA ナビゲーション & 復帰 UI',
        summary: 'SkipToContent、BackToTop、Breadcrumbs、aria-current="location" 対応 ScrollSpyToc、tabular-nums ページネーション。',
      },
      'feedback-primitives': {
        index: '15',
        tabLabel: 'フィードバック',
        title: '非ブロッキング通知 & マイクロオーバーレイ',
        summary: 'ToastProvider/ToastRegion (aria-live="polite")、Popover、CopyCodeButton、EmptyState（44px 準拠・絵文字なし）。',
      },
      'accessible-combobox': {
        index: '16',
        tabLabel: 'コンボボックス',
        title: 'WAI-ARIA 1.2 アクセシブルコンボボックス',
        summary: '上下キー移動、IME 安全な Enter/Esc、順序保持クリアボタン、44px オプション行を実装。',
      },
      'admin-data-table': {
        index: '17',
        tabLabel: 'データテーブル',
        title: '1px ヘアライン管理テーブル',
        summary: 'ソート可能列 (aria-sort)、IME 安全フィルター、不確定チェックボックス、tabular-nums、モバイルカード対応。',
      },
      'tabs-and-accordion': {
        index: '18',
        tabLabel: 'タブ & 開閉',
        title: 'Roving-Tabindex タブ & アコーディオン',
        summary: '矢印/Home/End キー操作対応の WAI-ARIA タブと視差軽減準拠アコーディオン。',
      },
      'bottom-sheet': {
        index: '19',
        tabLabel: 'ボトムシート',
        title: 'モバイル優先 <dialog> ボトムシート',
        summary: '<dialog closedby="any">、max-h-[85dvh]、overscroll-contain、visualViewport キーボード余白対応。',
      },
      'form-validation-kit': {
        index: '20',
        tabLabel: 'フォーム検証',
        title: 'アクセシブルフォーム & アラートキット',
        summary: 'aria-describedby エラー連携の FormField、44px Checkbox/RadioGroup、AlertBanner、ConfirmAlertDialog。',
      },
      'auth-and-settings-flow': {
        index: '21',
        tabLabel: '認証と設定',
        title: '認証 & アカウント設定フロー',
        summary: 'AuthSignInCard（44px パスワード表示切替、Passkey/マジックリンク、role="alert"）、6桁 OtpVerificationCard、AccountApiKeySettings。',
      },
      'pricing-and-booking-trust': {
        index: '22',
        tabLabel: '料金と予約',
        title: '料金マトリクス & 予約トラスト',
        summary: 'radiogroup 切替付き非対称3列 PricingTierMatrix と 44px スロット選択・VietQR トラストフッター付き BookingCheckoutTrustCard。',
      },
      'onboarding-and-async-states': {
        index: '23',
        tabLabel: 'オンボーディング & 非同期状態',
        title: 'オンボーディング & 非同期ステート',
        summary: 'role="progressbar" と tabular-nums カウンターを備えた OnboardingChecklistCard、および空・エラー・オフライン・権限制限用 AsyncSurfaceState。',
      },
      'upload-and-media-dropzone': {
        index: '24',
        tabLabel: 'アップロード Dropzone',
        title: 'ファイルアップロード & メディア Dropzone',
        summary: 'sr-only の実 file input と 44px 参照ボタン、role="alert" MIME/サイズ検証、進捗バーを備えた FileUploadDropzone。',
      },
      'responsive-app-shell': {
        index: '25',
        tabLabel: 'App Shell',
        title: 'レスポンシブ App Shell',
        summary: 'overflow-x-clip による粘着レール、開閉式サイドバー、ネイティブ dialog モバイルドロワー、IME 対応検索、4状態キャンバスを備えたワークスペース。',
      },
      'kpi-and-sparkline-telemetry': {
        index: '26',
        tabLabel: 'KPI テレメトリ',
        title: 'KPI & スパークラインテレメトリ',
        summary: '依存なしの SVG スパークライン、tabular-nums 増減バッジ、比較メーター、.sr-only データテーブルを備えた 44px 時間枠フィルター付き集計UI。',
      },
      'ai-approval-and-diff-review': {
        index: '27',
        tabLabel: 'AI 承認 & Diff',
        title: 'AI 承認ゲート & Diff レビュー',
        summary: '統合/分割のセマンティック Diff（+/- 記号）、リスクバッジ、入力欄に干渉しない A/R/E ショートカット、ロールバックバーを備えた承認カード。',
      },
      'faceted-filter-and-wizard': {
        index: '28',
        tabLabel: '絞り込み & ウィザード',
        title: 'ファセット絞り込み & マルチステップウィザード',
        summary: 'IME 対応検索と aria-pressed ピル、tabular-nums 件数表示に加え、検証ゲートとセーフエリア対応フッター付きのウィザードを提供。',
      },
      'ai-prompt-composer': {
        index: '29',
        tabLabel: 'AI コンポーザー',
        title: 'AI プロンプトコンポーザー',
        summary: 'IME 安全な Enter 送信、添付チップ、モデル/推論ティア選択、スラッシュピル、tabular-nums コンテキスト予算メーターを統合。',
      },
      'billing-and-quota-plans': {
        index: '30',
        tabLabel: '課金とクォータ',
        title: '課金プランと使用量クォータ',
        summary: '月額/年額切替、role="meter" 使用量バー、3プランカード、ネイティブ <dialog> 変更確認モーダル、請求履歴テーブルを搭載。',
      },
      'split-pane-triage-inspector': {
        index: '31',
        tabLabel: 'トリアージ検査',
        title: '2ペイン トリアージ インスペクタ',
        summary: 'フィルタ可能なキュー一覧、キーボード選択、固定デスクトップインスペクタ、状態切替、モバイル <dialog> 詳細シート。',
      },
      'async-lifecycle-data-view': {
        index: '32',
        tabLabel: '非同期ライフサイクル',
        title: '非同期ライフサイクルデータビュー',
        summary: 'aria-busy スケルトン、初回・ゼロ一致の空状態、role="alert" 再試行と古いスナップショット切替、検索テーブルを備えた4状態データビュー。',
      },
      'progressive-booking-and-form-flow': {
        index: '33',
        tabLabel: '段階的予約フロー',
        title: '段階的予約 & オンボーディングフロー',
        summary: '3ステップの段階的予約ステッパー：44px以上のタップ領域、IME対応 text-base md:text-sm 入力、autoComplete、aria-invalid 検証、二重送信防止。',
      },
      'accessible-chart-and-telemetry': {
        index: '34',
        tabLabel: 'アクセシブルチャート',
        title: 'アクセシブル時系列チャート & テレメトリ',
        summary: 'role="img" と <title> を備えたマルチ系列 SVG 時系列チャート：期間・系列切替、キーボード点移動（ArrowLeft/ArrowRight）、非クリップ表示バー、データ表切替に対応。',
      },
      'accessible-kanban-and-board': {
        index: '35',
        tabLabel: 'アクセシブルカンバン',
        title: 'アクセシブルカンバンボード',
        summary: 'モバイル優先のレスポンシブカンバン：Space/Enter での掴み・配置、矢印キー移動、44px以上の移動ボタン、IME対応クイック追加、API失敗時の楽観的ロールバック。',
      },
    },
    blocksSection: {
      eyebrow: 'フルページ設計図 (5 registry:block)',
      title: 'フルページ Registry Blocks',
      subtitle: '複数レシピを組み合わせたページ構成を1つの shadcn CLI コマンドで導入。registryDependencies と各フレームワーク版を自動解決。',
      depsLabel: '構成レシピ',
      copyCliLabel: 'npx shadcn add をコピー',
      copiedCliLabel: 'コピー済み',
      openJsonLabel: 'ブロック JSON を開く',
      previewLabel: 'インタラクティブステージプレビュー',
      sourceLabel: 'ソースとプロンプトを表示',
      hideSourceLabel: 'ソースを隠す',
      copyCodeLabel: 'フレームワークコードをコピー',
      copiedCodeLabel: 'コードをコピー済み',
      copyPromptLabel: 'Agent プロンプトをコピー',
      copiedPromptLabel: 'プロンプトをコピー済み',
      viewportFull: 'フル (100%)',
      viewportTablet: 'タブレット (768px)',
      viewportMobile: 'モバイル (375px)',
    },
    commandPalette: {
      triggerLabel: 'レシピパレットを開く',
      shortcutHint: 'Cmd/Ctrl+K でヘッダーパレットを開きます',
      inlineSearchLabel: 'リアルタイム多言語フィルター',
      placeholder: '"audit"、"preset"、"tokens"、"dark" などを入力...',
      tryHint: 'クイック検索:',
      sampleChips: [
        { label: 'audit', query: 'audit' },
        { label: 'preset', query: 'preset' },
        { label: 'tokens', query: 'tokens' },
        { label: 'dark', query: 'dark' },
      ],
      emptyMessage: '一致するコマンドが見つかりません。',
      lastExecuted: '最終実行:',
      dialogTitle: 'レシピコマンドパレット',
      closeLabel: 'ダイアログを閉じる',
    },
    cinematicWordmark: {
      inputLabel: 'ワードマークテキストを編集',
      inputPlaceholder: 'PRECISION',
      presetNote: 'ヘッダーのプリセットと明暗極性をリアルタイムに反映します。',
      layerBadges: ['L1 ベースインク', 'L2 アンビエントウォッシュ', 'L3 光学トーチライト', 'L4 スペキュラスイープ'],
    },
    motionPrimitives: {
      pointerNote: 'ポインタ演出は (hover: hover)、(pointer: fine)、prefers-reduced-motion: no-preference 時のみ有効です。',
      spotlightTitle: 'SpotlightGrid + Tilt3DCard',
      tiltTitle: '独立した平行移動と 3D 遠近法',
      tiltBody: 'ホバー浮上は CSS translate を使用するため、perspective(1000px) rotateX/Y と競合せず合成されます。',
      magneticLabel: 'マグネティックプル',
      magneticClicks: '実行回数:',
      copySnippetLabel: 'CopyMorphButton',
      copySnippetButton: 'CLI をコピー',
      borderBeamBody: 'GPU 駆動の @property --beam-angle 円錐グラデーション 1px 回転。モーション低減時は静的グラデーションになります。',
      borderBeamOn: 'ビーム: 有効',
      borderBeamOff: 'ビーム: 停止',
    },
    tactical3d: {
      pulsePrimary: 'プライマリパルス発射',
      pulseSecondary: 'セカンダリパルス発射',
      nodesLabel: '26 フィボナッチノード (TypedArray)',
      pulsesLabel: 'パルス数',
      runtimeNote: 'useCanvasLoop: IO + 可視性 + 粗ポインタ DPR <= 1.5',
    },
    parallaxStage: {
      progressLabel: 'スクロール進捗',
      reducedOn: 'モーション低減: ON',
      reducedOff: 'モーション低減: OFF',
      resetLabel: 'リセット',
      stageEyebrow: '2.5D 深度ステージ',
      stageTitle: 'コンポジタパララックス',
      stageBody: '背景・中景・タイトル・近景レイヤーが独立して translate3d で移動します。',
    },
    themeTransition: {
      toggleLabel: '極性リップルを切り替え',
      darkLabel: 'Obsidian Dark (#09090B)',
      lightLabel: 'Crisp Light (#FFFFFF)',
      previewTitle: '同期された極性サーフェス',
      previewBody: 'startViewTransition 内で root.style.colorScheme と <meta name="color-scheme"> を同時更新します。',
    },
    editorialOverlays: {
      openPreviewLabel: 'QuickPreview <dialog> を開く',
      dismissHint: 'Esc または背景タップで閉じます',
      dialogTitle: 'QuickPreviewDialog（トップレイヤー）',
      dialogSubtitle: 'overscroll-behavior: contain 付きネイティブ <dialog>',
      dialogBody: 'showModal()、Chromium/Firefox の closedby="any"、Safari 向け onPointerDown 背景判定を使用し、body overflow を変更しません。',
      closeLabel: 'プレビューを閉じる',
    },
    adminSurface: {
      headerTitle: '注文 & デプロイ運用',
      headerSubtitle: 'オブジェクト優先ワークスペース：顧客名をクリックしてインライン編集、プラン/リージョン変更、新規作成が可能です。',
      headerBadge: 'PROD-VN-01',
      newDeployment: '新規注文',
      resetDemo: '初期状態に戻す',
      stats: {
        revenueLabel: '月次経常収益 (VND)',
        revenueDelta: '+14.2%',
        latencyLabel: 'エッジ P95 レイテンシ',
        latencyDelta: '-8ms',
        activeLabel: '稼働中デプロイ',
        activeDelta: '99.94%',
      },
      tableTitle: 'アクティブな注文',
      inlineEditHint: '名前をクリックして編集（Enter で保存、Esc で取消）',
      columns: {
        order: 'ID',
        customer: '顧客',
        tier: 'プラン',
        region: 'リージョン & SLA',
        amount: '金額 (VND)',
        actions: '操作',
      },
      regions: ['HAN-01', 'SGN-02', 'SIN-01'],
      tiers: ['Starter', 'Growth', 'Enterprise'],
      popoverLabel: '設定',
      popoverHint: 'Rung 3 Popover 合成',
      unsavedChanges: '注文ワークスペースに未保存の変更があります',
      discard: '破棄',
      save: '変更を保存',
      saving: '保存中...',
      savedToast: '変更をワークスペース状態に保存しました。',
      modalTitle: '注文デプロイを作成',
      modalSubtitle: '可視フィールド最大 6 項目の単一カラムフォーム。',
      fieldOrderName: '注文参照名',
      fieldCustomer: '顧客名',
      fieldAmount: '金額 (VND)',
      fieldTier: 'プラン階層',
      fieldRegion: 'エッジリージョン',
      moreOptions: '詳細オプション',
      fieldNotes: 'デプロイメモ',
      createAction: '注文を作成',
      cancelAction: 'キャンセル',
      clearAllAction: 'すべて削除',
      confirmTitle: 'すべての注文を削除しますか？',
      confirmBody: 'AdminEmptyState の空状態コントラクトを確認するためにワークスペースを空にします。いつでも復元できます。',
      confirmDanger: '注文を削除',
      emptyTitle: '稼働中のデプロイはありません',
      emptyDescription: 'すべての注文が削除されました。サンプルデータを復元するか新規作成してください。',
      emptyRestore: 'サンプル注文を復元',
    },
    loadingSystem: {
      splashTitle: 'Tier 1 — BrandLogoSplash（コンテナ内ステージ）',
      splashLabel: 'Precision Lab を初期化中',
      topProgressLabel: 'Tier 2 — BrandTopProgress（上部プログレスバー）',
      topProgressOn: '実行中: バー掃引中',
      topProgressOff: '上部プログレスを起動',
      spinnerLabel: 'Tier 2 — BrandSpinner',
      aiThinkingLabel: 'Tier 2 — AiThinkingLoader',
      aiThinkingText: 'トークンを解析中',
      skeletonTitle: 'Tier 3 — ContextualSkeletons（CLS ゼロ）',
      toggleSkeletonLoading: 'スケルトンを表示',
      toggleSkeletonLoaded: '読み込み済みカードを表示',
      loadedCardTitle: 'Edge Worker バンドル',
      loadedCardMetric: '42.8 kB',
      loadedCardBody: 'Gzip 圧縮済み SSR + クライアントハイドレーション容量を検証済み。',
      compositorNote: 'すべてのアニメーションはコンポジタ専用の transform と opacity のみを使用し、prefers-reduced-motion: reduce で停止します。',
    },
  },
  ko: {
    page: {
      eyebrow: 'AI 디자인 워크벤치',
      title: '컴포넌트 레시피',
      subtitle:
        'Precision Lab UI의 프로덕션 검증 레퍼런스 프리미티브입니다. 카테고리 필터링, 키보드/포인터 동작 검증, TSX 및 프롬프트 복사가 가능합니다.',
      jumpLabel: '레시피로 이동',
      viewSource: '소스 보기',
      hideSource: '소스 숨기기',
      copySource: 'TSX 복사',
      copiedSource: '복사됨',
      copyPrompt: 'Claude / Codex용 복사',
      copiedPrompt: '프롬프트 복사됨',
      sourceFileLabel: '소스',
      interactiveLabel: '라이브 데모',
      searchPlaceholder: '레시피 검색 (예: bento, streaming, dialog)...',
      allCategory: '전체',
      emptyFilter: '현재 필터와 일치하는 레시피가 없습니다.',
      clearFilters: '필터 초기화',
      showingLabel: '표시 중',
      archetypeLabel: '실시간 미학 아키타입',
      frameworkLabel: '대상 프레임워크',
      viewportLabel: '스테이지 너비',
      viewportFull: '전체',
      viewportTablet: '768px',
      viewportMobile: '375px',
      copyCode: '코드 복사',
      copyRegistry: 'Registry CLI 복사',
      copiedRegistry: 'Registry 복사됨',
      openRegistryJson: 'Registry JSON 열기',
      dependenciesLabel: '의존성',
      zeroDepsLabel: '외부 의존성 없음',
    },
    archetypes: {
      'swiss-editorial': 'Swiss Editorial',
      'neo-brutalist': 'Neo-Brutalist',
      'warm-organic': 'Warm Organic',
      'spatial-bento': 'Spatial Bento',
      'high-craft-monochrome': 'High-Craft Monochrome',
      'kinetic-typographic': 'Kinetic Typographic',
    },
    categories: {
      'AI & Agent': 'AI 및 에이전트',
      Controls: '컨트롤',
      'Motion & 3D': '모션 및 3D',
      'Editorial & Ops': '에디토리얼 및 운영',
    },
    sections: {
      'command-palette': {
        index: '01',
        tabLabel: '명령 팔레트',
        title: '네이티브 <dialog> 명령 팔레트',
        summary: '@starting-style 전환, 다국어 검색, 전역 Cmd/Ctrl+K 지원이 포함된 최상위 레이어 모달.',
      },
      'cinematic-wordmark': {
        index: '02',
        tabLabel: '시네마틱 워드마크',
        title: '4계층 광학 스포트라이트 워드마크',
        summary: '브랜드 프리셋, 명암 극성, 포인터 좌표에 반응하는 뷰포트 제어 rAF 스포트라이트(모션 축소 폴백 포함).',
      },
      'motion-primitives': {
        index: '03',
        tabLabel: '모션 프리미티브',
        title: '촉각적 포인터 및 스프링 프리미티브',
        summary: '(hover: hover) 및 prefers-reduced-motion: no-preference로 제어되는 SpotlightGrid, Tilt3DCard, MagneticButton, CopyMorphButton.',
      },
      'admin-surface-patterns': {
        index: '04',
        tabLabel: '관리자 표면 패턴',
        title: '객체 우선 Admin Ops 워크스페이스',
        summary: 'Rung 1-3 인라인 편집, tabular-nums 지표, 미저장 감지 StickySaveBar, AdminModal, ConfirmDialog, AdminEmptyState.',
      },
      'loading-system': {
        index: '05',
        tabLabel: '로딩 시스템',
        title: '컴포지터 전용 3계층 로딩',
        summary: 'transform과 opacity만으로 애니메이션되는 BrandLogoSplash, BrandTopProgress, BrandSpinner, AiThinkingLoader, ContextualSkeletons.',
      },
      'tactical-3d-canvas': {
        index: '06',
        tabLabel: '택티컬 3D Canvas',
        title: 'WebGL 없는 3D 피보나치 격자',
        summary: 'useCanvasLoop(IO·탭 가시성·거친 포인터 DPR 제한) 및 텔레메트리 펄스를 갖춘 TypedArray 26노드 Canvas 2D 투영.',
      },
      'parallax-depth-stage': {
        index: '07',
        tabLabel: '2.5D 패럴랙스',
        title: '다층 2.5D 패럴랙스 깊이 스테이지',
        summary: '스크롤 진행률과 정밀 포인터로 구동되는 3개 컴포지터 깊이 레이어. QA 오버라이드 및 모션 축소 시 고정 잠금 지원.',
      },
      'theme-view-transition': {
        index: '08',
        tabLabel: '테마 전환',
        title: '원형 View Transition 및 해/달 모핑',
        summary: '단일 SVG 버튼에서 document.startViewTransition 원형 clipPath 리플을 실행하고 <meta name="color-scheme">을 동기화합니다.',
      },
      'editorial-overlays': {
        index: '09',
        tabLabel: '에디토리얼 오버레이',
        title: '라이트 디스미스 <dialog> 및 모놀리스 푸터',
        summary: 'closedby="any" + pointerdown 폴백을 갖춘 QuickPreviewDialog, @starting-style 전환, 접이식 $ tree 사이트맵.',
      },
      'ai-agent-surface': {
        index: '10',
        tabLabel: 'AI 에이전트 표면',
        title: '스트리밍 AI 에이전트 및 인용 UI',
        summary: '스트리밍 응답 토글, tabular-nums 지연 시간 사고 추적, MCP 도구 호출 배지, 인터랙티브 인용 칩.',
      },
      'tactile-controls': {
        index: '11',
        tabLabel: '촉각 컨트롤',
        title: '컴포지터 세그먼트 제어 및 스위치',
        summary: '44px 준수 세그먼트 컨트롤, tabular-nums 신뢰도 미터, role="switch", 원클릭 토큰 복사.',
      },
      'adaptive-bento-grid': {
        index: '12',
        tabLabel: '적응형 Bento',
        title: '비대칭 반응형 Bento 매트릭스',
        summary: '375px에서 1열로 깔끔하게 접히는 모바일 안전 비대칭 Bento 그리드와 셀 상세 검사기.',
      },
      'footer-architectures': {
        index: '13',
        tabLabel: '푸터 아키텍처',
        title: '5가지 푸터 아키타입 & StatusPill',
        summary: '목적별 5가지 푸터 구조(SaaS, Dev/Docs, Editorial, Minimal, Commerce)와 단일 마운트 StatusPill.',
      },
      'navigation-chrome': {
        index: '14',
        tabLabel: '네비게이션 크롬',
        title: 'WCAG AA 네비게이션 및 복구 크롬',
        summary: 'SkipToContent, BackToTop, Breadcrumbs, aria-current="location" ScrollSpyToc, tabular-nums 페이지네이션.',
      },
      'feedback-primitives': {
        index: '15',
        tabLabel: '피드백 키트',
        title: '논블로킹 피드백 & 마이크로 오버레이',
        summary: 'ToastProvider/ToastRegion (aria-live="polite"), Popover, CopyCodeButton, EmptyState (44px 터치, 이모지 없음).',
      },
      'accessible-combobox': {
        index: '16',
        tabLabel: '콤보박스',
        title: 'WAI-ARIA 1.2 접근성 콤보박스',
        summary: '위/아래 방향키 탐색, IME 안전 Enter/Esc, 순서 보존 초기화 버튼, 44px 옵션 행을 제공합니다.',
      },
      'admin-data-table': {
        index: '17',
        tabLabel: '데이터 테이블',
        title: '1px 헤어라인 관리자 데이터 테이블',
        summary: '정렬 가능 열 (aria-sort), IME 안전 필터, 불확정 체크박스, tabular-nums 지표 및 모바일 카드 스택.',
      },
      'tabs-and-accordion': {
        index: '18',
        tabLabel: '탭 & 아코디언',
        title: 'Roving-Tabindex 탭 & 아코디언',
        summary: '화살표/Home/End 키보드 탐색 WAI-ARIA 탭과 동작 줄이기 준수 아코디언 패널.',
      },
      'bottom-sheet': {
        index: '19',
        tabLabel: '바텀 시트',
        title: '모바일 우선 <dialog> 바텀 시트',
        summary: '<dialog closedby="any">, max-h-[85dvh], overscroll-contain 및 visualViewport 키보드 패딩 지원.',
      },
      'form-validation-kit': {
        index: '20',
        tabLabel: '폼 검증 키트',
        title: '접근성 폼 검증 & 알림 키트',
        summary: 'aria-describedby 오류 바인딩 FormField, 44px Checkbox/RadioGroup, AlertBanner, ConfirmAlertDialog.',
      },
      'auth-and-settings-flow': {
        index: '21',
        tabLabel: '인증 및 설정',
        title: '인증 및 계정 설정 흐름',
        summary: 'AuthSignInCard(44px 비밀번호 표시 전환, 패스키/매직링크, role="alert"), 6자리 OtpVerificationCard, AccountApiKeySettings.',
      },
      'pricing-and-booking-trust': {
        index: '22',
        tabLabel: '요금 및 예약',
        title: '요금제 매트릭스 및 예약 신뢰 결제',
        summary: 'radiogroup 결제 토글이 적용된 비대칭 3단 PricingTierMatrix와 44px 슬롯 및 VietQR 신뢰 푸터를 갖춘 BookingCheckoutTrustCard.',
      },
      'onboarding-and-async-states': {
        index: '23',
        tabLabel: '온보딩 및 비동기 상태',
        title: '온보딩 체크리스트 및 비동기 상태',
        summary: 'role="progressbar"와 tabular-nums 카운터가 포함된 OnboardingChecklistCard 및 빈 상태·오류·오프라인·권한 제한용 AsyncSurfaceState.',
      },
      'upload-and-media-dropzone': {
        index: '24',
        tabLabel: '업로드 드롭존',
        title: '접근성 파일 업로드 및 미디어 드롭존',
        summary: '실제 sr-only 파일 입력과 44px 탐색 버튼, role="alert" MIME/크기 검증 및 진행률 바를 갖춘 FileUploadDropzone.',
      },
      'responsive-app-shell': {
        index: '25',
        tabLabel: '앱 셸',
        title: '반응형 워크스페이스 앱 셸',
        summary: 'overflow-x-clip 기반 고정 사이드 레일, 네이티브 dialog 모바일 서랍, IME 안전 검색 및 4상태 캔버스를 갖춘 SaaS 셸.',
      },
      'kpi-and-sparkline-telemetry': {
        index: '26',
        tabLabel: 'KPI 텔레메트리',
        title: 'KPI 및 스파크라인 텔레메트리',
        summary: '무의존성 SVG 스파크라인, tabular-nums 등락 배지, 비교 미터 및 .sr-only 데이터 표 대체와 44px 기간 필터를 제공.',
      },
      'ai-approval-and-diff-review': {
        index: '27',
        tabLabel: 'AI 승인 및 Diff',
        title: 'AI 승인 게이트 및 Diff 검토',
        summary: '통합/분할 시맨틱 Diff(+/- 표기), 위험 등급 배지, 입력창 안전 A/R/E 단축키 및 되돌리기 바를 갖춘 휴먼 인 더 루프 카드.',
      },
      'faceted-filter-and-wizard': {
        index: '28',
        tabLabel: '필터 및 마법사',
        title: '패싯 필터 및 다단계 마법사',
        summary: 'IME 안전 검색과 aria-pressed 필터 칩, tabular-nums 카운트, 검증 게이트 및 세이프 에어리어 하단 바를 갖춘 마법사.',
      },
      'ai-prompt-composer': {
        index: '29',
        tabLabel: 'AI 컴포저',
        title: 'AI 프롬프트 컴포저',
        summary: 'IME 안전 Enter 전송, 첨부 칩, 모델/추론 단계 선택, 슬래시 빠른 프롬프트 칩, tabular-nums 컨텍스트 예산 미터를 제공.',
      },
      'billing-and-quota-plans': {
        index: '30',
        tabLabel: '결제 및 할당량',
        title: '결제 플랜 및 사용량 할당량',
        summary: '월간/연간 주기 전환, role="meter" 사용량 바, 3개 플랜 카드, 네이티브 <dialog> 변경 확인 및 청구 내역 테이블을 포함.',
      },
      'split-pane-triage-inspector': {
        index: '31',
        tabLabel: '트리아지 인스펙터',
        title: '분할 창 트리아지 인스펙터',
        summary: '필터링 가능한 운영 큐, 키보드 탐색, 고정형 데스크톱 인스펙터, 4가지 상태 전환 및 모바일 네이티브 <dialog> 상세 시트.',
      },
      'async-lifecycle-data-view': {
        index: '32',
        tabLabel: '비동기 생명주기',
        title: '비동기 생명주기 데이터 뷰',
        summary: 'aria-busy 스켈레톤, 첫 실행 및 결과 없음 빈 상태, role="alert" 재시도와 이전 스냅샷 토글, 필터링 테이블을 갖춘 4상태 데이터 뷰.',
      },
      'progressive-booking-and-form-flow': {
        index: '33',
        tabLabel: '단계별 예약 흐름',
        title: '단계별 예약 및 온보딩 흐름',
        summary: '3단계 예약 스텝퍼: 44px 이상 터치 타겟, IME 안전 text-base md:text-sm 입력, autoComplete, aria-invalid 검증 및 중복 제출 방지.',
      },
      'accessible-chart-and-telemetry': {
        index: '34',
        tabLabel: '접근성 차트',
        title: '접근성 시계열 차트 & 텔레메트리',
        summary: 'role="img" 및 <title>을 갖춘 다중 시리즈 SVG 시계열 차트: 기간·시리즈 전환, 키보드 포인트 탐색(ArrowLeft/ArrowRight), 비클리핑 수치 바 및 데이터 테이블 전환.',
      },
      'accessible-kanban-and-board': {
        index: '35',
        tabLabel: '접근성 칸반',
        title: '접근성 칸반 보드',
        summary: '모바일 우선 반응형 칸반 보드: Space/Enter 잡기·놓기, 방향키 이동, 44px 이상 터치 이동 버튼, IME 안전 빠른 추가 및 API 실패 시 낙관적 롤백.',
      },
    },
    blocksSection: {
      eyebrow: '전체 페이지 청사진 (5 registry:block)',
      title: '전체 페이지 Registry Blocks',
      subtitle: '여러 레시피를 조합한 전체 페이지 아키텍처를 단일 shadcn CLI 명령으로 설치하고 registryDependencies를 자동 해석합니다.',
      depsLabel: '구성 레시피',
      copyCliLabel: 'npx shadcn add 복사',
      copiedCliLabel: '복사됨',
      openJsonLabel: '블록 JSON 열기',
      previewLabel: '인터랙티브 스테이지 미리보기',
      sourceLabel: '소스 및 프롬프트 보기',
      hideSourceLabel: '소스 숨기기',
      copyCodeLabel: '프레임워크 코드 복사',
      copiedCodeLabel: '코드 복사됨',
      copyPromptLabel: 'Agent 프롬프트 복사',
      copiedPromptLabel: '프롬프트 복사됨',
      viewportFull: '전체 (100%)',
      viewportTablet: '태블릿 (768px)',
      viewportMobile: '모바일 (375px)',
    },
    commandPalette: {
      triggerLabel: '레시피 팔레트 열기',
      shortcutHint: 'Cmd/Ctrl+K를 눌러 헤더 팔레트를 여세요',
      inlineSearchLabel: '실시간 다국어 필터',
      placeholder: '"audit", "preset", "tokens" 또는 "dark" 입력...',
      tryHint: '빠른 검색:',
      sampleChips: [
        { label: 'audit', query: 'audit' },
        { label: 'preset', query: 'preset' },
        { label: 'tokens', query: 'tokens' },
        { label: 'dark', query: 'dark' },
      ],
      emptyMessage: '일치하는 명령이 없습니다.',
      lastExecuted: '마지막 실행:',
      dialogTitle: '레시피 명령 팔레트',
      closeLabel: '대화상자 닫기',
    },
    cinematicWordmark: {
      inputLabel: '워드마크 텍스트 편집',
      inputPlaceholder: 'PRECISION',
      presetNote: '헤더의 프리셋과 명암 극성에 실시간으로 반응합니다.',
      layerBadges: ['L1 기본 잉크', 'L2 앰비언트 워시', 'L3 광학 토치라이트', 'L4 스페큘러 스윕'],
    },
    motionPrimitives: {
      pointerNote: '포인터 효과는 (hover: hover), (pointer: fine) 및 prefers-reduced-motion: no-preference 환경에서만 활성화됩니다.',
      spotlightTitle: 'SpotlightGrid + Tilt3DCard',
      tiltTitle: '독립적인 이동과 3D 원근',
      tiltBody: '호버 리프트는 CSS translate를 사용하여 perspective(1000px) rotateX/Y와 충돌 없이 합성됩니다.',
      magneticLabel: '마그네틱 풀',
      magneticClicks: '실행 횟수:',
      copySnippetLabel: 'CopyMorphButton',
      copySnippetButton: 'CLI 복사',
      borderBeamBody: 'GPU 구동 @property --beam-angle 원뿔 그라데이션 1px 회전. 모션 축소 시 정적 그라데이션으로 전환됩니다.',
      borderBeamOn: '빔: 켜짐',
      borderBeamOff: '빔: 꺼짐',
    },
    tactical3d: {
      pulsePrimary: '기본 펄스 발사',
      pulseSecondary: '보조 펄스 발사',
      nodesLabel: '26 피보나치 노드 (TypedArray)',
      pulsesLabel: '펄스',
      runtimeNote: 'useCanvasLoop: IO + 가시성 + 거친 포인터 DPR <= 1.5',
    },
    parallaxStage: {
      progressLabel: '스크롤 진행률',
      reducedOn: '모션 축소: 켜짐',
      reducedOff: '모션 축소: 꺼짐',
      resetLabel: '초기화',
      stageEyebrow: '2.5D 깊이 스테이지',
      stageTitle: '컴포지터 패럴랙스',
      stageBody: '배경, 중경, 타이틀, 근경 레이어가 각각 독립적으로 translate3d 이동합니다.',
    },
    themeTransition: {
      toggleLabel: '극성 리플 전환',
      darkLabel: 'Obsidian Dark (#09090B)',
      lightLabel: 'Crisp Light (#FFFFFF)',
      previewTitle: '동기화된 극성 표면',
      previewBody: 'startViewTransition 내부에서 root.style.colorScheme과 <meta name="color-scheme">을 동시에 갱신합니다.',
    },
    editorialOverlays: {
      openPreviewLabel: 'QuickPreview <dialog> 열기',
      dismissHint: 'Esc 또는 배경을 탭하여 닫기',
      dialogTitle: 'QuickPreviewDialog (최상위 레이어)',
      dialogSubtitle: 'overscroll-behavior: contain 적용 네이티브 <dialog>',
      dialogBody: 'body overflow를 변경하지 않고 showModal(), Chromium/Firefox용 closedby="any", Safari용 onPointerDown 배경 감지를 사용합니다.',
      closeLabel: '미리보기 닫기',
    },
    adminSurface: {
      headerTitle: '주문 및 배포 운영',
      headerSubtitle: '객체 우선 워크스페이스: 고객 이름을 클릭하여 인라인 편집하거나 플랜/리전 변경 및 새 주문을 생성하세요.',
      headerBadge: 'PROD-VN-01',
      newDeployment: '새 주문',
      resetDemo: '초기화',
      stats: {
        revenueLabel: '월간 반복 매출 (VND)',
        revenueDelta: '+14.2%',
        latencyLabel: '엣지 P95 지연 시간',
        latencyDelta: '-8ms',
        activeLabel: '활성 배포',
        activeDelta: '99.94%',
      },
      tableTitle: '활성 주문',
      inlineEditHint: '이름을 클릭하여 편집 (Enter 저장, Esc 취소)',
      columns: {
        order: 'ID',
        customer: '고객',
        tier: '플랜',
        region: '리전 및 SLA',
        amount: '금액 (VND)',
        actions: '작업',
      },
      regions: ['HAN-01', 'SGN-02', 'SIN-01'],
      tiers: ['Starter', 'Growth', 'Enterprise'],
      popoverLabel: '설정',
      popoverHint: 'Rung 3 Popover 합성',
      unsavedChanges: '주문 워크스페이스에 저장되지 않은 변경 사항이 있습니다',
      discard: '취소',
      save: '변경 사항 저장',
      saving: '저장 중...',
      savedToast: '변경 사항이 워크스페이스 상태에 저장되었습니다.',
      modalTitle: '주문 배포 생성',
      modalSubtitle: '표시 필드 6개 이하의 단일 열 폼.',
      fieldOrderName: '주문 참조명',
      fieldCustomer: '고객명',
      fieldAmount: '금액 (VND)',
      fieldTier: '플랜 등급',
      fieldRegion: '엣지 리전',
      moreOptions: '고급 옵션',
      fieldNotes: '배포 메모',
      createAction: '주문 생성',
      cancelAction: '취소',
      clearAllAction: '모두 비우기',
      confirmTitle: '모든 주문을 삭제할까요?',
      confirmBody: 'AdminEmptyState의 빈 상태 계약을 확인하기 위해 워크스페이스를 비웁니다. 언제든 복원할 수 있습니다.',
      confirmDanger: '주문 삭제',
      emptyTitle: '활성 배포 없음',
      emptyDescription: '모든 주문이 삭제되었습니다. 샘플 데이터를 복원하거나 새로 생성하세요.',
      emptyRestore: '샘플 주문 복원',
    },
    loadingSystem: {
      splashTitle: 'Tier 1 — BrandLogoSplash (컨테이너 내 스테이지)',
      splashLabel: 'Precision Lab 초기화 중',
      topProgressLabel: 'Tier 2 — BrandTopProgress (상단 진행 막대)',
      topProgressOn: '실행 중: 막대 스윕',
      topProgressOff: '상단 진행 막대 실행',
      spinnerLabel: 'Tier 2 — BrandSpinner',
      aiThinkingLabel: 'Tier 2 — AiThinkingLoader',
      aiThinkingText: '토큰 감사 중',
      skeletonTitle: 'Tier 3 — ContextualSkeletons (CLS 제로)',
      toggleSkeletonLoading: '스켈레톤 표시',
      toggleSkeletonLoaded: '로드된 카드 표시',
      loadedCardTitle: 'Edge Worker 번들',
      loadedCardMetric: '42.8 kB',
      loadedCardBody: 'Gzip 압축 SSR + 클라이언트 하이드레이션 예산 검증 완료.',
      compositorNote: '모든 애니메이션은 컴포지터 전용 transform과 opacity만 사용하며 prefers-reduced-motion: reduce 시 중지됩니다.',
    },
  },
  es: {
    page: {
      eyebrow: 'Banco de trabajo de diseño IA',
      title: 'Recetas de componentes',
      subtitle:
        'Primitivas de referencia listas para producción de Precision Lab UI. Filtra por categoría, prueba la ergonomía de teclado/puntero y copia el código TSX o los prompts.',
      jumpLabel: 'Ir a receta',
      viewSource: 'Ver código',
      hideSource: 'Ocultar código',
      copySource: 'Copiar TSX',
      copiedSource: 'Copiado',
      copyPrompt: 'Copiar para Claude / Codex',
      copiedPrompt: 'Prompt copiado',
      sourceFileLabel: 'Fuente',
      interactiveLabel: 'Demo en vivo',
      searchPlaceholder: 'Buscar recetas (ej. bento, streaming, dialog)...',
      allCategory: 'Todas',
      emptyFilter: 'Ninguna receta coincide con el filtro actual.',
      clearFilters: 'Restablecer filtros',
      showingLabel: 'Mostrando',
      archetypeLabel: 'Arquetipo Estético en Vivo',
      frameworkLabel: 'Framework Destino',
      viewportLabel: 'Ancho del Escenario',
      viewportFull: 'Completo',
      viewportTablet: '768px',
      viewportMobile: '375px',
      copyCode: 'Copiar Código',
      copyRegistry: 'Copiar Registry CLI',
      copiedRegistry: 'Registry Copiado',
      openRegistryJson: 'Abrir Registry JSON',
      dependenciesLabel: 'Dependencias',
      zeroDepsLabel: 'Sin dependencias externas',
    },
    archetypes: {
      'swiss-editorial': 'Swiss Editorial',
      'neo-brutalist': 'Neo-Brutalist',
      'warm-organic': 'Warm Organic',
      'spatial-bento': 'Spatial Bento',
      'high-craft-monochrome': 'High-Craft Monochrome',
      'kinetic-typographic': 'Kinetic Typographic',
    },
    categories: {
      'AI & Agent': 'IA y Agentes',
      Controls: 'Controles',
      'Motion & 3D': 'Movimiento y 3D',
      'Editorial & Ops': 'Editorial y Operaciones',
    },
    sections: {
      'command-palette': {
        index: '01',
        tabLabel: 'Paleta de comandos',
        title: 'Paleta de comandos <dialog> nativa',
        summary: 'Modal en capa superior con transiciones @starting-style, búsqueda multilingüe y soporte global Cmd/Ctrl+K.',
      },
      'cinematic-wordmark': {
        index: '02',
        tabLabel: 'Logotipo cinemático',
        title: 'Logotipo tipográfico con foco óptico de 4 capas',
        summary: 'Foco rAF controlado por viewport que responde al preajuste de marca, polaridad y coordenadas del puntero con respaldo estático.',
      },
      'motion-primitives': {
        index: '03',
        tabLabel: 'Primitivas de movimiento',
        title: 'Primitivas táctiles de puntero y resorte',
        summary: 'SpotlightGrid, Tilt3DCard, MagneticButton y CopyMorphButton protegidos por (hover: hover) y prefers-reduced-motion: no-preference.',
      },
      'admin-surface-patterns': {
        index: '04',
        tabLabel: 'Patrones Admin',
        title: 'Espacio Admin Ops centrado en objetos',
        summary: 'Edición en línea Rung 1-3, métricas tabular-nums, StickySaveBar reactivo, AdminModal, ConfirmDialog y AdminEmptyState.',
      },
      'loading-system': {
        index: '05',
        tabLabel: 'Sistema de carga',
        title: 'Carga de 3 niveles solo en compositor',
        summary: 'BrandLogoSplash, BrandTopProgress, BrandSpinner, AiThinkingLoader y ContextualSkeletons animados solo con transform y opacity.',
      },
      'tactical-3d-canvas': {
        index: '06',
        tabLabel: 'Canvas 3D táctico',
        title: 'Celosía Fibonacci 3D sin WebGL',
        summary: 'Proyección Canvas 2D de 26 nodos en TypedArray con useCanvasLoop (IO, visibilidad, límite DPR) y pulsos de telemetría.',
      },
      'parallax-depth-stage': {
        index: '07',
        tabLabel: 'Paralaje 2.5D',
        title: 'Escenario de profundidad paralaje 2.5D multicapa',
        summary: 'Tres capas de profundidad en compositor impulsadas por progreso de scroll y puntero fino, con bloqueo plano en movimiento reducido.',
      },
      'theme-view-transition': {
        index: '08',
        tabLabel: 'Transición de tema',
        title: 'View Transition circular y morfismo sol-luna',
        summary: 'Dispara ondas circulares clipPath con document.startViewTransition desde un botón SVG único sincronizando <meta name="color-scheme">.',
      },
      'editorial-overlays': {
        index: '09',
        tabLabel: 'Capas editoriales',
        title: '<dialog> de cierre ligero y pie monolito',
        summary: 'QuickPreviewDialog con closedby="any" + respaldo pointerdown, transiciones @starting-style y mapa de sitio $ tree plegable.',
      },
      'ai-agent-surface': {
        index: '10',
        tabLabel: 'Superficie agente IA',
        title: 'Agente IA en streaming y citas interactivas',
        summary: 'Alternador de respuesta en streaming, traza de pensamiento con latencia tabular-nums, píldoras MCP y chips de citas.',
      },
      'tactile-controls': {
        index: '11',
        tabLabel: 'Controles táctiles',
        title: 'Control segmentado en compositor e interruptor',
        summary: 'Control segmentado de 44px, medidor de confianza tabular-nums, role="switch" y copia de tokens en un clic.',
      },
      'adaptive-bento-grid': {
        index: '12',
        tabLabel: 'Bento adaptativo',
        title: 'Matriz Bento asimétrica y adaptable',
        summary: 'Cuadrícula Bento asimétrica segura en móvil que se pliega limpiamente a 1 columna en 375px con inspector de celda.',
      },
      'footer-architectures': {
        index: '13',
        tabLabel: 'Arquitecturas Footer',
        title: '5 Arquetipos de Footer & StatusPill',
        summary: 'Cinco arquetipos de footer según propósito (SaaS, Dev/Docs, Editorial, Minimal, Commerce) con StatusPill de montaje único.',
      },
      'navigation-chrome': {
        index: '14',
        tabLabel: 'Navegación Chrome',
        title: 'Navegación y Recuperación WCAG AA',
        summary: 'SkipToContent, BackToTop, Breadcrumbs, ScrollSpyToc con aria-current="location" y Paginación tabular-nums.',
      },
      'feedback-primitives': {
        index: '15',
        tabLabel: 'Kit de Feedback',
        title: 'Feedback No Bloqueante y Micro-Overlays',
        summary: 'ToastProvider/ToastRegion (aria-live="polite"), Popover, CopyCodeButton y EmptyState (>=44px, cero emojis).',
      },
      'accessible-combobox': {
        index: '16',
        tabLabel: 'Combobox',
        title: 'Combobox Accesible WAI-ARIA 1.2',
        summary: 'Autocompletado con navegación Arriba/Abajo, Enter/Esc seguro para IME, limpieza sin reordenar y filas de 44px.',
      },
      'admin-data-table': {
        index: '17',
        tabLabel: 'Tabla Admin',
        title: 'Tabla de Datos Admin con Borde 1px',
        summary: 'Columnas ordenables (aria-sort), filtro seguro para IME, selección indeterminada, tabular-nums y tarjetas móviles.',
      },
      'tabs-and-accordion': {
        index: '18',
        tabLabel: 'Tabs y Acordeón',
        title: 'Tabs Roving-Tabindex y Acordeón',
        summary: 'Lista de pestañas WAI-ARIA con Flechas/Home/End junto a acordeón accesible con prefers-reduced-motion.',
      },
      'bottom-sheet': {
        index: '19',
        tabLabel: 'Hoja Inferior',
        title: 'Hoja Inferior Móvil con <dialog>',
        summary: '<dialog closedby="any"> con max-h-[85dvh], overscroll-contain, pie safe-area y ajuste visualViewport.',
      },
      'form-validation-kit': {
        index: '20',
        tabLabel: 'Validación Form',
        title: 'Kit Accesible de Formularios y Alertas',
        summary: 'FormField con aria-describedby, filas Checkbox/RadioGroup de 44px, AlertBanner y ConfirmAlertDialog.',
      },
      'auth-and-settings-flow': {
        index: '21',
        tabLabel: 'Auth y Ajustes',
        title: 'Flujo de Autenticación y Ajustes',
        summary: 'AuthSignInCard (botón de contraseña 44px, Passkey/Magic-Link, role="alert"), OtpVerificationCard de 6 dígitos y AccountApiKeySettings.',
      },
      'pricing-and-booking-trust': {
        index: '22',
        tabLabel: 'Precios y Reserva',
        title: 'Matriz de Precios y Reserva Confiable',
        summary: 'PricingTierMatrix asimétrica de 3 niveles con selector radiogroup y BookingCheckoutTrustCard con horarios de 44px y pie VietQR.',
      },
      'onboarding-and-async-states': {
        index: '23',
        tabLabel: 'Onboarding y Estados Async',
        title: 'Onboarding y Estados Asíncronos',
        summary: 'OnboardingChecklistCard con role="progressbar" y contador tabular-nums más AsyncSurfaceState para estados vacío, error, sin conexión y restringido.',
      },
      'upload-and-media-dropzone': {
        index: '24',
        tabLabel: 'Zona de Carga',
        title: 'Carga de Archivos y Dropzone',
        summary: 'FileUploadDropzone accesible con input sr-only real, botón de 44px, validación MIME/tamaño con role="alert" y barras de progreso.',
      },
      'responsive-app-shell': {
        index: '25',
        tabLabel: 'App Shell',
        title: 'App Shell Responsivo',
        summary: 'Shell SaaS con overflow-x-clip para paneles fijos, cajón móvil con dialog nativo, búsqueda segura IME y lienzo de 4 estados.',
      },
      'kpi-and-sparkline-telemetry': {
        index: '26',
        tabLabel: 'Telemetría KPI',
        title: 'Telemetría KPI y Sparkline SVG',
        summary: 'Sparkline SVG sin dependencias, TrendDeltaPill con tabular-nums, barras comparativas y tabla .sr-only con filtros de 44px.',
      },
      'ai-approval-and-diff-review': {
        index: '27',
        tabLabel: 'Aprobación IA y Diff',
        title: 'Aprobación IA y Revisión de Diff',
        summary: 'Tarjeta de propuesta IA con diff unificado/dividido (+/-), insignia de riesgo, atajos A/R/E seguros en inputs y barra de deshacer.',
      },
      'faceted-filter-and-wizard': {
        index: '28',
        tabLabel: 'Filtros y Asistente',
        title: 'Filtro por Facetas y Asistente Multipaso',
        summary: 'Barra de filtros segura para IME con píldoras aria-pressed y conteo tabular-nums, más asistente validado con pie safe-area.',
      },
      'ai-prompt-composer': {
        index: '29',
        tabLabel: 'Compositor IA',
        title: 'Compositor de Prompts IA',
        summary: 'Barra de prompt segura para IME con adjuntos, selector de modelo/razonamiento, comandos rápidos y medidor de contexto tabular-nums.',
      },
      'billing-and-quota-plans': {
        index: '30',
        tabLabel: 'Facturación y Cuota',
        title: 'Planes de Facturación y Cuota de Uso',
        summary: 'Selector mensual/anual, barras de cuota role="meter", 3 planes, confirmación en <dialog> nativo y tabla de facturas con scroll horizontal.',
      },
      'split-pane-triage-inspector': {
        index: '31',
        tabLabel: 'Inspector de Triaje',
        title: 'Inspector de Triaje de Panel Dividido',
        summary: 'Cola operativa filtrable con navegación por teclado, inspector fijo en escritorio, 4 estados y hoja <dialog> nativa en móvil.',
      },
      'async-lifecycle-data-view': {
        index: '32',
        tabLabel: 'Ciclo Asíncrono',
        title: 'Vista de Datos con Ciclo de Vida Asíncrono',
        summary: 'Vista completa de 4 estados con esqueleto aria-busy, estados vacíos inicial y sin coincidencias, reintento role="alert" con instantánea en caché y tabla filtrable.',
      },
      'progressive-booking-and-form-flow': {
        index: '33',
        tabLabel: 'Reserva Progresiva',
        title: 'Flujo Progresivo de Reserva y Formulario',
        summary: 'Stepper de 3 pasos para reservas y onboarding con objetivos táctiles >=44px, entradas text-base md:text-sm seguras para IME, autoComplete, validación aria-invalid y bloqueo de doble envío.',
      },
      'accessible-chart-and-telemetry': {
        index: '34',
        tabLabel: 'Gráfico Accesible',
        title: 'Gráfico Temporal y Telemetría Accesible',
        summary: 'Gráfico SVG multiserie con role="img", <title>, conmutadores de periodo y serie, navegación por teclado (ArrowLeft/ArrowRight), barra de lectura sin recortes y tabla semántica alternable.',
      },
      'accessible-kanban-and-board': {
        index: '35',
        tabLabel: 'Tablero Kanban',
        title: 'Tablero Kanban Accesible',
        summary: 'Tablero Kanban adaptable móvil primero con Space/Enter para agarrar y soltar, movimiento con flechas, botones táctiles >=44px, alta rápida segura para IME y reversión optimista ante fallos simulados.',
      },
    },
    blocksSection: {
      eyebrow: 'Planos de Página Completa (5 registry:block)',
      title: 'Bloques de Página Completa (Registry Blocks)',
      subtitle: 'Instala arquitecturas de página completa con un solo comando shadcn CLI y dependencias registryDependencies resueltas.',
      depsLabel: 'Recetas compuestas',
      copyCliLabel: 'Copiar npx shadcn add',
      copiedCliLabel: 'Copiado',
      openJsonLabel: 'Abrir JSON del bloque',
      previewLabel: 'Vista previa interactiva',
      sourceLabel: 'Ver código y prompt',
      hideSourceLabel: 'Ocultar código',
      copyCodeLabel: 'Copiar código del framework',
      copiedCodeLabel: 'Código copiado',
      copyPromptLabel: 'Copiar prompt de agente',
      copiedPromptLabel: 'Prompt copiado',
      viewportFull: 'Completo (100%)',
      viewportTablet: 'Tableta (768px)',
      viewportMobile: 'Móvil (375px)',
    },
    commandPalette: {
      triggerLabel: 'Abrir paleta de recetas',
      shortcutHint: 'Pulsa Cmd/Ctrl+K para abrir la paleta de cabecera',
      inlineSearchLabel: 'Filtro multilingüe en vivo',
      placeholder: 'Prueba "audit", "preset", "tokens" o "dark"...',
      tryHint: 'Búsquedas rápidas:',
      sampleChips: [
        { label: 'audit', query: 'audit' },
        { label: 'preset', query: 'preset' },
        { label: 'tokens', query: 'tokens' },
        { label: 'dark', query: 'dark' },
      ],
      emptyMessage: 'No hay comandos coincidentes.',
      lastExecuted: 'Último ejecutado:',
      dialogTitle: 'Paleta de comandos de recetas',
      closeLabel: 'Cerrar diálogo',
    },
    cinematicWordmark: {
      inputLabel: 'Editar texto del logotipo',
      inputPlaceholder: 'PRECISION',
      presetNote: 'Responde en vivo al preajuste y polaridad de la cabecera.',
      layerBadges: ['L1 Tinta base', 'L2 Lavado ambiental', 'L3 Antorcha óptica', 'L4 Barrido especular'],
    },
    motionPrimitives: {
      pointerNote: 'Los efectos de puntero solo se activan con (hover: hover), (pointer: fine) y prefers-reduced-motion: no-preference.',
      spotlightTitle: 'SpotlightGrid + Tilt3DCard',
      tiltTitle: 'Traslación y perspectiva 3D independientes',
      tiltBody: 'La elevación al pasar el cursor usa CSS translate para componerse sin chocar con perspective(1000px) rotateX/Y.',
      magneticLabel: 'Atracción magnética',
      magneticClicks: 'Activaciones:',
      copySnippetLabel: 'CopyMorphButton',
      copySnippetButton: 'Copiar CLI',
      borderBeamBody: 'Rotación de 1px con gradiente cónico @property --beam-angle en GPU; estático si hay movimiento reducido.',
      borderBeamOn: 'Haz: Activo',
      borderBeamOff: 'Haz: Inactivo',
    },
    tactical3d: {
      pulsePrimary: 'Emitir pulso primario',
      pulseSecondary: 'Emitir pulso secundario',
      nodesLabel: '26 nodos Fibonacci (TypedArray)',
      pulsesLabel: 'Pulsos',
      runtimeNote: 'useCanvasLoop: IO + visibilidad + límite DPR <= 1.5',
    },
    parallaxStage: {
      progressLabel: 'Progreso de scroll',
      reducedOn: 'Movimiento reducido: ACTIVO',
      reducedOff: 'Movimiento reducido: INACTIVO',
      resetLabel: 'Restablecer',
      stageEyebrow: 'Escenario 2.5D',
      stageTitle: 'Paralaje en compositor',
      stageBody: 'Las capas de fondo, plano medio, título y primer plano se trasladan en translate3d independientemente.',
    },
    themeTransition: {
      toggleLabel: 'Alternar onda de polaridad',
      darkLabel: 'Obsidian Dark (#09090B)',
      lightLabel: 'Crisp Light (#FFFFFF)',
      previewTitle: 'Superficie de polaridad sincronizada',
      previewBody: 'Actualiza root.style.colorScheme y <meta name="color-scheme"> juntos dentro de startViewTransition.',
    },
    editorialOverlays: {
      openPreviewLabel: 'Abrir QuickPreview <dialog>',
      dismissHint: 'Esc o toque en el fondo para cerrar',
      dialogTitle: 'QuickPreviewDialog (Capa superior)',
      dialogSubtitle: '<dialog> nativo con overscroll-behavior: contain',
      dialogBody: 'Usa showModal(), closedby="any" en Chromium/Firefox y detección onPointerDown en Safari sin mutar body overflow.',
      closeLabel: 'Cerrar vista previa',
    },
    adminSurface: {
      headerTitle: 'Operaciones de pedidos y despliegues',
      headerSubtitle: 'Espacio centrado en objetos: haz clic en cualquier cliente para editar en línea, cambiar plan/región o crear un pedido.',
      headerBadge: 'PROD-VN-01',
      newDeployment: 'Nuevo pedido',
      resetDemo: 'Restablecer',
      stats: {
        revenueLabel: 'Ingresos recurrentes (VND)',
        revenueDelta: '+14.2%',
        latencyLabel: 'Latencia Edge P95',
        latencyDelta: '-8ms',
        activeLabel: 'Despliegues activos',
        activeDelta: '99.94%',
      },
      tableTitle: 'Pedidos activos',
      inlineEditHint: 'Haz clic en el nombre para editar (Enter guarda, Esc cancela)',
      columns: {
        order: 'ID',
        customer: 'Cliente',
        tier: 'Plan',
        region: 'Región y SLA',
        amount: 'Importe (VND)',
        actions: 'Acciones',
      },
      regions: ['HAN-01', 'SGN-02', 'SIN-01'],
      tiers: ['Starter', 'Growth', 'Enterprise'],
      popoverLabel: 'Configurar',
      popoverHint: 'Composición Popover Rung 3',
      unsavedChanges: 'Cambios sin guardar en el espacio de pedidos',
      discard: 'Descartar',
      save: 'Guardar cambios',
      saving: 'Guardando...',
      savedToast: 'Cambios guardados en el estado del espacio de trabajo.',
      modalTitle: 'Crear despliegue de pedido',
      modalSubtitle: 'Formulario de columna única con un máximo de 6 campos visibles.',
      fieldOrderName: 'Referencia del pedido',
      fieldCustomer: 'Nombre del cliente',
      fieldAmount: 'Importe (VND)',
      fieldTier: 'Nivel de plan',
      fieldRegion: 'Región Edge',
      moreOptions: 'Opciones avanzadas',
      fieldNotes: 'Notas del despliegue',
      createAction: 'Crear pedido',
      cancelAction: 'Cancelar',
      clearAllAction: 'Vaciar todo',
      confirmTitle: '¿Eliminar todos los pedidos?',
      confirmBody: 'Vacía el espacio de trabajo para inspeccionar el contrato vacío de AdminEmptyState. Puedes restaurarlo en cualquier momento.',
      confirmDanger: 'Eliminar pedidos',
      emptyTitle: 'Sin despliegues activos',
      emptyDescription: 'Se eliminaron todos los pedidos. Restaura los datos de ejemplo o crea uno nuevo.',
      emptyRestore: 'Restaurar pedidos de ejemplo',
    },
    loadingSystem: {
      splashTitle: 'Nivel 1 — BrandLogoSplash (escenario contenido)',
      splashLabel: 'Inicializando Precision Lab',
      topProgressLabel: 'Nivel 2 — BrandTopProgress (barra superior)',
      topProgressOn: 'Ejecutando: barrido de barra',
      topProgressOff: 'Activar progreso superior',
      spinnerLabel: 'Nivel 2 — BrandSpinner',
      aiThinkingLabel: 'Nivel 2 — AiThinkingLoader',
      aiThinkingText: 'Auditando tokens',
      skeletonTitle: 'Nivel 3 — ContextualSkeletons (CLS cero)',
      toggleSkeletonLoading: 'Mostrar esqueleto',
      toggleSkeletonLoaded: 'Mostrar tarjeta cargada',
      loadedCardTitle: 'Paquete Edge Worker',
      loadedCardMetric: '42.8 kB',
      loadedCardBody: 'Presupuesto SSR comprimido con gzip + hidratación en cliente verificado.',
      compositorNote: 'Todas las animaciones usan solo transform y opacity en compositor y se detienen con prefers-reduced-motion: reduce.',
    },
  },
};
