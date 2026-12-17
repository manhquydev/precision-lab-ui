import {
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  MCP_TOOLS_META,
  PHILOSOPHY_DOC,
  PILOT_DOC,
  ROADMAP_DOC,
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
      ko: '독립 실행형 스킬과 CLI 스크립트를 .agents/skills/precision-lab-ui/에 설치합니다.',
      es: 'Instala la skill independiente y los scripts CLI en .agents/skills/precision-lab-ui/.',
    },
  },
  {
    id: 'claude-code',
    platform: 'Claude Code',
    command: '/plugin marketplace add manhquydev/precision-lab-ui\n/plugin install precision-lab-ui@precision-lab-marketplace',
    noteEn: 'Installs the full plugin and wires the built-in MCP server automatically.',
    noteVi: 'Cài đặt plugin đầy đủ và tự động kết nối máy chủ MCP tích hợp.',
    notes: {
      en: 'Installs the full plugin and wires the built-in MCP server automatically.',
      vi: 'Cài đặt plugin đầy đủ và tự động kết nối máy chủ MCP tích hợp.',
      zh: '安装完整插件并自动连接内置 MCP 服务器。',
      ja: 'フルプラグインをインストールし、内蔵 MCP サーバーを自動接続します。',
      ko: '전체 플러그인을 설치하고 내장 MCP 서버를 자동으로 연결합니다.',
      es: 'Instala el plugin completo y conecta automáticamente el servidor MCP integrado.',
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
      ko: 'Codex 마켓플레이스 항목을 등록하고 MCP 도구를 활성화합니다.',
      es: 'Registra la entrada del marketplace de Codex y habilita las herramientas MCP.',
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
      ko: '스킬 레퍼런스와 MCP가 포함된 Gemini CLI 확장을 설치합니다.',
      es: 'Instala la extensión de Gemini CLI con referencias de skill y MCP.',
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
      ko: '로컬 플러그인 번들을 Google Antigravity에 설치합니다.',
      es: 'Instala el paquete de plugin local en Google Antigravity.',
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
      ko: '-a cursor 또는 -a opencode를 사용하여 에디터의 스킬 디렉터리를 지정하세요.',
      es: 'Usa -a cursor o -a opencode para apuntar al directorio de skills de tu editor.',
    },
  },
];

const MCP_TOOL_DESC_VI: Record<string, string> = {
  get_design_tokens:
    'Trả về CSS design tokens Obsidian Dark & Crisp Light, ánh xạ Tailwind v4 và nội dung DESIGN.md.',
  scaffold_design_system:
    'Xem trước (dryRun) hoặc sinh các tệp precision-tokens.css, precision-modern-ui.css và DESIGN.md.',
  audit_ui_code:
    `Chạy bộ kiểm định UI tĩnh ${SYSTEM_COUNTS.staticRules} quy tắc trên thư mục, tệp hoặc mã nguồn trực tiếp.`,
  get_component_recipe:
    `Lấy 1 trong ${SYSTEM_COUNTS.recipes} mẫu thành phần React/Tailwind v4 hoặc ${SYSTEM_COUNTS.references} tài liệu đặc tả Markdown.`,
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
    `Tìm kiếm ${SYSTEM_COUNTS.recipes} mẫu thành phần trong registry.json theo từ khóa, danh mục hoặc phong cách thẩm mỹ kèm prompt cho AI Agent.`,
  compile_dtcg_tokens:
    'Biên dịch hai chiều giữa W3C DTCG 2025.10 JSON, Tailwind v4 @theme CSS và DESIGN.md kèm kiểm chứng tương phản WCAG AA & APCA Lc.',
  lookup_ui_terminology:
    `Tra cứu ngược thuật ngữ UI chuẩn, bảng phân biệt và ${SYSTEM_COUNTS.disciplines} bộ môn thiết kế theo mô tả tiếng Việt hoặc tiếng Anh.`,
  scan_project_ui:
    'Kiểm kê thành phần UI, token, components.json và cấu hình Tailwind, đồng thời xuất quy tắc DESIGN.md / CLAUDE / Cursor / AGENTS.',
};

const MCP_TOOL_DESC_ZH: Record<string, string> = {
  get_design_tokens:
    '返回 Obsidian Dark 与 Crisp Light CSS 设计令牌、Tailwind v4 映射及 DESIGN.md 内容。',
  scaffold_design_system:
    '预览（dryRun）或生成 precision-tokens.css、precision-modern-ui.css 与 DESIGN.md。',
  audit_ui_code:
    `对目录、文件或内联源码运行 ${SYSTEM_COUNTS.staticRules} 条静态 UI 审计规则。`,
  get_component_recipe:
    `获取 ${SYSTEM_COUNTS.recipes} 个 React/Tailwind v4 组件配方或 ${SYSTEM_COUNTS.references} 份 Markdown 规范参考之一。`,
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
    `按关键词、分类或美学原型检索 registry.json 中的 ${SYSTEM_COUNTS.recipes} 个组件配方及智能体提示词。`,
  compile_dtcg_tokens:
    '在 W3C DTCG 2025.10 JSON、Tailwind v4 @theme CSS 与 DESIGN.md 之间双向编译，并校验 WCAG AA 与 APCA Lc 对比度。',
  lookup_ui_terminology:
    `按日常描述反向检索规范 UI 术语、易混淆辨析矩阵与 ${SYSTEM_COUNTS.disciplines} 门设计学科。`,
  scan_project_ui:
    '盘点存量 UI 组件、令牌、components.json 与 Tailwind 配置，并生成 DESIGN.md / CLAUDE / Cursor / AGENTS 守卫规则。',
};

