import type { Locale } from '@/lib/i18n';
import type { BriefAssistant, BriefFramework, BriefScenarioId, BriefScope } from './brief-builder';

export interface TokensCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  tabs: {
    brief: string;
    studio: string;
    compiler: string;
    diff: string;
  };
  brief: {
    q1Title: string;
    q1Hint: string;
    q2Title: string;
    q3Title: string;
    q4Title: string;
    scopeLabel: string;
    scopes: Record<BriefScope, { label: string; hint: string }>;
    frameworkLabel: string;
    frameworks: Record<BriefFramework, string>;
    assistantLabel: string;
    assistants: Record<BriefAssistant, string>;
    primaryHexLabel: string;
    secondaryHexLabel: string;
    primaryHexPlaceholder: string;
    secondaryHexPlaceholder: string;
    clearHexBtn: string;
    polarityLabel: string;
    brandNameLabel: string;
    brandNamePlaceholder: string;
    visitorActionLabel: string;
    visitorActionPlaceholder: string;
    primaryArtifactLabel: string;
    primaryArtifactPlaceholder: string;
    primaryArtifactHint: string;
    guardsLabel: string;
    guards: {
      noEmoji: string;
      strictContrast: string;
      mobileTouchAndZoom: string;
      respectReducedMotion: string;
    };
    scenarios: Record<BriefScenarioId, { label: string; summary: string }>;
    matchedDirectionLabel: string;
    recommendedRecipesLabel: string;
    generateBtn: string;
    generatingBtn: string;
    jumpToReview: string;
    previewDraftBtn: string;
    previewingDraftBtn: string;
    approveBtn: string;
    approvingBtn: string;
    draftBadge: string;
    draftCardTitle: string;
    draftCardHint: string;
    draftStaleNotice: string;
    approvedBadge: string;
    customAestheticLabel: string;
    customLayoutLabel: string;
    promptOutputTitle: string;
    designMdOutputTitle: string;
    copyPromptPrefix: string;
    copyDesignMdBtn: string;
    customizeInStudioBtn: string;
    rulesOutputTitle: string;
    rulesOutputHint: string;
    copyRulesPrefix: string;
    downloadRulesPrefix: string;
    cliOutputTitle: string;
    copyCliBtn: string;
    emptyOutputHint: string;
    dualPreviewTitle: string;
    dualPreviewSubtitle: string;
    mobileViewportLabel: string;
    desktopViewportLabel: string;
    downloadHtmlPreviewBtn: string;
    primaryArtifactFallback: string;
    visitorActionFallback: string;
    invalidHexError: string;
    brownfieldTitle: string;
    brownfieldHint: string;
    brownfieldTextareaLabel: string;
    brownfieldTextareaPlaceholder: string;
    loadSampleTailwindBtn: string;
    loadSampleCssBtn: string;
    loadSampleComponentsJsonBtn: string;
    uploadFileBtn: string;
    extractDraftBtn: string;
    extractingDraftBtn: string;
    extractedSummaryPrefix: string;
    extractEmptyError: string;
    extractNoColorsError: string;
    intentTitle: string;
    intentHint: string;
    intentPlaceholder: string;
    intentApplyBtn: string;
    intentConfidenceLabel: string;
    intentSamples: readonly { label: string; query: string }[];
  };
  studio: {
    brandLabel: string;
    brandPlaceholder: string;
    domainLabel: string;
    aestheticLabel: string;
    layoutLabel: string;
    motionLabel: string;
    polarityLabel: string;
    hueLabel: string;
    secondaryHueLabel: string;
    primaryHexLabel: string;
    secondaryHexLabel: string;
    primaryHexPlaceholder: string;
    secondaryHexPlaceholder: string;
    clearHexBtn: string;
    synthesizeBtn: string;
    synthesizingBtn: string;
    openInCompilerBtn: string;
    specimenTitle: string;
    specimenBadge: string;
    specimenHeading: string;
    specimenBody: string;
    specimenPrimaryCta: string;
    specimenSecondaryCta: string;
    contrastTitle: string;
    lightModeLabel: string;
    darkModeLabel: string;
    pairLabel: string;
    wcagLabel: string;
    apcaLabel: string;
    passBadge: string;
    warnBadge: string;
    pairBodyOnCanvas: string;
    pairMutedOnCanvas: string;
    pairFgOnPrimary: string;
    pairFgOnSecondary: string;
    pairGradientWorstCase: string;
    outputTitle: string;
    outputTabs: {
      css: string;
      dtcg: string;
      designMd: string;
      mcp: string;
    };
  };
  compiler: {
    sampleLabel: string;
    samples: {
      dtcg: string;
      css: string;
      designMd: string;
    };
    sourceFormatLabel: string;
    sourceFormats: {
      auto: string;
      dtcg: string;
      css: string;
      designMd: string;
      resolver: string;
    };
    brandLabel: string;
    brandPlaceholder: string;
    legacyThemeLabel: string;
    legacyThemeHint: string;
    loadShadcnSampleBtn: string;
    shadcnCompatLabel: string;
    inputLabel: string;
    inputPlaceholder: string;
    compileBtn: string;
    compilingBtn: string;
    tokenCountLabel: string;
    detectedFormatLabel: string;
    contrastStatusLabel: string;
    outputTitle: string;
    outputTabs: {
      css: string;
      dtcg: string;
      designMd: string;
    };
  };
  diff: {
    beforeLabel: string;
    afterLabel: string;
    beforePlaceholder: string;
    afterPlaceholder: string;
    loadSampleBtn: string;
    useStudioAfterBtn: string;
    compareBtn: string;
    comparingBtn: string;
    verdictPass: string;
    verdictRegression: string;
    regressionsLabel: string;
    improvementsLabel: string;
    polarityLabel: string;
    pairLabel: string;
    beforeRatioLabel: string;
    afterRatioLabel: string;
    deltaLabel: string;
    statusLabel: string;
    statusRegression: string;
    statusImproved: string;
    statusUnchanged: string;
    statusAdded: string;
    statusRemoved: string;
    copyReportBtn: string;
  };
  polarities: {
    'dual-polarity': string;
    'dark-first': string;
    'light-first': string;
    'dark-only': string;
    'light-only': string;
  };
  actions: {
    copy: string;
    copied: string;
    copyShareLink: string;
    shareLinkCopied: string;
  };
  errors: {
    synthesizeFailed: string;
    compileFailed: string;
    diffFailed: string;
    emptyInput: string;
    emptyDiffInput: string;
  };
}

