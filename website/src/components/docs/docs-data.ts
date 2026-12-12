import {
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  MCP_TOOLS_META,
} from '@/generated/content';
import { SKILL_VERSION, SYSTEM_COUNTS } from '@/generated/meta';
import type { Locale } from '@/lib/i18n';

export interface PlatformInstallItem {
  id: string;
  platform: string;
  command: string;
  noteEn: string;
  noteVi: string;
  notes: Record<Locale, string>;
}

export interface McpToolDoc {
  name: string;
  args: string;
  descEn: string;
  descVi: string;
  desc: Record<Locale, string>;
}

export interface McpPromptDoc {
  name: string;
  args: string;
  descEn: string;
  descVi: string;
  desc: Record<Locale, string>;
}

export const PLATFORM_INSTALLS: PlatformInstallItem[] = [
  {
    id: 'skills-sh',
    platform: 'Universal (skills.sh)',
    command: 'npx skills add manhquydev/precision-lab-ui',
    noteEn: 'Installs the standalone skill and CLI scripts into .agents/skills/precision-lab-ui/.',
    noteVi: 'Cài đặt skill độc lập và các script CLI vào .agents/skills/precision-lab-ui/.',
    notes: {
      en: 'Installs the standalone skill and CLI scripts into .agents/skills/precision-lab-ui/.',
      vi: 'Cài đặt skill độc lập và các script CLI vào .agents/skills/precision-lab-ui/.',
      zh: '将独立技能与 CLI 脚本安装到 .agents/skills/precision-lab-ui/。',
      ja: 'スタンドアロンスキルと CLI スクリプトを .agents/skills/precision-lab-ui/ にインストールします。',
    },
  },
  {
    id: 'claude-code',
    platform: 'Claude Code',
    command: '/plugin marketplace add manhquydev/precision-lab-ui && /plugin install precision-lab-ui@precision-lab-marketplace',
    noteEn: 'Installs the full plugin and wires the built-in MCP server automatically.',
    noteVi: 'Cài đặt plugin đầy đủ và tự động kết nối máy chủ MCP tích hợp.',
    notes: {
      en: 'Installs the full plugin and wires the built-in MCP server automatically.',
      vi: 'Cài đặt plugin đầy đủ và tự động kết nối máy chủ MCP tích hợp.',
      zh: '安装完整插件并自动连接内置 MCP 服务器。',
      ja: 'フルプラグインをインストールし、内蔵 MCP サーバーを自動接続します。',
    },
  },
  {
    id: 'codex',
    platform: 'OpenAI Codex',
    command: 'codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex',
    noteEn: 'Registers the Codex marketplace entry and enables MCP tools.',
    noteVi: 'Đăng ký marketplace cho Codex và kích hoạt các công cụ MCP.',
    notes: {
      en: 'Registers the Codex marketplace entry and enables MCP tools.',
      vi: 'Đăng ký marketplace cho Codex và kích hoạt các công cụ MCP.',
      zh: '注册 Codex 插件市场条目并启用 MCP 工具。',
      ja: 'Codex マーケットプレイスを登録し、MCP ツールを有効化します。',
    },
  },
  {
    id: 'gemini-cli',
    platform: 'Gemini CLI',
    command: 'gemini extensions install https://github.com/manhquydev/precision-lab-ui',
    noteEn: 'Installs the Gemini CLI extension with skill references and MCP.',
    noteVi: 'Cài đặt extension Gemini CLI kèm tài liệu tham chiếu và MCP.',
    notes: {
      en: 'Installs the Gemini CLI extension with skill references and MCP.',
      vi: 'Cài đặt extension Gemini CLI kèm tài liệu tham chiếu và MCP.',
      zh: '安装包含技能参考文档与 MCP 的 Gemini CLI 扩展。',
      ja: 'スキルリファレンスと MCP を含む Gemini CLI 拡張機能をインストールします。',
    },
  },
  {
    id: 'antigravity',
    platform: 'Google Antigravity',
    command: 'git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui',
    noteEn: 'Installs the local plugin bundle into Antigravity.',
    noteVi: 'Cài đặt gói plugin cục bộ vào Google Antigravity.',
    notes: {
      en: 'Installs the local plugin bundle into Antigravity.',
      vi: 'Cài đặt gói plugin cục bộ vào Google Antigravity.',
      zh: '将本地插件包安装到 Google Antigravity。',
      ja: 'ローカルプラグインバンドルを Google Antigravity にインストールします。',
    },
  },
  {
    id: 'cursor-opencode',
    platform: 'Cursor / OpenCode',
    command: 'npx skills add manhquydev/precision-lab-ui -a cursor',
    noteEn: 'Use -a cursor or -a opencode to target your editor skill directory.',
    noteVi: 'Dùng -a cursor hoặc -a opencode để cài đặt đúng thư mục skill của trình soạn thảo.',
    notes: {
      en: 'Use -a cursor or -a opencode to target your editor skill directory.',
      vi: 'Dùng -a cursor hoặc -a opencode để cài đặt đúng thư mục skill của trình soạn thảo.',
      zh: '使用 -a cursor 或 -a opencode 指定目标编辑器的技能目录。',
      ja: '-a cursor または -a opencode を指定してエディタのスキルディレクトリに導入します。',
    },
  },
];

