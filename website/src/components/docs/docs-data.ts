import { SKILL_VERSION, SYSTEM_COUNTS } from '@/generated/meta';
import type { Locale } from '@/lib/i18n';

export interface PlatformInstallItem {
  id: string;
  platform: string;
  command: string;
  noteEn: string;
  noteVi: string;
}

export interface McpToolDoc {
  name: string;
  args: string;
  descEn: string;
  descVi: string;
}

export interface McpPromptDoc {
  name: string;
  args: string;
  descEn: string;
  descVi: string;
}

export const PLATFORM_INSTALLS: PlatformInstallItem[] = [
  {
    id: 'skills-sh',
    platform: 'Universal (skills.sh)',
    command: 'npx skills add manhquydev/precision-lab-ui',
    noteEn: 'Installs the standalone skill and CLI scripts into .agents/skills/precision-lab-ui/.',
    noteVi: 'Cài đặt skill độc lập và các script CLI vào .agents/skills/precision-lab-ui/.',
  },
  {
    id: 'claude-code',
    platform: 'Claude Code',
    command: '/plugin marketplace add manhquydev/precision-lab-ui && /plugin install precision-lab-ui@precision-lab-marketplace',
    noteEn: 'Installs the full plugin and wires the built-in MCP server automatically.',
    noteVi: 'Cài đặt plugin đầy đủ và tự động kết nối máy chủ MCP tích hợp.',
  },
  {
    id: 'codex',
    platform: 'OpenAI Codex',
    command: 'codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex',
    noteEn: 'Registers the Codex marketplace entry and enables MCP tools.',
    noteVi: 'Đăng ký marketplace cho Codex và kích hoạt các công cụ MCP.',
  },
  {
    id: 'gemini-cli',
    platform: 'Gemini CLI',
    command: 'gemini extensions install https://github.com/manhquydev/precision-lab-ui',
    noteEn: 'Installs the Gemini CLI extension with skill references and MCP.',
    noteVi: 'Cài đặt extension Gemini CLI kèm tài liệu tham chiếu và MCP.',
  },
  {
    id: 'antigravity',
    platform: 'Google Antigravity',
    command: 'git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui',
    noteEn: 'Installs the local plugin bundle into Antigravity.',
    noteVi: 'Cài đặt gói plugin cục bộ vào Google Antigravity.',
  },
  {
    id: 'cursor-opencode',
    platform: 'Cursor / OpenCode',
    command: 'npx skills add manhquydev/precision-lab-ui -a cursor',
    noteEn: 'Use -a cursor or -a opencode to target your editor skill directory.',
    noteVi: 'Dùng -a cursor hoặc -a opencode để cài đặt đúng thư mục skill của trình soạn thảo.',
  },
];

export const MCP_TOOLS: McpToolDoc[] = [
  {
    name: 'get_design_tokens',
    args: 'preset, primary, secondary, brand',
    descEn: 'Return CSS design tokens, polarity variables, and Tailwind v4 mappings.',
    descVi: 'Trả về CSS design tokens, biến chế độ sáng/tối và ánh xạ Tailwind v4.',
  },
  {
    name: 'scaffold_design_system',
    args: 'brand, preset, primary, secondary, outDir, designDocPath, dryRun',
    descEn: 'Generate precision-tokens.css, precision-modern-ui.css, and DESIGN.md.',
    descVi: 'Sinh precision-tokens.css, precision-modern-ui.css và DESIGN.md.',
  },
  {
    name: 'audit_ui_code',
    args: 'targetPath | (content + filename), strict',
    descEn: 'Run the 13-rule static UI auditor on a directory or inline source.',
    descVi: 'Chạy bộ kiểm định UI tĩnh 13 quy tắc trên thư mục hoặc mã nguồn trực tiếp.',
  },
  {
    name: 'get_component_recipe',
    args: 'kind ("recipe" | "reference"), name',
    descEn: 'Fetch one of 9 React/Tailwind v4 recipes or 9 design reference specs.',
    descVi: 'Lấy 1 trong 9 mẫu thành phần React/Tailwind v4 hoặc 9 tài liệu đặc tả.',
  },
  {
    name: 'audit_live_ui',
    args: 'url, theme, viewports, screenshotDir, timeout',
    descEn: 'Run opt-in Playwright DOM, overflow, touch-target, and contrast checks.',
    descVi: 'Chạy kiểm tra Playwright DOM, tràn khung, vùng chạm và độ tương phản.',
  },
  {
    name: 'audit_ux_surface',
    args: 'targetPath | (content + filename), strict',
    descEn: 'Run focused UX surface diagnostics (IME Enter, color-scheme sync, overflow, touch-action).',
    descVi: 'Chạy chẩn đoán bề mặt UX (IME Enter, đồng bộ color-scheme, tràn khung, touch-action).',
  },
  {
    name: 'scaffold_mobile_qa',
    args: 'baseUrl, routes, devices, outDir, dryRun',
    descEn: 'Generate a multi-device Playwright mobile QA script across iPhone/Pixel viewports.',
    descVi: 'Sinh kịch bản kiểm thử mobile Playwright đa thiết bị (iPhone/Pixel).',
  },
  {
    name: 'get_interaction_blueprint',
    args: 'surface',
    descEn: 'Return tactile interaction blueprints (hero-3d, parallax-story, admin-object-ops, mobile-drawer-nav, theme-transition, bilingual-form).',
    descVi: 'Trả về bản thiết kế tương tác (hero-3d, parallax-story, admin-object-ops, mobile-drawer-nav, theme-transition, bilingual-form).',
  },
];

