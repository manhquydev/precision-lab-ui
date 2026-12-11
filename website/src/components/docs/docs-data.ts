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
    noteVi: 'Cai dat skill doc lap va cac script CLI vao .agents/skills/precision-lab-ui/.',
  },
  {
    id: 'claude-code',
    platform: 'Claude Code',
    command: '/plugin marketplace add manhquydev/precision-lab-ui && /plugin install precision-lab-ui@precision-lab-marketplace',
    noteEn: 'Installs the full plugin and wires the built-in MCP server automatically.',
    noteVi: 'Cai dat plugin day du va tu dong ket noi may chu MCP tich hop.',
  },
  {
    id: 'codex',
    platform: 'OpenAI Codex',
    command: 'codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex',
    noteEn: 'Registers the Codex marketplace entry and enables MCP tools.',
    noteVi: 'Dang ky marketplace cho Codex va kich hoat cac cong cu MCP.',
  },
  {
    id: 'gemini-cli',
    platform: 'Gemini CLI',
    command: 'gemini extensions install https://github.com/manhquydev/precision-lab-ui',
    noteEn: 'Installs the Gemini CLI extension with skill references and MCP.',
    noteVi: 'Cai dat extension Gemini CLI kem tai lieu tham chieu va MCP.',
  },
  {
    id: 'antigravity',
    platform: 'Google Antigravity',
    command: 'git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui',
    noteEn: 'Installs the local plugin bundle into Antigravity.',
    noteVi: 'Cai dat goi plugin cuc bo vao Google Antigravity.',
  },
  {
    id: 'cursor-opencode',
    platform: 'Cursor / OpenCode',
    command: 'npx skills add manhquydev/precision-lab-ui -a cursor',
    noteEn: 'Use -a cursor or -a opencode to target your editor skill directory.',
    noteVi: 'Dung -a cursor hoac -a opencode de cai dat dung thu muc skill cua trinh soan thao.',
  },
];