const MCP_TOOL_DESC_VI: Record<string, string> = {
  get_design_tokens:
    'Trả về CSS design tokens Obsidian Dark & Crisp Light, ánh xạ Tailwind v4 và nội dung DESIGN.md.',
  scaffold_design_system:
    'Xem trước (dryRun) hoặc sinh các tệp precision-tokens.css, precision-modern-ui.css và DESIGN.md.',
  audit_ui_code:
    'Chạy bộ kiểm định UI tĩnh 14 quy tắc trên thư mục, tệp hoặc mã nguồn trực tiếp.',
  get_component_recipe:
    'Lấy 1 trong 12 mẫu thành phần React/Tailwind v4 hoặc 11 tài liệu đặc tả Markdown.',
  audit_live_ui:
    'Chạy kiểm tra Playwright DOM, tràn khung, vùng chạm, cực giao diện và độ tương phản trên URL đang chạy.',
  audit_ux_surface:
    'Chạy các quy tắc tĩnh và phân tích sâu UX/3D/tương tác (rAF, reduced-motion, dialog, IME, tràn khung).',
  scaffold_mobile_qa:
    'Sinh cấu hình playwright.mobile.config.ts và kịch bản kiểm thử mobile đa thiết bị (iPhone/Pixel).',
  get_interaction_blueprint:
    'Trả về bản thiết kế kiến trúc tương tác UX, 3D hoặc Modern Web Baseline cho bề mặt mục tiêu.',
  synthesize_design_direction:
    'Tổng hợp hướng thẩm mỹ riêng biệt, bảng màu OKLCH hai cực tự động cân bằng tương phản WCAG/APCA và token W3C DTCG.',
  search_pattern_registry:
    'Tìm kiếm 12 mẫu thành phần trong registry.json theo từ khóa, danh mục hoặc phong cách thẩm mỹ kèm prompt cho AI Agent.',
};

const MCP_TOOL_DESC_ZH: Record<string, string> = {
  get_design_tokens:
    '返回 Obsidian Dark 与 Crisp Light CSS 设计令牌、Tailwind v4 映射及 DESIGN.md 内容。',
  scaffold_design_system:
    '预览（dryRun）或生成 precision-tokens.css、precision-modern-ui.css 与 DESIGN.md。',
  audit_ui_code:
    '对目录、文件或内联源码运行 14 条静态 UI 审计规则。',
  get_component_recipe:
    '获取 12 个 React/Tailwind v4 组件配方或 11 份 Markdown 规范参考之一。',
  audit_live_ui:
    '针对运行中的 URL 执行 Playwright DOM、溢出、触控热区、极性与对比度检查。',
  audit_ux_surface:
    '运行静态规则并深度分析 UX/3D/交互模式（rAF、reduced-motion、dialog、IME、溢出）。',
  scaffold_mobile_qa:
    '生成 playwright.mobile.config.ts 与多设备（iPhone/Pixel）移动端测试套件。',
  get_interaction_blueprint:
    '为目标表面返回 UX、3D 或现代 Web 基线架构蓝图。',
  synthesize_design_direction:
    '合成独特的美学原型、自动平衡 WCAG/APCA 的双极 OKLCH 调色板与 W3C DTCG 令牌。',
  search_pattern_registry:
    '按关键词、分类或美学原型检索 registry.json 中的 12 个组件配方及智能体提示词。',
};