const MCP_TOOL_DESC_JA: Record<string, string> = {
  get_design_tokens:
    'Obsidian Dark / Crisp Light CSS デザイントークン、Tailwind v4 マッピング、DESIGN.md を返します。',
  scaffold_design_system:
    'precision-tokens.css、precision-modern-ui.css、DESIGN.md をプレビュー（dryRun）または生成します。',
  audit_ui_code:
    `ディレクトリ、ファイル、またはインラインコードに対して ${SYSTEM_COUNTS.staticRules} ルールの静的 UI 監査を実行します。`,
  get_component_recipe:
    `${SYSTEM_COUNTS.recipes} 個の React/Tailwind v4 レシピまたは ${SYSTEM_COUNTS.references} 冊の Markdown 仕様リファレンスを取得します。`,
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
    `キーワード、カテゴリ、美学アーキタイプで registry.json の ${SYSTEM_COUNTS.recipes} レシピとエージェント用プロンプトを検索します。`,
  compile_dtcg_tokens:
    'W3C DTCG 2025.10 JSON、Tailwind v4 @theme CSS、DESIGN.md を双方向コンパイルし、WCAG AA と APCA Lc コントラストを検証します。',
  lookup_ui_terminology:
    `日常的な説明から正規 UI 用語、類似コンポーネント比較、${SYSTEM_COUNTS.disciplines} の専門領域を逆引き検索します。`,
  scan_project_ui:
    '既存の UI プリミティブ、トークン、components.json、Tailwind 設定を棚卸しし、DESIGN.md / CLAUDE / Cursor / AGENTS ルールを出力します。',
};

const MCP_TOOL_DESC_KO: Record<string, string> = {
  get_design_tokens:
    'Obsidian Dark / Crisp Light CSS 디자인 토큰, Tailwind v4 매핑, DESIGN.md를 반환합니다.',
  scaffold_design_system:
    'precision-tokens.css, precision-modern-ui.css, DESIGN.md를 미리 보거나(dryRun) 생성합니다.',
  audit_ui_code:
    `디렉터리, 파일 또는 인라인 소스 코드에 대해 ${SYSTEM_COUNTS.staticRules}개 정적 UI 감사 규칙을 실행합니다.`,
  get_component_recipe:
    `${SYSTEM_COUNTS.recipes}개의 React/Tailwind v4 레시피 또는 ${SYSTEM_COUNTS.references}개의 Markdown 명세 레퍼런스를 가져옵니다.`,
  audit_live_ui:
    '실행 중인 URL에 대해 Playwright DOM, 오버플로, 터치 영역, 극성 및 대비를 검사합니다.',
  audit_ux_surface:
    '정적 규칙과 UX/3D/상호작용(rAF, reduced-motion, dialog, IME, 오버플로)을 심층 분석합니다.',
  scaffold_mobile_qa:
    'iPhone / Pixel 멀티 디바이스용 playwright.mobile.config.ts 및 테스트 스위트를 생성합니다.',
  get_interaction_blueprint:
    '대상 표면을 위한 UX, 3D 또는 Modern Web Baseline 아키텍처 청사진을 반환합니다.',
  synthesize_design_direction:
    '고유한 미학 아키타입, WCAG/APCA 자동 균형 OKLCH 팔레트, W3C DTCG 토큰을 합성합니다.',
  search_pattern_registry:
    `키워드, 카테고리 또는 미학 아키타입으로 registry.json의 ${SYSTEM_COUNTS.recipes}개 레시피와 에이전트 프롬프트를 검색합니다.`,
  compile_dtcg_tokens:
    'W3C DTCG 2025.10 JSON, Tailwind v4 @theme CSS, DESIGN.md 간 양방향 컴파일 및 WCAG AA / APCA Lc 대비 검증을 수행합니다.',
  lookup_ui_terminology:
    `일상적 설명으로 표준 UI 용어, 유사 컴포넌트 비교 및 ${SYSTEM_COUNTS.disciplines}개 전문 영역을 역방향 검색합니다.`,
  scan_project_ui:
    '기존 UI 프리미티브, 토큰, components.json 및 Tailwind 설정을 점검하고 DESIGN.md / CLAUDE / Cursor / AGENTS 규칙을 생성합니다.',
};

