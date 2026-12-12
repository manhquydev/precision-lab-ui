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

export const MCP_TOOLS: McpToolDoc[] = MCP_TOOLS_META.map((tool) => ({
  name: tool.name,
  args: tool.inputSchemaKeys.join(', '),
  descEn: tool.description,
  descVi: MCP_TOOL_DESC_VI[tool.name] ?? tool.description,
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

export const MCP_PROMPTS: McpPromptDoc[] = MCP_PROMPTS_META.map((prompt) => ({
  name: prompt.name,
  args: prompt.arguments.map((arg) => arg.name).join(', '),
  descEn: prompt.description,
  descVi: MCP_PROMPT_DESC_VI[prompt.name] ?? prompt.description,
}));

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
};

export function getDocsCopy(locale: Locale): DocsCopy {
  return DOCS_COPY[locale];
}