const EN_COPY: TokensCopy = {
  eyebrow: 'Token & Polarity Workbench',
  title: 'Design Direction & W3C DTCG 2025.10 Compiler',
  subtitle:
    'Synthesize dual-polarity or single-theme OKLCH palettes with WCAG 2.2 AA & APCA verification, then compile bidirectionally across DTCG JSON, Tailwind v4 CSS, and DESIGN.md.',
  tabs: {
    brief: 'Project Brief & AI Prompt',
    studio: 'Direction & Polarity Studio',
    compiler: 'W3C DTCG 2025.10 Compiler',
    diff: 'Contrast Regression Diff',
  },
  brief: {
    q1Title: '1. Product Scenario',
    q1Hint: 'Templates are optional starting points—pick a product shape or choose Custom to set your own aesthetic and layout.',
    q2Title: '2. Scope, Framework & AI Assistant',
    q3Title: '3. Optional Brand Colors & Polarity',
    q4Title: '4. Project Identity & Anti-Slop Guards',
    scopeLabel: 'Delivery Scope',
    scopes: {
      brownfield: { label: 'Brownfield Polish', hint: 'Preserve existing routes, state, and business logic' },
      greenfield: { label: 'Greenfield Build', hint: 'Scaffold fresh semantic tokens and components' },
    },
    frameworkLabel: 'Target Framework',
    frameworks: {
      react: 'React',
      vue: 'Vue',
      svelte: 'Svelte',
      'web-components': 'Web Components',
    },
    assistantLabel: 'AI Coding Assistant',
    assistants: {
      claude: 'Claude Code',
      cursor: 'Cursor',
      codex: 'Codex',
      antigravity: 'Antigravity',
    },
    primaryHexLabel: 'Primary Brand Hex (Optional)',
    secondaryHexLabel: 'Secondary Brand Hex (Optional)',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: 'Clear',
    polarityLabel: 'Theme Polarity',
    brandNameLabel: 'Brand or Project Name',
    brandNamePlaceholder: 'Acme Studio',
    visitorActionLabel: 'Primary Visitor Action',
    visitorActionPlaceholder: 'Book a 15-minute diagnostic consultation',
    primaryArtifactLabel: 'Primary Domain Artifact',
    primaryArtifactPlaceholder: 'Split-pane operational triage queue with inline inspector',
    primaryArtifactHint: 'Anchors the hero & primary canvas around a concrete domain surface instead of generic 3-card grids.',
    guardsLabel: 'Anti-Slop & Accessibility Guards',
    guards: {
      noEmoji: 'No UI emojis (1.6-2px stroke Lucide/SVG icons only)',
      strictContrast: 'Strict WCAG 2.2 AA contrast (>= 4.5:1 body, >= 3.0:1 UI)',
      mobileTouchAndZoom: '44px touch targets & >= 16px mobile inputs (zero iOS zoom)',
      respectReducedMotion: 'Guard motion with prefers-reduced-motion: reduce',
    },
    scenarios: {
      'saas-pricing': { label: 'SaaS & Pricing', summary: 'Swiss editorial hierarchy with crisp plan comparison' },
      'local-booking': { label: 'Local Booking', summary: 'Warm organic trust cues and clear appointment flow' },
      'admin-ops': { label: 'Admin & Ops', summary: 'High-craft monochrome density for telemetry and tables' },
      'ai-workspace': { label: 'AI Workspace', summary: 'Spatial bento composer with artifact preview panes' },
      'auth-settings': { label: 'Auth & Settings', summary: 'Focused identity, passkey, and API key management' },
      'docs-editorial': { label: 'Docs & Editorial', summary: 'Readable monograph prose with sticky code specimens' },
      'brownfield-polish': { label: 'Brownfield Polish', summary: 'Non-breaking token layer and contrast remediation' },
      custom: { label: 'Custom Direction', summary: 'Start from scratch with your own aesthetic and layout grammar' },
    },
    matchedDirectionLabel: 'Matched Direction',
    recommendedRecipesLabel: 'Recommended Recipes',
    generateBtn: 'Generate Approved Brief & AI Prompt',
    generatingBtn: 'Generating Brief...',
    jumpToReview: 'Go to brief review',
    previewDraftBtn: 'Preview Draft Direction',
    previewingDraftBtn: 'Previewing Draft...',
    approveBtn: 'Approve Brief & Unlock Exports',
    approvingBtn: 'Approving Brief...',
    draftBadge: 'DRAFT',
    draftCardTitle: 'Unapproved Draft Brief',
    draftCardHint: 'URL and form choices are an unapproved draft. Do not write repository files or AI rules until you explicitly approve this brief.',
    draftStaleNotice: 'Inputs changed—previous approval and preview were cleared. Preview or approve the updated draft.',
    approvedBadge: 'APPROVED SNAPSHOT',
    customAestheticLabel: 'Custom Aesthetic Archetype',
    customLayoutLabel: 'Custom Layout Grammar',
    promptOutputTitle: 'Approved AI Prompt',
    designMdOutputTitle: 'DESIGN.md Specification',
    copyPromptPrefix: 'Copy Prompt for',
    copyDesignMdBtn: 'Copy DESIGN.md',
    customizeInStudioBtn: 'Customize in Studio',
    rulesOutputTitle: 'Persistent Repo AI Rule',
    rulesOutputHint: 'Save this contract in your repository so future AI sessions enforce your locked tokens and guards automatically.',
    copyRulesPrefix: 'Copy',
    downloadRulesPrefix: 'Download',
    cliOutputTitle: 'Terminal Bootstrap & CI Audit',
    copyCliBtn: 'Copy CLI Commands',
    emptyOutputHint: 'Configure your brief on the left and generate a contrast-verified prompt + DESIGN.md.',
    dualPreviewTitle: 'Pre-Approval Dual-Viewport Stage',
    dualPreviewSubtitle: '375px Mobile + 1440px Desktop live contract preview (0 repository files modified)',
    mobileViewportLabel: '375px Mobile',
    desktopViewportLabel: '1440px Desktop',
    downloadHtmlPreviewBtn: 'Download 375px + 1440px HTML Preview',
    primaryArtifactFallback: 'Interactive workspace & primary flow',
    visitorActionFallback: 'Start Building',
    invalidHexError: 'Enter a valid #RGB or #RRGGBB hex color (for example #1B4332).',
    brownfieldTitle: 'Import Existing CSS / tailwind.config',
    brownfieldHint: 'Paste your globals.css, DTCG JSON, or tailwind.config.{js,ts} to extract brand colors and polarity into the Draft brief (zero code execution).',
    brownfieldTextareaLabel: 'Existing CSS or tailwind.config source',
    brownfieldTextareaPlaceholder: 'Paste :root / .dark CSS variables or module.exports = { theme: { colors: ... } }',
    loadSampleTailwindBtn: 'Load Sample tailwind.config',
    loadSampleCssBtn: 'Load Sample globals.css',
    loadSampleComponentsJsonBtn: 'Load Sample components.json',
    uploadFileBtn: 'Upload .css / .ts / .js',
    extractDraftBtn: 'Extract into Draft',
    extractingDraftBtn: 'Extracting...',
    extractedSummaryPrefix: 'Extracted to Draft',
    extractEmptyError: 'Paste CSS, DTCG JSON, or tailwind.config source before extracting.',
    extractNoColorsError: 'No semantic color tokens were found in the pasted source.',
    intentTitle: 'Plain-Language Intent Quick-Matcher',
    intentHint: 'Describe what you are building in everyday words or reference vibes to pre-fill scenario, polarity, aesthetic, and primary artifact.',
    intentPlaceholder: 'e.g. Linear-style dark incident triage workbench, or warm local clinic booking...',
    intentApplyBtn: 'Apply Recommended Setup',
    intentConfidenceLabel: 'Match confidence',
    intentSamples: [
      { label: 'Linear ops triage', query: 'Linear-style high-density dark ops triage queue' },
      { label: 'Stripe SaaS billing', query: 'Stripe SaaS billing and pricing tier comparator' },
      { label: 'Warm clinic booking', query: 'Warm organic local clinic appointment booking' },
      { label: 'AI diff studio', query: 'AI agent chat workspace with streaming diff review' },
    ],
  },
  studio: {
    brandLabel: 'Brand Name',
    brandPlaceholder: 'Precision Lab',
    domainLabel: 'Product Domain',
    aestheticLabel: 'Aesthetic Archetype',
    layoutLabel: 'Layout Grammar',
    motionLabel: 'Motion Archetype',
    polarityLabel: 'Theme Polarity',
    hueLabel: 'Primary Hue (OKLCH)',
    secondaryHueLabel: 'Secondary Hue (OKLCH)',
    primaryHexLabel: 'Primary Brand Hex (Optional)',
    secondaryHexLabel: 'Secondary Brand Hex (Optional)',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: 'Clear',
    synthesizeBtn: 'Synthesize Direction',
    synthesizingBtn: 'Synthesizing...',
    openInCompilerBtn: 'Open in DTCG Compiler',
    specimenTitle: 'Live Surface Specimen',
    specimenBadge: 'Verified Contrast',
    specimenHeading: 'Accessible polarity without contrast drift',
    specimenBody:
      'Accent foregrounds, hairline borders, and surface elevation are tuned automatically for the selected polarity.',
    specimenPrimaryCta: 'Primary Action',
    specimenSecondaryCta: 'Gradient Action',
    contrastTitle: 'WCAG 2.2 AA & APCA Lc Contrast Matrix',
    lightModeLabel: 'Crisp Light',
    darkModeLabel: 'Obsidian Dark',
    pairLabel: 'Token Pair',
    wcagLabel: 'WCAG Ratio',
    apcaLabel: 'APCA Lc',
    passBadge: 'PASS',
    warnBadge: 'WARN',
    pairBodyOnCanvas: 'Body on Canvas',
    pairMutedOnCanvas: 'Muted on Canvas',
    pairFgOnPrimary: 'Ink on Primary',
    pairFgOnSecondary: 'Ink on Secondary',
    pairGradientWorstCase: 'Gradient Worst-Case',
    outputTitle: 'Generated Artifacts',
    outputTabs: {
      css: 'CSS Tokens',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
      mcp: 'MCP Payload',
    },
  },
  compiler: {
    sampleLabel: 'Load Sample',
    samples: {
      dtcg: 'DTCG 2025.10 JSON',
      css: 'Tailwind v4 @theme CSS',
      designMd: 'DESIGN.md',
    },
    sourceFormatLabel: 'Source Format',
    sourceFormats: {
      auto: 'Auto-detect',
      dtcg: 'W3C DTCG JSON',
      css: 'Tailwind v4 CSS',
      designMd: 'DESIGN.md',
      resolver: 'DTCG 2025.10 Resolver',
    },
    brandLabel: 'Brand Override',
    brandPlaceholder: 'Precision Lab',
    legacyThemeLabel: 'Legacy @theme syntax',
    loadShadcnSampleBtn: 'Load shadcn / v0 globals.css',
    shadcnCompatLabel: 'Emit shadcn/ui & Radix CSS variable bridge',
    legacyThemeHint: 'Emit :root + .dark blocks instead of @theme inline + light-dark()',
    inputLabel: 'Source Token Input',
    inputPlaceholder: 'Paste W3C DTCG JSON, Resolver JSON, Tailwind v4 CSS, or DESIGN.md...',
    compileBtn: 'Compile Tokens',
    compilingBtn: 'Compiling...',
    tokenCountLabel: 'Tokens Compiled',
    detectedFormatLabel: 'Source',
    contrastStatusLabel: 'Contrast',
    outputTitle: 'Compiled Outputs',
    outputTabs: {
      css: 'Tailwind v4 @theme CSS',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
    },
  },
  diff: {
    beforeLabel: 'Before (Baseline Tokens)',
    afterLabel: 'After (Candidate Tokens)',
    beforePlaceholder: 'Paste baseline DTCG JSON, CSS, or DESIGN.md...',
    afterPlaceholder: 'Paste updated DTCG JSON, CSS, or DESIGN.md...',
    loadSampleBtn: 'Load Regression Sample',
    useStudioAfterBtn: 'Use Studio Output as After',
    compareBtn: 'Compare Contrast',
    comparingBtn: 'Comparing...',
    verdictPass: 'PASS',
    verdictRegression: 'REGRESSION DETECTED',
    regressionsLabel: 'Regressions',
    improvementsLabel: 'Improvements',
    polarityLabel: 'Polarity',
    pairLabel: 'Token Pair',
    beforeRatioLabel: 'Before',
    afterRatioLabel: 'After',
    deltaLabel: 'Delta',
    statusLabel: 'Status',
    statusRegression: 'Regression',
    statusImproved: 'Improved',
    statusUnchanged: 'Unchanged',
    statusAdded: 'Added',
    statusRemoved: 'Removed',
    copyReportBtn: 'Copy Diff Report',
  },
  polarities: {
    'dual-polarity': 'Dual Polarity',
    'dark-first': 'Dark First',
    'light-first': 'Light First',
    'dark-only': 'Dark Only',
    'light-only': 'Light Only',
  },
  actions: {
    copy: 'Copy',
    copied: 'Copied',
    copyShareLink: 'Copy Share Link',
    shareLinkCopied: 'Link Copied',
  },
  errors: {
    synthesizeFailed: 'Unable to synthesize design direction. Check your inputs and try again.',
    compileFailed: 'Unable to compile tokens. Verify the input format and syntax.',
    diffFailed: 'Unable to compare contrast. Verify both token inputs and try again.',
    emptyInput: 'Enter DTCG JSON, CSS, or DESIGN.md content before compiling.',
    emptyDiffInput: 'Provide both Before and After token inputs before comparing.',
  },
};