const MCP_TOOL_DESC_JA: Record<string, string> = {
  get_design_tokens:
    'Obsidian Dark / Crisp Light CSS デザイントークン、Tailwind v4 マッピング、DESIGN.md を返します。',
  scaffold_design_system:
    'precision-tokens.css、precision-modern-ui.css、DESIGN.md をプレビュー（dryRun）または生成します。',
  audit_ui_code:
    'ディレクトリ、ファイル、またはインラインコードに対して 14 ルールの静的 UI 監査を実行します。',
  get_component_recipe:
    '12 個の React/Tailwind v4 レシピまたは 11 冊の Markdown 仕様リファレンスを取得します。',
  audit_live_ui:
    '稼働中の URL に対して Playwright DOM、オーバーフロー、タップ領域、極性、コントラストを検証します。',
  audit_ux_surface:
    '静的ルールに加え、UX/3D/インタラクション（rAF、reduced-motion、dialog、IME、溢れ）を詳細分析します。',
  scaffold_mobile_qa:
    'iPhone / Pixel マルチデバイス対応の playwright.mobile.config.ts とテストスイートを生成します。',
  get_interaction_blueprint:
    '対象サーフェス向けの UX・3D・Modern Web Baseline アーキテクチャ設計図を返します。',
  synthesize_design_direction:
    '独自の美学アーキタイプ、WCAG/APCA 自動均衡 OKLCH パレット、W3C DTCG トークンを合成します。',
  search_pattern_registry:
    'キーワード、カテゴリ、美学アーキタイプで registry.json の 12 レシピとエージェント用プロンプトを検索します。',
};

export const MCP_TOOLS: McpToolDoc[] = MCP_TOOLS_META.map((tool) => ({
  name: tool.name,
  args: tool.inputSchemaKeys.join(', '),
  descEn: tool.description,
  descVi: MCP_TOOL_DESC_VI[tool.name] ?? tool.description,
  desc: {
    en: tool.description,
    vi: MCP_TOOL_DESC_VI[tool.name] ?? tool.description,
    zh: MCP_TOOL_DESC_ZH[tool.name] ?? tool.description,
    ja: MCP_TOOL_DESC_JA[tool.name] ?? tool.description,
  },
}));

export const MCP_RESOURCES: string[] = MCP_RESOURCES_META.map((res) => res.uri);

const MCP_PROMPT_DESC_VI: Record<string, string> = {
  'init-precision-ui':
    'Hướng dẫn khởi tạo token Obsidian Dark / Crisp Light, CSS hiện đại và tệp DESIGN.md.',
  'audit-ui-surface':
    'Chạy kiểm định UI tĩnh và kiểm tra Playwright trên trình duyệt (tùy chọn), tổng hợp cách khắc phục.',
  'build-admin-ops-view':
    'Thiết kế và triển khai giao diện Admin Ops hướng đối tượng với bảng, lens chi tiết và StickySaveBar.',
  'build-tactical-3d-hero':
    'Xây dựng hero 3D hoặc Canvas tương tác an toàn reduced-motion và tối ưu ngân sách GPU.',
  'run-mobile-ux-audit':
    'Khởi tạo hoặc chạy kiểm thử mobile UX đa thiết bị trên iPhone SE, iPhone 15, iPhone 15 Pro Max và Pixel 7.',
  'synthesize-creative-direction':
    'Sinh phong cách thẩm mỹ, bố cục, chuyển động và hệ thống token OKLCH tự động cân bằng tương phản.',
};

const MCP_PROMPT_DESC_ZH: Record<string, string> = {
  'init-precision-ui':
    '引导初始化 Obsidian Dark / Crisp Light 令牌、现代 CSS 基线与 DESIGN.md。',
  'audit-ui-surface':
    '运行静态 UI 审计及可选的浏览器 Playwright 检查，并总结修复方案。',
  'build-admin-ops-view':
    '构建对象优先的 Admin Ops 视图，包含表格、详情透镜与 StickySaveBar。',
  'build-tactical-3d-hero':
    '构建符合 reduced-motion 且控制 GPU 预算的交互式 3D 或 Canvas Hero。',
  'run-mobile-ux-audit':
    '在 iPhone SE、iPhone 15、iPhone 15 Pro Max 与 Pixel 7 上生成或运行多设备移动 UX QA。',
  'synthesize-creative-direction':
    '生成美学原型、布局原型、动效原型与自动平衡对比度的 OKLCH 令牌系统。',
};