export const MCP_TOOLS: McpToolDoc[] = [
  {
    name: 'get_design_tokens',
    args: 'preset, primary, secondary, brand',
    descEn: 'Return CSS design tokens, polarity variables, and Tailwind v4 mappings.',
    descVi: 'Tra ve CSS design tokens, bien che do sang/toi va anh xa Tailwind v4.',
  },
  {
    name: 'scaffold_design_system',
    args: 'brand, preset, primary, secondary, outDir, designDocPath, dryRun',
    descEn: 'Generate precision-tokens.css, precision-modern-ui.css, and DESIGN.md.',
    descVi: 'Sinh precision-tokens.css, precision-modern-ui.css va DESIGN.md.',
  },
  {
    name: 'audit_ui_code',
    args: 'targetPath | (content + filename), strict',
    descEn: 'Run the 8-rule static UI auditor on a directory or inline source.',
    descVi: 'Chay bo kiem dinh UI tinh 8 quy tac tren thu muc hoac ma nguon truc tiep.',
  },
  {
    name: 'get_component_recipe',
    args: 'kind ("recipe" | "reference"), name',
    descEn: 'Fetch a copy-ready React/Tailwind v4 recipe or design reference spec.',
    descVi: 'Lay mau thanh phan React/Tailwind v4 hoac tai lieu dac ta thiet ke.',
  },
  {
    name: 'audit_live_ui',
    args: 'url, theme, viewports, screenshotDir, timeout',
    descEn: 'Run opt-in Playwright DOM, overflow, touch-target, and contrast checks.',
    descVi: 'Chay kiem tra Playwright DOM, tran khung, vung cham va do tuong phan.',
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
  'precision-lab://references/public-editorial-and-motion',
  'precision-lab://references/vietnamese-conventions',
];

export const MCP_PROMPTS: McpPromptDoc[] = [
  {
    name: 'init-precision-ui',
    args: 'brand, preset, outDir',
    descEn: 'Guided setup to scaffold Precision Lab UI tokens and DESIGN.md.',
    descVi: 'Huong dan khoi tao tokens Precision Lab UI va tep DESIGN.md.',
  },
  {
    name: 'audit-ui-surface',
    args: 'targetPath, strict, url',
    descEn: 'Run static and optional live browser QA and summarize remediations.',
    descVi: 'Chay kiem dinh tinh va trinh duyet (tuy chon), tong hop cach sua.',
  },
  {
    name: 'build-admin-ops-view',
    args: 'entityName, locale',
    descEn: 'Scaffold an object-first Admin Ops view following the 5 UX laws.',
    descVi: 'Tao giao dien Admin Ops huong doi tuong theo 5 quy tac UX.',
  },
];

export const REFERENCE_LOCALIZED: Record<string, { titleVi: string; summaryVi: string }> = {
  'admin-ux-law': {
    titleVi: 'Luat UX cho Admin Ops',
    summaryVi:
      'Quy tac cau truc, hanh vi va thi giac cho bang dieu khien noi bo, giao dien CRUD va he thong van hanh.',
  },
  'anti-patterns-and-scar-tissue': {
    titleVi: 'Mau loi va Kinh nghiem thuc chien',
    summaryVi:
      'Moi quy tac deu truy nguon tu cac loi production thuc te de phong tranh ngay tu luc thiet ke.',
  },
  'design-tokens-and-polarity': {
    titleVi: 'Design Tokens & Hai cuc Giao dien',
    summaryVi:
      'Chuan token cho Obsidian Dark (mac dinh) va Crisp Light, dai mau thuong hieu va he thong chu.',
  },
  'mobile-a11y-and-modern-css': {
    titleVi: 'Mobile WCAG 2.2 AA & CSS Hien dai',
    summaryVi:
      'Quy tac cam ung mobile bat buoc, kich thuoc vung cham 44px, safe-area va CSS tien tien.',
  },
  'public-editorial-and-motion': {
    titleVi: 'Bo cuc Swiss Editorial & Chuyen dong',
    summaryVi:
      'Chuan bo cuc trang cong khai, nhip dieu Swiss editorial, lo xo linear() va hieu ung con tro.',
  },
  'vietnamese-conventions': {
    titleVi: 'Quy chuan Tieng Viet & Song ngu',
    summaryVi:
      'Quy tac hien thi dau tieng Viet tu nhien, tach biet ngon ngu, tien te VND/VietQR va khong emoji.',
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
}

const DOCS_COPY: Record<Locale, DocsCopy> = {
  en: {
    navOverview: 'Install & MCP Guide',
    navReferences: 'Reference Specs',
    eyebrow: 'Documentation & Specifications',
    title: 'Precision Lab UI Docs',
    subtitle:
      'Install across 6 AI coding platforms, integrate the built-in MCP server, and read the 6 canonical design & engineering specifications.',
    installHeading: '01 / Platform Installation',
    installDesc: 'Install as a standalone skill or full plugin with automatic MCP wiring.',
    mcpHeading: '02 / Built-in MCP Server',
    mcpDesc: 'Zero-dependency stdio JSON-RPC 2.0 server (Node.js >= 20) exposing 5 tools, 9 resources, and 3 prompts.',
    mcpToolsLabel: 'Tools (5)',
    mcpResourcesLabel: 'Resources (9)',
    mcpPromptsLabel: 'Prompts (3)',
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
  },
  vi: {
    navOverview: 'Cai dat & May chu MCP',
    navReferences: 'Tai lieu dac ta',
    eyebrow: 'Tai lieu & Dac ta ky thuat',
    title: 'Tai lieu Precision Lab UI',
    subtitle:
      'Cai dat tren 6 nen tang lap trinh AI, tich hop may chu MCP co san va doc 6 tai lieu dac ta chuan.',
    installHeading: '01 / Cai dat theo nen tang',
    installDesc: 'Cai dat dang skill doc lap hoac plugin day du kem tu dong ket noi MCP.',
    mcpHeading: '02 / May chu MCP tich hop',
    mcpDesc: 'May chu stdio JSON-RPC 2.0 khong phu thuoc ngoai (Node.js >= 20) voi 5 cong cu, 9 tai nguyen va 3 prompt.',
    mcpToolsLabel: 'Cong cu (5)',
    mcpResourcesLabel: 'Tai nguyen (9)',
    mcpPromptsLabel: 'Prompt (3)',
    mcpConfigLabel: 'mcp_config.json',
    specsHeading: '03 / Bo tai lieu dac ta',
    specsDesc: 'Cac tai lieu markdown chuan duoc dong bo truc tiep tu skills/precision-lab-ui/references/.',
    copyLabel: 'Sao chep',
    copiedLabel: 'Da chep',
    linesLabel: 'dong',
    readSpecLabel: 'Doc chi tiet',
    backToOverview: 'Tong quan Tai lieu',
    prevSpec: 'Truoc',
    nextSpec: 'Tiep',
    notFound: 'Khong tim thay tai lieu dac ta.',
  },
};

export function getDocsCopy(locale: Locale): DocsCopy {
  return DOCS_COPY[locale];
}
