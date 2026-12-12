import type { AuditRuleId } from '@/lib/audit-engine';
import type { Locale } from '@/lib/i18n';

export interface AuditCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  fixturesLabel: string;
  cleanGroup: string;
  flawedGroup: string;
  editorLabel: string;
  filenameLabel: string;
  strictLabel: string;
  strictOn: string;
  strictOff: string;
  runAudit: string;
  running: string;
  resetClean: string;
  verdictPass: string;
  verdictFail: string;
  errorsLabel: string;
  warningsLabel: string;
  totalFindingsLabel: string;
  modeLabel: string;
  modeStrict: string;
  modeStandard: string;
  findingsHeading: string;
  noFindingsTitle: string;
  noFindingsDesc: string;
  linePrefix: string;
  remediationLabel: string;
  errorBannerPrefix: string;
  ruleSeverityError: string;
  ruleSeverityWarn: string;
}

const AUDIT_COPY: Record<Locale, AuditCopy> = {
  en: {
    eyebrow: '14-Rule Static UI Auditor',
    title: 'Live Static Audit Sandbox',
    subtitle:
      'Runs the pure TypeScript audit engine on a Cloudflare Worker via TanStack Start Server Functions with 1-to-1 parity against scripts/audit-ui.mjs.',
    fixturesLabel: 'Load Repository Fixture',
    cleanGroup: 'Clean Fixtures',
    flawedGroup: 'Flawed Fixtures',
    editorLabel: 'Source Code',
    filenameLabel: 'Target Extension',
    strictLabel: 'Strict Mode',
    strictOn: 'Strict: ON (warnings fail)',
    strictOff: 'Strict: OFF (errors fail)',
    runAudit: 'Run Worker Audit',
    running: 'Auditing...',
    resetClean: 'Load Clean TSX',
    verdictPass: 'PASS',
    verdictFail: 'FAIL',
    errorsLabel: 'Errors',
    warningsLabel: 'Warnings',
    totalFindingsLabel: 'Findings',
    modeLabel: 'Gate',
    modeStrict: 'Strict',
    modeStandard: 'Standard',
    findingsHeading: 'Line-by-Line Findings',
    noFindingsTitle: 'Zero violations detected',
    noFindingsDesc: 'All 14 Precision Lab UI static guardrails passed for this source.',
    linePrefix: 'Line',
    remediationLabel: 'Remediation',
    errorBannerPrefix: 'Audit request failed:',
    ruleSeverityError: 'ERROR',
    ruleSeverityWarn: 'WARN',
  },
  vi: {
    eyebrow: 'Trình kiểm định UI tĩnh 14 quy tắc',
    title: 'Sandbox Kiểm định Trực tiếp',
    subtitle:
      'Chạy bộ máy kiểm định TypeScript thuần trên Cloudflare Worker qua TanStack Start Server Function, tương đồng 1-1 với scripts/audit-ui.mjs.',
    fixturesLabel: 'Nạp mẫu kiểm thử từ repo',
    cleanGroup: 'Mẫu đạt chuẩn',
    flawedGroup: 'Mẫu vi phạm',
    editorLabel: 'Mã nguồn giao diện',
    filenameLabel: 'Định dạng tệp',
    strictLabel: 'Chế độ nghiêm ngặt',
    strictOn: 'Nghiêm ngặt: BẬT (cảnh báo cũng tính lỗi)',
    strictOff: 'Nghiêm ngặt: TẮT (chỉ chặn lỗi)',
    runAudit: 'Chạy kiểm định Worker',
    running: 'Đang kiểm định...',
    resetClean: 'Nạp mẫu TSX chuẩn',
    verdictPass: 'ĐẠT',
    verdictFail: 'KHÔNG ĐẠT',
    errorsLabel: 'Lỗi',
    warningsLabel: 'Cảnh báo',
    totalFindingsLabel: 'Phát hiện',
    modeLabel: 'Chuẩn',
    modeStrict: 'Nghiêm ngặt',
    modeStandard: 'Tiêu chuẩn',
    findingsHeading: 'Chi tiết từng dòng',
    noFindingsTitle: 'Không phát hiện vi phạm',
    noFindingsDesc: 'Tất cả 14 quy tắc bảo vệ UI tĩnh của Precision Lab UI đều đạt.',
    linePrefix: 'Dòng',
    remediationLabel: 'Hướng khắc phục',
    errorBannerPrefix: 'Yêu cầu kiểm định thất bại:',
    ruleSeverityError: 'LỖI',
    ruleSeverityWarn: 'CẢNH BÁO',
  },
};