const VI_COPY: TokensCopy = {
  eyebrow: 'Bàn Làm Việc Token & Cực Màu',
  title: 'Định Hướng Thiết Kế & Trình Biên Dịch W3C DTCG 2025.10',
  subtitle:
    'Tổng hợp bảng màu OKLCH hai cực hoặc đơn chủ đề kèm kiểm chứng WCAG 2.2 AA & APCA, sau đó biên dịch hai chiều giữa DTCG JSON, Tailwind v4 CSS và DESIGN.md.',
  tabs: {
    brief: 'Brief Dự Án & AI Prompt',
    studio: 'Studio Định Hướng & Cực Màu',
    compiler: 'Trình Biên Dịch W3C DTCG 2025.10',
    diff: 'So Sánh Suy Giảm Tương Phản',
  },
  brief: {
    q1Title: '1. Kịch Bản Sản Phẩm',
    q1Hint: 'Các mẫu chỉ là điểm khởi đầu tùy chọn—chọn một mô hình sản phẩm hoặc Tùy Chỉnh để tự chọn thẩm mỹ và bố cục.',
    q2Title: '2. Phạm Vi, Framework & Trợ Lý AI',
    q3Title: '3. Màu Thương Hiệu Tùy Chọn & Cực Màu',
    q4Title: '4. Danh Tính Dự Án & Hàng Rào Chống Slop',
    scopeLabel: 'Phạm Vi Triển Khai',
    scopes: {
      brownfield: { label: 'Nâng Cấp Brownfield', hint: 'Giữ nguyên route, state và logic nghiệp vụ hiện có' },
      greenfield: { label: 'Xây Mới Greenfield', hint: 'Khởi tạo token ngữ nghĩa và component sạch từ đầu' },
    },
    frameworkLabel: 'Framework Mục Tiêu',
    frameworks: {
      react: 'React',
      vue: 'Vue',
      svelte: 'Svelte',
      'web-components': 'Web Components',
    },
    assistantLabel: 'Trợ Lý Lập Trình AI',
    assistants: {
      claude: 'Claude Code',
      cursor: 'Cursor',
      codex: 'Codex',
      antigravity: 'Antigravity',
    },
    primaryHexLabel: 'Mã Hex Chính (Tùy Chọn)',
    secondaryHexLabel: 'Mã Hex Phụ (Tùy Chọn)',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: 'Xóa',
    polarityLabel: 'Cực Chủ Đề',
    brandNameLabel: 'Tên Thương Hiệu / Dự Án',
    brandNamePlaceholder: 'Acme Studio',
    visitorActionLabel: 'Hành Động Chính Của Người Dùng',
    visitorActionPlaceholder: 'Đặt lịch tư vấn chẩn đoán 15 phút',
    primaryArtifactLabel: 'Thành Phần Miền Chính (Domain Artifact)',
    primaryArtifactPlaceholder: 'Hàng đợi phân loại hai khung kèm trình kiểm tra chi tiết',
    primaryArtifactHint: 'Neo hero và vùng làm việc chính quanh giao diện đặc thù thay vì lưới 3 thẻ chung chung.',
    guardsLabel: 'Hàng Rào Chất Lượng & Khả Năng Tiếp Cận',
    guards: {
      noEmoji: 'Không dùng emoji UI (chỉ dùng icon Lucide/SVG nét 1.6-2px)',
      strictContrast: 'Tương phản WCAG 2.2 AA (>= 4.5:1 chữ thường, >= 3.0:1 UI)',
      mobileTouchAndZoom: 'Vùng chạm tối thiểu 44px & input >= 16px trên mobile',
      respectReducedMotion: 'Bảo vệ chuyển động bằng prefers-reduced-motion: reduce',
    },
    scenarios: {
      'saas-pricing': { label: 'SaaS & Bảng Giá', summary: 'Phân cấp kiểu Swiss editorial với bảng so sánh gói rõ ràng' },
      'local-booking': { label: 'Đặt Lịch Địa Phương', summary: 'Phong cách Warm organic tạo tin cậy và luồng đặt lịch gọn' },
      'admin-ops': { label: 'Quản Trị & Vận Hành', summary: 'Đơn sắc mật độ cao cho telemetry và bảng dữ liệu' },
      'ai-workspace': { label: 'Không Gian AI', summary: 'Bento không gian với khung soạn prompt và xem artifact' },
      'auth-settings': { label: 'Xác Thực & Cài Đặt', summary: 'Quản lý danh tính, passkey và API key tập trung' },
      'docs-editorial': { label: 'Tài Liệu & Biên Tập', summary: 'Văn bản dễ đọc kèm khối mã nguồn cố định' },
      'brownfield-polish': { label: 'Tinh Chỉnh Brownfield', summary: 'Lớp token không phá vỡ logic và sửa lỗi tương phản' },
      custom: { label: 'Hướng Tùy Chỉnh', summary: 'Tự chọn phong cách thẩm mỹ và ngữ pháp bố cục riêng' },
    },
    matchedDirectionLabel: 'Hướng Thiết Kế Khớp',
    recommendedRecipesLabel: 'Recipe Đề Xuất',
    generateBtn: 'Tạo Brief Đã Duyệt & AI Prompt',
    generatingBtn: 'Đang Tạo Brief...',
    jumpToReview: 'Đến phần xem trước và duyệt',
    previewDraftBtn: 'Xem Trước Bản Nháp',
    previewingDraftBtn: 'Đang Xem Trước...',
    approveBtn: 'Duyệt Brief & Mở Khóa Xuất Tệp',
    approvingBtn: 'Đang Duyệt Brief...',
    draftBadge: 'BẢN NHÁP',
    draftCardTitle: 'Bản Nháp Brief Chưa Duyệt',
    draftCardHint: 'Lựa chọn từ URL hoặc biểu mẫu chỉ là bản nháp chưa duyệt. Không ghi tệp vào kho mã hoặc quy tắc AI trước khi bạn xác nhận duyệt.',
    draftStaleNotice: 'Dữ liệu đầu vào đã thay đổi—bản duyệt và xem trước cũ đã được xóa. Hãy xem trước hoặc duyệt lại bản nháp mới.',
    approvedBadge: 'BẢN ĐÃ DUYỆT',
    customAestheticLabel: 'Phong Cách Thẩm Mỹ Tùy Chỉnh',
    customLayoutLabel: 'Ngữ Pháp Bố Cục Tùy Chỉnh',
    promptOutputTitle: 'AI Prompt Đã Duyệt',
    designMdOutputTitle: 'Đặc Tả DESIGN.md',
    copyPromptPrefix: 'Sao Chép Prompt cho',
    copyDesignMdBtn: 'Sao Chép DESIGN.md',
    customizeInStudioBtn: 'Tùy Chỉnh Trong Studio',
    rulesOutputTitle: 'Tệp Quy Tắc AI Lưu Trong Repo',
    rulesOutputHint: 'Lưu đặc tả này vào kho mã để các phiên AI sau tự động tuân thủ token và quy chuẩn đã khóa.',
    copyRulesPrefix: 'Sao Chép',
    downloadRulesPrefix: 'Tải Xuống',
    cliOutputTitle: 'Lệnh Khởi Tạo Terminal & Kiểm Tra CI',
    copyCliBtn: 'Sao Chép Lệnh CLI',
    emptyOutputHint: 'Cấu hình brief ở bên trái và nhấn tạo để nhận prompt chuẩn xác minh tương phản + DESIGN.md.',
    dualPreviewTitle: 'Sân khấu Xem trước Hai Khung hình (Pre-Approval)',
    dualPreviewSubtitle: 'Xem trước trực tiếp 375px Di động + 1440px Máy tính (0 tệp repo bị sửa đổi)',
    mobileViewportLabel: '375px Di động',
    desktopViewportLabel: '1440px Máy tính',
    downloadHtmlPreviewBtn: 'Tải xuống HTML Xem trước 375px + 1440px',
    primaryArtifactFallback: 'Không gian tương tác & luồng chính',
    visitorActionFallback: 'Bắt đầu ngay',
    invalidHexError: 'Nhập mã màu hex hợp lệ dạng #RGB hoặc #RRGGBB (ví dụ #1B4332).',
    brownfieldTitle: 'Nhập CSS / tailwind.config hiện có',
    brownfieldHint: 'Dán globals.css, DTCG JSON hoặc tailwind.config.{js,ts} để trích xuất màu thương hiệu và polarity vào bản nháp (không thực thi mã).',
    brownfieldTextareaLabel: 'Mã nguồn CSS hoặc tailwind.config hiện có',
    brownfieldTextareaPlaceholder: 'Dán biến CSS :root / .dark hoặc module.exports = { theme: { colors: ... } }',
    loadSampleTailwindBtn: 'Nạp mẫu tailwind.config',
    loadSampleCssBtn: 'Nạp mẫu globals.css',
    loadSampleComponentsJsonBtn: 'Nạp mẫu components.json',
    uploadFileBtn: 'Tải tệp .css / .ts / .js',
    extractDraftBtn: 'Trích xuất vào Draft',
    extractingDraftBtn: 'Đang trích xuất...',
    extractedSummaryPrefix: 'Đã trích xuất vào Draft',
    extractEmptyError: 'Hãy dán mã CSS, DTCG JSON hoặc tailwind.config trước khi trích xuất.',
    extractNoColorsError: 'Không tìm thấy token màu ngữ nghĩa nào trong mã nguồn đã dán.',
    intentTitle: 'Gợi ý nhanh từ mô tả tự nhiên',
    intentHint: 'Mô tả sản phẩm bằng ngôn ngữ thường ngày hoặc phong cách tham khảo để tự động điền kịch bản, chế độ sáng/tối, thẩm mỹ và thành phần chính.',
    intentPlaceholder: 'VD: Bảng điều khiển vận hành tối kiểu Linear, hoặc đặt lịch phòng khám ấm áp...',
    intentApplyBtn: 'Áp dụng cấu hình gợi ý',
    intentConfidenceLabel: 'Độ khớp',
    intentSamples: [
      { label: 'Vận hành kiểu Linear', query: 'Bảng điều khiển vận hành hàng đợi tối kiểu Linear' },
      { label: 'Bảng giá SaaS', query: 'Trang bảng giá và thanh toán SaaS kiểu Stripe' },
      { label: 'Đặt lịch phòng khám', query: 'Website đặt lịch phòng khám ấm áp thân thiện' },
      { label: 'Studio trợ lý AI', query: 'Không gian trò chuyện trợ lý AI và so sánh mã' },
    ],
  },
  studio: {
    brandLabel: 'Tên Thương Hiệu',
    brandPlaceholder: 'Precision Lab',
    domainLabel: 'Lĩnh Vực Sản Phẩm',
    aestheticLabel: 'Hình Mẫu Thẩm Mỹ',
    layoutLabel: 'Ngữ Pháp Bố Cục',
    motionLabel: 'Hình Mẫu Chuyển Động',
    polarityLabel: 'Cực Chủ Đề',
    hueLabel: 'Sắc Độ Chính (OKLCH)',
    secondaryHueLabel: 'Sắc Độ Phụ (OKLCH)',
    primaryHexLabel: 'Mã Hex Chính (Tùy Chọn)',
    secondaryHexLabel: 'Mã Hex Phụ (Tùy Chọn)',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: 'Xóa',
    synthesizeBtn: 'Tổng Hợp Định Hướng',
    synthesizingBtn: 'Đang tổng hợp...',
    openInCompilerBtn: 'Mở Trong Trình Biên Dịch DTCG',
    specimenTitle: 'Mẫu Bề Mặt Trực Tiếp',
    specimenBadge: 'Độ Tương Phản Đã Kiểm Chứng',
    specimenHeading: 'Cực màu chuẩn xác, không lệch tương phản',
    specimenBody:
      'Màu chữ trên nền nhấn, viền mảnh và độ nổi bề mặt được cân chỉnh tự động theo cực chủ đề đã chọn.',
    specimenPrimaryCta: 'Hành Động Chính',
    specimenSecondaryCta: 'Hành Động Gradient',
    contrastTitle: 'Ma Trận Tương Phản WCAG 2.2 AA & APCA Lc',
    lightModeLabel: 'Sáng Sắc Nét',
    darkModeLabel: 'Tối Obsidian',
    pairLabel: 'Cặp Token',
    wcagLabel: 'Tỷ Lệ WCAG',
    apcaLabel: 'APCA Lc',
    passBadge: 'ĐẠT',
    warnBadge: 'CẢNH BÁO',
    pairBodyOnCanvas: 'Chữ Chính / Nền',
    pairMutedOnCanvas: 'Chữ Phụ / Nền',
    pairFgOnPrimary: 'Chữ / Màu Chính',
    pairFgOnSecondary: 'Chữ / Màu Phụ',
    pairGradientWorstCase: 'Gradient Tệ Nhất',
    outputTitle: 'Tài Nguyên Tạo Ra',
    outputTabs: {
      css: 'CSS Tokens',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
      mcp: 'Payload MCP',
    },
  },
  compiler: {
    sampleLabel: 'Tải Mẫu',
    samples: {
      dtcg: 'DTCG 2025.10 JSON',
      css: 'Tailwind v4 @theme CSS',
      designMd: 'DESIGN.md',
    },
    sourceFormatLabel: 'Định Dạng Nguồn',
    sourceFormats: {
      auto: 'Tự nhận diện',
      dtcg: 'W3C DTCG JSON',
      css: 'Tailwind v4 CSS',
      designMd: 'DESIGN.md',
      resolver: 'DTCG 2025.10 Resolver',
    },
    brandLabel: 'Tên Thương Hiệu',
    brandPlaceholder: 'Precision Lab',
    legacyThemeLabel: 'Cú pháp @theme cũ',
    loadShadcnSampleBtn: 'Nạp globals.css shadcn / v0',
    shadcnCompatLabel: 'Xuất cầu nối biến CSS shadcn/ui & Radix',
    legacyThemeHint: 'Xuất khối :root + .dark thay cho @theme inline + light-dark()',
    inputLabel: 'Dữ Liệu Token Nguồn',
    inputPlaceholder: 'Dán W3C DTCG JSON, Resolver JSON, Tailwind v4 CSS hoặc DESIGN.md...',
    compileBtn: 'Biên Dịch Token',
    compilingBtn: 'Đang biên dịch...',
    tokenCountLabel: 'Số Token Đã Biên Dịch',
    detectedFormatLabel: 'Nguồn',
    contrastStatusLabel: 'Tương Phản',
    outputTitle: 'Kết Quả Biên Dịch',
    outputTabs: {
      css: 'Tailwind v4 @theme CSS',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
    },
  },
  diff: {
    beforeLabel: 'Trước (Token Chuẩn)',
    afterLabel: 'Sau (Token Ứng Viên)',
    beforePlaceholder: 'Dán DTCG JSON, CSS hoặc DESIGN.md chuẩn...',
    afterPlaceholder: 'Dán DTCG JSON, CSS hoặc DESIGN.md mới...',
    loadSampleBtn: 'Tải Mẫu Suy Giảm',
    useStudioAfterBtn: 'Dùng Kết Quả Studio Làm Sau',
    compareBtn: 'So Sánh Tương Phản',
    comparingBtn: 'Đang so sánh...',
    verdictPass: 'ĐẠT',
    verdictRegression: 'PHÁT HIỆN SUY GIẢM',
    regressionsLabel: 'Suy giảm',
    improvementsLabel: 'Cải thiện',
    polarityLabel: 'Cực màu',
    pairLabel: 'Cặp Token',
    beforeRatioLabel: 'Trước',
    afterRatioLabel: 'Sau',
    deltaLabel: 'Chênh lệch',
    statusLabel: 'Trạng thái',
    statusRegression: 'Suy giảm',
    statusImproved: 'Cải thiện',
    statusUnchanged: 'Không đổi',
    statusAdded: 'Thêm mới',
    statusRemoved: 'Đã xóa',
    copyReportBtn: 'Sao Chép Báo Cáo Diff',
  },
  polarities: {
    'dual-polarity': 'Hai Cực (Sáng & Tối)',
    'dark-first': 'Ưu Tiên Tối',
    'light-first': 'Ưu Tiên Sáng',
    'dark-only': 'Chỉ Tối',
    'light-only': 'Chỉ Sáng',
  },
  actions: {
    copy: 'Sao chép',
    copied: 'Đã sao chép',
    copyShareLink: 'Sao Chép Liên Kết',
    shareLinkCopied: 'Đã Sao Chép Liên Kết',
  },
  errors: {
    synthesizeFailed: 'Không thể tổng hợp định hướng thiết kế. Vui lòng kiểm tra thông số.',
    compileFailed: 'Không thể biên dịch token. Vui lòng kiểm tra định dạng và cú pháp.',
    diffFailed: 'Không thể so sánh tương phản. Vui lòng kiểm tra cả hai đầu vào token.',
    emptyInput: 'Vui lòng nhập nội dung DTCG JSON, CSS hoặc DESIGN.md trước khi biên dịch.',
    emptyDiffInput: 'Vui lòng nhập cả token Trước và Sau trước khi so sánh.',
  },
};