const MCP_PROMPT_DESC_JA: Record<string, string> = {
  'init-precision-ui':
    'Obsidian Dark / Crisp Light トークン、モダン CSS ベースライン、DESIGN.md の初期化をガイドします。',
  'audit-ui-surface':
    '静的 UI 監査と任意の Playwright ブラウザ検証を実行し、修正案をまとめます。',
  'build-admin-ops-view':
    'テーブル、詳細レンズ、StickySaveBar を備えたオブジェクト優先の Admin Ops 画面を構築します。',
  'build-tactical-3d-hero':
    'reduced-motion 準拠かつ GPU バジェット最適化済みの 3D / Canvas Hero を構築します。',
  'run-mobile-ux-audit':
    'iPhone SE、iPhone 15、iPhone 15 Pro Max、Pixel 7 向けモバイル UX QA を生成・実行します。',
  'synthesize-creative-direction':
    '美学・レイアウト・モーションアーキタイプと自動コントラスト均衡 OKLCH トークンを生成します。',
};

export const MCP_PROMPTS: McpPromptDoc[] = MCP_PROMPTS_META.map((prompt) => ({
  name: prompt.name,
  args: prompt.arguments.map((arg) => arg.name).join(', '),
  descEn: prompt.description,
  descVi: MCP_PROMPT_DESC_VI[prompt.name] ?? prompt.description,
  desc: {
    en: prompt.description,
    vi: MCP_PROMPT_DESC_VI[prompt.name] ?? prompt.description,
    zh: MCP_PROMPT_DESC_ZH[prompt.name] ?? prompt.description,
    ja: MCP_PROMPT_DESC_JA[prompt.name] ?? prompt.description,
  },
}));

export interface LocalizedReferenceEntry {
  titleVi: string;
  summaryVi: string;
  titleZh: string;
  summaryZh: string;
  titleJa: string;
  summaryJa: string;
}

