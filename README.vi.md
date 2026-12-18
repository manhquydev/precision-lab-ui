# Precision Lab UI

**Hệ thống thiết kế Obsidian Dark & Crisp Light theo phong cách Swiss Editorial, UX Admin Ops hướng đối tượng, kiểm thử giao diện tĩnh/trực tiếp và máy chủ MCP tích hợp sẵn.**

[![CI](https://github.com/manhquydev/precision-lab-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/manhquydev/precision-lab-ui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0069FF.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-09090B.svg)](package.json)
[![MCP](https://img.shields.io/badge/MCP-2026--07--28-10B981.svg)](mcp_config.json)

> Read in English: **[README.md](README.md)** | Kiến Trúc & Định Hướng: **[docs/PHILOSOPHY.md](docs/PHILOSOPHY.md)** | Lộ Trình: **[docs/ROADMAP.md](docs/ROADMAP.md)**

`precision-lab-ui` cung cấp cho đội ngũ frontend và AI coding agent một hệ thống giao diện hoàn chỉnh cho Next.js, React 19 và Tailwind CSS v4. Hệ thống kết hợp chủ nghĩa tối giản Swiss Editorial, chuẩn ergonomics di động WCAG 2.2 AA, bộ CLI kiểm thử không phụ thuộc thư viện ngoài và máy chủ Model Context Protocol (MCP) tích hợp sẵn.

---

## Ngôn Ngữ Thiết Kế & Bảng Màu

Xây dựng trên đường viền mảnh `1px`, số liệu `tabular-nums`, tuyệt đối không dùng emoji trong UI và chuyển động vật lý `linear()`.

| Vai Trò Token | Obsidian Dark (Mặc Định) | Crisp Light | Ghi Chú |
| :--- | :--- | :--- | :--- |
| **Nền Chính (`--surface-canvas` / `--background`)** | `#09090B` | `#FFFFFF` | Obsidian sâu hoặc trắng tinh khiết |
| **Bề Mặt Nổi (`--surface-elevated` / `--card`)** | `#111115` | `#FAFAFA` | Thẻ, hộp thoại `<dialog>`, popover, bảng quản trị |
| **Chữ Chính (`--text-primary` / `--foreground`)** | `#FAFAFA` | `#09090B` | Độ tương phản cao |
| **Chữ Phụ** | `hsl(240 5% 64.9%)` | `#52525B` / `#71717A` | Nhãn phụ và siêu dữ liệu |
| **Viền Mảnh (`--border-hairline` / `--border`)** | `rgba(255, 255, 255, 0.10)` | `#E4E4E7` | Đường phân tách cấu trúc `1px` |
| **Màu Nhấn (`a4-duo`)** | `#3387FF` -> `#34D399` (`135deg`) | `#0069FF` -> `#10B981` (`135deg`) | Tùy biến qua `init-tokens` |
| **Trạng Thái Ngữ Nghĩa** | `#10B981` Pass / `#EF4444` Fail / `#D63A2F` Kill | Tương tự | Nhãn trạng thái và kết quả audit |

**Bộ Ba Kiểu Chữ:**
- **Tiêu đề (Display):** `Space Grotesk`, `Be Vietnam Pro`, `Inter`, `system-ui`, `sans-serif` (tránh lỗi gãy nét khi hiển thị dấu tiếng Việt)
- **Nội dung (Body):** `Inter`, `system-ui`, `-apple-system`, `sans-serif`
- **Mã / Số liệu (Mono):** `JetBrains Mono`, `Consolas`, `monospace` (chỉ dùng cho chỉ số, dấu thời gian, phím tắt `⌘K`, badge trạng thái và code)

**Các Bề Mặt Trọng Tâm:**
- **Public Swiss Editorial:** Phân mục đánh số (`01`, `02`, `03`), đường phân tách `1px`, bố cục hero 12 cột và ngăn kéo di động dùng `<dialog>` nguyên bản.
- **Bảng Lệnh `⌘K` (Command Palette):** Điều hướng ưu tiên bàn phím (`⌘K` / `Ctrl+K`), hỗ trợ tìm kiếm không phân biệt dấu cho giao diện song ngữ.
- **`CinematicWordmark`:** Hiệu ứng ánh sáng 4 lớp được điều tiết bởi `IntersectionObserver` (`0%` CPU khi ngoài khung nhìn) và tự động tắt khi bật `prefers-reduced-motion`.
- **Chuyển Động Vật Lý:** Đường cong lò xo `linear()` (`--ease-spring-smooth`, `--ease-spring-bounce`) và hệ thống tải 3 tầng chỉ dùng compositor (`pl-breathe`, `pl-orbit`, `pl-bar-slide`, `pl-shimmer`).
- **Admin Ops Hướng Đối Tượng:** Không gian quản trị theo đối tượng nghiệp vụ với thang chỉnh sửa 4 bậc (sửa chữ trực tiếp -> điều khiển nguyên bản -> popover tổng hợp -> modal), tối đa `6` trường hiển thị mỗi biểu mẫu và `StickySaveBar` khi có thay đổi chưa lưu.
- **Đa Ngôn Ngữ & Paraglide i18n:** Kiến trúc i18n biên dịch tĩnh 6 ngôn ngữ (`en`, `vi`, `zh`, `ja`, `ko`, `es`) qua Paraglide JS, kết hợp `.prose` `line-height: 1.85` cho dấu tiếng Việt và CJK (`Noto Sans SC` / `Noto Sans JP`, `line-height: 1.8+`, bảo vệ Enter khi gõ IME), tiền tệ `₫` `tabular-nums`, VietQR và Zalo.

---

## Cơ Chế Kiểm Soát Tự Động

Kiểm tra tĩnh (`audit-ui.mjs`, hỗ trợ nhận diện thẻ JSX nhiều dòng) và kiểm tra trình duyệt thực tế tùy chọn (`audit-live.mjs` qua Playwright) giúp phát hiện lỗi trước khi merge:

| Quy Tắc | Chế Độ | Lỗi Được Phát Hiện |
| :--- | :--- | :--- |
| `no-ui-emoji` | Tĩnh (`error`) | Emoji xuất hiện trong giao diện, badge hoặc tài liệu thay cho icon nét mảnh |
| `ios-input-zoom` | Tĩnh (`error`) | Thẻ `<input>`, `<textarea>`, `<select>` (một dòng hoặc nhiều dòng JSX) dưới `16px` trên di động |
| `forbidden-surface-gradient` | Tĩnh (`error`) | Dùng gradient màu nhấn lên bảng dữ liệu, ô nhập liệu, thanh bên hoặc hàng nội dung |
| `touch-target-44` | Tĩnh (`warn`) | Nút/vùng chạm tương tác nhỏ hơn `44x44px` trên thiết bị cảm ứng |
| `dvh-viewport` | Tĩnh (`warn`) | Dùng `100vh` / `h-screen` thay vì `100dvh` (`h-dvh`) |
| `reduced-motion-guard` | Tĩnh (`warn`) | Keyframes/animation thiếu `@media (prefers-reduced-motion: reduce)` |
| `shadow-stacking` | Tĩnh (`warn`) | Đổ bóng dày chồng chéo làm mờ cấu trúc viền `1px` |
| `no-raw-template-leak` | Tĩnh (`warn`) | Chuỗi mẫu `{{TOKEN}}` chưa thay thế hoặc thuật ngữ nội bộ lọt ra giao diện người dùng |
| `ime-safe-enter-submit` | Tĩnh (`error`) | Xử lý phím Enter thiếu kiểm tra bộ gõ IME (`isComposing` / `keyCode !== 229`) |
| `color-scheme-meta-sync` | Tĩnh (`warn`) | Chuyển đổi giao diện `localStorage` thiếu đồng bộ `colorScheme` / `meta[name="color-scheme"]` |
| `overflow-risk-layout` | Tĩnh (`warn`) | Dịch chuyển ngang âm thiếu `overflow-hidden`/`overflow-x-clip` hoặc `<pre>` thiếu `overflow-x-auto` |
| `content-visibility-trap` | Tĩnh (`warn`) | Dùng `content-visibility: auto` gây lỗi nhảy cuộn và đo kích thước |
| `missing-touch-action` | Tĩnh (`warn`) | CSS gốc `:root` + `button`/`a` thiếu `touch-action: manipulation` |
| `hardcoded-accent-foreground` | Tĩnh (`error`) | Bề mặt nhấn/gradient ghép cặp cứng với `text-white`/`text-black`/`text-[#fff\|#000]` |
| `oklch-apca-palette-contrast` | Tĩnh (`warn`) | Khối CSS thất bại chuẩn tương phản WCAG AA (`4.5:1`) hoặc APCA Lc với mã hex hay `oklch()` |
| `theme-inline-var` | Tĩnh (`warn`) | Khối Tailwind v4 `@theme` tham chiếu `var(--...)` nhưng thiếu `@theme inline` |
| `tailwind-v4-color-wrap` | Tĩnh (`error`) | Biến màu Tailwind v4 `@theme` bị bọc `hsl()`/`rgb()`, hoặc bộ 3 kênh HSL trần của v3 dùng trực tiếp làm màu CSS mà thiếu `hsl(...)` |
| `tailwind-mixed-v3-v4` | Tĩnh (`warn`) | Trộn lẫn cú pháp Tailwind v3 (`@tailwind` / `tailwind.config.*`) với v4 (`@import "tailwindcss"` / `@theme`), hoặc reset `background: transparent` ngoài `@layer` đè lên `@layer utilities` của `<dialog>`/overlay |
| `img-alt-required` | Tĩnh (`error`) | Thẻ `<img>` thiếu thuộc tính `alt` |
| `focus-visible-ring` | Tĩnh (`warn`) | Dùng `outline-none` / `outline: none` mà không có vòng tiêu điểm `focus-visible` thay thế |
| `accent-contrast-aa` | Trực tiếp (`audit-live`) | Độ tương phản chữ trên nền đơn/gradient/OKLCH/`color(srgb)` hoặc `<dialog>` đang mở (tổng hợp trên `::backdrop`) thấp hơn chuẩn WCAG AA (`4.5:1` / `3.0:1` chữ lớn) |
| Kiểm thử đa thiết bị | Trực tiếp (`audit-live`) | `iphone-se`, `iphone-15`, `iphone-15-pro-max`, `pixel-7`, tràn ngang, chữ `<16px`, chạm `<40/<44px`, CLS, so khớp ảnh với `--mask-selectors` |
| Ổn định runtime & đè nút | Trực tiếp (`audit-live`) | `pageerror`, lỗi hydration React, ảnh lỗi, phần tử `position: fixed`/`sticky` đè lên nút điều khiển |
| Tương phản & giảm chuyển động | Trực tiếp (`audit-live`) | Sai lệch phân cực nền hoặc `<dialog>`/ngăn kéo di động giữa Obsidian Dark / Crisp Light, hoặc chuyển động không thu gọn |

---

## Bắt Đầu Nhanh

Cài đặt vào công cụ lập trình AI chỉ với một lệnh:

| Công Cụ | Lệnh Cài Đặt |
| :--- | :--- |
| **Đa Nền Tảng (`skills.sh`)** | `npx skills add manhquydev/precision-lab-ui` |
| **Claude Code** | `/plugin marketplace add manhquydev/precision-lab-ui` rồi `/plugin install precision-lab-ui@precision-lab-marketplace` |
| **OpenAI Codex** | `codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex` |
| **Gemini CLI** | `gemini extensions install https://github.com/manhquydev/precision-lab-ui` |
| **Google Antigravity** | `git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui` |
| **Cursor / OpenCode** | `npx skills add manhquydev/precision-lab-ui -a cursor` (hoặc `-a opencode`) |

> **Cài Skill vs. Plugin:** `npx skills add manhquydev/precision-lab-ui` cài đặt skill độc lập + các script CLI vào `.agents/skills/precision-lab-ui/`. Cài đặt dạng plugin đầy đủ (`agy` / `claude` / `codex` / `gemini`) sẽ tự động kết nối thêm máy chủ MCP tích hợp sẵn.

**Bắt đầu từ hướng thiết kế của bạn:**
1. *"Giúp tôi thiết kế website cho một rạp phim độc lập. Giữ những gì tôi đã quyết, mỗi lần chỉ hỏi một câu về lựa chọn có thể làm thay đổi thiết kế. Đề xuất hai hướng và để tôi chọn hoặc đưa ra hướng riêng. Tóm tắt phương án và chờ tôi duyệt trước khi chọn preset hay sửa file."*
2. *"Tôi đã chọn preset `indigo-cyan` cho Vector Ops. Hãy khởi tạo bộ token đó trong `./src/styles` và tạo `DESIGN.md`."*
3. *"Xây dựng trang chi tiết Đơn Hàng theo chuẩn Admin Ops hướng đối tượng với `AdminPageHeader`, `AdminStatCard`, `StickySaveBar` và giao diện di động đạt chuẩn `44px`."*
4. *"Kiểm tra `./src/components` bằng `audit_ui_code` ở chế độ strict. Báo các vấn đề tìm được, không sửa file."*

Nếu phương án đã đầy đủ và được duyệt, không cần hỏi lại. Xem [hướng dẫn phỏng vấn thiết kế](skills/precision-lab-ui/references/creative-aesthetic-grammar.md#design-interview).

---

## CLI & Máy Chủ MCP Tích Hợp

Toàn bộ script CLI và máy chủ MCP chạy trực tiếp trên **Node.js >= 20**, không cần cài đặt thêm thư viện runtime.

> **Nâng cấp từ v5?** Nếu không quét được tệp nào thuộc định dạng hỗ trợ, công cụ sẽ báo lỗi. Xem [hướng dẫn chuyển đổi](CHANGELOG.md#breaking-changes-and-migration) trước khi cập nhật CI hoặc ứng dụng MCP.

### Các Lệnh CLI

Các lệnh dưới đây dùng đường dẫn tính từ thư mục gốc của bản clone Precision Lab UI. Để kiểm tra một ứng dụng khác, chạy lệnh từ thư mục ứng dụng và truyền cho Node đường dẫn tuyệt đối tới script trong bản clone hoặc thư mục skill đã cài. Ví dụ khi skill được cài ngay trong dự án:

```bash
node "$PWD/.agents/skills/precision-lab-ui/scripts/audit-ui.mjs" ./src --format text --strict
```

Nếu dùng gói npm cục bộ, chạy `npm pack` trong bản clone, cài tệp tarball đó vào ứng dụng rồi chạy `./node_modules/.bin/precision-lab-audit ./src --format text --strict`. Cách này không cần gói đã phát hành lên npm.

```bash
# 1. Khởi tạo CSS tokens, modern-ui.css và DESIGN.md theo thương hiệu
node skills/precision-lab-ui/scripts/init-tokens.mjs \
  --brand "Acme Lab" \
  --preset a4-duo \
  --out ./src/styles \
  --design-doc ./DESIGN.md

# 2. Kiểm tra tĩnh mã nguồn (JSX một/nhiều dòng, CSS, HTML, Vue, Svelte)
node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format text --strict

# 3. Kiểm tra trình duyệt thực tế (Playwright tùy chọn; trả về mã 2 kèm hướng dẫn nếu chưa cài)
node skills/precision-lab-ui/scripts/audit-live.mjs http://localhost:3000 \
  --theme both \
  --viewports both \
  --screenshot-dir ./artifacts/qa \
  --strict
```

- Tham số `init-tokens.mjs`: `--brand <name>`, `--preset <a4-duo|indigo-cyan|amber-rose|monochrome-ink>`, `--polarity <dual|dark-only|light-only>`, `--primary <#hex>`, `--secondary <#hex>`, `--out <dir>`, `--design-doc <path>`, `--dry-run`, `--help`.
- Tham số `audit-ui.mjs`: `[targets...]` (đa đường dẫn), `--changed`, `--since <ref>`, `--baseline <file>`, `--write-baseline <file>`, `--ux`, `--repair-prompt`, `--fix`, `--fix-dry-run`, `--emit-hook <claude|cursor|git-pre-commit>`, `--format <text|json|github|markdown>`, `--strict`, `--fail-under <score>`, `--ignore <glob/dir>` (lặp lại được), `--help`. Auditor quét cả module `.mjs` và `.cjs`. Nếu không quét được tệp hỗ trợ nào, lệnh báo thất bại kể cả khi không dùng `--strict` (riêng `--changed` / `--since` khi có 0 tệp thay đổi sẽ thoát `0`); với bản build, hãy chỉ định trực tiếp thư mục `dist`.
- Tham số `scan-project.mjs`: `[dir]`, `--format <text|json|markdown>`, `--emit-rules <design-md|claude|cursor|agents>`, `--doctor`, `--bootstrap`, `--dry-run`, `--force`, `--pilot-report`, `--pilot-stage <pre-approval|post-session>`, `--pilot-session <id>`, `--pre-approval-snapshot <path>`, `--out <path>`, `--help`.
- Tham số `brand-extractor.mjs`: `--from-url <url>`, `--file <path>`, `--brand <name>`, `--out <dir>`, `--design-doc <path>`, `--format <text|json>`, `--help`.
- Tham số `dtcg-compiler.mjs`: `--input <path>`, `--input-format <auto|dtcg|css|design-md|resolver|tailwind-config|web-source>`, `--output-format <css|dtcg|design-md|all>`, `--diff <before> <after>`, `--format <text|json>`, `--out <path>`, `--shadcn-compat` (cờ CLI tạo biến tương thích shadcn/ui & Radix), `--legacy-theme`, `--brand <name>`, `--help`.
- Tham số `audit-live.mjs`: `<url>`, `--theme <dark|light|both>`, `--viewports <mobile|desktop|both>`, `--devices <csv>`, `--routes <csv>`, `--presets <csv>`, `--baseline-dir <dir>`, `--update-baselines`, `--diff-threshold <n>`, `--mask-selectors <csv>`, `--playwright-from <dir>`, `--screenshot-dir <dir>`, `--timeout <ms>`, `--format <text|json>`, `--strict`, `--help` (mã thoát: `0` đạt, `1` lỗi, `2` chưa cài Playwright).
- Tham số `creative-engine.mjs`: `--brand <name>`, `--domain <domain>`, `--aesthetic <id>`, `--intent <text>`, `--hue <0-360>`, `--secondary-hue <0-360>`, `--primary-hex <#RRGGBB>`, `--secondary-hex <#RRGGBB>`, `--polarity <dark-first|light-first|dual-polarity|dark-only|light-only>`, `--layout <id>`, `--motion <id>`, `--emit-preview`, `--out <path>`, `--help`.

### Máy Chủ MCP Tích Hợp & Từ Xa

Từ thư mục gốc của bản clone Precision Lab UI, khởi chạy MCP cục bộ qua stdio bằng `npm run mcp` (`node mcp/server.mjs`, giao thức stdio JSON-RPC 2.0 hỗ trợ MCP `2026-07-28` `server/discover` và `2025-11-25` `initialize`), hoặc kết nối trực tiếp tới **Remote Streamable HTTP MCP** (`https://precision-lab-ui.manhquydev.workers.dev/mcp`):

```json
{
  "mcpServers": {
    "precision-lab-ui": {
      "command": "node",
      "args": ["mcp/server.mjs"]
    },
    "precision-lab-ui-remote": {
      "type": "streamable-http",
      "url": "https://precision-lab-ui.manhquydev.workers.dev/mcp"
    }
  }
}
```

| Công Cụ MCP | Chức Năng & Tham Số Chính |
| :--- | :--- |
| `get_design_tokens` | Trả về CSS tokens & biến giao diện gồm `--brand-foreground`, `--on-brand-gradient`, `--spot-rgb`, `--beam-c1`, `--beam-c2` (`preset`, `primary`, `secondary`, `brand`) |
| `synthesize_design_direction` | Tổng hợp định hướng thẩm mỹ/bố cục/chuyển động, bảng màu OKLCH 2 cực, báo cáo WCAG/APCA, CSS, W3C DTCG JSON và `designMd` (`brand`, `domain`, `aesthetic`, `hue`, `polarity`) |
| `compile_dtcg_tokens` | Biên dịch hai chiều token đơn cực hoặc hai cực giữa W3C DTCG 2025.10 JSON (hỗ trợ resolver sets/modifiers và phát hiện vòng lặp alias), Tailwind v4 `@theme inline` + `light-dark()` CSS, trích xuất `tailwind.config.js/ts`, trích xuất thương hiệu `web-source` HTML/CSS/computed-styles và `DESIGN.md` kèm kiểm tra WCAG AA, APCA Lc và đối chiếu tương phản `diffBefore` (`inputFormat`, `content`, `brand`, `outputFormats`, `diffBefore`) |
| `search_pattern_registry` | Tìm kiếm toàn bộ 35 recipe & 8 khối trang `registry:block` trong `registry.json` theo `query`, `kind`, `category`, hoặc `aesthetic` kèm `agentPrompt` và mã khởi tạo theo framework (`targetAgent`, `framework`: `react \| vue \| svelte \| web-components`, `includeCode`) |
| `scaffold_design_system` | Sinh `precision-tokens.css`, `precision-modern-ui.css` và `DESIGN.md` (`brand`, `preset`, `primary`, `secondary`, `outDir`, `designDocPath`, `dryRun`) |
| `audit_ui_code` | Kiểm tra tĩnh 20 quy tắc trên thư mục (`targetPath`), nhiều đường dẫn (`paths`) hoặc đoạn mã trực tiếp (`content` + `filename`, `strict`) |
| `get_component_recipe` | Lấy 1 trong 35 recipe React, 8 khối trang `registry:block` hoặc 14 tài liệu tham khảo (`kind`: `"recipe" \| "block" \| "reference"`, `name`) |
| `audit_live_ui` | Kiểm tra DOM, CLS và visual regression đa thiết bị/route/preset qua Playwright tùy chọn (`audit-live.mjs --repair-prompt --format markdown` hoặc MCP `url`, `theme`, `viewports`, `devices`, `routes`, `presets`, `baselineDir`, `updateBaselines`, `diffThreshold`, `maskSelectors`, `playwrightFrom`, `screenshotDir`, `timeout`) |
| `audit_ux_surface` | Kiểm tra 20 quy tắc tĩnh + 32 heuristic UX/3D/tương tác chuyên sâu (`targetPath`, `paths`, hoặc `content` + `filename`, `designDoc`, `strict`, `fixDryRun`, `migrateTokens`, `emitHook`; CLI `--migrate-tokens`), trả về điểm UX, `slopStack`, `tokenMigration`, `remediation` và `suggestedPatches` |
| `scaffold_mobile_qa` | Sinh `playwright.mobile.config.ts` và `e2e/mobile-ux-audit.spec.ts` tham số hóa (`baseUrl`, `routes`, `outDir`, `dryRun`) |
| `get_interaction_blueprint` | Trả về bản thiết kế kiến trúc UX/3D/Baseline/Footer cho 10 bề mặt gồm `sticky-docs-shell`, `navigation-chrome` và `feedback-primitives` (`surface`) |
| `lookup_ui_terminology` | Tra cứu ngược 74 thuật ngữ UI chuẩn, 15 ma trận phân biệt và 13 bộ môn thiết kế theo mô tả tiếng Việt hoặc tiếng Anh (`query`, `category`, `discipline`, `comparePair`, `slug`, `limit`) |
| `scan_project_ui` | Kiểm kê thành phần UI, token, `components.json` (namespace `@precision-lab`) và cấu hình Tailwind từ `targetDir` hoặc payload trực tiếp, xuất quy tắc `DESIGN.md`/CLAUDE/Cursor/AGENTS (`doctor`, `emitRules`) |

Máy chủ cũng cung cấp 19 tài nguyên (`precision-lab://tokens/css`, `precision-lab://modern-ui/css`, `precision-lab://design-template/md`, `precision-lab://registry/json`, `precision-lab://terminology`, và 14 tài liệu `precision-lab://references/<slug>`) và 6 prompt (`init-precision-ui`, `audit-ui-surface`, `build-admin-ops-view`, `build-tactical-3d-hero`, `run-mobile-ux-audit`, `synthesize-creative-direction`).

---

## Preset Màu & Component Recipe

### 4 Preset Màu Thương Hiệu

| Preset | Màu Nhấn Sáng (`135deg`) | Màu Nhấn Tối (`135deg`) | Phù Hợp Cho |
| :--- | :--- | :--- | :--- |
| `a4-duo` (mặc định) | `#0069FF` -> `#10B981` | `#3387FF` -> `#34D399` | Công cụ kỹ thuật & sản phẩm developer |
| `indigo-cyan` | `#4F46E5` -> `#06B6D4` | `#6366F1` -> `#22D3EE` | Nền tảng dữ liệu & bảng điều khiển phân tích |
| `amber-rose` | `#D97706` -> `#E11D48` | `#F59E0B` -> `#FB7185` | Studio sáng tạo & trang biên tập tương phản cao |
| `monochrome-ink` | `#18181B` -> `#52525B` | `#FAFAFA` -> `#A1A1AA` | Tài liệu kỹ thuật & giao diện đơn sắc Swiss |

### 35 Recipe React + Tailwind v4 & 8 Khối Trang Toàn Phần (`registry:block`)

Nằm trong [`skills/precision-lab-ui/assets/recipes/`](skills/precision-lab-ui/assets/recipes/), lập chỉ mục trong [`registry.json`](skills/precision-lab-ui/assets/registry.json), và phân phối qua **Public shadcn-compatible Registry** (`/r/registry.json`, `/r/base.json`, và `/r/{slug}.json?framework=react|vue|svelte|web-components`, cấu hình namespace `@precision-lab` trong `components.json`):
- `accessible-combobox.tsx`, `admin-data-table.tsx`, `tabs-and-accordion.tsx`, `bottom-sheet.tsx`, `form-validation-kit.tsx` — Bộ 5 thành phần tương tác cốt lõi thuần token với hook `data-slot`/`data-state`, chuẩn WAI-ARIA 1.2, tính toán bàn phím `visualViewport` và an toàn chạm 44px/IME.
- `navigation-chrome.tsx`, `feedback-primitives.tsx`, `footer-architectures.tsx` — `SkipToContent`, `Breadcrumbs`, `ScrollSpyToc`, `BackToTop`, `Toast`/`Banner`/`EmptyState`/`StatusPill`, và `FooterSystem` 5 nguyên mẫu.
- `ai-agent-surface.tsx` — Thẻ tin nhắn AI streaming, chỉ báo suy nghĩ giảm chuyển động, nhãn theo dõi tool-call và trích dẫn nội tuyến.
- `tactile-controls.tsx` — `SegmentedControl` trượt trên compositor, `BudgetMeter` `tabular-nums`, `TactileSwitch` và `FeedbackActionPill`.
- `adaptive-bento-grid.tsx` — Ma trận tính năng Bento bất đối xứng `2x2` / `2x1` / `1x1` điều khiển thuần bằng biến CSS ngữ nghĩa.
- `command-palette.tsx` — Bảng lệnh `⌘K` điều hướng bàn phím, không dùng emoji.
- `cinematic-wordmark.tsx` — Wordmark ánh sáng 4 lớp điều tiết bởi `IntersectionObserver`.
- `motion-primitives.tsx` — `SpotlightGrid`, `Tilt3DCard`, `MagneticButton` và `CopyMorphButton`.
- `admin-surface-patterns.tsx` — `AdminCard`, `AdminPageHeader`, `AdminStatCard`, `AdminModal`, `ConfirmDialog`, `StickySaveBar`, `AdminEmptyState`.
- `loading-system.tsx` — `BrandLogoSplash`, `BrandTopProgress`, `BrandSpinner`, `AiThinkingLoader`, `ContextualSkeletons`.
- `tactical-3d-canvas.tsx`, `parallax-depth-stage.tsx`, `theme-view-transition.tsx`, `editorial-overlays.tsx` — 3D Canvas không cần WebGL, chiều sâu 2.5D, View Transitions và hộp thoại `<dialog>` nguyên bản.
- `auth-and-settings-flow.tsx`, `pricing-and-booking-trust.tsx`, `onboarding-and-async-states.tsx`, `upload-and-media-dropzone.tsx` — Luồng đăng nhập/OTP/API key, bảng giá & đặt lịch VietQR, danh sách onboarding & trạng thái bất đồng bộ, và vùng tải tệp chuẩn tiếp cận.

---

## Phát Triển & Giấy Phép

```bash
npm test          # Chạy bộ kiểm thử node:test (tokens, static audit, live audit, MCP server, manifests)
npm run validate  # Xác thực frontmatter, giới hạn dòng, liên kết và manifest đa nền tảng
```

Phát hành theo giấy phép [MIT License](LICENSE) (c) 2026 `manhquydev`.