const MCP_TOOL_DESC_ES: Record<string, string> = {
  get_design_tokens:
    'Devuelve tokens de diseño CSS Obsidian Dark y Crisp Light, mapeos de Tailwind v4 y DESIGN.md.',
  scaffold_design_system:
    'Previsualiza (dryRun) o genera precision-tokens.css, precision-modern-ui.css y DESIGN.md.',
  audit_ui_code:
    `Ejecuta ${SYSTEM_COUNTS.staticRules} reglas estáticas de auditoría UI sobre un directorio, archivo o código fuente en línea.`,
  get_component_recipe:
    `Obtiene una de las ${SYSTEM_COUNTS.recipes} recetas React/Tailwind v4 o una de las ${SYSTEM_COUNTS.references} especificaciones Markdown.`,
  audit_live_ui:
    'Ejecuta comprobaciones de Playwright DOM, desbordamiento, objetivos táctiles, polaridad y contraste en una URL activa.',
  audit_ux_surface:
    'Ejecuta reglas estáticas y análisis profundo de UX/3D/interacción (rAF, reduced-motion, dialog, IME, desbordamiento).',
  scaffold_mobile_qa:
    'Genera playwright.mobile.config.ts y suite móvil multidispositivo (iPhone/Pixel).',
  get_interaction_blueprint:
    'Devuelve planos de arquitectura UX, 3D o Modern Web Baseline para la superficie objetivo.',
  synthesize_design_direction:
    'Sintetiza direcciones estéticas, paletas OKLCH con balance automático WCAG/APCA y tokens W3C DTCG.',
  search_pattern_registry:
    `Busca en las ${SYSTEM_COUNTS.recipes} recetas de registry.json por palabra clave, categoría o arquetipo estético con prompts para agentes.`,
  compile_dtcg_tokens:
    'Compila bidireccionalmente entre W3C DTCG 2025.10 JSON, @theme CSS de Tailwind v4 y DESIGN.md con verificación WCAG AA y APCA Lc.',
  lookup_ui_terminology:
    `Búsqueda inversa de terminología UI canónica, matrices de desambiguación y ${SYSTEM_COUNTS.disciplines} disciplinas de diseño.`,
  scan_project_ui:
    'Inventaría primitivas UI, tokens, components.json y configuración Tailwind, y emite reglas DESIGN.md / CLAUDE / Cursor / AGENTS.',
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
    ko: MCP_TOOL_DESC_KO[tool.name] ?? tool.description,
    es: MCP_TOOL_DESC_ES[tool.name] ?? tool.description,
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

const MCP_PROMPT_DESC_KO: Record<string, string> = {
  'init-precision-ui':
    'Obsidian Dark / Crisp Light 토큰, 모던 CSS 베이스라인 및 DESIGN.md 초기화를 안내합니다.',
  'audit-ui-surface':
    '정적 UI 감사 및 선택적 Playwright 브라우저 검증을 실행하고 수정 방안을 요약합니다.',
  'build-admin-ops-view':
    '테이블, 상세 렌즈, StickySaveBar를 갖춘 객체 우선 Admin Ops 화면을 구축합니다.',
  'build-tactical-3d-hero':
    'reduced-motion 준수 및 GPU 예산이 최적화된 인터랙티브 3D/Canvas 히어로를 구축합니다.',
  'run-mobile-ux-audit':
    'iPhone SE, iPhone 15, iPhone 15 Pro Max, Pixel 7용 모바일 UX QA를 생성하거나 실행합니다.',
  'synthesize-creative-direction':
    '미학·레이아웃·모션 아키타입과 자동 대비 균형 OKLCH 토큰 시스템을 생성합니다.',
};

const MCP_PROMPT_DESC_ES: Record<string, string> = {
  'init-precision-ui':
    'Guía para inicializar tokens Obsidian Dark / Crisp Light, línea base CSS moderna y DESIGN.md.',
  'audit-ui-surface':
    'Ejecuta auditoría estática UI y comprobación opcional en navegador Playwright, resumiendo correcciones.',
  'build-admin-ops-view':
    'Diseña e implementa vistas Admin Ops centradas en objetos con tablas, lente de detalle y StickySaveBar.',
  'build-tactical-3d-hero':
    'Construye héroes 3D o Canvas interactivos seguros para reduced-motion y con presupuesto GPU acotado.',
  'run-mobile-ux-audit':
    'Genera o ejecuta QA móvil multidispositivo en iPhone SE, iPhone 15, iPhone 15 Pro Max y Pixel 7.',
  'synthesize-creative-direction':
    'Genera arquetipos estéticos, de diseño y movimiento con un sistema de tokens OKLCH autobalanceado.',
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
    ko: MCP_PROMPT_DESC_KO[prompt.name] ?? prompt.description,
    es: MCP_PROMPT_DESC_ES[prompt.name] ?? prompt.description,
  },
}));