export const REFERENCE_LOCALIZED: Record<string, LocalizedReferenceEntry> = {
  'admin-ux-law': {
    titleVi: 'Luật UX cho Admin Ops',
    summaryVi:
      'Quy tắc cấu trúc, hành vi và thị giác cho bảng điều khiển nội bộ, giao diện CRUD và hệ thống vận hành.',
    titleZh: 'Admin Ops UX 法则',
    summaryZh: '面向内部控制台、CRUD 视图与运营工作台的结构、交互与视觉规范。',
    titleJa: 'Admin Ops UX 原則',
    summaryJa: '管理画面・CRUD・業務オペレーションシステム向けの構造・振る舞い・視覚ルール。',
  },
  'anti-patterns-and-scar-tissue': {
    titleVi: 'Mẫu lỗi và Kinh nghiệm thực chiến',
    summaryVi:
      'Mỗi quy tắc đều truy nguồn từ các lỗi production thực tế để phòng tránh ngay từ lúc thiết kế.',
    titleZh: '反模式与生产经验教训',
    summaryZh: '每条规则均源自真实生产事故复盘，在设计阶段即阻断常见回归问题。',
    titleJa: 'アンチパターンと実践の知見',
    summaryJa: 'すべてのルールを実際の本番障害から逆算し、設計段階で再発を防ぎます。',
  },
  'design-tokens-and-polarity': {
    titleVi: 'Design Tokens & Hai cực Giao diện',
    summaryVi:
      'Chuẩn token cho Obsidian Dark (mặc định) và Crisp Light, dải màu thương hiệu và hệ thống chữ.',
    titleZh: '设计令牌与双极主题',
    summaryZh: 'Obsidian Dark（默认）与 Crisp Light 令牌规范、品牌色板与字体系统。',
    titleJa: 'デザイントークンと明暗極性',
    summaryJa: 'Obsidian Dark（既定）と Crisp Light のトークン仕様、ブランド色、書体設計。',
  },
  'mobile-a11y-and-modern-css': {
    titleVi: 'Mobile WCAG 2.2 AA & CSS Hiện đại',
    summaryVi:
      'Quy tắc cảm ứng mobile bắt buộc, kích thước vùng chạm 44px, safe-area và CSS tiên tiến.',
    titleZh: '移动端 WCAG 2.2 AA 与现代 CSS',
    summaryZh: '强制性的移动端触控规范、44px 热区、安全区适配与现代 CSS 特性。',
    titleJa: 'モバイル WCAG 2.2 AA とモダン CSS',
    summaryJa: 'モバイル必須のタッチ規範、44px タップ領域、セーフエリアと最新 CSS 技法。',
  },
  'modern-web-baseline': {
    titleVi: 'Nền tảng Web Hiện đại',
    summaryVi:
      'Nguyên thủy trình duyệt cho hộp thoại lớp trên, chuyển giao diện, hiệu ứng cuộn và ngắt dòng chữ.',
    titleZh: '现代 Web 基线能力',
    summaryZh: '顶层对话框、视图过渡、滚动驱动动画与文本断行的浏览器原生基线。',
    titleJa: 'Modern Web ベースライン',
    summaryJa: 'トップレイヤー dialog、View Transitions、スクロール連動、文字折り返しの標準 API。',
  },
  'public-editorial-and-motion': {
    titleVi: 'Bố cục Swiss Editorial & Chuyển động',
    summaryVi:
      'Chuẩn bố cục trang công khai, nhịp điệu Swiss editorial, lò xo linear() và hiệu ứng con trỏ.',
    titleZh: '瑞士编辑风排版与动效',
    summaryZh: '公共页面布局标准、瑞士编辑风节奏、linear() 弹簧曲线与指针响应效果。',
    titleJa: 'スイス・エディトリアル構成とモーション',
    summaryJa: '公開ページ構成、スイス・エディトリアルリズム、linear() スプリングとポインタ演出。',
  },
  'tactical-3d-and-canvas': {
    titleVi: 'Canvas 2D, 3D Chiều sâu & Parallax',
    summaryVi:
      'Chiếu phối cảnh 3D không cần WebGL, nghiêng thẻ 3D bằng GPU CSS và parallax 2.5D đa tầng.',
    titleZh: '2D Canvas、战术 3D 与视差',
    summaryZh: '无需 WebGL 的 3D 透视投影、GPU 加速 CSS 3D 倾斜与多层 2.5D 视差舞台。',
    titleJa: '2D Canvas・タクティカル 3D・パララックス',
    summaryJa: 'WebGL 不要の 3D 透視投影、GPU CSS 3D チルト、多層 2.5D パララックス。',
  },
  'touch-tap-and-interactions': {
    titleVi: 'Cảm ứng, Chạm & Tương tác Tự nhiên',
    summaryVi:
      'Mẫu tương tác đầy đủ bàn phím, an toàn IME và đạt chuẩn WCAG 2.2 AA trên thiết bị cảm ứng.',
    titleZh: '触控、点按与原生交互',
    summaryZh: '完整键盘导航、输入法组合安全且符合触摸设备 WCAG 2.2 AA 的交互模式。',
    titleJa: 'タッチ・タップ・ネイティブ操作',
    summaryJa: 'キーボード完全対応、IME 安全、タッチ端末向け WCAG 2.2 AA インタラクション。',
  },
  'vietnamese-conventions': {
    titleVi: 'Quy chuẩn Tiếng Việt & Song ngữ',
    summaryVi:
      'Quy tắc hiển thị dấu tiếng Việt tự nhiên, tách biệt ngôn ngữ, tiền tệ VND/VietQR và không emoji.',
    titleZh: '越南语与多语言排版规范',
    summaryZh: '自然的越南语变音符号排版、语言隔离、VND/VietQR 货币格式与零 Emoji 规范。',
    titleJa: 'ベトナム語・多言語タイポグラフィ規約',
    summaryJa: '自然なベトナム語声調記号、言語分離、VND/VietQR 通貨表記、絵文字禁止規約。',
  },
  'creative-aesthetic-grammar': {
    titleVi: 'Ngữ pháp Thẩm mỹ Sáng tạo',
    summaryVi:
      'Tách biệt luật bất biến Layer 1 với 6 phong cách thẩm mỹ, 5 bố cục và tự động cân bằng tương phản OKLCH.',
    titleZh: '创意美学语法',
    summaryZh: '将第 1 层不变量与 6 种美学原型、5 种布局及 OKLCH 自动对比度平衡解耦。',
    titleJa: 'クリエイティブ美学文法',
    summaryJa: 'Layer 1 不変ルールと 6 つの美学原型、5 レイアウト、OKLCH 自動コントラスト調整の分離。',
  },
  'editorial-footer-architecture': {
    titleVi: 'Kiến trúc Footer Editorial',
    summaryVi:
      'Cấu trúc footer hai cực chuẩn tiếp cận với dải CTA, kiểm tra /api/health, lưới 4 cột và sơ đồ $ tree.',
    titleZh: '编辑风页脚架构',
    summaryZh: '支持双极主题与无障碍访问的页脚结构，含 CTA 区块、/api/health 探针、4 列网格与 $ tree 目录树。',
    titleJa: 'エディトリアル・フッター設計',
    summaryJa: 'CTA バンド、/api/health プローブ、4 列グリッド、$ tree 索引を備えた両極対応フッター。',
  },
};

