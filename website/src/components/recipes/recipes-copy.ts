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
  | 'adaptive-bento-grid';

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
  };
  categories: Record<Exclude<RecipeCategory, 'All'>, string>;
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
};
