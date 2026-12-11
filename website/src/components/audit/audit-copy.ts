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
    eyebrow: '13-Rule Static UI Auditor',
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
    noFindingsDesc: 'All 13 Precision Lab UI static guardrails passed for this source.',
    linePrefix: 'Line',
    remediationLabel: 'Remediation',
    errorBannerPrefix: 'Audit request failed:',
    ruleSeverityError: 'ERROR',
    ruleSeverityWarn: 'WARN',
  },
  vi: {
    eyebrow: 'Trinh kiem dinh UI tinh 13 quy tac',
    title: 'Sandbox Kiem dinh Truc tiep',
    subtitle:
      'Chay bo may kiem dinh TypeScript thuan tren Cloudflare Worker qua TanStack Start Server Function, tuong dong 1-1 voi scripts/audit-ui.mjs.',
    fixturesLabel: 'Nap mau kiem thu tu repo',
    cleanGroup: 'Mau dat chuan',
    flawedGroup: 'Mau vi pham',
    editorLabel: 'Ma nguon giao dien',
    filenameLabel: 'Dinh dang tep',
    strictLabel: 'Che do nghiem ngat',
    strictOn: 'Nghiem ngat: BAT (canh bao cung tinh loi)',
    strictOff: 'Nghiem ngat: TAT (chi chan loi)',
    runAudit: 'Chay kiem dinh Worker',
    running: 'Dang kiem dinh...',
    resetClean: 'Nap mau TSX chuan',
    verdictPass: 'DAT',
    verdictFail: 'KHONG DAT',
    errorsLabel: 'Loi',
    warningsLabel: 'Canh bao',
    totalFindingsLabel: 'Phat hien',
    modeLabel: 'Chuan',
    modeStrict: 'Nghiem ngat',
    modeStandard: 'Tieu chuan',
    findingsHeading: 'Chi tiet tung dong',
    noFindingsTitle: 'Khong phat hien vi pham',
    noFindingsDesc: 'Tat ca 13 quy tac bao ve UI tinh cua Precision Lab UI deu dat.',
    linePrefix: 'Dong',
    remediationLabel: 'Huong khac phuc',
    errorBannerPrefix: 'Yeu cau kiem dinh that bai:',
    ruleSeverityError: 'LOI',
    ruleSeverityWarn: 'CANH BAO',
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
  },
  vi: {
    'no-ui-emoji':
      'Loai bo emoji va thay bang icon net Lucide (`strokeWidth={1.75}`) hoac nhan trang thai monospace.',
    'ios-input-zoom':
      'Them `text-base md:text-sm` (hoac CSS font-size >= 16px) cho `<input>`, `<textarea>`, `<select>` de tranh iOS Safari tu dong phong to.',
    'touch-target-44':
      'Dam bao cac phan tu tuong tac (`button`, `a`, `[role="button"]`, `[role="tab"]`) co `min-h-11 min-w-11` (>= 44x44px).',
    'dvh-viewport':
      'Thay vh tinh / `h-screen` bang don vi dong (`min-h-[100dvh]` hoac `max-h-[90dvh]`) de tranh thanh dia chi mobile che khuat.',
    'reduced-motion-guard':
      'Boc animation/transition trong `@media (prefers-reduced-motion: reduce)` va kiem tra `prefers-reduced-motion` truoc khi chay `requestAnimationFrame`.',
    'forbidden-surface-gradient':
      'Khong dung gradient tren bang du lieu, o nhap lieu hoac thanh ben. Chi dung gradient cho vung hero/nut hanh dong chinh.',
    'shadow-stacking':
      'Thay the nhieu lop `shadow-*` hoac `box-shadow` chong cheo bang duong vien 1px (`border-[var(--border-hairline)]`).',
    'no-raw-template-leak':
      'Thay the cac chuoi giu cho chua duoc thay the bang du lieu that trong giao dien nguoi dung.',
    'ime-safe-enter-submit':
      'Bao ve trinh xu ly phim Enter bang `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` de bo go tieng Viet/CJK khong gui nham.',
    'color-scheme-meta-sync':
      'Dong bo ca `document.documentElement.style.colorScheme` va `meta[name="color-scheme"].content` khi doi `.dark` hoac `data-theme`.',
    'overflow-risk-layout':
      'Them `min-w-0` cho phan tu con flex/grid va boc bang rong trong `overflow-x-auto max-w-full`.',
    'content-visibility-trap':
      'Thay `content-visibility: auto` tren cac khoi phia tren `<footer>` bang `contain: layout style` de khong bi loi an noi dung.',
    'missing-touch-action':
      'Them `touch-action: manipulation` cho `:where(a, button, [role="tab"], [role="button"], input, select, textarea)` trong tep CSS goc.',
  },
};

export function getAuditCopy(locale: Locale): AuditCopy {
  return AUDIT_COPY[locale];
}

export function getRemediationHint(locale: Locale, rule: AuditRuleId): string {
  return REMEDIATION_HINTS[locale][rule];
}