export function getLocalizedReference(
  slug: string,
  locale: Locale,
  fallbackTitle: string,
  fallbackSummary: string
): { title: string; summary: string } {
  const entry = REFERENCE_LOCALIZED[slug];
  if (!entry || locale === 'en') {
    return { title: fallbackTitle, summary: fallbackSummary };
  }
  if (locale === 'vi') return { title: entry.titleVi, summary: entry.summaryVi };
  if (locale === 'zh') return { title: entry.titleZh, summary: entry.summaryZh };
  return { title: entry.titleJa, summary: entry.summaryJa };
}

export interface DocsCopy {
  navOverview: string;
  navReferences: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  installHeading: string;
  installDesc: string;
  mcpHeading: string;
  mcpDesc: string;
  mcpToolsLabel: string;
  mcpResourcesLabel: string;
  mcpPromptsLabel: string;
  mcpConfigLabel: string;
  specsHeading: string;
  specsDesc: string;
  copyLabel: string;
  copiedLabel: string;
  linesLabel: string;
  readSpecLabel: string;
  backToOverview: string;
  prevSpec: string;
  nextSpec: string;
  notFound: string;
  viSummaryBadge: string;
  mobileNavToggle: string;
  philosophyHeading: string;
  philosophyDesc: string;
  philosophyPillars: Array<{
    index: string;
    title: string;
    summary: string;
  }>;
}