const ZH_COPY: TokensCopy = {
  eyebrow: '令牌与极性工作台',
  title: '设计方向与 W3C DTCG 2025.10 编译器',
  subtitle:
    '合成双极性或单主题 OKLCH 调色板并验证 WCAG 2.2 AA 与 APCA 对比度，随后在 DTCG JSON、Tailwind v4 CSS 与 DESIGN.md 之间双向编译。',
  tabs: {
    brief: '项目简报与 AI 提示词',
    studio: '方向与极性工作室',
    compiler: 'W3C DTCG 2025.10 编译器',
    diff: '对比度回归差异',
  },
  brief: {
    q1Title: '1. 产品场景',
    q1Hint: '模板仅作为可选起点——选择最接近的产品形态，或选择自定义以设定专属美学风格与布局语法。',
    q2Title: '2. 范围、框架与 AI 助手',
    q3Title: '3. 可选品牌色与主题极性',
    q4Title: '4. 项目标识与反模板护栏',
    scopeLabel: '交付范围',
    scopes: {
      brownfield: { label: '存量项目打磨', hint: '保留现有路由、状态与业务逻辑' },
      greenfield: { label: '全新项目构建', hint: '从零搭建语义化 Token 与组件' },
    },
    frameworkLabel: '目标框架',
    frameworks: {
      react: 'React',
      vue: 'Vue',
      svelte: 'Svelte',
      'web-components': 'Web Components',
    },
    assistantLabel: 'AI 编程助手',
    assistants: {
      claude: 'Claude Code',
      cursor: 'Cursor',
      codex: 'Codex',
      antigravity: 'Antigravity',
    },
    primaryHexLabel: '主品牌十六进制色（可选）',
    secondaryHexLabel: '辅助品牌十六进制色（可选）',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: '清除',
    polarityLabel: '主题极性',
    brandNameLabel: '品牌或项目名称',
    brandNamePlaceholder: 'Acme Studio',
    visitorActionLabel: '访客核心操作',
    visitorActionPlaceholder: '预约 15 分钟诊断咨询',
    primaryArtifactLabel: '核心领域组件 (Domain Artifact)',
    primaryArtifactPlaceholder: '带内联检查器的双栏运营分诊队列',
    primaryArtifactHint: '将首屏与主画布锚定在具体业务交互工件上，避免泛化的三栏卡片网格。',
    guardsLabel: '反模板与无障碍护栏',
    guards: {
      noEmoji: '禁用 UI 表情符号（仅使用 1.6-2px 描边 Lucide/SVG 图标）',
      strictContrast: '严格 WCAG 2.2 AA 对比度（正文 >= 4.5:1，UI >= 3.0:1）',
      mobileTouchAndZoom: '44px 触控目标与移动端 >= 16px 输入框（零 iOS 缩放）',
      respectReducedMotion: '使用 prefers-reduced-motion: reduce 保护动效',
    },
    scenarios: {
      'saas-pricing': { label: 'SaaS 与定价页', summary: '瑞士排版层级与清晰的方案对比矩阵' },
      'local-booking': { label: '本地预约服务', summary: '温润有机质感与清晰的预约流程' },
      'admin-ops': { label: '后台与运维', summary: '高精单色密度，适合遥测与数据表格' },
      'ai-workspace': { label: 'AI 工作台', summary: '空间便当盒编排器与产物预览面板' },
      'auth-settings': { label: '认证与设置', summary: '聚焦身份验证、通行密钥与 API 密钥管理' },
      'docs-editorial': { label: '文档与专栏', summary: '易读的长文排版与固定代码示例' },
      'brownfield-polish': { label: '存量项目打磨', summary: '非破坏性 Token 层与对比度修复' },
      custom: { label: '自定义方向', summary: '从零自选美学风格与布局语法' },
    },
    matchedDirectionLabel: '匹配的设计方向',
    recommendedRecipesLabel: '推荐配方',
    generateBtn: '生成已批准简报与 AI 提示词',
    generatingBtn: '正在生成简报...',
    jumpToReview: '前往简报审阅',
    previewDraftBtn: '预览草稿方向',
    previewingDraftBtn: '正在预览草稿...',
    approveBtn: '批准简报并解锁导出',
    approvingBtn: '正在批准简报...',
    draftBadge: '草稿',
    draftCardTitle: '未批准的简报草稿',
    draftCardHint: 'URL 与表单中的选择仅作未批准草稿。在明确批准此简报前，请勿写入仓库文件或 AI 规则。',
    draftStaleNotice: '输入已变更——先前的批准与预览已清除。请重新预览或批准更新后的草稿。',
    approvedBadge: '已批准快照',
    customAestheticLabel: '自定义美学原型',
    customLayoutLabel: '自定义布局语法',
    promptOutputTitle: '已批准 AI 提示词',
    designMdOutputTitle: 'DESIGN.md 规范',
    copyPromptPrefix: '复制提示词用于',
    copyDesignMdBtn: '复制 DESIGN.md',
    customizeInStudioBtn: '在工作室中微调',
    rulesOutputTitle: '仓库持久化 AI 规则文件',
    rulesOutputHint: '将此契约保存至代码库，让后续 AI 会话自动遵循已锁定的令牌与可访问性守卫。',
    copyRulesPrefix: '复制',
    downloadRulesPrefix: '下载',
    cliOutputTitle: '终端引导与 CI 审计命令',
    copyCliBtn: '复制 CLI 命令',
    emptyOutputHint: '在左侧配置项目简报并生成经对比度验证的提示词与 DESIGN.md。',
    dualPreviewTitle: '预审批双视口预览舞台',
    dualPreviewSubtitle: '375px 移动端 + 1440px 桌面端实时契约预览（未修改任何仓库文件）',
    mobileViewportLabel: '375px 移动端',
    desktopViewportLabel: '1440px 桌面端',
    downloadHtmlPreviewBtn: '下载 375px + 1440px HTML 预览',
    primaryArtifactFallback: '交互式工作区与核心流程',
    visitorActionFallback: '立即开始',
    invalidHexError: '请输入有效的 #RGB 或 #RRGGBB 十六进制颜色（例如 #1B4332）。',
    brownfieldTitle: '导入现有 CSS / tailwind.config',
    brownfieldHint: '粘贴 globals.css、DTCG JSON 或 tailwind.config.{js,ts}，将品牌色和明暗极性提取到草稿中（零代码执行）。',
    brownfieldTextareaLabel: '现有 CSS 或 tailwind.config 源码',
    brownfieldTextareaPlaceholder: '粘贴 :root / .dark CSS 变量或 module.exports = { theme: { colors: ... } }',
    loadSampleTailwindBtn: '加载 tailwind.config 示例',
    loadSampleCssBtn: '加载 globals.css 示例',
    loadSampleComponentsJsonBtn: '加载 components.json 示例',
    uploadFileBtn: '上传 .css / .ts / .js',
    extractDraftBtn: '提取到草稿',
    extractingDraftBtn: '提取中...',
    extractedSummaryPrefix: '已提取到草稿',
    extractEmptyError: '请先粘贴 CSS、DTCG JSON 或 tailwind.config 源码再提取。',
    extractNoColorsError: '在粘贴的源码中未找到语义化颜色令牌。',
    intentTitle: '自然语言意图快速匹配',
    intentHint: '用日常语言或参考风格描述你的产品，自动预填场景、明暗极性、视觉风格与核心工件。',
    intentPlaceholder: '例如：Linear 风格的暗色运维分诊台，或温暖的本地诊所预约...',
    intentApplyBtn: '应用推荐配置',
    intentConfidenceLabel: '匹配度',
    intentSamples: [
      { label: 'Linear 运维台', query: 'Linear-style high-density dark ops triage queue' },
      { label: 'SaaS 计费页', query: 'Stripe SaaS billing and pricing tier comparator' },
      { label: '温暖诊所预约', query: 'Warm organic local clinic appointment booking' },
      { label: 'AI 差异工作室', query: 'AI agent chat workspace with streaming diff review' },
    ],
  },
  studio: {
    brandLabel: '品牌名称',
    brandPlaceholder: 'Precision Lab',
    domainLabel: '产品领域',
    aestheticLabel: '美学原型',
    layoutLabel: '布局语法',
    motionLabel: '动效原型',
    polarityLabel: '主题极性',
    hueLabel: '主色相 (OKLCH)',
    secondaryHueLabel: '辅色相 (OKLCH)',
    primaryHexLabel: '主品牌十六进制色（可选）',
    secondaryHexLabel: '辅助品牌十六进制色（可选）',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: '清除',
    synthesizeBtn: '合成设计方向',
    synthesizingBtn: '正在合成...',
    openInCompilerBtn: '在 DTCG 编译器中打开',
    specimenTitle: '实时表面样本',
    specimenBadge: '已验证对比度',
    specimenHeading: '稳定极性与零漂移对比度',
    specimenBody: '强调前景墨色、细线边框与表面层级均根据所选主题极性自动校准。',
    specimenPrimaryCta: '主要操作',
    specimenSecondaryCta: '渐变操作',
    contrastTitle: 'WCAG 2.2 AA 与 APCA Lc 对比度矩阵',
    lightModeLabel: 'Crisp Light 亮色',
    darkModeLabel: 'Obsidian Dark 暗色',
    pairLabel: '令牌组合',
    wcagLabel: 'WCAG 比率',
    apcaLabel: 'APCA Lc',
    passBadge: '通过',
    warnBadge: '警告',
    pairBodyOnCanvas: '正文 / 画布',
    pairMutedOnCanvas: '弱化文字 / 画布',
    pairFgOnPrimary: '前景 / 主色',
    pairFgOnSecondary: '前景 / 辅色',
    pairGradientWorstCase: '渐变最差对比',
    outputTitle: '生成产物',
    outputTabs: {
      css: 'CSS 令牌',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
      mcp: 'MCP 载荷',
    },
  },
  compiler: {
    sampleLabel: '加载示例',
    samples: {
      dtcg: 'DTCG 2025.10 JSON',
      css: 'Tailwind v4 @theme CSS',
      designMd: 'DESIGN.md',
    },
    sourceFormatLabel: '源格式',
    sourceFormats: {
      auto: '自动识别',
      dtcg: 'W3C DTCG JSON',
      css: 'Tailwind v4 CSS',
      designMd: 'DESIGN.md',
      resolver: 'DTCG 2025.10 解析器',
    },
    brandLabel: '品牌覆盖',
    brandPlaceholder: 'Precision Lab',
    legacyThemeLabel: '旧版 @theme 语法',
    loadShadcnSampleBtn: '加载 shadcn / v0 globals.css',
    shadcnCompatLabel: '输出 shadcn/ui 与 Radix CSS 变量兼容层',
    legacyThemeHint: '输出 :root + .dark 块而非 @theme inline + light-dark()',
    inputLabel: '源令牌输入',
    inputPlaceholder: '粘贴 W3C DTCG JSON、Resolver JSON、Tailwind v4 CSS 或 DESIGN.md...',
    compileBtn: '编译令牌',
    compilingBtn: '正在编译...',
    tokenCountLabel: '已编译令牌数',
    detectedFormatLabel: '来源',
    contrastStatusLabel: '对比度',
    outputTitle: '编译输出',
    outputTabs: {
      css: 'Tailwind v4 @theme CSS',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
    },
  },
  diff: {
    beforeLabel: '变更前（基线令牌）',
    afterLabel: '变更后（候选令牌）',
    beforePlaceholder: '粘贴基线 DTCG JSON、CSS 或 DESIGN.md...',
    afterPlaceholder: '粘贴更新后的 DTCG JSON、CSS 或 DESIGN.md...',
    loadSampleBtn: '加载回归示例',
    useStudioAfterBtn: '使用工作室输出作为变更后',
    compareBtn: '对比对比度',
    comparingBtn: '对比中...',
    verdictPass: '通过',
    verdictRegression: '检测到回归',
    regressionsLabel: '回归项',
    improvementsLabel: '改进项',
    polarityLabel: '极性',
    pairLabel: '令牌对',
    beforeRatioLabel: '变更前',
    afterRatioLabel: '变更后',
    deltaLabel: '差值',
    statusLabel: '状态',
    statusRegression: '回归',
    statusImproved: '改进',
    statusUnchanged: '无变化',
    statusAdded: '新增',
    statusRemoved: '移除',
    copyReportBtn: '复制差异报告',
  },
  polarities: {
    'dual-polarity': '双极性',
    'dark-first': '暗色优先',
    'light-first': '亮色优先',
    'dark-only': '仅暗色',
    'light-only': '仅亮色',
  },
  actions: {
    copy: '复制',
    copied: '已复制',
    copyShareLink: '复制分享链接',
    shareLinkCopied: '链接已复制',
  },
  errors: {
    synthesizeFailed: '无法合成设计方向，请检查参数后重试。',
    compileFailed: '无法编译令牌，请检查输入格式与语法。',
    diffFailed: '无法对比对比度，请检查两份令牌输入后重试。',
    emptyInput: '编译前请输入 DTCG JSON、CSS 或 DESIGN.md 内容。',
    emptyDiffInput: '对比前请提供变更前和变更后的令牌内容。',
  },
};