export interface LocalizedReferenceEntry {
  titleVi: string;
  summaryVi: string;
  titleZh: string;
  summaryZh: string;
  titleJa: string;
  summaryJa: string;
  titleKo: string;
  summaryKo: string;
  titleEs: string;
  summaryEs: string;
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
    titleKo: 'Admin Ops UX 원칙',
    summaryKo: '내부 콘솔, CRUD 뷰, 운영 워크벤치를 위한 구조·동작·시각 규칙.',
    titleEs: 'Leyes UX de Admin Ops',
    summaryEs:
      'Reglas estructurales, de comportamiento y visuales para consolas internas, vistas CRUD y sistemas operativos.',
  },
  'anti-patterns-and-scar-tissue': {
    titleVi: 'Mẫu lỗi và Kinh nghiệm thực chiến',
    summaryVi:
      'Mỗi quy tắc đều truy nguồn từ các lỗi production thực tế để phòng tránh ngay từ lúc thiết kế.',
    titleZh: '反模式与生产经验教训',
    summaryZh: '每条规则均源自真实生产事故复盘，在设计阶段即阻断常见回归问题。',
    titleJa: 'アンチパターンと実践の知見',
    summaryJa: 'すべてのルールを実際の本番障害から逆算し、設計段階で再発を防ぎます。',
    titleKo: '안티패턴과 프로덕션 교훈',
    summaryKo: '모든 규칙을 실제 프로덕션 장애에서 역추적하여 설계 단계에서 회귀를 차단합니다.',
    titleEs: 'Antipatrones y lecciones de producción',
    summaryEs:
      'Cada regla se origina en fallos reales de producción para prevenir regresiones desde el diseño.',
  },
  'design-tokens-and-polarity': {
    titleVi: 'Design Tokens & Hai cực Giao diện',
    summaryVi:
      'Chuẩn token cho Obsidian Dark (mặc định) và Crisp Light, dải màu thương hiệu và hệ thống chữ.',
    titleZh: '设计令牌与双极主题',
    summaryZh: 'Obsidian Dark（默认）与 Crisp Light 令牌规范、品牌色板与字体系统。',
    titleJa: 'デザイントークンと明暗極性',
    summaryJa: 'Obsidian Dark（既定）と Crisp Light のトークン仕様、ブランド色、書体設計。',
    titleKo: '디자인 토큰과 명암 극성',
    summaryKo: 'Obsidian Dark(기본) 및 Crisp Light 토큰 표준, 브랜드 팔레트, 타이포그래피 시스템.',
    titleEs: 'Tokens de diseño y polaridad',
    summaryEs:
      'Estándares de tokens para Obsidian Dark (predeterminado) y Crisp Light, paletas de marca y tipografía.',
  },
  'mobile-a11y-and-modern-css': {
    titleVi: 'Mobile WCAG 2.2 AA & CSS Hiện đại',
    summaryVi:
      'Quy tắc cảm ứng mobile bắt buộc, kích thước vùng chạm 44px, safe-area và CSS tiên tiến.',
    titleZh: '移动端 WCAG 2.2 AA 与现代 CSS',
    summaryZh: '强制性的移动端触控规范、44px 热区、安全区适配与现代 CSS 特性。',
    titleJa: 'モバイル WCAG 2.2 AA とモダン CSS',
    summaryJa: 'モバイル必須のタッチ規範、44px タップ領域、セーフエリアと最新 CSS 技法。',
    titleKo: '모바일 WCAG 2.2 AA 및 모던 CSS',
    summaryKo: '필수 모바일 터치 규칙, 44px 터치 영역, 세이프 에어리어 및 최신 CSS 기법.',
    titleEs: 'WCAG 2.2 AA móvil y CSS moderno',
    summaryEs:
      'Reglas táctiles obligatorias en móvil, objetivos de 44px, área segura y técnicas CSS modernas.',
  },
  'modern-web-baseline': {
    titleVi: 'Nền tảng Web Hiện đại',
    summaryVi:
      'Nguyên thủy trình duyệt cho hộp thoại lớp trên, chuyển giao diện, hiệu ứng cuộn và ngắt dòng chữ.',
    titleZh: '现代 Web 基线能力',
    summaryZh: '顶层对话框、视图过渡、滚动驱动动画与文本断行的浏览器原生基线。',
    titleJa: 'Modern Web ベースライン',
    summaryJa: 'トップレイヤー dialog、View Transitions、スクロール連動、文字折り返しの標準 API。',
    titleKo: '모던 웹 베이스라인',
    summaryKo: '최상위 레이어 dialog, View Transitions, 스크롤 연동 애니메이션, 텍스트 줄바꿈 표준 API.',
    titleEs: 'Línea base web moderna',
    summaryEs:
      'Primitivas nativas del navegador para diálogos de capa superior, transiciones de vista, scroll y ajuste de texto.',
  },
  'public-editorial-and-motion': {
    titleVi: 'Bố cục Swiss Editorial & Chuyển động',
    summaryVi:
      'Chuẩn bố cục trang công khai, nhịp điệu Swiss editorial, lò xo linear() và hiệu ứng con trỏ.',
    titleZh: '瑞士编辑风排版与动效',
    summaryZh: '公共页面布局标准、瑞士编辑风节奏、linear() 弹簧曲线与指针响应效果。',
    titleJa: 'スイス・エディトリアル構成とモーション',
    summaryJa: '公開ページ構成、スイス・エディトリアルリズム、linear() スプリングとポインタ演出。',
    titleKo: '스위스 에디토리얼 레이아웃과 모션',
    summaryKo: '공개 페이지 레이아웃 표준, 스위스 에디토리얼 리듬, linear() 스프링, 포인터 인터랙션.',
    titleEs: 'Editorial suizo y movimiento',
    summaryEs:
      'Estándares de maquetación pública, ritmo editorial suizo, curvas linear() y efectos de puntero.',
  },
  'tactical-3d-and-canvas': {
    titleVi: 'Canvas 2D, 3D Chiều sâu & Parallax',
    summaryVi:
      'Chiếu phối cảnh 3D không cần WebGL, nghiêng thẻ 3D bằng GPU CSS và parallax 2.5D đa tầng.',
    titleZh: '2D Canvas、战术 3D 与视差',
    summaryZh: '无需 WebGL 的 3D 透视投影、GPU 加速 CSS 3D 倾斜与多层 2.5D 视差舞台。',
    titleJa: '2D Canvas・タクティカル 3D・パララックス',
    summaryJa: 'WebGL 不要の 3D 透視投影、GPU CSS 3D チルト、多層 2.5D パララックス。',
    titleKo: '2D Canvas, 택티컬 3D 및 패럴랙스',
    summaryKo: 'WebGL 없는 3D 원근 투영, GPU CSS 3D 틸트, 다층 2.5D 패럴랙스 스테이지.',
    titleEs: 'Canvas 2D, 3D táctico y paralaje',
    summaryEs:
      'Proyección 3D sin WebGL, inclinación 3D por GPU CSS y escenarios paralaje 2.5D multicapa.',
  },
  'touch-tap-and-interactions': {
    titleVi: 'Cảm ứng, Chạm & Tương tác Tự nhiên',
    summaryVi:
      'Mẫu tương tác đầy đủ bàn phím, an toàn IME và đạt chuẩn WCAG 2.2 AA trên thiết bị cảm ứng.',
    titleZh: '触控、点按与原生交互',
    summaryZh: '完整键盘导航、输入法组合安全且符合触摸设备 WCAG 2.2 AA 的交互模式。',
    titleJa: 'タッチ・タップ・ネイティブ操作',
    summaryJa: 'キーボード完全対応、IME 安全、タッチ端末向け WCAG 2.2 AA インタラクション。',
    titleKo: '터치, 탭 및 네이티브 상호작용',
    summaryKo: '완전한 키보드 탐색, IME 안전성, 터치 기기용 WCAG 2.2 AA 상호작용 패턴.',
    titleEs: 'Toque, pulsación e interacciones nativas',
    summaryEs:
      'Patrones accesibles por teclado, seguros para IME y conformes con WCAG 2.2 AA en dispositivos táctiles.',
  },
  'vietnamese-conventions': {
    titleVi: 'Quy chuẩn Tiếng Việt & Song ngữ',
    summaryVi:
      'Quy tắc hiển thị dấu tiếng Việt tự nhiên, tách biệt ngôn ngữ, tiền tệ VND/VietQR và không emoji.',
    titleZh: '越南语与多语言排版规范',
    summaryZh: '自然的越南语变音符号排版、语言隔离、VND/VietQR 货币格式与零 Emoji 规范。',
    titleJa: 'ベトナム語・多言語タイポグラフィ規約',
    summaryJa: '自然なベトナム語声調記号、言語分離、VND/VietQR 通貨表記、絵文字禁止規約。',
    titleKo: '베트남어 및 다국어 타이포그래피 규약',
    summaryKo: '자연스러운 베트남어 성조 기호, 언어 분리, VND/VietQR 통화 표기 및 이모지 금지 규약.',
    titleEs: 'Convenciones vietnamitas y multilingües',
    summaryEs:
      'Tipografía diacrítica natural, aislamiento de idiomas, formato VND/VietQR y política de cero emojis.',
  },
  'creative-aesthetic-grammar': {
    titleVi: 'Ngữ pháp Thẩm mỹ Sáng tạo',
    summaryVi:
      'Tách biệt luật bất biến Layer 1 với 6 phong cách thẩm mỹ, 5 bố cục và tự động cân bằng tương phản OKLCH.',
    titleZh: '创意美学语法',
    summaryZh: '将第 1 层不变量与 6 种美学原型、5 种布局及 OKLCH 自动对比度平衡解耦。',
    titleJa: 'クリエイティブ美学文法',
    summaryJa: 'Layer 1 不変ルールと 6 つの美学原型、5 レイアウト、OKLCH 自動コントラスト調整の分離。',
    titleKo: '크리에이티브 미학 문법',
    summaryKo: 'Layer 1 불변 규칙과 6가지 미학 아키타입, 5가지 레이아웃, OKLCH 자동 대비 균형의 분리.',
    titleEs: 'Gramática estética creativa',
    summaryEs:
      'Desacopla invariantes de Capa 1 de 6 arquetipos estéticos, 5 diseños y balance automático de contraste OKLCH.',
  },
  'editorial-footer-architecture': {
    titleVi: 'Kiến trúc Footer Editorial',
    summaryVi:
      'Cấu trúc footer hai cực chuẩn tiếp cận với dải CTA, kiểm tra /api/health, lưới 4 cột và sơ đồ $ tree.',
    titleZh: '编辑风页脚架构',
    summaryZh: '支持双极主题与无障碍访问的页脚结构，含 CTA 区块、/api/health 探针、4 列网格与 $ tree 目录树。',
    titleJa: 'エディトリアル・フッター設計',
    summaryJa: 'CTA バンド、/api/health プローブ、4 列グリッド、$ tree 索引を備えた両極対応フッター。',
    titleKo: '에디토리얼 푸터 아키텍처',
    summaryKo: 'CTA 밴드, /api/health 프로브, 4열 그리드, $ tree 인덱스를 갖춘 양극성 접근성 푸터.',
    titleEs: 'Arquitectura de pie de página editorial',
    summaryEs:
      'Pie de página bipolar accesible con banda CTA, sonda /api/health, cuadrícula de 4 columnas e índice $ tree.',
  },
  'navigation-and-feedback-chrome': {
    titleVi: 'Điều hướng & Phản hồi Hệ thống (Chrome)',
    summaryVi:
      'Quy chuẩn SkipToContent, Breadcrumbs, ScrollSpyToc, BackToTop, Toast, Banner, EmptyState và StatusPill đạt WCAG 2.2 AA.',
    titleZh: '导航与系统反馈组件规范',
    summaryZh: '符合 WCAG 2.2 AA 的 SkipToContent、面包屑、ScrollSpyToc、返回顶部、Toast、Banner、空状态与 StatusPill 规范。',
    titleJa: 'ナビゲーション・システムフィードバック基盤',
    summaryJa: 'WCAG 2.2 AA 準拠の SkipToContent、パンくず、ScrollSpyToc、BackToTop、Toast、Banner、StatusPill 仕様。',
    titleKo: '탐색 및 시스템 피드백 크롬 규격',
    summaryKo: 'WCAG 2.2 AA 준수 SkipToContent, 브레드크럼, ScrollSpyToc, BackToTop, Toast, Banner, StatusPill 명세.',
    titleEs: 'Navegación y retroalimentación del sistema',
    summaryEs:
      'Contrato WCAG 2.2 AA para SkipToContent, Breadcrumbs, ScrollSpyToc, BackToTop, Toast, Banner, EmptyState y StatusPill.',
  },
  'ui-terminology-and-disciplines': {
    titleVi: 'Thuật ngữ UI & Bản đồ 13 Bộ môn',
    summaryVi:
      'Từ điển tra cứu ngược song ngữ, ma trận phân biệt thành phần dễ nhầm và 13 bộ môn từ IA, IxD đến AX.',
    titleZh: 'UI 术语与 13 门设计学科图谱',
    summaryZh: '双向反向检索词典、易混淆组件辨析矩阵，以及从 IA、IxD 到 AX 的 13 门设计学科。',
    titleJa: 'UI 用語集と 13 の専門領域アトラス',
    summaryJa: '用語の逆引き辞典、類似コンポーネント比較マトリクス、IA・IxD から AX まで 13 の専門領域を整理。',
    titleKo: 'UI 용어집 및 13개 전문 영역 아틀라스',
    summaryKo: '역방향 용어 사전, 유사 컴포넌트 구분 매트릭스, IA·IxD부터 AX까지 13개 전문 영역 안내.',
    titleEs: 'Terminología UI y 13 disciplinas de diseño',
    summaryEs:
      'Diccionario de búsqueda inversa, matriz de desambiguación de componentes y 13 disciplinas desde IA e IxD hasta AX.',
  },
  'core-interactive-primitives': {
    titleVi: 'Thành phần Tương tác Cốt lõi (Primitives)',
    summaryVi:
      'Combobox, bảng dữ liệu AdminDataTable, Tabs, Accordion, BottomSheet và FormField thuần token đạt chuẩn WCAG 2.2 AA, an toàn IME và vùng chạm 44px.',
    titleZh: '核心交互原语',
    summaryZh:
      '纯令牌驱动的 Combobox、AdminDataTable、Tabs、Accordion、BottomSheet 与 FormField 校验组件，符合 WCAG 2.2 AA、IME 安全与 44px 触控标准。',
    titleJa: 'コアインタラクティブプリミティブ',
    summaryJa:
      '純粋なトークン駆動の Combobox、AdminDataTable、Tabs、Accordion、BottomSheet、FormField 検証キット。WCAG 2.2 AA・IME 安全性・44px タップ領域準拠。',
    titleKo: '핵심 인터랙티브 프리미티브',
    summaryKo:
      '순수 토큰 기반 Combobox, AdminDataTable, Tabs, Accordion, BottomSheet, FormField 검증 키트. WCAG 2.2 AA, IME 안전성, 44px 터치 영역 준수.',
    titleEs: 'Primitivas interactivas principales',
    summaryEs:
      'Combobox, AdminDataTable, Tabs, Accordion, BottomSheet y FormField con tokens puros, WCAG 2.2 AA, seguridad IME y objetivos táctiles de 44px.',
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
  if (locale === 'ja') return { title: entry.titleJa, summary: entry.summaryJa };
  if (locale === 'ko') return { title: entry.titleKo, summary: entry.summaryKo };
  return { title: entry.titleEs, summary: entry.summaryEs };
}