export const MCP_RESOURCES: string[] = [
  'precision-lab://tokens/css',
  'precision-lab://modern-ui/css',
  'precision-lab://design-template/md',
  'precision-lab://references/admin-ux-law',
  'precision-lab://references/anti-patterns-and-scar-tissue',
  'precision-lab://references/design-tokens-and-polarity',
  'precision-lab://references/mobile-a11y-and-modern-css',
  'precision-lab://references/modern-web-baseline',
  'precision-lab://references/public-editorial-and-motion',
  'precision-lab://references/tactical-3d-and-canvas',
  'precision-lab://references/touch-tap-and-interactions',
  'precision-lab://references/vietnamese-conventions',
];

export const MCP_PROMPTS: McpPromptDoc[] = [
  {
    name: 'init-precision-ui',
    args: 'brand, preset, outDir',
    descEn: 'Guided setup to scaffold Precision Lab UI tokens and DESIGN.md.',
    descVi: 'Hướng dẫn khởi tạo tokens Precision Lab UI và tệp DESIGN.md.',
  },
  {
    name: 'audit-ui-surface',
    args: 'targetPath, strict, url',
    descEn: 'Run 13-rule static and optional live browser QA and summarize remediations.',
    descVi: 'Chạy kiểm định tĩnh 13 quy tắc và trình duyệt (tùy chọn), tổng hợp cách sửa.',
  },
  {
    name: 'build-admin-ops-view',
    args: 'entityName, locale',
    descEn: 'Scaffold an object-first Admin Ops view following the 5 UX laws.',
    descVi: 'Tạo giao diện Admin Ops hướng đối tượng theo 5 quy tắc UX.',
  },
  {
    name: 'build-tactical-3d-hero',
    args: 'brand, surface',
    descEn: 'Build a zero-WebGL 3D Fibonacci canvas or 2.5D parallax hero with Tilt3DCard.',
    descVi: 'Xây dựng hero Canvas 3D Fibonacci không WebGL hoặc parallax 2.5D với Tilt3DCard.',
  },
  {
    name: 'run-mobile-ux-audit',
    args: 'baseUrl, routes',
    descEn: 'Execute mobile viewport, touch-target, and IME safety checks across routes.',
    descVi: 'Kiểm tra mobile viewport, vùng chạm 44px và an toàn gõ IME trên các tuyến đường.',
  },
];

export const REFERENCE_LOCALIZED: Record<string, { titleVi: string; summaryVi: string }> = {
  'admin-ux-law': {
    titleVi: 'Luật UX cho Admin Ops',
    summaryVi:
      'Quy tắc cấu trúc, hành vi và thị giác cho bảng điều khiển nội bộ, giao diện CRUD và hệ thống vận hành.',
  },
  'anti-patterns-and-scar-tissue': {
    titleVi: 'Mẫu lỗi và Kinh nghiệm thực chiến',
    summaryVi:
      'Mỗi quy tắc đều truy nguồn từ các lỗi production thực tế để phòng tránh ngay từ lúc thiết kế.',
  },
  'design-tokens-and-polarity': {
    titleVi: 'Design Tokens & Hai cực Giao diện',
    summaryVi:
      'Chuẩn token cho Obsidian Dark (mặc định) và Crisp Light, dải màu thương hiệu và hệ thống chữ.',
  },
  'mobile-a11y-and-modern-css': {
    titleVi: 'Mobile WCAG 2.2 AA & CSS Hiện đại',
    summaryVi:
      'Quy tắc cảm ứng mobile bắt buộc, kích thước vùng chạm 44px, safe-area và CSS tiên tiến.',
  },
  'modern-web-baseline': {
    titleVi: 'Nền tảng Web Hiện đại',
    summaryVi:
      'Nguyên thủy trình duyệt cho hộp thoại lớp trên, chuyển giao diện, hiệu ứng cuộn và ngắt dòng chữ.',
  },
  'public-editorial-and-motion': {
    titleVi: 'Bố cục Swiss Editorial & Chuyển động',
    summaryVi:
      'Chuẩn bố cục trang công khai, nhịp điệu Swiss editorial, lò xo linear() và hiệu ứng con trỏ.',
  },
  'tactical-3d-and-canvas': {
    titleVi: 'Canvas 2D, 3D Chiều sâu & Parallax',
    summaryVi:
      'Chiếu phối cảnh 3D không cần WebGL, nghiêng thẻ 3D bằng GPU CSS và parallax 2.5D đa tầng.',
  },
  'touch-tap-and-interactions': {
    titleVi: 'Cảm ứng, Chạm & Tương tác Tự nhiên',
    summaryVi:
      'Mẫu tương tác đầy đủ bàn phím, an toàn IME và đạt chuẩn WCAG 2.2 AA trên thiết bị cảm ứng.',
  },
  'vietnamese-conventions': {
    titleVi: 'Quy chuẩn Tiếng Việt & Song ngữ',
    summaryVi:
      'Quy tắc hiển thị dấu tiếng Việt tự nhiên, tách biệt ngôn ngữ, tiền tệ VND/VietQR và không emoji.',
  },
  'creative-aesthetic-grammar': {
    titleVi: 'Ngữ pháp Thẩm mỹ Sáng tạo',
    summaryVi:
      'Tách biệt luật bất biến Layer 1 với 6 phong cách thẩm mỹ, 5 bố cục và tự động cân bằng tương phản OKLCH.',
  },
  'editorial-footer-architecture': {
    titleVi: 'Kiến trúc Footer Editorial',
    summaryVi:
      'Cấu trúc footer hai cực chuẩn tiếp cận với dải CTA, kiểm tra /api/health, lưới 4 cột và sơ đồ $ tree.',
  },
};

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
};

export function getDocsCopy(locale: Locale): DocsCopy {
  return DOCS_COPY[locale];
}