const JA_COPY: TokensCopy = {
  eyebrow: 'トークン＆ポラリティワークベンチ',
  title: 'デザイン方向性 & W3C DTCG 2025.10 コンパイラ',
  subtitle:
    'WCAG 2.2 AA と APCA 検証済みのデュアルまたは単一テーマ OKLCH パレットを生成し、DTCG JSON・Tailwind v4 CSS・DESIGN.md を双方向コンパイルします。',
  tabs: {
    brief: 'プロジェクトブリーフ & AI プロンプト',
    studio: '方向性＆ポラリティスタジオ',
    compiler: 'W3C DTCG 2025.10 コンパイラ',
    diff: 'コントラスト回帰差分',
  },
  brief: {
    q1Title: '1. プロダクトシナリオ',
    q1Hint: 'テンプレートは任意の出発点です。近いプロダクト構成を選ぶか、カスタムで独自の美学とレイアウトを設定できます。',
    q2Title: '2. スコープ・フレームワーク・AI アシスタント',
    q3Title: '3. オプションのブランドカラーとポラリティ',
    q4Title: '4. プロジェクト情報と品質ガード',
    scopeLabel: '開発スコープ',
    scopes: {
      brownfield: { label: '既存改善 (Brownfield)', hint: '既存のルート、状態、ビジネスロジックを保持' },
      greenfield: { label: '新規構築 (Greenfield)', hint: 'セマンティックトークンとコンポーネントを新規作成' },
    },
    frameworkLabel: '対象フレームワーク',
    frameworks: {
      react: 'React',
      vue: 'Vue',
      svelte: 'Svelte',
      'web-components': 'Web Components',
    },
    assistantLabel: 'AI コーディングアシスタント',
    assistants: {
      claude: 'Claude Code',
      cursor: 'Cursor',
      codex: 'Codex',
      antigravity: 'Antigravity',
    },
    primaryHexLabel: 'プライマリブランド Hex（任意）',
    secondaryHexLabel: 'セカンダリブランド Hex（任意）',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: 'クリア',
    polarityLabel: 'テーマポラリティ',
    brandNameLabel: 'ブランド / プロジェクト名',
    brandNamePlaceholder: 'Acme Studio',
    visitorActionLabel: '主なユーザーアクション',
    visitorActionPlaceholder: '15分の診断コンサルテーションを予約する',
    primaryArtifactLabel: '主要ドメインアーティファクト',
    primaryArtifactPlaceholder: 'インラインインスペクタ付き2ペイン運用トリアージキュー',
    primaryArtifactHint: '汎用的な3カード構成ではなく、業務固有のインタラクティブ要素を主軸に据えます。',
    guardsLabel: '品質・アクセシビリティガード',
    guards: {
      noEmoji: 'UI 絵文字禁止（1.6-2px ストロークの Lucide/SVG アイコンのみ）',
      strictContrast: '厳格な WCAG 2.2 AA コントラスト（本文 >= 4.5:1、UI >= 3.0:1）',
      mobileTouchAndZoom: '44px タッチ領域 & モバイル >= 16px 入力（iOS ズーム防止）',
      respectReducedMotion: 'prefers-reduced-motion: reduce によるモーション保護',
    },
    scenarios: {
      'saas-pricing': { label: 'SaaS & 料金表', summary: 'スイス編集階層と明確なプラン比較' },
      'local-booking': { label: 'ローカル予約', summary: '温かみのある有機的信頼感と予約導線' },
      'admin-ops': { label: '管理画面 & 運用', summary: 'テレメトリやデータテーブル向け高密度モノクロ' },
      'ai-workspace': { label: 'AI ワークスペース', summary: '空間ベントー構成と成果物プレビュー' },
      'auth-settings': { label: '認証 & 設定', summary: 'パスキーや API キー管理に特化した構成' },
      'docs-editorial': { label: 'ドキュメント & 記事', summary: '読みやすいモノグラフ本文と固定コード例' },
      'brownfield-polish': { label: '既存 UI 改善', summary: '非破壊トークン層とコントラスト修正' },
      custom: { label: 'カスタム方向性', summary: '独自の美学とレイアウト文法を自由に設定' },
    },
    matchedDirectionLabel: '一致した方向性',
    recommendedRecipesLabel: '推奨レシピ',
    generateBtn: '承認済みブリーフ & AI プロンプトを生成',
    generatingBtn: 'ブリーフを生成中...',
    jumpToReview: 'ブリーフの確認へ',
    previewDraftBtn: 'ドラフト方向性をプレビュー',
    previewingDraftBtn: 'プレビュー中...',
    approveBtn: 'ブリーフを承認してエクスポート解除',
    approvingBtn: 'ブリーフを承認中...',
    draftBadge: 'ドラフト',
    draftCardTitle: '未承認のドラフトブリーフ',
    draftCardHint: 'URL やフォームの選択内容は未承認のドラフトです。明示的に承認するまでリポジトリのファイルや AI ルールを書き込まないでください。',
    draftStaleNotice: '入力が変更されたため、前回の承認とプレビューはクリアされました。更新後のドラフトをプレビューまたは承認してください。',
    approvedBadge: '承認済みスナップショット',
    customAestheticLabel: 'カスタム美学アーキタイプ',
    customLayoutLabel: 'カスタムレイアウト文法',
    promptOutputTitle: '承認済み AI プロンプト',
    designMdOutputTitle: 'DESIGN.md 仕様',
    copyPromptPrefix: 'プロンプトをコピー:',
    copyDesignMdBtn: 'DESIGN.md をコピー',
    customizeInStudioBtn: 'スタジオで調整',
    rulesOutputTitle: 'リポジトリ永続 AI ルール',
    rulesOutputHint: 'このコントラクトをリポジトリに保存すると、今後の AI セッションでもロックしたトークンとガードが自動適用されます。',
    copyRulesPrefix: 'コピー:',
    downloadRulesPrefix: 'ダウンロード:',
    cliOutputTitle: 'ターミナル初期設定 & CI 監査',
    copyCliBtn: 'CLI コマンドをコピー',
    emptyOutputHint: '左側でブリーフを設定し、コントラスト検証済みプロンプトと DESIGN.md を生成します。',
    dualPreviewTitle: '承認前デュアルビューポートステージ',
    dualPreviewSubtitle: '375px モバイル + 1440px デスクトップのライブプレビュー（リポジトリ変更 0 件）',
    mobileViewportLabel: '375px モバイル',
    desktopViewportLabel: '1440px デスクトップ',
    downloadHtmlPreviewBtn: '375px + 1440px HTML プレビューをダウンロード',
    primaryArtifactFallback: 'インタラクティブワークスペースと主要フロー',
    visitorActionFallback: '始める',
    invalidHexError: '有効な #RGB または #RRGGBB の Hex カラーを入力してください（例: #1B4332）。',
    brownfieldTitle: '既存 CSS / tailwind.config をインポート',
    brownfieldHint: 'globals.css、DTCG JSON、または tailwind.config.{js,ts} を貼り付けて、ブランドカラーと極性を下書きに抽出します（コード実行なし）。',
    brownfieldTextareaLabel: '既存の CSS または tailwind.config ソース',
    brownfieldTextareaPlaceholder: ':root / .dark の CSS 変数または module.exports = { theme: { colors: ... } } を貼り付け',
    loadSampleTailwindBtn: 'サンプル tailwind.config を読込',
    loadSampleCssBtn: 'サンプル globals.css を読込',
    loadSampleComponentsJsonBtn: 'サンプル components.json を読込',
    uploadFileBtn: '.css / .ts / .js を選択',
    extractDraftBtn: 'Draft に抽出',
    extractingDraftBtn: '抽出中...',
    extractedSummaryPrefix: 'Draft に抽出済み',
    extractEmptyError: '抽出する前に CSS、DTCG JSON、または tailwind.config を貼り付けてください。',
    extractNoColorsError: '貼り付けたソースにセマンティックカラートークンが見つかりませんでした。',
    intentTitle: '自然言語インテント・クイックマッチャー',
    intentHint: '作りたい画面を日常の言葉や参考スタイルで入力すると、シナリオ・極性・美学・主要アーティファクトを自動入力します。',
    intentPlaceholder: '例：Linear 風のダーク運用トリアージ画面、または温かみのあるクリニック予約...',
    intentApplyBtn: '推奨設定を適用',
    intentConfidenceLabel: '一致度',
    intentSamples: [
      { label: 'Linear 風運用', query: 'Linear-style high-density dark ops triage queue' },
      { label: 'SaaS 課金比較', query: 'Stripe SaaS billing and pricing tier comparator' },
      { label: 'クリニック予約', query: 'Warm organic local clinic appointment booking' },
      { label: 'AI 差分スタジオ', query: 'AI agent chat workspace with streaming diff review' },
    ],
  },
  studio: {
    brandLabel: 'ブランド名',
    brandPlaceholder: 'Precision Lab',
    domainLabel: 'プロダクト領域',
    aestheticLabel: '美学アーキタイプ',
    layoutLabel: 'レイアウト文法',
    motionLabel: 'モーションアーキタイプ',
    polarityLabel: 'テーマポラリティ',
    hueLabel: 'プライマリ色相 (OKLCH)',
    secondaryHueLabel: 'セカンダリ色相 (OKLCH)',
    primaryHexLabel: 'プライマリブランド Hex（任意）',
    secondaryHexLabel: 'セカンダリブランド Hex（任意）',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: 'クリア',
    synthesizeBtn: '方向性を合成',
    synthesizingBtn: '合成中...',
    openInCompilerBtn: 'DTCG コンパイラで開く',
    specimenTitle: 'ライブサーフェス見本',
    specimenBadge: 'コントラスト検証済',
    specimenHeading: 'コントラストずれのない正確なポラリティ',
    specimenBody:
      'アクセント前景色、ヘアライン境界線、サーフェス階層は選択されたポラリティに合わせて自動調整されます。',
    specimenPrimaryCta: 'プライマリアクション',
    specimenSecondaryCta: 'グラデーションアクション',
    contrastTitle: 'WCAG 2.2 AA & APCA Lc コントラスト表',
    lightModeLabel: 'Crisp Light',
    darkModeLabel: 'Obsidian Dark',
    pairLabel: 'トークンペア',
    wcagLabel: 'WCAG 比率',
    apcaLabel: 'APCA Lc',
    passBadge: '合格',
    warnBadge: '警告',
    pairBodyOnCanvas: '本文 / キャンバス',
    pairMutedOnCanvas: '補助文字 / キャンバス',
    pairFgOnPrimary: '文字 / プライマリ',
    pairFgOnSecondary: '文字 / セカンダリ',
    pairGradientWorstCase: 'グラデーション最小値',
    outputTitle: '生成アーティファクト',
    outputTabs: {
      css: 'CSS トークン',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
      mcp: 'MCP ペイロード',
    },
  },
  compiler: {
    sampleLabel: 'サンプル読込',
    samples: {
      dtcg: 'DTCG 2025.10 JSON',
      css: 'Tailwind v4 @theme CSS',
      designMd: 'DESIGN.md',
    },
    sourceFormatLabel: 'ソース形式',
    sourceFormats: {
      auto: '自動判定',
      dtcg: 'W3C DTCG JSON',
      css: 'Tailwind v4 CSS',
      designMd: 'DESIGN.md',
      resolver: 'DTCG 2025.10 リゾルバ',
    },
    brandLabel: 'ブランド上書き',
    brandPlaceholder: 'Precision Lab',
    legacyThemeLabel: 'レガシー @theme 構文',
    loadShadcnSampleBtn: 'shadcn / v0 globals.css を読み込む',
    shadcnCompatLabel: 'shadcn/ui と Radix の CSS 変数ブリッジを出力',
    legacyThemeHint: '@theme inline + light-dark() の代わりに :root + .dark を出力',
    inputLabel: 'ソーストークン入力',
    inputPlaceholder: 'W3C DTCG JSON、Resolver JSON、Tailwind v4 CSS、DESIGN.md を貼り付け...',
    compileBtn: 'トークンをコンパイル',
    compilingBtn: 'コンパイル中...',
    tokenCountLabel: 'コンパイル済みトークン数',
    detectedFormatLabel: 'ソース',
    contrastStatusLabel: 'コントラスト',
    outputTitle: 'コンパイル結果',
    outputTabs: {
      css: 'Tailwind v4 @theme CSS',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
    },
  },
  diff: {
    beforeLabel: '変更前（ベースライントークン）',
    afterLabel: '変更後（候補トークン）',
    beforePlaceholder: 'ベースラインの DTCG JSON、CSS、または DESIGN.md を貼り付け...',
    afterPlaceholder: '更新後の DTCG JSON、CSS、または DESIGN.md を貼り付け...',
    loadSampleBtn: '回帰サンプルを読み込む',
    useStudioAfterBtn: 'スタジオ出力を変更後に使用',
    compareBtn: 'コントラストを比較',
    comparingBtn: '比較中...',
    verdictPass: '合格',
    verdictRegression: '回帰を検出',
    regressionsLabel: '回帰',
    improvementsLabel: '改善',
    polarityLabel: 'ポラリティ',
    pairLabel: 'トークンペア',
    beforeRatioLabel: '変更前',
    afterRatioLabel: '変更後',
    deltaLabel: '差分',
    statusLabel: 'ステータス',
    statusRegression: '回帰',
    statusImproved: '改善',
    statusUnchanged: '変更なし',
    statusAdded: '追加',
    statusRemoved: '削除',
    copyReportBtn: '差分レポートをコピー',
  },
  polarities: {
    'dual-polarity': 'デュアルポラリティ',
    'dark-first': 'ダーク優先',
    'light-first': 'ライト優先',
    'dark-only': 'ダーク専用',
    'light-only': 'ライト専用',
  },
  actions: {
    copy: 'コピー',
    copied: 'コピー済',
    copyShareLink: '共有リンクをコピー',
    shareLinkCopied: 'リンクをコピー済',
  },
  errors: {
    synthesizeFailed: 'デザイン方向性を生成できませんでした。入力内容を確認してください。',
    compileFailed: 'トークンをコンパイルできませんでした。形式と構文を確認してください。',
    diffFailed: 'コントラストを比較できませんでした。両方の入力を確認してください。',
    emptyInput: 'コンパイルする前に DTCG JSON、CSS、または DESIGN.md を入力してください。',
    emptyDiffInput: '比較する前に変更前と変更後の両方のトークンを入力してください。',
  },
};