export interface ProjectDocEntry {
  slug: 'philosophy' | 'roadmap' | 'pilot';
  filename: string;
  title: string;
  summary: string;
  content: string;
  lineCount: number;
}

const PROJECT_DOC_LOCALES: Record<
  ProjectDocEntry['slug'],
  {
    filename: string;
    titles: Record<Locale, string>;
    summaries: Record<Locale, string>;
  }
> = {
  philosophy: {
    filename: 'docs/PHILOSOPHY.md',
    titles: {
      en: 'Architecture & North Star',
      vi: 'Kiến trúc & Kim chỉ nam',
      zh: '架构与北极星',
      ja: 'アーキテクチャとノーススター',
      ko: '아키텍처 및 북극성',
      es: 'Arquitectura y Estrella Polar',
    },
    summaries: {
      en: 'Design philosophy, user-led design interview contract, SSOT pipeline, and v6.5.0 architecture.',
      vi: 'Triết lý thiết kế, hợp đồng phỏng vấn do người dùng dẫn dắt, đường ống SSOT và kiến trúc v6.5.0.',
      zh: '设计理念、用户主导的设计访谈契约、SSOT 流水线与 v6.5.0 架构。',
      ja: '設計哲学、ユーザー主導のデザインインタビュー契約、SSOT パイプライン、v6.5.0 アーキテクチャ。',
      ko: '설계 철학, 사용자 주도 디자인 인터뷰 계약, SSOT 파이프라인 및 v6.5.0 아키텍처.',
      es: 'Filosofía de diseño, contrato de entrevista guiada por el usuario, pipeline SSOT y arquitectura v6.5.0.',
    },
  },
  roadmap: {
    filename: 'docs/ROADMAP.md',
    titles: {
      en: 'Product Roadmap',
      vi: 'Lộ trình phát triển',
      zh: '产品路线图',
      ja: 'プロダクトロードマップ',
      ko: '제품 로드맵',
      es: 'Hoja de ruta del producto',
    },
    summaries: {
      en: 'Completed milestones, v6.5.0 hardening priorities, and upcoming platform capabilities.',
      vi: 'Các cột mốc đã hoàn thành, ưu tiên củng cố v6.5.0 và năng lực nền tảng sắp tới.',
      zh: '已完成的里程碑、v6.5.0 强化重点与即将推出的平台能力。',
      ja: '完了したマイルストーン、v6.5.0 強化の優先事項、今後のプラットフォーム機能。',
      ko: '완료된 마일스톤, v6.5.0 강화 우선순위 및 향후 플랫폼 기능.',
      es: 'Hitos completados, prioridades de endurecimiento v6.5.0 y próximas capacidades.',
    },
  },
  pilot: {
    filename: 'docs/PILOT.md',
    titles: {
      en: '5-User Pilot Playbook',
      vi: 'Cẩm nang Pilot 5 người dùng',
      zh: '5 用户试点操作手册',
      ja: '5 ユーザーパイロット運用ガイド',
      ko: '5인 파일럿 운영 플레이북',
      es: 'Guía operativa del piloto de 5 usuarios',
    },
    summaries: {
      en: 'Zero-hint facilitator protocol, EN/VI participant prompts, 3-mode failure triage, and P1-P5 rubric.',
      vi: 'Quy trình điều phối không gợi ý, mẫu tin nhắn EN/VI, phân loại lỗi 3 chế độ và bảng chấm P1-P5.',
      zh: '零提示主持协议、中英参与者消息、三模式故障分诊与 P1-P5 评分表。',
      ja: 'ヒントなしファシリテーター手順、EN/VI 参加者メッセージ、3 モード障害トリアージ、P1-P5 評価表。',
      ko: '무힌트 진행 프로토콜, EN/VI 참가자 메시지, 3모드 장애 분류 및 P1-P5 평가표.',
      es: 'Protocolo de facilitación sin pistas, mensajes EN/VI, triaje de fallos en 3 modos y rúbrica P1-P5.',
    },
  },
};

