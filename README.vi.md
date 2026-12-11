# Precision Lab UI

**Agent Skill Chuẩn Level-3 Đa Nền Tảng cho Giao Diện Obsidian Dark & Crisp Light Theo Phong Cách Swiss Editorial và Admin Ops.**

[![CI](https://github.com/manhquydev/precision-lab-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/manhquydev/precision-lab-ui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0069FF.svg)](LICENSE)
[![AgentSkills.io](https://img.shields.io/badge/AgentSkills.io-Compatible-10B981.svg)](https://agentskills.io/specification)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-09090B.svg)](package.json)

> Read in English: **[README.md](README.md)**

`precision-lab-ui` đóng gói một hệ thống thiết kế thực chiến—được đúc kết từ kiến trúc Next.js 16 + React 19 + Tailwind CSS v4—thành một **Agent Skill** chuẩn hóa duy nhất tại `skills/precision-lab-ui/`. Kho lưu trữ đi kèm bộ công cụ CLI Node.js không phụ thuộc thư viện ngoài để khởi tạo CSS tokens theo thương hiệu, kiểm tra tĩnh mã nguồn giao diện theo chuẩn WCAG 2.2 AA, và xác thực manifest đa nền tảng.

---

## Kiến Trúc Phân Phối

Một nguồn sự thật duy nhất (`skills/precision-lab-ui/SKILL.md`) phục vụ toàn bộ manifest của các nền tảng, tài liệu tham khảo có điều kiện, recipe thành phần UI, và script xác thực:

```mermaid
flowchart LR
  Core["skills/precision-lab-ui/SKILL.md (Nguồn Chuẩn)"]
  Core --> Refs["references/ (6 Tài Liệu Điều Kiện)"]
  Core --> Assets["assets/ (CSS Primitives, DESIGN.template.md, Recipes)"]
  Core --> Scripts["scripts/ (init-tokens, audit-ui, validate-skill)"]
  Core --> Evals["evals/routing-cases.json (Kiểm Thử Kích Hoạt)"]

  Claude[".claude-plugin/ (Claude Code)"] --> Core
  Codex[".codex-plugin/ + .agents/ (OpenAI Codex)"] --> Core
  Gemini["gemini-extension.json (Gemini CLI)"] --> Core
  Antigravity[".antigravity-plugin/ (Google Antigravity)"] --> Core
  SkillsSh["skills.sh / agentskills.io"] --> Core
```

---

## Cấp Độ Trưởng Thành Của Skill (L1–L4)

`precision-lab-ui` đạt chuẩn kiểm chứng tất định **Level-3** và đóng gói phân phối đa nền tảng **Level-4**:

| Cấp Độ | Phạm Vi | Năng Lực Trong `precision-lab-ui` |
| :--- | :--- | :--- |
| **L1: Markdown Core** | `SKILL.md` | Giao ước vận hành gọn nhẹ (`< 300` dòng) với ranh giới kích hoạt, nguyên tắc thiết kế và tiêu chí hoàn thành rõ ràng. |
| **L2: Progressive Disclosure + Assets** | `references/` + `assets/` | 6 tài liệu tham khảo 1 cấp (`< 300` dòng/tệp), bộ CSS tokens Tailwind v4 độc lập, `DESIGN.template.md`, và 5 recipe React không emoji. |
| **L3: Deterministic Scripts + Tests + Evals** | `scripts/` + `tests/` + `evals/` | **3 CLI Node.js >= 20 không dependency** (`init-tokens.mjs`, `audit-ui.mjs`, `validate-skill.mjs`), bộ unit test `node:test` và 18+ kịch bản routing eval. |
| **L4: Cross-Marketplace Distribution** | Provider Manifests | Manifest đồng bộ cho Claude Code, OpenAI Codex, Gemini CLI, Google Antigravity và `skills.sh`, kiểm tra tự động qua CI. |

---

## Triết Lý Thiết Kế & Hệ Thống Token

Xây dựng theo chuẩn **Precision AI Systems Lab** (Editorial Minimal kết hợp Swiss Grid): đường viền 1px sắc nét, số liệu `tabular-nums`, tuyệt đối không dùng emoji trong UI, chuyển động vật lý `linear()`, và tuân thủ nghiêm ngặt WCAG 2.2 AA trên di động.

| Vai Trò Token | Obsidian Dark (Mặc Định) | Crisp Light | Ghi Chú |
| :--- | :--- | :--- | :--- |
| **Nền Chính (`--background`)** | `#09090B` | `#FFFFFF` | Obsidian sâu hoặc trắng tinh khiết |
| **Bề Mặt Nổi (`--card`)** | `#111115` | `#FAFAFA` | Thẻ, popover, bảng điều khiển quản trị |
| **Chữ Chính (`--foreground`)** | `#FAFAFA` | `#09090B` | Độ tương phản cao |
| **Chữ Phụ** | `hsl(240 5% 64.9%)` | `#52525B` / `#71717A` | Nhãn phụ và siêu dữ liệu |
| **Viền Mảnh (`--border`)** | `rgba(255, 255, 255, 0.10)` | `#E4E4E7` | Đường phân tách cấu trúc 1px |
| **Màu Nhấn (`a4-duo` mặc định)** | `#3387FF` -> `#34D399` (`135deg`) | `#0069FF` -> `#10B981` (`135deg`) | Tùy biến qua `init-tokens.mjs` |
| **Trạng Thái Ngữ Nghĩa** | `#10B981` Pass / `#EF4444` Fail / `#D63A2F` Kill | Tương tự | Nhãn trạng thái và kết quả audit |

**Hệ Thống Font Chữ:**
- **Tiêu đề (Display):** `Space Grotesk`, `Be Vietnam Pro`, `Inter`, `system-ui`, `sans-serif` (hiển thị dấu tiếng Việt mượt mà, không gãy glyph)
- **Nội dung (Body):** `Inter`, `system-ui`, `-apple-system`, `sans-serif`
- **Mã / Số liệu (Mono):** `JetBrains Mono`, `Consolas`, `monospace` (chỉ dùng cho chỉ số, dấu thời gian, phím tắt `⌘K`, badge trạng thái và code)

---

## Cài Đặt Nhanh

### `skills.sh` / `agentskills.io` (Đa Nền Tảng)

```bash
npx skills add manhquydev/precision-lab-ui
```

### Anthropic Claude Code

```text
/plugin marketplace add manhquydev/precision-lab-ui
/plugin install precision-lab-ui@precision-lab-marketplace
```

### OpenAI Codex

```bash
codex plugin marketplace add manhquydev/precision-lab-ui
codex plugin install precision-lab-ui
```

### Google Gemini CLI

```bash
gemini extensions install https://github.com/manhquydev/precision-lab-ui
```

### Google Antigravity

```bash
git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui
```

### Cursor & OpenCode

```bash
npx skills add manhquydev/precision-lab-ui -a cursor
npx skills add manhquydev/precision-lab-ui -a opencode
```

---

## Hướng Dẫn Sử Dụng CLI

Tất cả script chạy trực tiếp trên Node.js `>= 20`, không cần cài đặt thêm gói npm.

### 1. Khởi Tạo Token & `DESIGN.md` (`init-tokens.mjs`)

Sinh ra `precision-tokens.css`, `precision-modern-ui.css` và tệp `DESIGN.md` tùy biến theo thương hiệu từ `assets/DESIGN.template.md`.

```bash
# Dùng preset mặc định a4-duo (#0069FF -> #10B981)
node skills/precision-lab-ui/scripts/init-tokens.mjs \
  --brand "Acme Lab" \
  --preset a4-duo \
  --out ./src/styles \
  --design-doc ./DESIGN.md

# Tùy chỉnh mã màu hex với chế độ xem trước --dry-run
node skills/precision-lab-ui/scripts/init-tokens.mjs \
  --brand "Nova Systems" \
  --primary "#2563EB" \
  --secondary "#14B8A6" \
  --out ./src/styles \
  --dry-run
```

**Các tham số hỗ trợ:** `--brand <name>`, `--preset <a4-duo|indigo-cyan|amber-rose|monochrome-ink>`, `--primary <#hex>`, `--secondary <#hex>`, `--out <dir>`, `--design-doc <path>`, `--dry-run`, `--help`.

### 2. Kiểm Tra Tĩnh Giao Diện (`audit-ui.mjs`)

Quét các tệp `.css`, `.html`, `.jsx`, `.tsx`, `.vue`, `.svelte` theo 8 quy tắc của Precision Lab (`no-ui-emoji`, `ios-input-zoom`, `touch-target-44`, `dvh-viewport`, `reduced-motion-guard`, `forbidden-surface-gradient`, `shadow-stacking`, `no-raw-template-leak`).

```bash
# Xuất báo cáo dạng văn bản; trả về mã lỗi 1 nếu có error hoặc warning (--strict)
node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format text --strict

# Xuất JSON và bỏ qua thư mục build
node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format json --ignore dist --ignore .next
```

**Các tham số hỗ trợ:** `[targetDir]`, `--format <text|json>`, `--strict`, `--ignore <glob/dir>` (lặp lại được), `--help`.

### 3. Xác Thực Skill & Manifest (`validate-skill.mjs`)

Kiểm tra frontmatter của `SKILL.md`, giới hạn độ dài (`<= 300` dòng), liên kết nội bộ, tính sạch sẽ của recipe, `evals/routing-cases.json`, và toàn bộ manifest đa nền tảng.

```bash
node skills/precision-lab-ui/scripts/validate-skill.mjs --root .
```

**Các tham số hỗ trợ:** `[--root <repoDir>]`, `--help`.

---

## Cấu Trúc Thư Mục

```text
precision-lab-ui/
├── .agents/plugins/marketplace.json      # Manifest marketplace cho OpenAI Codex
├── .antigravity-plugin/plugin.json       # Manifest plugin cho Google Antigravity
├── .claude-plugin/
│   ├── marketplace.json                  # Manifest marketplace cho Claude Code
│   └── plugin.json                       # Manifest plugin cho Claude Code
├── .codex-plugin/plugin.json             # Manifest plugin cho OpenAI Codex
├── .github/workflows/ci.yml              # CI Node 20/22 (npm test + validate)
├── gemini-extension.json                 # Manifest extension cho Gemini CLI
├── skills/precision-lab-ui/
│   ├── SKILL.md                          # Tệp lõi chuẩn Level-3
│   ├── assets/
│   │   ├── DESIGN.template.md            # Mẫu DESIGN.md tham số hóa thương hiệu
│   │   ├── precision-tokens.css          # Obsidian/Crisp Light + Tailwind v4 @theme
│   │   ├── precision-modern-ui.css       # @starting-style dialog, grid, reduced motion
│   │   └── recipes/                      # 5 recipe React + Tailwind v4 sẵn sàng dùng
│   ├── evals/routing-cases.json          # Bộ kiểm thử kích hoạt và ranh giới âm
│   ├── references/                       # 6 tài liệu hướng dẫn (<= 300 dòng/tệp)
│   └── scripts/                          # init-tokens.mjs, audit-ui.mjs, validate-skill.mjs
├── tests/                                # Bộ test node:test và dữ liệu mẫu
├── CHANGELOG.md
├── LICENSE
├── package.json
├── README.md
└── README.vi.md
```

---

## Đóng Góp & Giấy Phép

1. Fork kho lưu trữ và tạo nhánh mới từ `main`.
2. Đảm bảo `npm test` và `npm run validate` vượt qua không lỗi.
3. Giữ `SKILL.md` và mỗi tệp trong `references/` dưới 300 dòng, tuyệt đối không dùng emoji trong UI.

Phát hành theo giấy phép [MIT License](LICENSE) (c) 2026 `manhquydev`.