const KO_COPY: TokensCopy = {
  eyebrow: '토큰 & 폴라리티 워크벤치',
  title: '디자인 방향성 & W3C DTCG 2025.10 컴파일러',
  subtitle:
    'WCAG 2.2 AA 및 APCA 검증을 거친 듀얼 또는 단일 테마 OKLCH 팔레트를 합성하고 DTCG JSON, Tailwind v4 CSS, DESIGN.md 간 양방향 컴파일합니다.',
  tabs: {
    brief: '프로젝트 브리프 & AI 프롬프트',
    studio: '방향성 & 폴라리티 스튜디오',
    compiler: 'W3C DTCG 2025.10 컴파일러',
    diff: '대비 회귀 비교',
  },
  brief: {
    q1Title: '1. 제품 시나리오',
    q1Hint: '템플릿은 선택적 시작점입니다. 가까운 제품 형태를 고르거나 사용자 정의로 미학과 레이아웃을 직접 설정하세요.',
    q2Title: '2. 범위, 프레임워크 & AI 어시스턴트',
    q3Title: '3. 선택적 브랜드 색상 & 폴라리티',
    q4Title: '4. 프로젝트 정체성 & 품질 가드',
    scopeLabel: '구현 범위',
    scopes: {
      brownfield: { label: '브라운필드 개선', hint: '기존 라우트, 상태 및 비즈니스 로직 유지' },
      greenfield: { label: '그린필드 구축', hint: '시맨틱 토큰과 컴포넌트를 처음부터 구성' },
    },
    frameworkLabel: '대상 프레임워크',
    frameworks: {
      react: 'React',
      vue: 'Vue',
      svelte: 'Svelte',
      'web-components': 'Web Components',
    },
    assistantLabel: 'AI 코딩 어시스턴트',
    assistants: {
      claude: 'Claude Code',
      cursor: 'Cursor',
      codex: 'Codex',
      antigravity: 'Antigravity',
    },
    primaryHexLabel: '기본 브랜드 Hex (선택)',
    secondaryHexLabel: '보조 브랜드 Hex (선택)',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: '지우기',
    polarityLabel: '테마 폴라리티',
    brandNameLabel: '브랜드 또는 프로젝트 이름',
    brandNamePlaceholder: 'Acme Studio',
    visitorActionLabel: '주요 방문자 행동',
    visitorActionPlaceholder: '15분 진단 상담 예약하기',
    primaryArtifactLabel: '핵심 도메인 아티팩트',
    primaryArtifactPlaceholder: '인라인 인스펙터가 포함된 분할 창 운영 트리아지 큐',
    primaryArtifactHint: '범용 3열 카드 그리드 대신 도메인에 맞는 인터랙티브 작업 화면을 중심으로 배치합니다.',
    guardsLabel: '안티-슬롭 & 접근성 가드',
    guards: {
      noEmoji: 'UI 이모지 금지 (1.6-2px 스트로크 Lucide/SVG 아이콘만 사용)',
      strictContrast: '엄격한 WCAG 2.2 AA 대비 (본문 >= 4.5:1, UI >= 3.0:1)',
      mobileTouchAndZoom: '44px 터치 타겟 & 모바일 >= 16px 입력 (iOS 확대 방지)',
      respectReducedMotion: 'prefers-reduced-motion: reduce 모션 보호',
    },
    scenarios: {
      'saas-pricing': { label: 'SaaS & 요금제', summary: '스위스 에디토리얼 계층과 명확한 플랜 비교' },
      'local-booking': { label: '로컬 예약', summary: '따뜻한 오가닉 신뢰감과 간편한 예약 흐름' },
      'admin-ops': { label: '관리자 & 운영', summary: '텔레메트리와 데이터 테이블을 위한 고밀도 모노크롬' },
      'ai-workspace': { label: 'AI 워크스페이스', summary: '공간 벤토 컴포저와 아티팩트 미리보기 패널' },
      'auth-settings': { label: '인증 & 설정', summary: '패스키와 API 키 관리를 위한 집중형 UI' },
      'docs-editorial': { label: '문서 & 에디토리얼', summary: '가독성 높은 모노그래프 본문과 고정 코드 예제' },
      'brownfield-polish': { label: '브라운필드 다듬기', summary: '비파괴 토큰 레이어와 대비 수정' },
      custom: { label: '사용자 정의 방향', summary: '원하는 미학과 레이아웃 문법을 직접 구성' },
    },
    matchedDirectionLabel: '매칭된 방향성',
    recommendedRecipesLabel: '추천 레시피',
    generateBtn: '승인된 브리프 & AI 프롬프트 생성',
    generatingBtn: '브리프 생성 중...',
    jumpToReview: '브리프 검토로 이동',
    previewDraftBtn: '초안 방향 미리보기',
    previewingDraftBtn: '초안 미리보기 중...',
    approveBtn: '브리프 승인 및 내보내기 잠금 해제',
    approvingBtn: '브리프 승인 중...',
    draftBadge: '초안',
    draftCardTitle: '미승인 초안 브리프',
    draftCardHint: 'URL 및 양식 선택은 아직 승인되지 않은 초안입니다. 이 브리프를 명시적으로 승인하기 전에는 저장소 파일이나 AI 규칙을 작성하지 마세요.',
    draftStaleNotice: '입력이 변경되어 이전 승인과 미리보기가 초기화되었습니다. 변경된 초안을 미리보거나 승인하세요.',
    approvedBadge: '승인된 스냅샷',
    customAestheticLabel: '사용자 정의 미학 아키타입',
    customLayoutLabel: '사용자 정의 레이아웃 문법',
    promptOutputTitle: '승인된 AI 프롬프트',
    designMdOutputTitle: 'DESIGN.md 사양',
    copyPromptPrefix: '프롬프트 복사:',
    copyDesignMdBtn: 'DESIGN.md 복사',
    customizeInStudioBtn: '스튜디오에서 조정',
    rulesOutputTitle: '저장소 영구 AI 규칙 파일',
    rulesOutputHint: '이 계약을 저장소에 저장하면 이후 AI 세션에서도 잠긴 토큰과 가드가 자동으로 적용됩니다.',
    copyRulesPrefix: '복사:',
    downloadRulesPrefix: '다운로드:',
    cliOutputTitle: '터미널 부트스트랩 및 CI 감사',
    copyCliBtn: 'CLI 명령 복사',
    emptyOutputHint: '왼쪽에서 브리프를 구성하고 대비 검증된 프롬프트와 DESIGN.md를 생성하세요.',
    dualPreviewTitle: '승인 전 듀얼 뷰포트 스테이지',
    dualPreviewSubtitle: '375px 모바일 + 1440px 데스크톱 라이브 계약 미리보기 (저장소 파일 수정 0건)',
    mobileViewportLabel: '375px 모바일',
    desktopViewportLabel: '1440px 데스크톱',
    downloadHtmlPreviewBtn: '375px + 1440px HTML 미리보기 다운로드',
    primaryArtifactFallback: '대화형 워크스페이스 및 핵심 흐름',
    visitorActionFallback: '시작하기',
    invalidHexError: '유효한 #RGB 또는 #RRGGBB 16진수 색상을 입력하세요 (예: #1B4332).',
    brownfieldTitle: '기존 CSS / tailwind.config 가져오기',
    brownfieldHint: 'globals.css, DTCG JSON 또는 tailwind.config.{js,ts}를 붙여넣어 브랜드 색상과 극성을 초안으로 추출합니다 (코드 실행 없음).',
    brownfieldTextareaLabel: '기존 CSS 또는 tailwind.config 소스',
    brownfieldTextareaPlaceholder: ':root / .dark CSS 변수 또는 module.exports = { theme: { colors: ... } } 붙여넣기',
    loadSampleTailwindBtn: '샘플 tailwind.config 불러오기',
    loadSampleCssBtn: '샘플 globals.css 불러오기',
    loadSampleComponentsJsonBtn: '샘플 components.json 불러오기',
    uploadFileBtn: '.css / .ts / .js 업로드',
    extractDraftBtn: 'Draft로 추출',
    extractingDraftBtn: '추출 중...',
    extractedSummaryPrefix: 'Draft로 추출됨',
    extractEmptyError: '추출하기 전에 CSS, DTCG JSON 또는 tailwind.config 소스를 붙여넣으세요.',
    extractNoColorsError: '붙여넣은 소스에서 시맨틱 색상 토큰을 찾지 못했습니다.',
    intentTitle: '자연어 의도 빠른 매처',
    intentHint: '구축하려는 화면을 일상어나 레퍼런스 분위기로 설명하면 시나리오, 극성, 미학, 핵심 아티팩트를 자동으로 채웁니다.',
    intentPlaceholder: '예: Linear 스타일 다크 운영 트리아지 워크벤치, 또는 따뜻한 병원 예약...',
    intentApplyBtn: '추천 설정 적용',
    intentConfidenceLabel: '일치도',
    intentSamples: [
      { label: 'Linear 운영 큐', query: 'Linear-style high-density dark ops triage queue' },
      { label: 'SaaS 요금 비교', query: 'Stripe SaaS billing and pricing tier comparator' },
      { label: '병원 예약 화면', query: 'Warm organic local clinic appointment booking' },
      { label: 'AI 디프 스튜디오', query: 'AI agent chat workspace with streaming diff review' },
    ],
  },
  studio: {
    brandLabel: '브랜드 이름',
    brandPlaceholder: 'Precision Lab',
    domainLabel: '제품 도메인',
    aestheticLabel: '미학 아키타입',
    layoutLabel: '레이아웃 문법',
    motionLabel: '모션 아키타입',
    polarityLabel: '테마 폴라리티',
    hueLabel: '기본 색상 (OKLCH)',
    secondaryHueLabel: '보조 색상 (OKLCH)',
    primaryHexLabel: '기본 브랜드 Hex (선택)',
    secondaryHexLabel: '보조 브랜드 Hex (선택)',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: '지우기',
    synthesizeBtn: '방향성 합성',
    synthesizingBtn: '합성 중...',
    openInCompilerBtn: 'DTCG 컴파일러에서 열기',
    specimenTitle: '라이브 서피스 시편',
    specimenBadge: '대비 검증 완료',
    specimenHeading: '대비 왜곡 없는 정밀한 폴라리티',
    specimenBody:
      '강조 전경색, 헤어라인 테두리 및 표면 계층이 선택한 폴라리티에 맞게 자동 조정됩니다.',
    specimenPrimaryCta: '기본 액션',
    specimenSecondaryCta: '그라디언트 액션',
    contrastTitle: 'WCAG 2.2 AA & APCA Lc 대비 매트릭스',
    lightModeLabel: 'Crisp Light',
    darkModeLabel: 'Obsidian Dark',
    pairLabel: '토큰 쌍',
    wcagLabel: 'WCAG 비율',
    apcaLabel: 'APCA Lc',
    passBadge: '통과',
    warnBadge: '경고',
    pairBodyOnCanvas: '본문 / 캔버스',
    pairMutedOnCanvas: '보조 텍스트 / 캔버스',
    pairFgOnPrimary: '전경 / 기본색',
    pairFgOnSecondary: '전경 / 보조색',
    pairGradientWorstCase: '그라디언트 최소 대비',
    outputTitle: '생성된 아티팩트',
    outputTabs: {
      css: 'CSS 토큰',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
      mcp: 'MCP 페이로드',
    },
  },
  compiler: {
    sampleLabel: '샘플 불러오기',
    samples: {
      dtcg: 'DTCG 2025.10 JSON',
      css: 'Tailwind v4 @theme CSS',
      designMd: 'DESIGN.md',
    },
    sourceFormatLabel: '소스 형식',
    sourceFormats: {
      auto: '자동 감지',
      dtcg: 'W3C DTCG JSON',
      css: 'Tailwind v4 CSS',
      designMd: 'DESIGN.md',
      resolver: 'DTCG 2025.10 리졸버',
    },
    brandLabel: '브랜드 재정의',
    brandPlaceholder: 'Precision Lab',
    legacyThemeLabel: '레거시 @theme 구문',
    loadShadcnSampleBtn: 'shadcn / v0 globals.css 불러오기',
    shadcnCompatLabel: 'shadcn/ui 및 Radix CSS 변수 브리지 출력',
    legacyThemeHint: '@theme inline + light-dark() 대신 :root + .dark 블록 출력',
    inputLabel: '소스 토큰 입력',
    inputPlaceholder: 'W3C DTCG JSON, Resolver JSON, Tailwind v4 CSS 또는 DESIGN.md 붙여넣기...',
    compileBtn: '토큰 컴파일',
    compilingBtn: '컴파일 중...',
    tokenCountLabel: '컴파일된 토큰 수',
    detectedFormatLabel: '소스',
    contrastStatusLabel: '대비',
    outputTitle: '컴파일 출력',
    outputTabs: {
      css: 'Tailwind v4 @theme CSS',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
    },
  },
  diff: {
    beforeLabel: '변경 전 (기준 토큰)',
    afterLabel: '변경 후 (후보 토큰)',
    beforePlaceholder: '기준 DTCG JSON, CSS 또는 DESIGN.md를 붙여넣으세요...',
    afterPlaceholder: '업데이트된 DTCG JSON, CSS 또는 DESIGN.md를 붙여넣으세요...',
    loadSampleBtn: '회귀 샘플 불러오기',
    useStudioAfterBtn: '스튜디오 출력을 변경 후로 사용',
    compareBtn: '대비 비교',
    comparingBtn: '비교 중...',
    verdictPass: '통과',
    verdictRegression: '회귀 감지됨',
    regressionsLabel: '회귀',
    improvementsLabel: '개선',
    polarityLabel: '폴라리티',
    pairLabel: '토큰 쌍',
    beforeRatioLabel: '변경 전',
    afterRatioLabel: '변경 후',
    deltaLabel: '차이',
    statusLabel: '상태',
    statusRegression: '회귀',
    statusImproved: '개선',
    statusUnchanged: '변화 없음',
    statusAdded: '추가됨',
    statusRemoved: '제거됨',
    copyReportBtn: '비교 리포트 복사',
  },
  polarities: {
    'dual-polarity': '듀얼 폴라리티',
    'dark-first': '다크 우선',
    'light-first': '라이트 우선',
    'dark-only': '다크 전용',
    'light-only': '라이트 전용',
  },
  actions: {
    copy: '복사',
    copied: '복사됨',
    copyShareLink: '공유 링크 복사',
    shareLinkCopied: '링크 복사됨',
  },
  errors: {
    synthesizeFailed: '디자인 방향성을 합성할 수 없습니다. 입력을 확인하세요.',
    compileFailed: '토큰을 컴파일할 수 없습니다. 형식과 구문을 확인하세요.',
    diffFailed: '대비를 비교할 수 없습니다. 두 토큰 입력을 모두 확인하세요.',
    emptyInput: '컴파일하기 전에 DTCG JSON, CSS 또는 DESIGN.md 내용을 입력하세요.',
    emptyDiffInput: '비교하기 전에 변경 전과 변경 후 토큰을 모두 입력하세요.',
  },
};

