import type { Locale } from '@/lib/i18n';

export interface TokensCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  tabs: {
    studio: string;
    compiler: string;
    diff: string;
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
    studio: 'Direction & Polarity Studio',
    compiler: 'W3C DTCG 2025.10 Compiler',
    diff: 'Contrast Regression Diff',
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
    studio: 'Studio Định Hướng & Cực Màu',
    compiler: 'Trình Biên Dịch W3C DTCG 2025.10',
    diff: 'So Sánh Suy Giảm Tương Phản',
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
    studio: '方向与极性工作室',
    compiler: 'W3C DTCG 2025.10 编译器',
    diff: '对比度回归差异',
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
    studio: '方向性＆ポラリティスタジオ',
    compiler: 'W3C DTCG 2025.10 コンパイラ',
    diff: 'コントラスト回帰差分',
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
    studio: '방향성 & 폴라리티 스튜디오',
    compiler: 'W3C DTCG 2025.10 컴파일러',
    diff: '대비 회귀 비교',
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
    studio: 'Estudio de Dirección y Polaridad',
    compiler: 'Compilador W3C DTCG 2025.10',
    diff: 'Diferencia de Regresión de Contraste',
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