export function getProjectDocs(locale: Locale = 'en'): ProjectDocEntry[] {
  const sources: Array<{ slug: ProjectDocEntry['slug']; doc: typeof PHILOSOPHY_DOC }> = [
    { slug: 'philosophy', doc: PHILOSOPHY_DOC },
    { slug: 'roadmap', doc: ROADMAP_DOC },
    { slug: 'pilot', doc: PILOT_DOC },
  ];

  return sources.flatMap(({ slug, doc }) => {
    if (!doc) return [];
    const meta = PROJECT_DOC_LOCALES[slug];
    return [
      {
        slug,
        filename: meta.filename,
        title: meta.titles[locale] ?? doc.title,
        summary: meta.summaries[locale] ?? doc.summary,
        content: doc.content,
        lineCount: doc.content.split(/\r?\n/).length,
      },
    ];
  });
}

export interface DocsCopy {
  navOverview: string;
  navProjectDocs: string;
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
    navProjectDocs: 'Project Governance',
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
    navProjectDocs: 'Quản trị Dự án',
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
    navProjectDocs: '项目治理文档',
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
    navProjectDocs: 'プロジェクトガバナンス',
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
  ko: {
    navOverview: '설치 및 MCP 가이드',
    navProjectDocs: '프로젝트 거버넌스',
    navReferences: '레퍼런스 명세',
    eyebrow: '문서 및 기술 명세',
    title: 'Precision Lab UI 문서',
    subtitle: `6개 AI 코딩 플랫폼에 설치하고, 내장 MCP 서버(v${SKILL_VERSION})를 통합하며, ${SYSTEM_COUNTS.references}개의 표준 설계 및 엔지니어링 명세를 확인하세요.`,
    installHeading: '01 / 플랫폼별 설치',
    installDesc: '독립 실행형 스킬 또는 자동 MCP 연결이 포함된 전체 플러그인으로 설치하세요.',
    mcpHeading: '02 / 내장 MCP 서버',
    mcpDesc: `외부 의존성 없는 stdio JSON-RPC 2.0 서버(Node.js >= 20)로 ${SYSTEM_COUNTS.mcpTools}개 도구, ${SYSTEM_COUNTS.mcpResources}개 리소스, ${SYSTEM_COUNTS.mcpPrompts}개 프롬프트를 제공합니다.`,
    mcpToolsLabel: `도구 (${SYSTEM_COUNTS.mcpTools})`,
    mcpResourcesLabel: `리소스 (${SYSTEM_COUNTS.mcpResources})`,
    mcpPromptsLabel: `프롬프트 (${SYSTEM_COUNTS.mcpPrompts})`,
    mcpConfigLabel: 'mcp_config.json',
    specsHeading: '03 / 레퍼런스 명세',
    specsDesc: 'skills/precision-lab-ui/references/에서 직접 동기화된 표준 Markdown 명세입니다.',
    copyLabel: '복사',
    copiedLabel: '복사됨',
    linesLabel: '줄',
    readSpecLabel: '명세 읽기',
    backToOverview: '전체 문서 및 설치',
    prevSpec: '이전',
    nextSpec: '다음',
    notFound: '명세를 찾을 수 없습니다.',
    viSummaryBadge: '한국어 요약',
    mobileNavToggle: '명세 탐색',
    philosophyHeading: '00 / 제품 철학 — AI 디자인 운영체제',
    philosophyDesc: '정적 토큰부터 에이전트 기반 디자인 검증까지 Precision Lab UI를 이끄는 세 가지 핵심 기둥입니다.',
    philosophyPillars: [
      {
        index: '01',
        title: '단일 진실 공급원 (SSOT)',
        summary: 'MCP 도구, CLI 규칙, 레시피 및 문서가 하나의 표준 저장소에서 컴파일되어 수치와 계약이 어긋나지 않습니다.',
      },
      {
        index: '02',
        title: '결정론적 가드레일',
        summary: '정적 AST/정규식 검사와 라이브 Playwright 검증이 WCAG AA 대비, 44px 터치 영역, IME 안전성, 컴포지터 전용 모션을 강제합니다.',
      },
      {
        index: '03',
        title: '에이전트 친화적 인체공학',
        summary: '모든 레시피에는 TSX 소스, W3C DTCG 토큰, DESIGN.md 계약 및 Claude·Codex용 복사 가능 프롬프트가 포함됩니다.',
      },
    ],
  },
  es: {
    navOverview: 'Instalación y guía MCP',
    navProjectDocs: 'Gobernanza del proyecto',
    navReferences: 'Especificaciones',
    eyebrow: 'Documentación y especificaciones',
    title: 'Documentación de Precision Lab UI',
    subtitle: `Instala en 6 plataformas de programación con IA, integra el servidor MCP integrado (v${SKILL_VERSION}) y consulta las ${SYSTEM_COUNTS.references} especificaciones canónicas de diseño e ingeniería.`,
    installHeading: '01 / Instalación por plataforma',
    installDesc: 'Instálalo como skill independiente o plugin completo con conexión MCP automática.',
    mcpHeading: '02 / Servidor MCP integrado',
    mcpDesc: `Servidor stdio JSON-RPC 2.0 sin dependencias externas (Node.js >= 20) que expone ${SYSTEM_COUNTS.mcpTools} herramientas, ${SYSTEM_COUNTS.mcpResources} recursos y ${SYSTEM_COUNTS.mcpPrompts} prompts.`,
    mcpToolsLabel: `Herramientas (${SYSTEM_COUNTS.mcpTools})`,
    mcpResourcesLabel: `Recursos (${SYSTEM_COUNTS.mcpResources})`,
    mcpPromptsLabel: `Prompts (${SYSTEM_COUNTS.mcpPrompts})`,
    mcpConfigLabel: 'mcp_config.json',
    specsHeading: '03 / Especificaciones de referencia',
    specsDesc: 'Especificaciones Markdown canónicas sincronizadas directamente desde skills/precision-lab-ui/references/.',
    copyLabel: 'Copiar',
    copiedLabel: 'Copiado',
    linesLabel: 'líneas',
    readSpecLabel: 'Leer especificación',
    backToOverview: 'Toda la documentación',
    prevSpec: 'Anterior',
    nextSpec: 'Siguiente',
    notFound: 'Especificación no encontrada.',
    viSummaryBadge: 'Resumen en español',
    mobileNavToggle: 'Explorar especificaciones',
    philosophyHeading: '00 / Filosofía del producto — Sistema operativo de diseño IA',
    philosophyDesc: 'Tres pilares fundamentales que guían a Precision Lab UI desde tokens estáticos hasta verificación lista para agentes.',
    philosophyPillars: [
      {
        index: '01',
        title: 'Fuente única de verdad (SSOT)',
        summary: 'Las herramientas MCP, reglas CLI, recetas y documentación compilan desde una única fuente canónica para evitar desvíos.',
      },
      {
        index: '02',
        title: 'Barreras deterministas',
        summary: 'Comprobaciones estáticas AST/regex y aserciones Playwright en vivo garantizan contraste WCAG AA, objetivos táctiles de 44px, seguridad IME y movimiento en compositor.',
      },
      {
        index: '03',
        title: 'Ergonomía para agentes',
        summary: 'Cada receta incluye código fuente TSX, tokens W3C DTCG, contratos DESIGN.md y prompts listos para Claude y Codex.',
      },
    ],
  },
};

export function getDocsCopy(locale: Locale): DocsCopy {
  return DOCS_COPY[locale];
}