const ES_COPY: TokensCopy = {
  eyebrow: 'Banco de Tokens y Polaridad',
  title: 'Dirección de Diseño y Compilador W3C DTCG 2025.10',
  subtitle:
    'Sintetiza paletas OKLCH de doble polaridad o tema único con verificación WCAG 2.2 AA y APCA, y compila bidireccionalmente entre DTCG JSON, Tailwind v4 CSS y DESIGN.md.',
  tabs: {
    brief: 'Brief de Proyecto y Prompt IA',
    studio: 'Estudio de Dirección y Polaridad',
    compiler: 'Compilador W3C DTCG 2025.10',
    diff: 'Diferencia de Regresión de Contraste',
  },
  brief: {
    q1Title: '1. Escenario de Producto',
    q1Hint: 'Las plantillas son puntos de partida opcionales: elige una forma de producto o Personalizado para definir tu estética y diseño.',
    q2Title: '2. Alcance, Framework y Asistente IA',
    q3Title: '3. Colores de Marca Opcionales y Polaridad',
    q4Title: '4. Identidad del Proyecto y Guardias Anti-Slop',
    scopeLabel: 'Alcance de Entrega',
    scopes: {
      brownfield: { label: 'Mejora Brownfield', hint: 'Preserva rutas, estado y lógica de negocio existentes' },
      greenfield: { label: 'Construcción Greenfield', hint: 'Genera tokens semánticos y componentes desde cero' },
    },
    frameworkLabel: 'Framework Objetivo',
    frameworks: {
      react: 'React',
      vue: 'Vue',
      svelte: 'Svelte',
      'web-components': 'Web Components',
    },
    assistantLabel: 'Asistente de Código IA',
    assistants: {
      claude: 'Claude Code',
      cursor: 'Cursor',
      codex: 'Codex',
      antigravity: 'Antigravity',
    },
    primaryHexLabel: 'Hex Primario de Marca (Opcional)',
    secondaryHexLabel: 'Hex Secundario de Marca (Opcional)',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: 'Limpiar',
    polarityLabel: 'Polaridad del Tema',
    brandNameLabel: 'Nombre de Marca o Proyecto',
    brandNamePlaceholder: 'Acme Studio',
    visitorActionLabel: 'Acción Principal del Visitante',
    visitorActionPlaceholder: 'Reservar una consulta de diagnóstico de 15 minutos',
    primaryArtifactLabel: 'Artefacto Principal del Dominio',
    primaryArtifactPlaceholder: 'Cola de triaje operativa de panel dividido con inspector en línea',
    primaryArtifactHint: 'Ancla el hero y el lienzo principal en un artefacto concreto en lugar de cuadrículas genéricas de 3 tarjetas.',
    guardsLabel: 'Guardias Anti-Slop y Accesibilidad',
    guards: {
      noEmoji: 'Sin emojis en UI (solo iconos Lucide/SVG de trazo 1.6-2px)',
      strictContrast: 'Contraste estricto WCAG 2.2 AA (>= 4.5:1 cuerpo, >= 3.0:1 UI)',
      mobileTouchAndZoom: 'Áreas táctiles de 44px e inputs >= 16px en móvil (cero zoom iOS)',
      respectReducedMotion: 'Proteger animaciones con prefers-reduced-motion: reduce',
    },
    scenarios: {
      'saas-pricing': { label: 'SaaS y Precios', summary: 'Jerarquía editorial suiza con comparación clara de planes' },
      'local-booking': { label: 'Reservas Locales', summary: 'Estética orgánica cálida y flujo de citas directo' },
      'admin-ops': { label: 'Admin y Operaciones', summary: 'Densidad monocroma de alta precisión para telemetría' },
      'ai-workspace': { label: 'Espacio de Trabajo IA', summary: 'Bento espacial con compositor y panel de artefactos' },
      'auth-settings': { label: 'Auth y Ajustes', summary: 'Gestión enfocada de identidad, passkeys y claves API' },
      'docs-editorial': { label: 'Docs y Editorial', summary: 'Lectura monográfica clara con ejemplos de código fijos' },
      'brownfield-polish': { label: 'Pulido Brownfield', summary: 'Capa de tokens no invasiva y corrección de contraste' },
      custom: { label: 'Dirección Personalizada', summary: 'Empieza desde cero eligiendo tu estética y gramática de diseño' },
    },
    matchedDirectionLabel: 'Dirección Emparejada',
    recommendedRecipesLabel: 'Recetas Recomendadas',
    generateBtn: 'Generar Brief Aprobado y Prompt IA',
    generatingBtn: 'Generando Brief...',
    jumpToReview: 'Ir a la revisión del brief',
    previewDraftBtn: 'Vista Previa del Borrador',
    previewingDraftBtn: 'Generando Vista Previa...',
    approveBtn: 'Aprobar Brief y Desbloquear Exportaciones',
    approvingBtn: 'Aprobando Brief...',
    draftBadge: 'BORRADOR',
    draftCardTitle: 'Borrador de Brief Sin Aprobar',
    draftCardHint: 'Las opciones de la URL y del formulario son un borrador sin aprobar. No escribas archivos del repositorio ni reglas IA hasta aprobar explícitamente este brief.',
    draftStaleNotice: 'Las entradas cambiaron: se borró la aprobación y vista previa anteriores. Previsualiza o aprueba el borrador actualizado.',
    approvedBadge: 'INSTANTÁNEA APROBADA',
    customAestheticLabel: 'Arquetipo Estético Personalizado',
    customLayoutLabel: 'Gramática de Diseño Personalizada',
    promptOutputTitle: 'Prompt IA Aprobado',
    designMdOutputTitle: 'Especificación DESIGN.md',
    copyPromptPrefix: 'Copiar Prompt para',
    copyDesignMdBtn: 'Copiar DESIGN.md',
    customizeInStudioBtn: 'Personalizar en Estudio',
    rulesOutputTitle: 'Regla IA Persistente en Repo',
    rulesOutputHint: 'Guarda este contrato en tu repositorio para que futuras sesiones de IA respeten tus tokens y guardias bloqueados.',
    copyRulesPrefix: 'Copiar',
    downloadRulesPrefix: 'Descargar',
    cliOutputTitle: 'Bootstrap de Terminal y Auditoría CI',
    copyCliBtn: 'Copiar Comandos CLI',
    emptyOutputHint: 'Configura tu brief a la izquierda y genera un prompt verificado por contraste + DESIGN.md.',
    dualPreviewTitle: 'Escenario de Doble Viewport Pre-Aprobacion',
    dualPreviewSubtitle: 'Vista previa en vivo 375px Movil + 1440px Escritorio (0 archivos del repositorio modificados)',
    mobileViewportLabel: '375px Movil',
    desktopViewportLabel: '1440px Escritorio',
    downloadHtmlPreviewBtn: 'Descargar Vista Previa HTML 375px + 1440px',
    primaryArtifactFallback: 'Espacio interactivo y flujo principal',
    visitorActionFallback: 'Comenzar',
    invalidHexError: 'Introduce un color hexadecimal #RGB o #RRGGBB válido (por ejemplo #1B4332).',
    brownfieldTitle: 'Importar CSS / tailwind.config existente',
    brownfieldHint: 'Pega globals.css, DTCG JSON o tailwind.config.{js,ts} para extraer colores de marca y polaridad al borrador (sin ejecución de código).',
    brownfieldTextareaLabel: 'Código CSS o tailwind.config existente',
    brownfieldTextareaPlaceholder: 'Pega variables CSS :root / .dark o module.exports = { theme: { colors: ... } }',
    loadSampleTailwindBtn: 'Cargar tailwind.config de ejemplo',
    loadSampleCssBtn: 'Cargar globals.css de ejemplo',
    loadSampleComponentsJsonBtn: 'Cargar components.json de ejemplo',
    uploadFileBtn: 'Subir .css / .ts / .js',
    extractDraftBtn: 'Extraer al borrador',
    extractingDraftBtn: 'Extrayendo...',
    extractedSummaryPrefix: 'Extraído al borrador',
    extractEmptyError: 'Pega código CSS, DTCG JSON o tailwind.config antes de extraer.',
    extractNoColorsError: 'No se encontraron tokens de color semánticos en el código pegado.',
    intentTitle: 'Selector rápido por intención',
    intentHint: 'Describe lo que estás construyendo con palabras cotidianas o estilos de referencia para prellenar escenario, polaridad, estética y artefacto principal.',
    intentPlaceholder: 'ej. Consola de triaje oscura estilo Linear, o reserva cálida de clínica local...',
    intentApplyBtn: 'Aplicar configuración recomendada',
    intentConfidenceLabel: 'Confianza',
    intentSamples: [
      { label: 'Triaje estilo Linear', query: 'Linear-style high-density dark ops triage queue' },
      { label: 'Facturación SaaS', query: 'Stripe SaaS billing and pricing tier comparator' },
      { label: 'Reserva clínica cálida', query: 'Warm organic local clinic appointment booking' },
      { label: 'Estudio AI diff', query: 'AI agent chat workspace with streaming diff review' },
    ],
  },
  studio: {
    brandLabel: 'Nombre de Marca',
    brandPlaceholder: 'Precision Lab',
    domainLabel: 'Dominio del Producto',
    aestheticLabel: 'Arquetipo Estético',
    layoutLabel: 'Gramática de Diseño',
    motionLabel: 'Arquetipo de Movimiento',
    polarityLabel: 'Polaridad del Tema',
    hueLabel: 'Tono Primario (OKLCH)',
    secondaryHueLabel: 'Tono Secundario (OKLCH)',
    primaryHexLabel: 'Hex Primario de Marca (Opcional)',
    secondaryHexLabel: 'Hex Secundario de Marca (Opcional)',
    primaryHexPlaceholder: '#1B4332',
    secondaryHexPlaceholder: '#2D6A4F',
    clearHexBtn: 'Limpiar',
    synthesizeBtn: 'Sintetizar Dirección',
    synthesizingBtn: 'Sintetizando...',
    openInCompilerBtn: 'Abrir en Compilador DTCG',
    specimenTitle: 'Muestra de Superficie en Vivo',
    specimenBadge: 'Contraste Verificado',
    specimenHeading: 'Polaridad accesible sin pérdida de contraste',
    specimenBody:
      'Los colores de texto sobre acento, bordes finos y elevación de superficie se ajustan automáticamente según la polaridad elegida.',
    specimenPrimaryCta: 'Acción Primaria',
    specimenSecondaryCta: 'Acción Degradada',
    contrastTitle: 'Matriz de Contraste WCAG 2.2 AA y APCA Lc',
    lightModeLabel: 'Crisp Light',
    darkModeLabel: 'Obsidian Dark',
    pairLabel: 'Par de Tokens',
    wcagLabel: 'Relación WCAG',
    apcaLabel: 'APCA Lc',
    passBadge: 'PASA',
    warnBadge: 'AVISO',
    pairBodyOnCanvas: 'Texto / Lienzo',
    pairMutedOnCanvas: 'Texto Atenuado / Lienzo',
    pairFgOnPrimary: 'Tinta / Primario',
    pairFgOnSecondary: 'Tinta / Secundario',
    pairGradientWorstCase: 'Degradado Peor Caso',
    outputTitle: 'Artefactos Generados',
    outputTabs: {
      css: 'Tokens CSS',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
      mcp: 'Carga MCP',
    },
  },
  compiler: {
    sampleLabel: 'Cargar Ejemplo',
    samples: {
      dtcg: 'DTCG 2025.10 JSON',
      css: 'Tailwind v4 @theme CSS',
      designMd: 'DESIGN.md',
    },
    sourceFormatLabel: 'Formato de Origen',
    sourceFormats: {
      auto: 'Autodetectar',
      dtcg: 'W3C DTCG JSON',
      css: 'Tailwind v4 CSS',
      designMd: 'DESIGN.md',
      resolver: 'Resolvedor DTCG 2025.10',
    },
    brandLabel: 'Marca Personalizada',
    brandPlaceholder: 'Precision Lab',
    legacyThemeLabel: 'Sintaxis @theme clásica',
    loadShadcnSampleBtn: 'Cargar globals.css de shadcn / v0',
    shadcnCompatLabel: 'Emitir puente de variables CSS para shadcn/ui y Radix',
    legacyThemeHint: 'Emitir bloques :root + .dark en lugar de @theme inline + light-dark()',
    inputLabel: 'Entrada de Tokens de Origen',
    inputPlaceholder: 'Pega W3C DTCG JSON, Resolver JSON, Tailwind v4 CSS o DESIGN.md...',
    compileBtn: 'Compilar Tokens',
    compilingBtn: 'Compilando...',
    tokenCountLabel: 'Tokens Compilados',
    detectedFormatLabel: 'Origen',
    contrastStatusLabel: 'Contraste',
    outputTitle: 'Salidas Compiladas',
    outputTabs: {
      css: 'Tailwind v4 @theme CSS',
      dtcg: 'W3C DTCG JSON',
      designMd: 'DESIGN.md',
    },
  },
  diff: {
    beforeLabel: 'Antes (Tokens Base)',
    afterLabel: 'Después (Tokens Candidatos)',
    beforePlaceholder: 'Pega DTCG JSON, CSS o DESIGN.md base...',
    afterPlaceholder: 'Pega DTCG JSON, CSS o DESIGN.md actualizado...',
    loadSampleBtn: 'Cargar Muestra de Regresión',
    useStudioAfterBtn: 'Usar Salida del Estudio como Después',
    compareBtn: 'Comparar Contraste',
    comparingBtn: 'Comparando...',
    verdictPass: 'APROBADO',
    verdictRegression: 'REGRESIÓN DETECTADA',
    regressionsLabel: 'Regresiones',
    improvementsLabel: 'Mejoras',
    polarityLabel: 'Polaridad',
    pairLabel: 'Par de Tokens',
    beforeRatioLabel: 'Antes',
    afterRatioLabel: 'Después',
    deltaLabel: 'Delta',
    statusLabel: 'Estado',
    statusRegression: 'Regresión',
    statusImproved: 'Mejorado',
    statusUnchanged: 'Sin cambios',
    statusAdded: 'Añadido',
    statusRemoved: 'Eliminado',
    copyReportBtn: 'Copiar Informe de Diferencias',
  },
  polarities: {
    'dual-polarity': 'Doble Polaridad',
    'dark-first': 'Oscuro Primero',
    'light-first': 'Claro Primero',
    'dark-only': 'Solo Oscuro',
    'light-only': 'Solo Claro',
  },
  actions: {
    copy: 'Copiar',
    copied: 'Copiado',
    copyShareLink: 'Copiar Enlace',
    shareLinkCopied: 'Enlace Copiado',
  },
  errors: {
    synthesizeFailed: 'No se pudo sintetizar la dirección de diseño. Revisa los parámetros.',
    compileFailed: 'No se pudieron compilar los tokens. Verifica el formato y la sintaxis.',
    diffFailed: 'No se pudo comparar el contraste. Verifica ambas entradas de tokens.',
    emptyInput: 'Introduce contenido DTCG JSON, CSS o DESIGN.md antes de compilar.',
    emptyDiffInput: 'Introduce tokens de Antes y Después antes de comparar.',
  },
};

export const TOKENS_COPY: Record<Locale, TokensCopy> = {
  en: EN_COPY,
  vi: VI_COPY,
  zh: ZH_COPY,
  ja: JA_COPY,
  ko: KO_COPY,
  es: ES_COPY,
};

export function getTokensCopy(locale: Locale): TokensCopy {
  return TOKENS_COPY[locale] ?? TOKENS_COPY.en;
}