const REMEDIATION_HINTS: Record<Locale, Record<AuditRuleId, string>> = {
  en: {
    'no-ui-emoji':
      'Remove pictographic emojis and replace with crisp Lucide stroke icons (strokeWidth={1.75}) or monospace status pills.',
    'ios-input-zoom':
      'Add `text-base md:text-sm` (or CSS font-size >= 16px) on `<input>`, `<textarea>`, and `<select>` so iOS Safari does not auto-zoom.',
    'touch-target-44':
      'Ensure interactive controls (`button`, `a`, `[role="button"]`, `[role="tab"]`) include `min-h-11 min-w-11` (>= 44x44px).',
    'dvh-viewport':
      'Replace static vh / `h-screen` with dynamic viewport units (`min-h-[100dvh]` or `max-h-[90dvh]`).',
    'reduced-motion-guard':
      'Wrap CSS animations/transitions in `@media (prefers-reduced-motion: reduce)` and gate `requestAnimationFrame` with `prefers-reduced-motion`.',
    'forbidden-surface-gradient':
      'Remove gradients from tables, form inputs, and sidebars. Reserve brand gradients strictly for hero/action surfaces.',
    'shadow-stacking':
      'Replace stacked `shadow-*` utilities or multi-layer `box-shadow` with `1px` hairline borders (`border-[var(--border-hairline)]`).',
    'no-raw-template-leak':
      'Replace unrendered template placeholders with real bound values or remove leaked placeholder syntax from UI copy.',
    'ime-safe-enter-submit':
      'Guard Enter key handlers with `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` so CJK/Vietnamese IME confirmation never submits prematurely.',
    'color-scheme-meta-sync':
      'Sync both `document.documentElement.style.colorScheme` and `meta[name="color-scheme"].content` whenever toggling `.dark` or `data-theme`.',
    'overflow-risk-layout':
      'Add `min-w-0` on flex/grid children with long text or tables, and wrap wide tables in `overflow-x-auto max-w-full`.',
    'content-visibility-trap':
      'Replace `content-visibility: auto` on wrappers above `<footer>` with `contain: layout style` so offscreen subtrees and anchor targets always paint.',
    'missing-touch-action':
      'Add `touch-action: manipulation` on `:where(a, button, [role="tab"], [role="button"], input, select, textarea)` in your global CSS entry.',
    'hardcoded-accent-foreground':
      'Replace hardcoded `text-white`, `text-black`, `text-[#fff]`, or `text-[#000]` on accent/gradient surfaces with `text-[var(--on-brand-gradient)]` or `text-[var(--brand-foreground)]`.',
  },
  vi: {
    'no-ui-emoji':
      'Loại bỏ emoji và thay bằng icon nét Lucide (`strokeWidth={1.75}`) hoặc nhãn trạng thái monospace.',
    'ios-input-zoom':
      'Thêm `text-base md:text-sm` (hoặc CSS font-size >= 16px) cho `<input>`, `<textarea>`, `<select>` để tránh iOS Safari tự động phóng to.',
    'touch-target-44':
      'Đảm bảo các phần tử tương tác (`button`, `a`, `[role="button"]`, `[role="tab"]`) có `min-h-11 min-w-11` (>= 44x44px).',
    'dvh-viewport':
      'Thay vh tĩnh / `h-screen` bằng đơn vị động (`min-h-[100dvh]` hoặc `max-h-[90dvh]`) để tránh thanh địa chỉ mobile che khuất.',
    'reduced-motion-guard':
      'Bọc animation/transition trong `@media (prefers-reduced-motion: reduce)` và kiểm tra `prefers-reduced-motion` trước khi chạy `requestAnimationFrame`.',
    'forbidden-surface-gradient':
      'Không dùng gradient trên bảng dữ liệu, ô nhập liệu hoặc thanh bên. Chỉ dùng gradient cho vùng hero/nút hành động chính.',
    'shadow-stacking':
      'Thay thế nhiều lớp `shadow-*` hoặc `box-shadow` chồng chéo bằng đường viền 1px (`border-[var(--border-hairline)]`).',
    'no-raw-template-leak':
      'Thay thế các chuỗi giữ chỗ chưa được thay thế bằng dữ liệu thật trong giao diện người dùng.',
    'ime-safe-enter-submit':
      'Bảo vệ trình xử lý phím Enter bằng `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` để bộ gõ tiếng Việt/CJK không gửi nhầm.',
    'color-scheme-meta-sync':
      'Đồng bộ cả `document.documentElement.style.colorScheme` và `meta[name="color-scheme"].content` khi đổi `.dark` hoặc `data-theme`.',
    'overflow-risk-layout':
      'Thêm `min-w-0` cho phần tử con flex/grid và bọc bảng rộng trong `overflow-x-auto max-w-full`.',
    'content-visibility-trap':
      'Thay `content-visibility: auto` trên các khối phía trên `<footer>` bằng `contain: layout style` để không bị lỗi ẩn nội dung.',
    'missing-touch-action':
      'Thêm `touch-action: manipulation` cho `:where(a, button, [role="tab"], [role="button"], input, select, textarea)` trong tệp CSS gốc.',
    'hardcoded-accent-foreground':
      'Thay thế `text-white`, `text-black`, `text-[#fff]` hoặc `text-[#000]` cố định trên nền nhấn/gradient bằng `text-[var(--on-brand-gradient)]` hoặc `text-[var(--brand-foreground)]`.',
  },
};

export function getAuditCopy(locale: Locale): AuditCopy {
  return AUDIT_COPY[locale];
}

export function getRemediationHint(locale: Locale, rule: AuditRuleId): string {
  return REMEDIATION_HINTS[locale][rule];
}