const DOCS_COPY: Record<Locale, DocsCopy> = {
  en: {
    navOverview: 'Install & MCP Guide',
    navReferences: 'Reference Specs',
    eyebrow: 'Documentation & Specifications',
    title: 'Precision Lab UI Docs',
    subtitle:
      `Install across 6 AI coding platforms, integrate the built-in MCP server (v${SKILL_VERSION}), and read the ${SYSTEM_COUNTS.references} canonical design & engineering specifications.`,
    installHeading: '01 / Platform Installation',
    installDesc: 'Install as a standalone skill or full plugin with automatic MCP wiring.',
    mcpHeading: '02 / Built-in MCP Server',
    mcpDesc: `Zero-dependency stdio JSON-RPC 2.0 server (Node.js >= 20) exposing ${SYSTEM_COUNTS.mcpTools} tools, ${SYSTEM_COUNTS.mcpResources} resources, and ${SYSTEM_COUNTS.mcpPrompts} prompts.`,
    mcpToolsLabel: `Tools (${SYSTEM_COUNTS.mcpTools})`,
    mcpResourcesLabel: `Resources (${SYSTEM_COUNTS.mcpResources})`,
    mcpPromptsLabel: `Prompts (${SYSTEM_COUNTS.mcpPrompts})`,
    mcpConfigLabel: 'mcp_config.json',
    specsHeading: '03 / Reference Specifications',
    specsDesc: 'Canonical markdown specifications synced directly from skills/precision-lab-ui/references/.',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    linesLabel: 'lines',
    readSpecLabel: 'Read spec',
    backToOverview: 'All Docs & Install',
    prevSpec: 'Previous',
    nextSpec: 'Next',
    notFound: 'Specification not found.',
    viSummaryBadge: 'Vietnamese Summary',
    mobileNavToggle: 'Browse Specs',
    philosophyHeading: '00 / Product Philosophy — AI Design Operating System',
    philosophyDesc:
      'Three core pillars guiding Precision Lab UI from static tokens to agent-ready design verification.',
    philosophyPillars: [
      {
        index: '01',
        title: 'Single Source of Truth (SSOT)',
        summary:
          'MCP tools, CLI rules, recipes, and docs compile from one canonical repository source so counts and contracts never drift.',
      },
      {
        index: '02',
        title: 'Deterministic Guardrails',
        summary:
          'Static AST/regex checks and live Playwright assertions enforce WCAG AA contrast, 44px touch targets, IME safety, and compositor-only motion.',
      },
      {
        index: '03',
        title: 'Agent-Ready Ergonomics',
        summary:
          'Every recipe ships with TSX source, W3C DTCG tokens, DESIGN.md contracts, and copy-ready prompts for Claude and Codex.',
      },
    ],
  },
  vi: {
    navOverview: 'Cài đặt & Máy chủ MCP',
    navReferences: 'Tài liệu đặc tả',
    eyebrow: 'Tài liệu & Đặc tả kỹ thuật',
    title: 'Tài liệu Precision Lab UI',
    subtitle:
      `Cài đặt trên 6 nền tảng lập trình AI, tích hợp máy chủ MCP (v${SKILL_VERSION}) và đọc ${SYSTEM_COUNTS.references} tài liệu đặc tả chuẩn.`,
    installHeading: '01 / Cài đặt theo nền tảng',
    installDesc: 'Cài đặt dạng skill độc lập hoặc plugin đầy đủ kèm tự động kết nối MCP.',
    mcpHeading: '02 / Máy chủ MCP tích hợp',
    mcpDesc: `Máy chủ stdio JSON-RPC 2.0 không phụ thuộc ngoài (Node.js >= 20) với ${SYSTEM_COUNTS.mcpTools} công cụ, ${SYSTEM_COUNTS.mcpResources} tài nguyên và ${SYSTEM_COUNTS.mcpPrompts} prompt.`,
    mcpToolsLabel: `Công cụ (${SYSTEM_COUNTS.mcpTools})`,
    mcpResourcesLabel: `Tài nguyên (${SYSTEM_COUNTS.mcpResources})`,
    mcpPromptsLabel: `Prompt (${SYSTEM_COUNTS.mcpPrompts})`,
    mcpConfigLabel: 'mcp_config.json',
    specsHeading: '03 / Bộ tài liệu đặc tả',
    specsDesc: 'Các tài liệu markdown chuẩn được đồng bộ trực tiếp từ skills/precision-lab-ui/references/.',
    copyLabel: 'Sao chép',
    copiedLabel: 'Đã chép',
    linesLabel: 'dòng',
    readSpecLabel: 'Đọc chi tiết',
    backToOverview: 'Tổng quan Tài liệu',
    prevSpec: 'Trước',
    nextSpec: 'Tiếp',
    notFound: 'Không tìm thấy tài liệu đặc tả.',
    viSummaryBadge: 'Tóm tắt tiếng Việt',
    mobileNavToggle: 'Danh mục tài liệu',
    philosophyHeading: '00 / Triết lý sản phẩm — Hệ điều hành thiết kế AI',
    philosophyDesc:
      'Ba trụ cột cốt lõi định hướng Precision Lab UI từ bộ token tĩnh đến kiểm định thiết kế tự động cho AI.',
    philosophyPillars: [
      {
        index: '01',
        title: 'Nguồn chân lý duy nhất (SSOT)',
        summary:
          'Công cụ MCP, quy tắc CLI, mẫu thành phần và tài liệu được đồng bộ từ một nguồn gốc duy nhất, loại bỏ sai lệch phiên bản và số lượng.',
      },
      {
        index: '02',
        title: 'Hàng rào kiểm định tất định',
        summary:
          'Kiểm tra tĩnh và Playwright đa thiết bị bảo đảm tương phản WCAG AA, vùng chạm 44px, an toàn bộ gõ IME và chuyển động chỉ dùng compositor.',
      },
      {
        index: '03',
        title: 'Công thái học cho AI Agent',
        summary:
          'Mỗi mẫu thành phần đi kèm mã TSX chuẩn, token W3C DTCG, hợp đồng DESIGN.md và prompt sao chép nhanh cho Claude và Codex.',
      },
    ],
  },
  zh: {
    navOverview: '安装与 MCP 指南',
    navReferences: '规范参考',
    eyebrow: '文档与技术规范',
    title: 'Precision Lab UI 文档',
    subtitle: `支持在 6 大 AI 编程平台安装，集成内置 MCP 服务器（v${SKILL_VERSION}），并收录 ${SYSTEM_COUNTS.references} 份权威设计与工程规范。`,
    installHeading: '01 / 平台安装',
    installDesc: '可作为独立技能或完整插件安装，并自动连接 MCP 服务器。',
    mcpHeading: '02 / 内置 MCP 服务器',
    mcpDesc: `零外部依赖的 stdio JSON-RPC 2.0 服务器（Node.js >= 20），提供 ${SYSTEM_COUNTS.mcpTools} 个工具、${SYSTEM_COUNTS.mcpResources} 个资源与 ${SYSTEM_COUNTS.mcpPrompts} 个提示词。`,
    mcpToolsLabel: `工具 (${SYSTEM_COUNTS.mcpTools})`,
    mcpResourcesLabel: `资源 (${SYSTEM_COUNTS.mcpResources})`,
    mcpPromptsLabel: `提示词 (${SYSTEM_COUNTS.mcpPrompts})`,
    mcpConfigLabel: 'mcp_config.json',
    specsHeading: '03 / 规范参考文档',
    specsDesc: '直接同步自 skills/precision-lab-ui/references/ 的权威 Markdown 规范。',
    copyLabel: '复制',
    copiedLabel: '已复制',
    linesLabel: '行',
    readSpecLabel: '阅读规范',
    backToOverview: '全部文档与安装',
    prevSpec: '上一篇',
    nextSpec: '下一篇',
    notFound: '未找到该规范文档。',
    viSummaryBadge: '中文摘要',
    mobileNavToggle: '浏览规范',
    philosophyHeading: '00 / 产品哲学 — AI 设计操作系统',
    philosophyDesc: '指导 Precision Lab UI 从静态令牌演进到智能体设计验证的三大核心支柱。',
    philosophyPillars: [
      {
        index: '01',
        title: '单一事实来源 (SSOT)',
        summary: 'MCP 工具、CLI 规则、配方与文档均由同一规范仓库编译生成，确保数量与契约永不漂移。',
      },
      {
        index: '02',
        title: '确定性护栏',
        summary: '静态 AST/正则检查与实时 Playwright 断言强制执行 WCAG AA 对比度、44px 触控热区、IME 安全与合成器动效。',
      },
      {
        index: '03',
        title: '面向智能体的人体工学',
        summary: '每个配方均附带 TSX 源码、W3C DTCG 令牌、DESIGN.md 契约以及适用于 Claude 与 Codex 的可复制提示词。',
      },
    ],
  },
  ja: {
    navOverview: '導入 & MCP ガイド',
    navReferences: 'リファレンス仕様',
    eyebrow: 'ドキュメント & 技術仕様',
    title: 'Precision Lab UI ドキュメント',
    subtitle: `6 つの AI コーディングプラットフォームに対応し、内蔵 MCP サーバー（v${SKILL_VERSION}）と ${SYSTEM_COUNTS.references} 本の正規設計・実装仕様を提供します。`,
    installHeading: '01 / プラットフォーム別インストール',
    installDesc: 'スタンドアロンスキル、または MCP 自動接続付きのフルプラグインとして導入できます。',
    mcpHeading: '02 / 内蔵 MCP サーバー',
    mcpDesc: `依存関係ゼロの stdio JSON-RPC 2.0 サーバー（Node.js >= 20）。${SYSTEM_COUNTS.mcpTools} ツール、${SYSTEM_COUNTS.mcpResources} リソース、${SYSTEM_COUNTS.mcpPrompts} プロンプトを公開します。`,
    mcpToolsLabel: `ツール (${SYSTEM_COUNTS.mcpTools})`,
    mcpResourcesLabel: `リソース (${SYSTEM_COUNTS.mcpResources})`,
    mcpPromptsLabel: `プロンプト (${SYSTEM_COUNTS.mcpPrompts})`,
    mcpConfigLabel: 'mcp_config.json',
    specsHeading: '03 / リファレンス仕様書',
    specsDesc: 'skills/precision-lab-ui/references/ から直接同期された正規 Markdown 仕様です。',
    copyLabel: 'コピー',
    copiedLabel: 'コピー済み',
    linesLabel: '行',
    readSpecLabel: '仕様を読む',
    backToOverview: 'ドキュメント一覧へ',
    prevSpec: '前へ',
    nextSpec: '次へ',
    notFound: '仕様書が見つかりません。',
    viSummaryBadge: '日本語サマリー',
    mobileNavToggle: '仕様一覧',
    philosophyHeading: '00 / プロダクト哲学 — AI デザイン OS',
    philosophyDesc: '静的トークンからエージェント駆動のデザイン検証までを貫く 3 つの柱です。',
    philosophyPillars: [
      {
        index: '01',
        title: '単一真実源 (SSOT)',
        summary: 'MCP ツール、CLI ルール、レシピ、ドキュメントを単一リポジトリから生成し、数値や契約の乖離を防ぎます。',
      },
      {
        index: '02',
        title: '決定論的ガードレール',
        summary: '静的検査と Playwright 実機アサーションにより、WCAG AA コントラスト、44px タップ領域、IME 安全性、コンポジタモーションを強制します。',
      },
      {
        index: '03',
        title: 'エージェント向けエルゴノミクス',
        summary: 'すべてのレシピに TSX ソース、W3C DTCG トークン、DESIGN.md 契約、Claude / Codex 用プロンプトが付属します。',
      },
    ],
  },
};

export function getDocsCopy(locale: Locale): DocsCopy {
  return DOCS_COPY[locale];
}
